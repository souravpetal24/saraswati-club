const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const Admin        = require('../models/Admin');
const Event        = require('../models/Event');
const Member       = require('../models/Member');
const Gallery      = require('../models/Gallery');
const Sponsor      = require('../models/Sponsor');
const Registration = require('../models/Registration');
const Donation     = require('../models/Donation');

const { signToken, requireAuth } = require('../middleware/auth');

// ── MULTER (photo upload) ─────────────────────────────────────
const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safe = path.basename(file.originalname, ext).replace(/[^a-z0-9-_]/gi, '-').slice(0, 40);
    cb(null, `${Date.now()}-${safe}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ok = allowed.test(file.mimetype) && allowed.test(path.extname(file.originalname).toLowerCase());
    cb(ok ? null : new Error('Only image files (jpg, png, webp, gif) are allowed.'), ok);
  },
});

// ── AUTH ─────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required.' });
  }
  const admin = await Admin.findOne({ username: username.toLowerCase() });
  if (!admin) return res.status(401).json({ error: 'Invalid credentials.' });
  const ok = await admin.verifyPassword(password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials.' });

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signToken({ id: admin._id.toString(), username: admin.username });
  res.json({ success: true, token, username: admin.username });
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

// ── DASHBOARD STATS ──────────────────────────────────────────
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const [
      regsCount, donCount, eventsCount, sponsorsCount, galleryCount, membersCount,
      donSum, recentRegs, recentDons, topDonors,
    ] = await Promise.all([
      Registration.countDocuments(),
      Donation.countDocuments({ status: { $ne: 'failed' } }),
      Event.countDocuments(),
      Sponsor.countDocuments(),
      Gallery.countDocuments(),
      Member.countDocuments(),
      Donation.aggregate([
        { $match: { status: { $ne: 'failed' } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Registration.find().sort({ createdAt: -1 }).limit(5),
      Donation.find({ status: { $ne: 'failed' } }).sort({ createdAt: -1 }).limit(5),
      Donation.find({ status: { $ne: 'failed' }, anonymous: false })
        .sort({ amount: -1 }).limit(5).select('name amount tier'),
    ]);

    // Registrations grouped by event
    const regByEvent = await Registration.aggregate([
      { $group: { _id: '$eventName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      counts: {
        registrations: regsCount,
        donations: donCount,
        events: eventsCount,
        sponsors: sponsorsCount,
        gallery: galleryCount,
        members: membersCount,
        donationTotal: donSum[0]?.total || 0,
      },
      recentRegistrations: recentRegs,
      recentDonations: recentDons,
      topDonors,
      registrationsByEvent: regByEvent,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── REGISTRATIONS ────────────────────────────────────────────
router.get('/registrations', requireAuth, async (req, res) => {
  const regs = await Registration.find().sort({ createdAt: -1 });
  res.json(regs);
});

router.delete('/registrations/:id', requireAuth, async (req, res) => {
  await Registration.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// ── DONATIONS ────────────────────────────────────────────────
router.get('/donations', requireAuth, async (req, res) => {
  const dons = await Donation.find().sort({ createdAt: -1 });
  res.json(dons);
});

// ── GALLERY UPLOAD ───────────────────────────────────────────
router.get('/gallery', requireAuth, async (req, res) => {
  const items = await Gallery.find().sort({ createdAt: -1 });
  res.json(items);
});

router.post('/gallery/upload', requireAuth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
    const { title, category, year } = req.body;
    const item = await Gallery.create({
      title: title || req.file.originalname,
      category: category || 'Cultural',
      year: year ? Number(year) : new Date().getFullYear(),
      imageUrl: '/uploads/' + req.file.filename,
      filename: req.file.filename,
      size: req.file.size,
      isPlaceholder: false,
    });
    res.status(201).json({ success: true, item });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/gallery/:id', requireAuth, async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    // Delete file from disk if real upload
    if (item.filename && !item.isPlaceholder) {
      const fp = path.join(uploadDir, item.filename);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
    await item.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── SPONSORS ─────────────────────────────────────────────────
router.get('/sponsors', requireAuth, async (req, res) => {
  const list = await Sponsor.find().sort({ order: 1 });
  res.json(list);
});

router.post('/sponsors', requireAuth, async (req, res) => {
  try {
    const s = await Sponsor.create(req.body);
    res.status(201).json({ success: true, sponsor: s });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/sponsors/:id', requireAuth, async (req, res) => {
  await Sponsor.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// Multer error handler (must come last on this router)
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err) {
    return res.status(400).json({ error: err.message });
  }
  next();
});

module.exports = router;
