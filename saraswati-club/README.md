# 🌼 Bagdevi Sangha — Saraswati Puja Club

A full-stack website celebrating the annual Bengali Saraswati Puja of the fictional **Bagdevi Sangha** club in Tollygunge, Kolkata (est. 1987). Features cultural & sports events, committee profiles, gallery, sponsor tiers, donations, and a full admin console.

Built with **Express · MongoDB · Vanilla JS** — runs entirely on your machine, no external services required (offline-friendly, works without a payment gateway).

---

## ✨ What's inside

### Public site
- 🪷 Hero with synthesised Saraswati illustration, animated stats (39 yrs · 12 events · 2,400 community)
- 📅 12 events (6 cultural, 6 sports) with tabs, dates, venues, descriptions
- 👥 Committee section with 8 members, color-coded avatars, Bengali names
- 🖼️ Gallery — both placeholder art **and real uploaded photos**
- 🤝 **Sponsor section** with 4 tiers (Patron · Gold · Silver · Friend)
- 💝 **Donate page** at `/donate` — 6 amount tiers + custom, success modal, receipt generation
- 📝 Event registration form

### Admin console (`/admin`)
- 🔐 JWT login
- 📊 Overview: 6 stat cards, recent registrations, recent donations, registrations-by-event bar chart, top donors leaderboard
- 📋 Registrations table with search + delete
- 💰 Donations table with search, receipts, tier chips
- 🖼️ **Photo upload** — drag & drop, preview, real file storage via multer
- 🤝 Sponsor management — add, view, delete with custom colours

### Design system
- **Aesthetic**: Editorial Festival — marigold + saffron + sindoor on cream
- **Fonts**: Yatra One (Bengali display), Cormorant Garamond (English serif), Hind Siliguri (body), JetBrains Mono (admin code)
- **All visuals synthesised** — SVG icons, gradient artwork, no external image dependencies
- **Animations**: hero reveals, count-up stats, floating goddess, marigold particles, scroll reveals

---

## 🚀 Setup

### 1. Prerequisites
- **Node.js** ≥ 18
- **MongoDB** running locally on `mongodb://localhost:27017` — **or** a MongoDB Atlas free-tier cluster (set `MONGO_URI` in `.env`)

### 2. Install
```bash
npm install
cp .env.example .env       # edit if you want custom credentials
```

### 3. Seed the database
```bash
npm run seed
```
This wipes and re-populates **events, members, gallery placeholders, sponsors**, and creates the **admin user**:
- **Username:** `admin`
- **Password:** `saraswati2026` (changeable in `.env`)

### 4. Run
```bash
npm start
```
Then open:
- 🌐 Site: http://localhost:3000
- 💝 Donate: http://localhost:3000/donate
- 🔐 Admin: http://localhost:3000/admin

---

## 📁 Structure

```
saraswati-club/
├── server.js              # Express bootstrap + route mounting
├── seed.js                # Populates MongoDB with starter data
├── package.json
├── .env.example
├── config/db.js           # Mongoose connection
├── models/                # Event · Member · Gallery · Sponsor · Registration · Donation · Admin
├── middleware/auth.js     # JWT sign + requireAuth
├── routes/
│   ├── api.js             # Public endpoints
│   └── admin.js           # Protected admin endpoints (incl. multer upload)
└── public/
    ├── index.html         # Main site
    ├── donate.html        # Donation page
    ├── admin/
    │   ├── login.html
    │   └── dashboard.html
    ├── css/               # styles.css · donate.css · admin.css
    ├── js/                # script.js · donate.js · admin-login.js · admin-dashboard.js
    ├── images/favicon.svg
    └── uploads/           # User-uploaded gallery photos land here
```

---

## 🔌 API

### Public
| Method | Endpoint | Returns |
|---|---|---|
| GET  | `/api/club`            | Club metadata |
| GET  | `/api/stats`           | Aggregate counts |
| GET  | `/api/events`          | All events (grouped cultural/sports) |
| GET  | `/api/events/:id`      | Single event |
| GET  | `/api/members`         | Committee list |
| GET  | `/api/gallery`         | Recent gallery items |
| GET  | `/api/sponsors`        | Sponsors grouped by tier |
| POST | `/api/register`        | Submit event registration |
| POST | `/api/donate`          | Submit donation |

### Admin (require `Authorization: Bearer <token>`)
| Method | Endpoint | Notes |
|---|---|---|
| POST   | `/api/admin/login`           | Returns `{ token, username }` |
| GET    | `/api/admin/dashboard`       | All stats + recent activity |
| GET    | `/api/admin/registrations`   | Full list |
| DELETE | `/api/admin/registrations/:id` | |
| GET    | `/api/admin/donations`       | Full list |
| GET    | `/api/admin/gallery`         | Full list |
| POST   | `/api/admin/gallery/upload`  | `multipart/form-data`; field `photo` |
| DELETE | `/api/admin/gallery/:id`     | |
| GET    | `/api/admin/sponsors`        | |
| POST   | `/api/admin/sponsors`        | JSON body |
| DELETE | `/api/admin/sponsors/:id`    | |

---

## 🧰 Donation tiers

Computed automatically from the amount when the donation is saved:

| Amount (₹)        | Tier        | Bengali label |
|-------------------|-------------|---------------|
| 11,001+           | Maecenas    | মুখ্য         |
| 5,001–11,000      | Patron      | পৃষ্ঠপোষক     |
| 2,501–5,000       | Benefactor  | দাতা          |
| 1,001–2,500       | Friend      | বন্ধু         |
| 1–1,000           | Supporter   | শুভ           |

Receipts auto-generate in the form `BS-{TIMESTAMP-BASE36}-{RAND3}`.

---

## 🚧 What's not included (intentionally)

- **Real payment gateway** — the donation form stores records in the database with `status: 'completed'` for demo purposes. In production, swap in Razorpay/Stripe and only mark `completed` after callback.
- **Email notifications** — receipts aren't emailed.
- **Multi-language toggle** — Bengali appears alongside English throughout but isn't switchable yet.

These are easy next steps — just say the word.

---

## 📜 License

MIT — make it your own. *যা দেবী সর্বভূতেষু বিদ্যারূপেণ সংস্থিতা* 🪷
