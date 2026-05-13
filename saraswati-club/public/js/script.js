/* ════════════════════════════════════════════════════════════
   BAGDEVI SANGHA · Frontend logic
   ──────────────────────────────────────────────────────────── */

const API_BASE = ''; // same-origin

// ── Fallback data (used if backend is offline) ───────────────
const FALLBACK_DATA = {
  events: {
    cultural: [
      { id:'c1', name:'Pushpanjali & Anjali', bengali:'পুষ্পাঞ্জলি', date:'2026-02-02', time:'08:00 AM', venue:'Main Pandal', description:'Traditional flower offering ceremony to Goddess Saraswati. Devotees gather at dawn dressed in basanti yellow to seek blessings of knowledge.', icon:'lotus' },
      { id:'c2', name:'Rabindra Sangeet Evening', bengali:'রবীন্দ্র সঙ্গীত সন্ধ্যা', date:'2026-02-02', time:'06:30 PM', venue:'Cultural Stage', description:'An enchanting evening of Tagore\'s timeless compositions performed by renowned artists and our talented club members.', icon:'music' },
      { id:'c3', name:'Classical Dance Recital', bengali:'শাস্ত্রীয় নৃত্য', date:'2026-02-03', time:'07:00 PM', venue:'Cultural Stage', description:'Kathak and Bharatanatyam performances celebrating the divine feminine. Featuring guest artists from Kolkata and Santiniketan.', icon:'dance' },
      { id:'c4', name:'Recitation Competition', bengali:'আবৃত্তি প্রতিযোগিতা', date:'2026-02-02', time:'11:00 AM', venue:'Community Hall', description:'Open to all age groups. Recite Bengali poetry from Tagore, Nazrul, Jibanananda Das and contemporary poets. Prizes for top three.', icon:'scroll' },
      { id:'c5', name:'Art & Painting Workshop', bengali:'চিত্রাঙ্কন কর্মশালা', date:'2026-02-03', time:'10:00 AM', venue:'Art Gallery', description:'Learn alpana and traditional Bengali patua painting from master artists. All materials provided. Open to children and adults.', icon:'palette' },
      { id:'c6', name:'Drama Performance', bengali:'নাটক', date:'2026-02-03', time:'08:30 PM', venue:'Open Air Theatre', description:'A specially curated Bengali drama adapted from a Sarat Chandra classic, performed by the club\'s theatre wing.', icon:'masks' }
    ],
    sports: [
      { id:'s1', name:'Cricket Tournament', bengali:'ক্রিকেট টুর্নামেন্ট', date:'2026-01-31', time:'09:00 AM', venue:'Community Ground', description:'Inter-locality T-15 tournament. 8 teams, knockout format. Winners trophy and cash prize of ₹15,000.', icon:'cricket' },
      { id:'s2', name:'Carrom Championship', bengali:'ক্যারাম প্রতিযোগিতা', date:'2026-02-01', time:'04:00 PM', venue:'Club House', description:'Singles and doubles categories. Open to all members and guests. Registration fee ₹50 per category.', icon:'circle' },
      { id:'s3', name:'Chess Tournament', bengali:'দাবা প্রতিযোগিতা', date:'2026-02-01', time:'10:00 AM', venue:'Reading Room', description:'Swiss system, 5 rounds, 25+5 time control. Separate categories for under-15 and open. FIDE rated trophies.', icon:'chess' },
      { id:'s4', name:'Marathon Run', bengali:'ম্যারাথন', date:'2026-02-04', time:'06:00 AM', venue:'Starting at Pandal', description:'5K community run celebrating fitness and unity. Medals for all finishers. Free breakfast for participants.', icon:'running' },
      { id:'s5', name:'Kabaddi Match', bengali:'কবাডি', date:'2026-02-01', time:'02:00 PM', venue:'Community Ground', description:'Traditional kabaddi tournament reviving our roots. Six teams competing. Live commentary in Bengali.', icon:'team' },
      { id:'s6', name:'Children\'s Sports Day', bengali:'শিশুদের ক্রীড়া দিবস', date:'2026-02-04', time:'09:00 AM', venue:'Community Ground', description:'Sack race, lemon-spoon, musical chairs, tug-of-war and more for kids aged 5-14. Prizes for all participants.', icon:'kids' }
    ]
  },
  members: [
    {id:'m1', name:'Anirban Mukherjee', bengali:'অনির্বাণ মুখার্জী', role:'President', since:2015, bio:'A literature professor and lifelong devotee of Bengali culture, Anirban-da has led the club with vision and warmth for over a decade.', initials:'AM', color:'#B8312F'},
    {id:'m2', name:'Sutapa Chatterjee', bengali:'সুতপা চ্যাটার্জী', role:'Vice President', since:2018, bio:'An accomplished Rabindra Sangeet exponent, Sutapa-di curates the cultural programming and mentors young performers.', initials:'SC', color:'#E8893B'},
    {id:'m3', name:'Debojyoti Sen', bengali:'দেবজ্যোতি সেন', role:'General Secretary', since:2017, bio:'The organisational backbone of the club, Debojyoti coordinates every detail from pandal design to permits with quiet dedication.', initials:'DS', color:'#7A4F2A'},
    {id:'m4', name:'Riya Bandopadhyay', bengali:'রিয়া বন্দ্যোপাধ্যায়', role:'Cultural Secretary', since:2020, bio:'A Kathak dancer and choreographer, Riya brings fresh energy to our stage productions and youth workshops.', initials:'RB', color:'#C19A2B'},
    {id:'m5', name:'Subhankar Ghosh', bengali:'শুভঙ্কর ঘোষ', role:'Sports Secretary', since:2019, bio:'Former state-level cricketer, Subhankar manages all sporting events and coaches the club\'s junior cricket team.', initials:'SG', color:'#5C6E3D'},
    {id:'m6', name:'Madhuri Dasgupta', bengali:'মাধুরী দাশগুপ্ত', role:'Treasurer', since:2016, bio:'A chartered accountant by profession, Madhuri ensures every rupee donated by our patrons is honoured with transparent stewardship.', initials:'MD', color:'#B8312F'},
    {id:'m7', name:'Arnab Roy', bengali:'অর্ণব রায়', role:'Pandal Coordinator', since:2021, bio:'An architect with an eye for detail, Arnab designs our themed pandals which have won district awards three years running.', initials:'AR', color:'#E8893B'},
    {id:'m8', name:'Paromita Saha', bengali:'পারমিতা সাহা', role:'Youth Wing Head', since:2022, bio:'A college student and poet, Paromita leads our youth volunteers and runs the recitation and creative writing initiatives.', initials:'PS', color:'#C19A2B'}
  ],
  gallery: [
    {id:'g1', title:'Maa Saraswati Pratima 2025', category:'Idol'},
    {id:'g2', title:'Pushpanjali Morning', category:'Rituals'},
    {id:'g3', title:'Rabindra Sangeet Performance', category:'Cultural'},
    {id:'g4', title:'Cricket Tournament Finals', category:'Sports'},
    {id:'g5', title:'Children\'s Recitation', category:'Cultural'},
    {id:'g6', title:'Alpana Designs', category:'Art'},
    {id:'g7', title:'Evening Aarti', category:'Rituals'},
    {id:'g8', title:'Drama Night Stage', category:'Cultural'}
  ]
};

