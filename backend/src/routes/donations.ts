import { Router } from 'express';
import { auth } from '../middleware/auth';
import { Donation } from '../models/Donation';

const router = Router();

// Recent donations for student (their campaigns)
router.get('/student/recent', auth('student'), async (req, res) => {
  const donations = await Donation.find({}).sort({ timestamp: -1 }).limit(20);
  res.json(donations);
});

// Donations made by donor
router.get('/donor/mine', auth('donor'), async (req, res) => {
  const donations = await Donation.find({ donorId: req.user!.id }).sort({ timestamp: -1 });
  res.json(donations);
});

export default router;

