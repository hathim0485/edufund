"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const Donation_1 = require("../models/Donation");
const router = (0, express_1.Router)();
// Recent donations for student (their campaigns)
router.get('/student/recent', (0, auth_1.auth)('student'), async (req, res) => {
    const donations = await Donation_1.Donation.find({}).sort({ timestamp: -1 }).limit(20);
    res.json(donations);
});
// Donations made by donor
router.get('/donor/mine', (0, auth_1.auth)('donor'), async (req, res) => {
    const donations = await Donation_1.Donation.find({ donorId: req.user.id }).sort({ timestamp: -1 });
    res.json(donations);
});
exports.default = router;
