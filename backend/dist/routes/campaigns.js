"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const crypto_1 = __importDefault(require("crypto"));
const path_1 = __importDefault(require("path"));
const multer_1 = __importDefault(require("multer"));
const auth_1 = require("../middleware/auth");
const Campaign_1 = require("../models/Campaign");
const Donation_1 = require("../models/Donation");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({
    dest: path_1.default.join(process.cwd(), 'uploads'),
});
// List all campaigns (for donors)
router.get('/', async (_req, res) => {
    const campaigns = await Campaign_1.Campaign.find().sort({ createdAt: -1 });
    res.json(campaigns);
});
// List campaigns for current student
router.get('/mine', (0, auth_1.auth)('student'), async (req, res) => {
    const campaigns = await Campaign_1.Campaign.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
    res.json(campaigns);
});
// Create campaign
router.post('/', (0, auth_1.auth)('student'), upload.single('proofFile'), async (req, res) => {
    try {
        const { studentName, courseName, collegeName, purpose, description } = req.body;
        const requiredAmountINR = Number(req.body.requiredAmountINR);
        const requiredAmountETH = Number(req.body.requiredAmountETH);
        if (!studentName ||
            !courseName ||
            !collegeName ||
            !purpose ||
            !description ||
            !requiredAmountINR ||
            !requiredAmountETH) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        const walletAddress = '0x' + crypto_1.default.randomBytes(20).toString('hex');
        const campaign = await Campaign_1.Campaign.create({
            ownerId: req.user.id,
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
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
});
// Donate to a campaign (transaction already done on Sepolia)
router.post('/:id/donate', (0, auth_1.auth)('donor'), async (req, res) => {
    try {
        const { amountINR, amountETH, txHash, from, to } = req.body;
        if (!amountINR || amountINR <= 0 || !amountETH || amountETH <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }
        if (!txHash || !from || !to) {
            return res.status(400).json({ message: 'Missing transaction details' });
        }
        const campaign = await Campaign_1.Campaign.findById(req.params.id);
        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }
        await Donation_1.Donation.create({
            campaignId: campaign.id,
            donorId: req.user.id,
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
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
});
// Withdraw funds (simulated)
router.post('/:id/withdraw', (0, auth_1.auth)('student'), async (req, res) => {
    try {
        const campaign = await Campaign_1.Campaign.findById(req.params.id);
        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }
        if (campaign.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not your campaign' });
        }
        if (campaign.raisedAmountETH <= 0) {
            return res.status(400).json({ message: 'No funds to withdraw' });
        }
        // In a real blockchain setup, withdrawal would happen via smart contract.
        campaign.raisedAmountINR = 0;
        campaign.raisedAmountETH = 0;
        await campaign.save();
        res.json({ message: 'Funds withdrawn (simulated)', campaign });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
});
exports.default = router;
