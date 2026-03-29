// ── Config ──────────────────────────────────────────────────────────────────
const API_BASE = 'https://localhost:7217/api'; // adjust port if needed

// ── Tab Switch ───────────────────────────────────────────────────────────────
function switchTab(tab) {
  const loginTab    = document.getElementById('loginTab');
  const signupTab   = document.getElementById('signupTab');
  const loginForm   = document.getElementById('loginForm');
  const signupForm  = document.getElementById('signupForm');

  if (tab === 'login') {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
  } else {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
  }

  clearErrors();
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function showError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.classList.remove('hidden');
}

function clearErrors() {
  ['loginError', 'signupError'].forEach(id => {
    const el = document.getElementById(id);
    el.textContent = '';
    el.classList.add('hidden');
  });
}

function togglePass(inputId, iconEl) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    iconEl.style.color = '#4361ee';
  } else {
    input.type = 'password';
    iconEl.style.color = '';
  }
}

function saveToken(token, email) {
  localStorage.setItem('qma_token', token);
  localStorage.setItem('qma_email', email);
}

function setButtonLoading(btn, loading) {
  btn.disabled = loading;
  btn.textContent = loading ? 'Please wait…' : btn.dataset.label;
}

// ── Login ────────────────────────────────────────────────────────────────────
async function handleLogin() {
  clearErrors();
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const btn      = document.querySelector('#loginForm .submit-btn');

  if (!email || !password) {
    showError('loginError', 'Please fill in all fields.');
    return;
  }

  btn.dataset.label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Logging in…';

  try {
    const response = await fetch(`${API_BASE}/Auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      showError('loginError', data?.message || data || 'Login failed.');
      return;
    }

    saveToken(data.token, data.email);
    window.location.href = 'pages/app.html';

  } catch (err) {
    showError('loginError', 'Cannot reach server. Make sure the API is running.');
  } finally {
    btn.disabled = false;
    btn.textContent = btn.dataset.label || 'Login';
  }
}

// ── Signup ───────────────────────────────────────────────────────────────────
async function handleSignup() {
  clearErrors();
  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const btn      = document.querySelector('#signupForm .submit-btn');

  if (!email || !password) {
    showError('signupError', 'Email and password are required.');
    return;
  }

  if (password.length < 6) {
    showError('signupError', 'Password must be at least 6 characters.');
    return;
  }

  btn.dataset.label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Creating account…';

  try {
    const response = await fetch(`${API_BASE}/Auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      const msg = Array.isArray(data) ? data.join(' ') : (data?.message || data || 'Registration failed.');
      showError('signupError', msg);
      return;
    }

    saveToken(data.token, data.email);
    window.location.href = 'pages/app.html';

  } catch (err) {
    showError('signupError', 'Cannot reach server. Make sure the API is running.');
  } finally {
    btn.disabled = false;
    btn.textContent = btn.dataset.label || 'Signup';
  }
}

// ── Google Login ─────────────────────────────────────────────────────────────
function handleGoogleLogin() {
  window.location.href = `${API_BASE}/Auth/google-login`;
}

// ── Enter key support ─────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const loginVisible = !document.getElementById('loginForm').classList.contains('hidden');
  loginVisible ? handleLogin() : handleSignup();
});

// ── Auto-redirect if already logged in ───────────────────────────────────────
if (localStorage.getItem('qma_token')) {
  window.location.href = 'pages/app.html';
}