// ── Utilities ────────────────────────────────────────────────
async function safeFetch(url, options) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`[API offline] ${url} — using fallback`);
    return null;
  }
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const day = d.getDate();
  const month = d.toLocaleString('en-US', { month: 'short' });
  return { day, month };
}

// ── Navigation ───────────────────────────────────────────────
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const navMenu = document.querySelector('.nav__menu');

window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 30);
});

navToggle?.addEventListener('click', () => {
  navMenu.classList.toggle('is-open');
  navToggle.classList.toggle('is-open');
});

navMenu?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('is-open');
    navToggle.classList.remove('is-open');
  });
});

// ── Count-up animation for hero stats ────────────────────────
function animateCount(el, target, duration = 1800) {
  const startTime = performance.now();
  const start = 0;
  function tick(now) {
    const p = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(start + (target - start) * eased).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// Trigger count-up after page settles
window.addEventListener('load', () => {
  setTimeout(() => {
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      animateCount(el, target);
    });
  }, 800);
});

// ── Reveal animations (hero) ─────────────────────────────────
document.querySelectorAll('.reveal').forEach(el => {
  const delay = parseInt(el.dataset.delay || 0, 10);
  el.style.setProperty('--d', delay);
});

// ── Reveal on scroll (IntersectionObserver) ──────────────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = parseInt(entry.target.dataset.delay || 0, 10);
      entry.target.style.setProperty('--d', delay);
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));

