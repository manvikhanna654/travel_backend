// ─── LOCAL DEMO AUTH ─────────────────────────────────────────────────────────
var authMode = 'login';

function initAuthState() {
  if (localStorage.getItem('currentUser') && localStorage.getItem('authToken')) document.body.classList.remove('auth-locked');
  else document.body.classList.add('auth-locked');
}

function setupLandingExperience() {
  var revealItems = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function(entries, observer) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.16 });
    revealItems.forEach(function(item) { revealObserver.observe(item); });
  } else revealItems.forEach(function(item) { item.classList.add('is-visible'); });

  var stats = document.querySelectorAll('[data-count]');
  var statObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function(entries, observer) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target, target = Number(el.getAttribute('data-count')), start = performance.now();
      function tick(now) {
        var progress = Math.min((now - start) / 1200, 1), eased = 1 - Math.pow(1 - progress, 3), value = Math.floor(target * eased);
        if (target === 20000000) el.textContent = '₹' + Math.floor(value / 10000000) + 'Cr+';
        else el.textContent = value.toLocaleString() + '+';
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick); observer.unobserve(el);
    });
  }, { threshold: 0.6 }) : null;
  stats.forEach(function(stat) { if (statObserver) statObserver.observe(stat); });

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var parallaxFrame = null;
    var latestScrollY = 0;
    window.addEventListener('scroll', function() {
      latestScrollY = window.scrollY;
      if (parallaxFrame !== null) return;
      parallaxFrame = requestAnimationFrame(function() {
        var hero = document.querySelector('.tnl-hero');
        if (hero && document.body.classList.contains('auth-locked')) {
          var y = Math.min(latestScrollY * 0.08, 28);
          hero.querySelectorAll('.tnl-photo').forEach(function(photo, index) {
            photo.style.translate = '0 ' + (y * (index + 1) / 2) + 'px';
          });
        }
        parallaxFrame = null;
      });
    }, { passive: true });
  }
}

function openAuth(mode) {
  setAuthMode(mode || 'login');
  document.getElementById('auth-modal').classList.add('open');
  document.getElementById('auth-modal').setAttribute('aria-hidden', 'false');
  setTimeout(function() { document.getElementById('auth-email').focus(); }, 80);
}

function closeAuth() {
  document.getElementById('auth-modal').classList.remove('open');
  document.getElementById('auth-modal').setAttribute('aria-hidden', 'true');
  document.getElementById('auth-error').textContent = '';
}

function setAuthMode(mode) {
  authMode = mode;
  var dialog = document.querySelector('.auth-dialog');
  dialog.classList.toggle('signup-mode', mode === 'signup');
  document.getElementById('auth-login-tab').classList.toggle('active', mode === 'login');
  document.getElementById('auth-signup-tab').classList.toggle('active', mode === 'signup');
  document.getElementById('auth-title').textContent = mode === 'signup' ? 'Start your journal.' : 'Welcome back.';
  document.getElementById('auth-subtitle').textContent = mode === 'signup' ? 'Make an account and keep every adventure close.' : 'Log in to pick up where you left off.';
  document.getElementById('auth-submit').innerHTML = (mode === 'signup' ? 'Create account' : 'Log in') + ' <span class="material-symbols-outlined">arrow_forward</span>';
  document.getElementById('auth-password').autocomplete = mode === 'signup' ? 'new-password' : 'current-password';
  document.getElementById('auth-error').textContent = '';
}

function authError(message) {
  var error = document.getElementById('auth-error');
  error.textContent = message;
  error.classList.remove('shake');
  void error.offsetWidth;
  error.classList.add('shake');
}

async function submitAuth(event) {
  event.preventDefault();
  var name = document.getElementById('auth-name').value.trim();
  var email = document.getElementById('auth-email').value.trim().toLowerCase();
  var password = document.getElementById('auth-password').value;
  if (authMode === 'signup' && name.length < 2) return authError('Add your name so your journal knows you.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return authError('Please enter a valid email address.');
  if (password.length < 6) return authError('Password must be at least 6 characters.');
  var submit = document.getElementById('auth-submit');
  var endpoint = authMode === 'signup' ? '/auth/signup' : '/auth/login';
  var payload = authMode === 'signup' ? { name: name, email: email, password: password } : { email: email, password: password };
  submit.disabled = true;
  try {
    var response = await fetch(API_BASE + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    var result = await response.json();
    if (!response.ok) return authError(result.message || 'Authentication failed. Please try again.');
    localStorage.setItem('authToken', result.token);
    localStorage.setItem('currentUser', JSON.stringify(result.user));
  } catch (error) {
    return authError('Could not reach the backend. Make sure the server is running on port 5000.');
  } finally {
    submit.disabled = false;
  }
  closeAuth();
  document.body.classList.remove('auth-locked');
  document.getElementById('page-dashboard').classList.add('page-enter');
  renderDashboard();
}

function logoutUser() {
  localStorage.removeItem('currentUser');
  localStorage.removeItem('authToken');
  currentTripId = null;
  window.location.href = 'stage-1/index.html';
}

