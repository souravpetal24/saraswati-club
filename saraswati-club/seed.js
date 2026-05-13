/**
 * Seed script — populates MongoDB with initial data.
 * Run with:  npm run seed
 *
 * Safe to re-run: it will WIPE collections first.
 */
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');

const Event   = require('./models/Event');
const Member  = require('./models/Member');
const Gallery = require('./models/Gallery');
const Sponsor = require('./models/Sponsor');
const Admin   = require('./models/Admin');

const events = [
  // Cultural
  { slug:'pushpanjali',     name:'Pushpanjali & Anjali',       bengali:'পুষ্পাঞ্জলি',          type:'cultural', date:'2026-02-02T08:00:00Z', time:'08:00 AM', venue:'Main Pandal',     icon:'lotus',    description:'Traditional flower offering ceremony to Goddess Saraswati. Devotees gather at dawn dressed in basanti yellow to seek blessings of knowledge.' },
  { slug:'rabindra-sangeet', name:'Rabindra Sangeet Evening',   bengali:'রবীন্দ্র সঙ্গীত সন্ধ্যা', type:'cultural', date:'2026-02-02T18:30:00Z', time:'06:30 PM', venue:'Cultural Stage',  icon:'music',    description:'An enchanting evening of Tagore\'s timeless compositions performed by renowned artists and our talented club members.' },
  { slug:'classical-dance', name:'Classical Dance Recital',    bengali:'শাস্ত্রীয় নৃত্য',       type:'cultural', date:'2026-02-03T19:00:00Z', time:'07:00 PM', venue:'Cultural Stage',  icon:'dance',    description:'Kathak and Bharatanatyam performances celebrating the divine feminine. Featuring guest artists from Kolkata and Santiniketan.' },
  { slug:'recitation',      name:'Recitation Competition',     bengali:'আবৃত্তি প্রতিযোগিতা',   type:'cultural', date:'2026-02-02T11:00:00Z', time:'11:00 AM', venue:'Community Hall',  icon:'scroll',   description:'Open to all age groups. Recite Bengali poetry from Tagore, Nazrul, Jibanananda Das and contemporary poets. Prizes for top three.' },
  { slug:'art-workshop',    name:'Art & Painting Workshop',    bengali:'চিত্রাঙ্কন কর্মশালা',    type:'cultural', date:'2026-02-03T10:00:00Z', time:'10:00 AM', venue:'Art Gallery',     icon:'palette',  description:'Learn alpana and traditional Bengali patua painting from master artists. All materials provided. Open to children and adults.' },
  { slug:'drama',           name:'Drama Performance',          bengali:'নাটক',                  type:'cultural', date:'2026-02-03T20:30:00Z', time:'08:30 PM', venue:'Open Air Theatre', icon:'masks',    description:'A specially curated Bengali drama adapted from a Sarat Chandra classic, performed by the club\'s theatre wing.' },
  // Sports
  { slug:'cricket',         name:'Cricket Tournament',         bengali:'ক্রিকেট টুর্নামেন্ট',     type:'sports',   date:'2026-01-31T09:00:00Z', time:'09:00 AM', venue:'Community Ground', icon:'cricket', description:'Inter-locality T-15 tournament. 8 teams, knockout format. Winners trophy and cash prize of ₹15,000.' },
  { slug:'carrom',          name:'Carrom Championship',        bengali:'ক্যারাম প্রতিযোগিতা',    type:'sports',   date:'2026-02-01T16:00:00Z', time:'04:00 PM', venue:'Club House',       icon:'circle',  description:'Singles and doubles categories. Open to all members and guests. Registration fee ₹50 per category.' },
  { slug:'chess',           name:'Chess Tournament',           bengali:'দাবা প্রতিযোগিতা',       type:'sports',   date:'2026-02-01T10:00:00Z', time:'10:00 AM', venue:'Reading Room',     icon:'chess',   description:'Swiss system, 5 rounds, 25+5 time control. Separate categories for under-15 and open. FIDE rated trophies.' },
  { slug:'marathon',        name:'Marathon Run',               bengali:'ম্যারাথন',               type:'sports',   date:'2026-02-04T06:00:00Z', time:'06:00 AM', venue:'Starting at Pandal', icon:'running', description:'5K community run celebrating fitness and unity. Medals for all finishers. Free breakfast for participants.' },
  { slug:'kabaddi',         name:'Kabaddi Match',              bengali:'কবাডি',                 type:'sports',   date:'2026-02-01T14:00:00Z', time:'02:00 PM', venue:'Community Ground', icon:'team',    description:'Traditional kabaddi tournament reviving our roots. Six teams competing. Live commentary in Bengali.' },
  { slug:'kids-sports',     name:'Children\'s Sports Day',     bengali:'শিশুদের ক্রীড়া দিবস',    type:'sports',   date:'2026-02-04T09:00:00Z', time:'09:00 AM', venue:'Community Ground', icon:'kids',    description:'Sack race, lemon-spoon, musical chairs, tug-of-war and more for kids aged 5-14. Prizes for all participants.' },
];