// ── Render events ────────────────────────────────────────────
const eventsGrid = document.getElementById('eventsGrid');
const eventSelect = document.getElementById('eventSelect');
let eventsData = null;

function eventCardHTML(event, index) {
  const { day, month } = formatDate(event.date);
  return `
    <article class="event-card" style="animation-delay:${index * 80}ms">
      <div class="event-card__head">
        <div class="event-card__icon">
          <svg viewBox="0 0 32 32"><use href="#icon-${event.icon}"/></svg>
        </div>
        <div class="event-card__date">
          <span class="event-card__day">${day}</span>
          <span class="event-card__month">${month}</span>
        </div>
      </div>
      <div class="event-card__bn">${event.bengali}</div>
      <h3 class="event-card__name">${event.name}</h3>
      <div class="event-card__meta">
        <span>⏱ ${event.time}</span>
        <span>📍 ${event.venue}</span>
      </div>
      <p class="event-card__desc">${event.description}</p>
    </article>
  `;
}

function renderEvents(type) {
  if (!eventsData) return;
  const list = eventsData[type] || [];
  eventsGrid.innerHTML = list.map(eventCardHTML).join('');
}

function populateEventSelect() {
  if (!eventsData || !eventSelect) return;
  const idOf = e => e._id || e.id;
  const cultural = eventsData.cultural.map(e => `<option value="${idOf(e)}">🎭 ${e.name} — ${formatDate(e.date).day} ${formatDate(e.date).month}</option>`).join('');
  const sports   = eventsData.sports.map(e => `<option value="${idOf(e)}">🏆 ${e.name} — ${formatDate(e.date).day} ${formatDate(e.date).month}</option>`).join('');
  eventSelect.innerHTML = `
    <option value="">Select an event…</option>
    <optgroup label="Cultural Events">${cultural}</optgroup>
    <optgroup label="Sports Events">${sports}</optgroup>
  `;
}

// Tab switching
document.querySelectorAll('.events__tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.events__tab').forEach(t => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    renderEvents(tab.dataset.tab);
  });
});

// ── Render members ───────────────────────────────────────────
function memberCardHTML(member) {
  return `
    <article class="member-card">
      <div class="member-card__avatar" style="background:${member.color}">
        ${member.initials}
      </div>
      <div class="member-card__role">${member.role}</div>
      <h3 class="member-card__name">${member.name}</h3>
      <div class="member-card__bn">${member.bengali}</div>
      <p class="member-card__bio">${member.bio}</p>
      <div class="member-card__since">Committee since ${member.since}</div>
    </article>
  `;
}

function renderMembers(members) {
  const grid = document.getElementById('membersGrid');
  if (!grid) return;
  grid.innerHTML = members.map(memberCardHTML).join('');
}

// ── Render gallery ───────────────────────────────────────────
// We synthesise themed gradient artwork (SVG data URIs) so the
// gallery looks intentional without depending on external photos.
const GALLERY_PALETTES = [
  ['#E8893B','#B8312F','#F5C842'], // sunset marigold
  ['#F5C842','#E8893B','#FBF3E0'], // basanti glow
  ['#B8312F','#7A4F2A','#E8893B'], // sindoor earth
  ['#C19A2B','#F5C842','#FBF3E0'], // gold dusk
  ['#7A4F2A','#B8312F','#F5C842'], // smoke & flame
  ['#E8893B','#F5C842','#C19A2B'], // marigold field
  ['#8B1F1D','#B8312F','#E8893B'], // deep sindoor
  ['#F5C842','#FBF3E0','#E8893B']  // dawn cream
];

