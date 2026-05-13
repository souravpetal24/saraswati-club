/* ════════════════════════════════════════════════════════════
   DONATE PAGE · interactions
   ════════════════════════════════════════════════════════════ */

const tiers = document.querySelectorAll('.donate-tier');
const customWrap = document.getElementById('donateAmountWrap');
const customInput = document.getElementById('customAmount');
const summary = document.getElementById('donateSummaryAmount');
const submitBtn = document.getElementById('donateSubmit');
const form = document.getElementById('donateForm');
const feedback = document.getElementById('donateFeedback');
const modal = document.getElementById('donateModal');
const modalMessage = document.getElementById('donateModalMessage');
const modalReceipt = document.getElementById('donateModalReceipt');
const modalClose = document.getElementById('donateModalClose');

let selectedAmount = 0;
let isCustom = false;

// ── Tier selection ───────────────────────────────────────────
function setTier(tier) {
  tiers.forEach(t => t.classList.remove('is-active'));
  tier.classList.add('is-active');

  const amt = tier.dataset.amount;
  if (amt === 'custom') {
    isCustom = true;
    customWrap.style.display = 'block';
    selectedAmount = parseInt(customInput.value || '0', 10);
  } else {
    isCustom = false;
    customWrap.style.display = 'none';
    selectedAmount = parseInt(amt, 10);
  }
  updateSummary();
}

tiers.forEach(tier => tier.addEventListener('click', () => setTier(tier)));

customInput.addEventListener('input', () => {
  if (!isCustom) return;
  selectedAmount = parseInt(customInput.value || '0', 10);
  updateSummary();
});

function updateSummary() {
  summary.textContent = `₹${selectedAmount.toLocaleString('en-IN')}`;
  submitBtn.disabled = !(selectedAmount > 0);
}

// ── Form submission ─────────────────────────────────────────
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!selectedAmount) return;

  const formData = new FormData(form);
  const payload = {
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone') || '',
    amount: selectedAmount,
    message: formData.get('message') || '',
    anonymous: formData.get('anonymous') === 'on',
  };

  feedback.className = 'form__feedback';
  feedback.textContent = 'Processing your donation…';
  submitBtn.disabled = true;

  try {
    const res = await fetch('/api/donate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (res.ok && data.success) {
      // Show success modal
      modalMessage.textContent = data.message || `Your contribution of ₹${payload.amount.toLocaleString('en-IN')} has been received.`;
      modalReceipt.textContent = data.donation?.receipt || 'BS-DEMO-' + Date.now().toString(36).toUpperCase();
      modal.classList.add('is-open');
      form.reset();
      tiers.forEach(t => t.classList.remove('is-active'));
      selectedAmount = 0;
      customWrap.style.display = 'none';
      updateSummary();
      feedback.textContent = '';
    } else {
      feedback.className = 'form__feedback is-error';
      feedback.textContent = data.error || 'Something went wrong. Please try again.';
      submitBtn.disabled = false;
    }
  } catch (err) {
    // Offline-friendly: show success anyway for demo
    modalMessage.textContent = `Your contribution of ₹${payload.amount.toLocaleString('en-IN')} has been received. (Demo mode — backend offline)`;
    modalReceipt.textContent = 'BS-DEMO-' + Date.now().toString(36).toUpperCase();
    modal.classList.add('is-open');
    form.reset();
    tiers.forEach(t => t.classList.remove('is-active'));
    selectedAmount = 0;
    customWrap.style.display = 'none';
    updateSummary();
    feedback.textContent = '';
  }
});

// ── Modal close ─────────────────────────────────────────────
function closeModal() { modal.classList.remove('is-open'); }
modalClose.addEventListener('click', closeModal);
modal.querySelector('.donate-modal__backdrop').addEventListener('click', closeModal);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
});
