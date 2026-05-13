/* ════════════════════════════════════════════════════════════
   ADMIN DASHBOARD
   ════════════════════════════════════════════════════════════ */

const TOKEN = localStorage.getItem('bs_token');
const USER  = localStorage.getItem('bs_user') || 'admin';

// ── Auth gate ─────────────────────────────────────────────────
if (!TOKEN) {
  window.location.href = '/admin';
}

const authHeaders = () => ({
  'Authorization': `Bearer ${TOKEN}`,
  'Content-Type':  'application/json',
});

async function authFetch(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { ...(opts.headers || {}), 'Authorization': `Bearer ${TOKEN}` },
  });
  if (res.status === 401) {
    localStorage.removeItem('bs_token');
    localStorage.removeItem('bs_user');
    window.location.href = '/admin';
    return null;
  }
  return res;
}

// ── Helpers ──────────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
}

function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

function formatDate(d) {
  if (!d) return '—';
  const dt = new Date(d);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(d) {
  if (!d) return '—';
  const dt = new Date(d);
  return dt.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(s = '') {
  return String(s).replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[ch]));
}

const PALETTE = ['#B8312F', '#E8893B', '#C19A2B', '#7A4F2A', '#5C6E3D', '#8B1F1D'];
const colorFor = (i) => PALETTE[i % PALETTE.length];

// ── Header / user setup ─────────────────────────────────────
$('#userName').textContent = USER;
$('#userAvatar').textContent = USER[0].toUpperCase();

const todayEl = $('#todayDate');
const today = new Date();
todayEl.textContent = today.toLocaleDateString('en-IN', { weekday: 'short' })
  + ' · ' + today.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });

// Logout
$('#logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('bs_token');
  localStorage.removeItem('bs_user');
  window.location.href = '/admin';
});

// ── Tab routing ─────────────────────────────────────────────
function showView(name) {
  $$('.admin-view').forEach(v => v.classList.toggle('is-active', v.id === `view-${name}`));
  $$('.admin-side__link').forEach(l => l.classList.toggle('is-active', l.dataset.view === name));
  // Lazy-load per view
  if (name === 'registrations') loadRegistrations();
  if (name === 'donations')     loadDonations();
  if (name === 'gallery')       loadGallery();
  if (name === 'sponsors')      loadSponsors();
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-view]');
  if (!link) return;
  e.preventDefault();
  const view = link.dataset.view;
  history.replaceState(null, '', `#${view}`);
  showView(view);
});

// Honour hash on load
const initial = (location.hash || '#overview').slice(1);
if (['overview','registrations','donations','gallery','sponsors'].includes(initial)) {
  showView(initial);
}

