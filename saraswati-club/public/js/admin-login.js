/* ════════════════════════════════════════════════════════════
   ADMIN LOGIN
   ════════════════════════════════════════════════════════════ */

const form = document.getElementById('loginForm');
const feedback = document.getElementById('loginFeedback');

// If already logged in, jump to dashboard
if (localStorage.getItem('bs_token')) {
  window.location.href = '/admin/dashboard';
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(form);
  const payload = {
    username: fd.get('username'),
    password: fd.get('password'),
  };

  feedback.className = 'form__feedback';
  feedback.textContent = 'Signing in…';

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (res.ok && data.success && data.token) {
      localStorage.setItem('bs_token', data.token);
      localStorage.setItem('bs_user', data.username);
      feedback.className = 'form__feedback is-success';
      feedback.textContent = '✓ Welcome back. Redirecting…';
      setTimeout(() => { window.location.href = '/admin/dashboard'; }, 400);
    } else {
      feedback.className = 'form__feedback is-error';
      feedback.textContent = data.error || 'Invalid credentials. Try again.';
    }
  } catch (err) {
    feedback.className = 'form__feedback is-error';
    feedback.textContent = 'Could not reach the server. Is MongoDB running?';
  }
});
