import { Router } from 'express';
import crypto from 'crypto';
import path from 'path';
import multer from 'multer';
import { auth } from '../middleware/auth';
import { Campaign } from '../models/Campaign';
import { Donation } from '../models/Donation';

const router = Router();

const upload = multer({
  dest: path.join(process.cwd(), 'uploads'),
});

// List all campaigns (for donors)
router.get('/', async (_req, res) => {
  const campaigns = await Campaign.find().sort({ createdAt: -1 });
  res.json(campaigns);
});

// List campaigns for current student
router.get('/mine', auth('student'), async (req, res) => {
  const campaigns = await Campaign.find({ ownerId: req.user!.id }).sort({ createdAt: -1 });
  res.json(campaigns);
});

// Create campaign
router.post('/', auth('student'), upload.single('proofFile'), async (req, res) => {
  try {
    const { studentName, courseName, collegeName, purpose, description } = req.body;
    const requiredAmountINR = Number(req.body.requiredAmountINR);
    const requiredAmountETH = Number(req.body.requiredAmountETH);

    if (
      !studentName ||
      !courseName ||
      !collegeName ||
      !purpose ||
      !description ||
      !requiredAmountINR ||
      !requiredAmountETH ||
      !req.file
    ) {
      return res.status(400).json({ message: 'Missing required fields or proof document' });
    }

    const walletAddress = req.body.walletAddress;
    if (!walletAddress) {
      return res.status(400).json({ message: 'Missing wallet address' });
    }

    const campaign = await Campaign.create({
      ownerId: req.user!.id,
      studentName,
      courseName,
      collegeName,
      purpose,
      requiredAmountINR,
      requiredAmountETH,
      raisedAmountINR: 0,
      raisedAmountETH: 0,
      description,
      walletAddress,
      proofUrl: req.file?.filename
    });

    res.status(201).json(campaign);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Donate to a campaign (transaction already done on Sepolia)
router.post('/:id/donate', auth('donor'), async (req, res) => {
  try {
    const { amountINR, amountETH, txHash, from, to } = req.body;
    if (!amountINR || amountINR <= 0 || !amountETH || amountETH <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }
    if (!txHash || !from || !to) {
      return res.status(400).json({ message: 'Missing transaction details' });
    }

    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    if (campaign.raisedAmountINR >= campaign.requiredAmountINR) {
      return res.status(400).json({ message: 'Campaign is already fully funded' });
    }

    await Donation.create({
      campaignId: campaign.id,
      donorId: req.user!.id,
      studentName: campaign.studentName,
      amountINR,
      amountETH,
      timestamp: new Date(),
      txHash,
      from,
      to
    });

    campaign.raisedAmountINR += amountINR;
    campaign.raisedAmountETH += amountETH;
    await campaign.save();

    res.status(201).json({ campaign, txHash });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;