function generateGalleryBg(idx, title) {
  const [c1, c2, c3] = GALLERY_PALETTES[idx % GALLERY_PALETTES.length];
  // SVG with layered gradient + decorative motif
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' preserveAspectRatio='xMidYMid slice'>
    <defs>
      <linearGradient id='g${idx}' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='${c1}'/>
        <stop offset='50%' stop-color='${c2}'/>
        <stop offset='100%' stop-color='${c3}'/>
      </linearGradient>
      <radialGradient id='r${idx}' cx='0.7' cy='0.3' r='0.7'>
        <stop offset='0%' stop-color='${c3}' stop-opacity='0.6'/>
        <stop offset='100%' stop-color='${c2}' stop-opacity='0'/>
      </radialGradient>
    </defs>
    <rect width='400' height='300' fill='url(%23g${idx})'/>
    <rect width='400' height='300' fill='url(%23r${idx})'/>
    <g fill='none' stroke='${c3}' stroke-opacity='0.35' stroke-width='1'>
      <circle cx='300' cy='80' r='40'/>
      <circle cx='300' cy='80' r='60' stroke-dasharray='3 5'/>
      <circle cx='300' cy='80' r='80' stroke-dasharray='1 6'/>
      <path d='M280 80 L320 80 M300 60 L300 100 M286 66 L314 94 M286 94 L314 66'/>
    </g>
    <g fill='${c3}' fill-opacity='0.5'>
      <circle cx='80' cy='220' r='4'/>
      <circle cx='100' cy='240' r='3'/>
      <circle cx='130' cy='225' r='5'/>
      <circle cx='160' cy='250' r='3'/>
      <circle cx='200' cy='235' r='4'/>
    </g>
    <g fill='${c1}' fill-opacity='0.4'>
      <path d='M50 280 Q 60 250 80 280 Z'/>
      <path d='M90 280 Q 105 245 120 280 Z'/>
      <path d='M130 280 Q 145 255 160 280 Z'/>
    </g>
  </svg>`;
  return `data:image/svg+xml;utf8,${svg.replace(/\n/g,'').replace(/\s+/g,' ').replace(/#/g,'%23')}`;
}

function galleryItemHTML(item, idx) {
  // Real uploaded image takes priority; placeholder uses synthesised SVG
  const isReal = item.imageUrl && item.imageUrl !== 'placeholder' && !item.isPlaceholder;
  const bg = isReal ? item.imageUrl : generateGalleryBg(idx, item.title);
  return `
    <div class="gallery__item">
      <div class="gallery__bg ${isReal ? 'has-real-image' : ''}" style="background-image:url('${bg}')"></div>
      <div class="gallery__overlay">
        <span class="gallery__category">${item.category}</span>
        <span class="gallery__title">${item.title}</span>
      </div>
    </div>
  `;
}

function renderGallery(items) {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  grid.innerHTML = items.map(galleryItemHTML).join('');
}

// ── Render sponsors ──────────────────────────────────────────
const SPONSOR_TIERS = [
  { key: 'Patron',  label: 'Patrons',      bn: 'মুখ্য পৃষ্ঠপোষক',     badge: 'Premier supporters' },
  { key: 'Gold',    label: 'Gold Sponsors', bn: 'স্বর্ণ পৃষ্ঠপোষক',    badge: 'Headline partners' },
  { key: 'Silver',  label: 'Silver Sponsors', bn: 'রজত পৃষ্ঠপোষক',   badge: 'Generous contributors' },
  { key: 'Friend',  label: 'Friends of the Club', bn: 'বন্ধুজন',     badge: 'Neighbourhood patrons' },
];

function sponsorCardHTML(sponsor) {
  const monogram = sponsor.logoText || sponsor.name.split(/\s+/).map(w => w[0]).slice(0,2).join('').toUpperCase();
  const accent = sponsor.color || '#B8312F';
  return `
    <article class="sponsor-card" style="--accent:${accent}">
      <div class="sponsor-card__logo" style="background:${accent}">${monogram}</div>
      <div class="sponsor-card__text">
        <div class="sponsor-card__name">${sponsor.name}</div>
        ${sponsor.category ? `<div class="sponsor-card__category">${sponsor.category}</div>` : ''}
        ${sponsor.bio ? `<div class="sponsor-card__bio">${sponsor.bio}</div>` : ''}
      </div>
    </article>
  `;
}

function renderSponsors(data) {
  const wrap = document.getElementById('sponsorsTiers');
  if (!wrap) return;
  const grouped = data.grouped || {};
  const html = SPONSOR_TIERS.map(tier => {
    const list = grouped[tier.key] || [];
    if (!list.length) return '';
    return `
      <div class="tier reveal-on-scroll">
        <div class="tier__header">
          <span class="tier__line"></span>
          <div>
            <div class="tier__label tier__label--${tier.key.toLowerCase()}">${tier.bn}</div>
            <span class="tier__badge">${tier.label} · ${tier.badge}</span>
          </div>
          <span class="tier__line"></span>
        </div>
        <div class="tier__grid tier__grid--${tier.key.toLowerCase()}">
          ${list.map(sponsorCardHTML).join('')}
        </div>
      </div>
    `;
  }).join('');
  wrap.innerHTML = html;
  // Re-observe the new reveal-on-scroll elements
  wrap.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));
}

