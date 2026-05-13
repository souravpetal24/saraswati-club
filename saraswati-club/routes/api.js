const express = require('express');
const router = express.Router();

const Event        = require('../models/Event');
const Member       = require('../models/Member');
const Gallery      = require('../models/Gallery');
const Sponsor      = require('../models/Sponsor');
const Registration = require('../models/Registration');
const Donation     = require('../models/Donation');

// ── CLUB / STATS ─────────────────────────────────────────────
router.get('/club', (req, res) => {
  res.json({
    name: 'Bagdevi Sangha',
    fullName: 'Bagdevi Saraswati Puja Sangha',
    established: 1987,
    tagline: 'Where Knowledge Meets Devotion',
    description: 'For over three decades, Bagdevi Sangha has been a beacon of Bengali culture, bringing together students, artists, and devotees to celebrate Goddess Saraswati with grandeur, music, art, and community spirit.',
  });
});

router.get('/stats', async (req, res) => {
  try {
    const [events, members, regs, sponsors, donations] = await Promise.all([
      Event.countDocuments({ isActive: true }),
      Member.countDocuments(),
      Registration.countDocuments(),
      Sponsor.countDocuments(),
      Donation.countDocuments({ status: { $ne: 'failed' } }),
    ]);
    const donAgg = await Donation.aggregate([
      { $match: { status: { $ne: 'failed' } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    res.json({
      totalEvents: events,
      totalMembers: members,
      totalRegistrations: regs,
      totalSponsors: sponsors,
      totalDonations: donations,
      donationAmount: donAgg[0]?.total || 0,
      yearsActive: new Date().getFullYear() - 1987,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── EVENTS ───────────────────────────────────────────────────
router.get('/events', async (req, res) => {
  try {
    const { type } = req.query;
    const query = { isActive: true };
    if (type) query.type = type;
    const events = await Event.find(query).sort({ date: 1 });
    if (type) return res.json(events);
    res.json({
      cultural: events.filter(e => e.type === 'cultural'),
      sports:   events.filter(e => e.type === 'sports'),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/events/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(400).json({ error: 'Invalid event id' });
  }
});

// ── MEMBERS ──────────────────────────────────────────────────
router.get('/members', async (req, res) => {
  try {
    const members = await Member.find().sort({ order: 1, createdAt: 1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GALLERY ──────────────────────────────────────────────────
router.get('/gallery', async (req, res) => {
  try {
    const items = await Gallery.find().sort({ createdAt: -1 }).limit(12);
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── SPONSORS ─────────────────────────────────────────────────
router.get('/sponsors', async (req, res) => {
  try {
    const sponsors = await Sponsor.find().sort({ order: 1, createdAt: 1 });
    const tiers = ['Patron', 'Gold', 'Silver', 'Friend'];
    const grouped = tiers.reduce((acc, tier) => {
      acc[tier] = sponsors.filter(s => s.tier === tier);
      return acc;
    }, {});
    res.json({ tiers, grouped, all: sponsors });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── REGISTER FOR EVENT ───────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, eventId, message } = req.body;
    if (!name || !email || !eventId) {
      return res.status(400).json({ success: false, error: 'Name, email and event are required.' });
    }
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ success: false, error: 'Event not found.' });

    const reg = await Registration.create({
      name, email, phone, eventId, message,
      eventName: event.name,
    });

    res.status(201).json({
      success: true,
      message: `Thank you, ${name}! You're registered for ${event.name}.`,
      registration: reg,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── DONATION ─────────────────────────────────────────────────
router.post('/donate', async (req, res) => {
  try {
    const { name, email, phone, amount, message, anonymous } = req.body;
    if (!name || !email || !amount || amount < 1) {
      return res.status(400).json({ success: false, error: 'Name, email and a valid amount are required.' });
    }

    const donation = await Donation.create({
      name, email, phone, amount: Number(amount), message,
      anonymous: !!anonymous,
      status: 'completed',  // demo — in production this would await payment-gateway confirmation
    });

    res.status(201).json({
      success: true,
      message: `Pranam, ${name}! Your contribution of ₹${donation.amount.toLocaleString('en-IN')} has been received.`,
      donation: {
        receipt: donation.receipt,
        tier: donation.tier,
        amount: donation.amount,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
