/**
 * Bagdevi Sangha — Saraswati Puja Club
 * Full-stack backend (MongoDB edition)
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const connectDB = require('./config/db');
const apiRoutes   = require('./routes/api');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// ── Routes ───────────────────────────────────────────────────
app.use('/api', apiRoutes);
app.use('/api/admin', adminRoutes);

// Admin and donate pages
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'login.html'));
});
app.get('/admin/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'dashboard.html'));
});
app.get('/donate', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'donate.html'));
});

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// SPA fallback for everything else
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Boot ─────────────────────────────────────────────────────
(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log('');
    console.log('  🌼  Bagdevi Sangha server running');
    console.log(`  🌼  Site:      http://localhost:${PORT}`);
    console.log(`  🌼  Donate:    http://localhost:${PORT}/donate`);
    console.log(`  🌼  Admin:     http://localhost:${PORT}/admin`);
    console.log('');
  });
})();