// ── OVERVIEW ─────────────────────────────────────────────────
async function loadOverview() {
  const res = await authFetch('/api/admin/dashboard');
  if (!res) return;
  const data = await res.json();

  // Stat cards
  const stats = [
    { label: 'Registrations',  value: data.counts.registrations,            accent: '#B8312F' },
    { label: 'Donations',      value: data.counts.donations,                accent: '#E8893B', sub: `${inr(data.counts.donationTotal)} total` },
    { label: '₹ Total Raised', value: inr(data.counts.donationTotal),       accent: '#C19A2B' },
    { label: 'Events',         value: data.counts.events,                   accent: '#7A4F2A' },
    { label: 'Sponsors',       value: data.counts.sponsors,                 accent: '#5C6E3D' },
    { label: 'Gallery Photos', value: data.counts.gallery,                  accent: '#8B1F1D' },
  ];
  $('#adminStats').innerHTML = stats.map(s => `
    <div class="admin-stat" style="--accent:${s.accent}">
      <div class="admin-stat__label">${s.label}</div>
      <div class="admin-stat__value">${s.value}</div>
      ${s.sub ? `<div class="admin-stat__sub">${s.sub}</div>` : ''}
    </div>
  `).join('');

  // Recent registrations
  $('#recentRegs').innerHTML = data.recentRegistrations.length
    ? data.recentRegistrations.map((r, i) => `
      <div class="admin-row" style="--accent:${colorFor(i)}">
        <div class="admin-row__avatar">${initials(r.name)}</div>
        <div class="admin-row__main">
          <div class="admin-row__name">${escapeHtml(r.name)}</div>
          <div class="admin-row__meta">${escapeHtml(r.eventName || '—')} · ${formatDateTime(r.createdAt)}</div>
        </div>
      </div>
    `).join('')
    : '<div class="admin-empty">No registrations yet.</div>';

  // Recent donations
  $('#recentDons').innerHTML = data.recentDonations.length
    ? data.recentDonations.map((d, i) => `
      <div class="admin-row" style="--accent:${colorFor(i + 1)}">
        <div class="admin-row__avatar">${d.anonymous ? '?' : initials(d.name)}</div>
        <div class="admin-row__main">
          <div class="admin-row__name">${d.anonymous ? 'Anonymous donor' : escapeHtml(d.name)}</div>
          <div class="admin-row__meta">${escapeHtml(d.tier || '—')} · ${formatDateTime(d.createdAt)}</div>
        </div>
        <div class="admin-row__value">${inr(d.amount)}</div>
      </div>
    `).join('')
    : '<div class="admin-empty">No donations yet.</div>';

  // Registrations by event (bar chart)
  const max = Math.max(...data.registrationsByEvent.map(r => r.count), 1);
  $('#regsByEvent').innerHTML = data.registrationsByEvent.length
    ? data.registrationsByEvent.map(r => `
      <div class="admin-bar">
        <div class="admin-bar__head">
          <span class="admin-bar__name">${escapeHtml(r._id || 'Unknown')}</span>
          <span class="admin-bar__count">${r.count}</span>
        </div>
        <div class="admin-bar__track">
          <div class="admin-bar__fill" style="width:${(r.count / max * 100).toFixed(1)}%"></div>
        </div>
      </div>
    `).join('')
    : '<div class="admin-empty">No data yet — encourage signups!</div>';

  // Top donors
  $('#topDonors').innerHTML = data.topDonors.length
    ? data.topDonors.map((d, i) => `
      <div class="admin-row" style="--accent:${colorFor(i)}">
        <div class="admin-row__avatar">${initials(d.name)}</div>
        <div class="admin-row__main">
          <div class="admin-row__name">${escapeHtml(d.name)}</div>
          <div class="admin-row__meta"><span class="admin-row__chip">${escapeHtml(d.tier || '')}</span></div>
        </div>
        <div class="admin-row__value">${inr(d.amount)}</div>
      </div>
    `).join('')
    : '<div class="admin-empty">No donors listed yet.</div>';
}

// ── REGISTRATIONS ────────────────────────────────────────────
let regsCache = [];
async function loadRegistrations() {
  const res = await authFetch('/api/admin/registrations');
  if (!res) return;
  regsCache = await res.json();
  renderRegs(regsCache);
}

function renderRegs(rows) {
  const tbody = $('#regsTable tbody');
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="admin-empty">No registrations yet.</td></tr>';
    return;
  }
  tbody.innerHTML = rows.map((r, i) => `
    <tr>
      <td>
        <div class="table-cell-name">
          <div class="table-avatar" style="--accent:${colorFor(i)}; background:${colorFor(i)}">${initials(r.name)}</div>
          <span>${escapeHtml(r.name)}</span>
        </div>
      </td>
      <td>${escapeHtml(r.email)}</td>
      <td>${escapeHtml(r.phone || '—')}</td>
      <td>${escapeHtml(r.eventName || '—')}</td>
      <td class="table-date">${formatDateTime(r.createdAt)}</td>
      <td><button class="table-delete" data-del-reg="${r._id}">Delete</button></td>
    </tr>
  `).join('');
}

$('#regSearch').addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase().trim();
  if (!q) return renderRegs(regsCache);
  renderRegs(regsCache.filter(r =>
    [r.name, r.email, r.phone, r.eventName].some(v => (v || '').toLowerCase().includes(q))
  ));
});

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-del-reg]');
  if (!btn) return;
  if (!confirm('Delete this registration?')) return;
  await authFetch(`/api/admin/registrations/${btn.dataset.delReg}`, { method: 'DELETE' });
  loadRegistrations();
  loadOverview();
});