const members = [
  { name:'Anirban Mukherjee',   bengali:'অনির্বাণ মুখার্জী',  role:'President',           since:2015, initials:'AM', color:'#B8312F', order:1, bio:'A literature professor and lifelong devotee of Bengali culture, Anirban-da has led the club with vision and warmth for over a decade.' },
  { name:'Sutapa Chatterjee',   bengali:'সুতপা চ্যাটার্জী',   role:'Vice President',      since:2018, initials:'SC', color:'#E8893B', order:2, bio:'An accomplished Rabindra Sangeet exponent, Sutapa-di curates the cultural programming and mentors young performers.' },
  { name:'Debojyoti Sen',       bengali:'দেবজ্যোতি সেন',      role:'General Secretary',   since:2017, initials:'DS', color:'#7A4F2A', order:3, bio:'The organisational backbone of the club, Debojyoti coordinates every detail from pandal design to permits with quiet dedication.' },
  { name:'Riya Bandopadhyay',   bengali:'রিয়া বন্দ্যোপাধ্যায়', role:'Cultural Secretary',  since:2020, initials:'RB', color:'#C19A2B', order:4, bio:'A Kathak dancer and choreographer, Riya brings fresh energy to our stage productions and youth workshops.' },
  { name:'Subhankar Ghosh',     bengali:'শুভঙ্কর ঘোষ',         role:'Sports Secretary',    since:2019, initials:'SG', color:'#5C6E3D', order:5, bio:'Former state-level cricketer, Subhankar manages all sporting events and coaches the club\'s junior cricket team.' },
  { name:'Madhuri Dasgupta',    bengali:'মাধুরী দাশগুপ্ত',     role:'Treasurer',           since:2016, initials:'MD', color:'#B8312F', order:6, bio:'A chartered accountant by profession, Madhuri ensures every rupee donated by our patrons is honoured with transparent stewardship.' },
  { name:'Arnab Roy',           bengali:'অর্ণব রায়',           role:'Pandal Coordinator',  since:2021, initials:'AR', color:'#E8893B', order:7, bio:'An architect with an eye for detail, Arnab designs our themed pandals which have won district awards three years running.' },
  { name:'Paromita Saha',       bengali:'পারমিতা সাহা',        role:'Youth Wing Head',     since:2022, initials:'PS', color:'#C19A2B', order:8, bio:'A college student and poet, Paromita leads our youth volunteers and runs the recitation and creative writing initiatives.' },
];

const galleryItems = [
  { title:'Maa Saraswati Pratima 2025',  category:'Idol',      imageUrl:'placeholder', isPlaceholder:true },
  { title:'Pushpanjali Morning',         category:'Rituals',   imageUrl:'placeholder', isPlaceholder:true },
  { title:'Rabindra Sangeet Performance', category:'Cultural', imageUrl:'placeholder', isPlaceholder:true },
  { title:'Cricket Tournament Finals',   category:'Sports',    imageUrl:'placeholder', isPlaceholder:true },
  { title:'Children\'s Recitation',      category:'Cultural',  imageUrl:'placeholder', isPlaceholder:true },
  { title:'Alpana Designs',              category:'Art',       imageUrl:'placeholder', isPlaceholder:true },
  { title:'Evening Aarti',               category:'Rituals',   imageUrl:'placeholder', isPlaceholder:true },
  { title:'Drama Night Stage',           category:'Cultural',  imageUrl:'placeholder', isPlaceholder:true },
];