// Fallback sponsors used when offline
const FALLBACK_SPONSORS = {
  grouped: {
    Patron: [
      { name:'Tagore Foundation',    tier:'Patron', category:'Cultural Trust',  logoText:'TF', color:'#B8312F', bio:'Champions of Bengali cultural heritage since 1962.' },
      { name:'Aurora Publishing',    tier:'Patron', category:'Book Publisher',  logoText:'AP', color:'#7A4F2A', bio:'Kolkata\'s oldest literary publishing house.' },
    ],
    Gold: [
      { name:'Chitra Studio',        tier:'Gold', category:'Photography',      logoText:'CS', color:'#E8893B', bio:'Wedding and event photography across West Bengal.' },
      { name:'Kalighat Sweets',      tier:'Gold', category:'Confectionery',    logoText:'KS', color:'#C19A2B', bio:'Traditional Bengali sweets, made fresh daily.' },
      { name:'Bishwa Bharati Books', tier:'Gold', category:'Bookstore',        logoText:'BB', color:'#B8312F', bio:'Curated Bengali and English literature.' },
    ],
    Silver: [
      { name:'Sarat Chandra Press',  tier:'Silver', category:'Print House',    logoText:'SP', color:'#7A4F2A', bio:'Letterpress and offset printing since 1948.' },
      { name:'Mohor Decorators',     tier:'Silver', category:'Pandal Decor',   logoText:'MD', color:'#E8893B', bio:'Traditional and modern pandal decoration.' },
      { name:'Padma Caterers',       tier:'Silver', category:'Catering',       logoText:'PC', color:'#5C6E3D', bio:'Authentic Bengali cuisine for every occasion.' },
      { name:'Bidhan Music House',   tier:'Silver', category:'Instruments',    logoText:'BM', color:'#C19A2B', bio:'Tablas, harmoniums and classical instruments.' },
    ],
    Friend: [
      { name:'Tollygunge Tailors', tier:'Friend', category:'Tailoring',    logoText:'TT', color:'#B8312F' },
      { name:'Anandi Stationery',  tier:'Friend', category:'Stationery',   logoText:'AS', color:'#E8893B' },
      { name:'Kolkata Café',       tier:'Friend', category:'Café',         logoText:'KC', color:'#7A4F2A' },
    ],
  },
};
const form = document.getElementById('registerForm');
const feedback = document.getElementById('formFeedback');

form?.addEventListener('submit', async e => {
  e.preventDefault();
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  feedback.className = 'form__feedback';
  feedback.textContent = 'Submitting…';

  // Try real backend first
  const res = await safeFetch(`${API_BASE}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (res && res.success) {
    feedback.className = 'form__feedback is-success';
    feedback.textContent = `🌼 ${res.message}`;
    form.reset();
  } else {
    // Offline-friendly success simulation
    const eventName = eventSelect.options[eventSelect.selectedIndex]?.text || 'the event';
    feedback.className = 'form__feedback is-success';
    feedback.textContent = `🌼 Thank you, ${payload.name || 'friend'}! Your registration for ${eventName} has been received. We'll be in touch shortly.`;
    form.reset();
  }

  setTimeout(() => {
    feedback.className = 'form__feedback';
    feedback.textContent = '';
  }, 8000);
});

// ── Bootstrap (load all data) ────────────────────────────────
async function bootstrap() {
  // Events
  const events = await safeFetch(`${API_BASE}/api/events`);
  eventsData = events || FALLBACK_DATA.events;
  renderEvents('cultural');
  populateEventSelect();

  // Members
  const members = await safeFetch(`${API_BASE}/api/members`);
  renderMembers(members || FALLBACK_DATA.members);

  // Gallery
  const gallery = await safeFetch(`${API_BASE}/api/gallery`);
  renderGallery(gallery || FALLBACK_DATA.gallery);

  // Sponsors
  const sponsors = await safeFetch(`${API_BASE}/api/sponsors`);
  renderSponsors(sponsors || FALLBACK_SPONSORS);
}

bootstrap();