// ── DONATIONS ────────────────────────────────────────────────
let donsCache = [];
async function loadDonations() {
  const res = await authFetch('/api/admin/donations');
  if (!res) return;
  donsCache = await res.json();
  renderDons(donsCache);
}

function renderDons(rows) {
  const tbody = $('#donsTable tbody');
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="admin-empty">No donations yet.</td></tr>';
    return;
  }
  tbody.innerHTML = rows.map((d, i) => {
    const name = d.anonymous ? 'Anonymous' : escapeHtml(d.name);
    return `
      <tr>
        <td>
          <div class="table-cell-name">
            <div class="table-avatar" style="background:${colorFor(i)}">${d.anonymous ? '?' : initials(d.name)}</div>
            <span>${name}</span>
          </div>
        </td>
        <td>${escapeHtml(d.email)}</td>
        <td class="table-amount">${inr(d.amount)}</td>
        <td><span class="admin-row__chip">${escapeHtml(d.tier || '—')}</span></td>
        <td class="table-receipt">${escapeHtml(d.receipt || '')}</td>
        <td class="table-date">${formatDateTime(d.createdAt)}</td>
      </tr>
    `;
  }).join('');
}

$('#donSearch').addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase().trim();
  if (!q) return renderDons(donsCache);
  renderDons(donsCache.filter(d =>
    [d.name, d.email, d.receipt, d.tier].some(v => (v || '').toLowerCase().includes(q))
  ));
});

// ── GALLERY ──────────────────────────────────────────────────
const uploadForm = $('#uploadForm');
const uploadInput = $('#uploadInput');
const uploadDrop = $('#uploadDrop');
const uploadPreview = $('#uploadPreview');
const uploadPlaceholder = $('#uploadPlaceholder');
const uploadSubmit = $('#uploadSubmit');
const uploadFeedback = $('#uploadFeedback');

uploadDrop.addEventListener('click', () => uploadInput.click());
['dragenter', 'dragover'].forEach(ev => uploadDrop.addEventListener(ev, e => {
  e.preventDefault(); uploadDrop.classList.add('is-drag');
}));
['dragleave', 'drop'].forEach(ev => uploadDrop.addEventListener(ev, e => {
  e.preventDefault(); uploadDrop.classList.remove('is-drag');
}));
uploadDrop.addEventListener('drop', e => {
  if (e.dataTransfer?.files?.length) {
    uploadInput.files = e.dataTransfer.files;
    handleFile(uploadInput.files[0]);
  }
});
uploadInput.addEventListener('change', () => {
  if (uploadInput.files[0]) handleFile(uploadInput.files[0]);
});

function handleFile(file) {
  const reader = new FileReader();
  reader.onload = e => {
    uploadPreview.src = e.target.result;
    uploadPreview.classList.add('is-visible');
    uploadPlaceholder.style.display = 'none';
    uploadSubmit.disabled = false;
  };
  reader.readAsDataURL(file);
}

uploadForm.addEventListener('submit', async e => {
  e.preventDefault();
  if (!uploadInput.files[0]) return;

  const fd = new FormData(uploadForm);
  uploadFeedback.className = 'form__feedback';
  uploadFeedback.textContent = 'Uploading…';
  uploadSubmit.disabled = true;

  try {
    const res = await fetch('/api/admin/gallery/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${TOKEN}` },
      body: fd,
    });
    const data = await res.json();
    if (res.ok && data.success) {
      uploadFeedback.className = 'form__feedback is-success';
      uploadFeedback.textContent = '✓ Photo uploaded successfully.';
      uploadForm.reset();
      uploadPreview.classList.remove('is-visible');
      uploadPreview.src = '';
      uploadPlaceholder.style.display = '';
      loadGallery();
      loadOverview();
    } else {
      uploadFeedback.className = 'form__feedback is-error';
      uploadFeedback.textContent = data.error || 'Upload failed.';
      uploadSubmit.disabled = false;
    }
  } catch (err) {
    uploadFeedback.className = 'form__feedback is-error';
    uploadFeedback.textContent = 'Network error: ' + err.message;
    uploadSubmit.disabled = false;
  }
});