const sponsors = [
  { name:'Tagore Foundation',     tier:'Patron', category:'Cultural Trust',    logoText:'TF', color:'#B8312F', order:1, bio:'Champions of Bengali cultural heritage since 1962.' },
  { name:'Aurora Publishing',     tier:'Patron', category:'Book Publisher',    logoText:'AP', color:'#7A4F2A', order:2, bio:'Kolkata\'s oldest literary publishing house.' },
  { name:'Chitra Studio',         tier:'Gold',   category:'Photography',       logoText:'CS', color:'#E8893B', order:3, bio:'Wedding and event photography across West Bengal.' },
  { name:'Kalighat Sweets',       tier:'Gold',   category:'Confectionery',     logoText:'KS', color:'#C19A2B', order:4, bio:'Traditional Bengali sweets, made fresh daily.' },
  { name:'Bishwa Bharati Books',  tier:'Gold',   category:'Bookstore',         logoText:'BB', color:'#B8312F', order:5, bio:'Curated Bengali and English literature.' },
  { name:'Sarat Chandra Press',   tier:'Silver', category:'Print House',       logoText:'SP', color:'#7A4F2A', order:6, bio:'Letterpress and offset printing since 1948.' },
  { name:'Mohor Decorators',      tier:'Silver', category:'Pandal Decor',      logoText:'MD', color:'#E8893B', order:7, bio:'Traditional and modern pandal decoration.' },
  { name:'Padma Caterers',        tier:'Silver', category:'Catering',          logoText:'PC', color:'#5C6E3D', order:8, bio:'Authentic Bengali cuisine for every occasion.' },
  { name:'Bidhan Music House',    tier:'Silver', category:'Instruments',       logoText:'BM', color:'#C19A2B', order:9, bio:'Tablas, harmoniums and classical instruments.' },
  { name:'Tollygunge Tailors',    tier:'Friend', category:'Tailoring',         logoText:'TT', color:'#B8312F', order:10, bio:'Custom dhotis, panjabis and sarees.' },
  { name:'Anandi Stationery',     tier:'Friend', category:'Stationery',        logoText:'AS', color:'#E8893B', order:11, bio:'School and office supplies, neighbourhood favourite.' },
  { name:'Kolkata Café',          tier:'Friend', category:'Café',              logoText:'KC', color:'#7A4F2A', order:12, bio:'Coffee, addas, and warmth.' },
];

async function seed() {
  await connectDB();
  console.log('  🌱  Seeding database...\n');

  // Wipe existing
  await Promise.all([
    Event.deleteMany({}),
    Member.deleteMany({}),
    Gallery.deleteMany({}),
    Sponsor.deleteMany({}),
  ]);

  await Event.insertMany(events);
  console.log(`     ✓ Events:   ${events.length}`);

  await Member.insertMany(members);
  console.log(`     ✓ Members:  ${members.length}`);

  await Gallery.insertMany(galleryItems);
  console.log(`     ✓ Gallery:  ${galleryItems.length} placeholders`);

  await Sponsor.insertMany(sponsors);
  console.log(`     ✓ Sponsors: ${sponsors.length}`);

  // Admin user (only create if absent)
  const username = (process.env.ADMIN_USERNAME || 'admin').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'saraswati2026';
  const existing = await Admin.findOne({ username });
  if (!existing) {
    const passwordHash = await Admin.hashPassword(password);
    await Admin.create({ username, passwordHash });
    console.log(`     ✓ Admin:    created (username: ${username})`);
  } else {
    console.log(`     · Admin:    already exists (${username})`);
  }

  console.log('\n  🌼  Done!\n');
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('  ✗ Seed failed:', err);
  process.exit(1);
});