async function loadGallery() {
  const res = await authFetch('/api/admin/gallery');
  if (!res) return;
  const items = await res.json();
  const grid = $('#adminGallery');
  if (!items.length) {
    grid.innerHTML = '<div class="admin-empty">No photos yet. Upload the first one above.</div>';
    return;
  }
  grid.innerHTML = items.map(item => {
    const bg = item.isPlaceholder
      ? `linear-gradient(135deg, #F5C842, #E8893B)`
      : `url('${item.imageUrl}')`;
    return `
      <div class="admin-gallery__item">
        <div class="admin-gallery__img" style="background-image:${bg}"></div>
        <div class="admin-gallery__info">
          <div class="admin-gallery__title">${escapeHtml(item.title)}</div>
          <div class="admin-gallery__meta">${escapeHtml(item.category)} · ${item.year || ''}</div>
        </div>
        ${item.isPlaceholder ? `<span class="admin-gallery__placeholder">Placeholder</span>` : ''}
        <button class="admin-gallery__delete" data-del-gal="${item._id}" title="Delete">✕</button>
      </div>
    `;
  }).join('');
}

document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-del-gal]');
  if (!btn) return;
  if (!confirm('Delete this photo?')) return;
  await authFetch(`/api/admin/gallery/${btn.dataset.delGal}`, { method: 'DELETE' });
  loadGallery();
  loadOverview();
});

// ── SPONSORS ─────────────────────────────────────────────────
const sponsorForm = $('#sponsorForm');
const sponsorFeedback = $('#sponsorFeedback');

sponsorForm.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(sponsorForm);
  const payload = Object.fromEntries(fd.entries());

  sponsorFeedback.className = 'form__feedback';
  sponsorFeedback.textContent = 'Adding…';

  try {
    const res = await fetch('/api/admin/sponsors', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      sponsorFeedback.className = 'form__feedback is-success';
      sponsorFeedback.textContent = '✓ Sponsor added.';
      sponsorForm.reset();
      loadSponsors();
      loadOverview();
    } else {
      sponsorFeedback.className = 'form__feedback is-error';
      sponsorFeedback.textContent = data.error || 'Failed to add sponsor.';
    }
  } catch (err) {
    sponsorFeedback.className = 'form__feedback is-error';
    sponsorFeedback.textContent = 'Network error: ' + err.message;
  }
});

async function loadSponsors() {
  const res = await authFetch('/api/admin/sponsors');
  if (!res) return;
  const list = await res.json();
  const grid = $('#adminSponsors');
  if (!list.length) {
    grid.innerHTML = '<div class="admin-empty">No sponsors yet.</div>';
    return;
  }
  grid.innerHTML = list.map(s => `
    <div class="admin-sponsor-card" style="--accent:${s.color || '#B8312F'}">
      <div class="admin-sponsor-card__logo">${escapeHtml(s.logoText || initials(s.name))}</div>
      <div class="admin-sponsor-card__info">
        <div class="admin-sponsor-card__name">${escapeHtml(s.name)}</div>
        <div class="admin-sponsor-card__meta">${escapeHtml(s.category || '—')}</div>
        <div class="admin-sponsor-card__tier">${escapeHtml(s.tier)}</div>
      </div>
      <button class="admin-sponsor-card__delete" data-del-spon="${s._id}" title="Delete">✕</button>
    </div>
  `).join('');
}

document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-del-spon]');
  if (!btn) return;
  if (!confirm('Remove this sponsor?')) return;
  await authFetch(`/api/admin/sponsors/${btn.dataset.delSpon}`, { method: 'DELETE' });
  loadSponsors();
  loadOverview();
});

// ── Boot ─────────────────────────────────────────────────────
loadOverview();
