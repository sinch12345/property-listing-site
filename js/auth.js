(function () {
  var KEY = 'nestora_auth';
  var API = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'http://localhost:3000'
    : 'https://property-listing-site-gx02.onrender.com';
  var GOOGLE_ID = '255557632594-uosmdfrgu7eig8cuirhr3nub9cmtvas6.apps.googleusercontent.com';

  var mode = 'login';
  var resolver = null;
  var modal = null;
  var googleReady = false;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }

  function save(data) {
    try {
      if (data) localStorage.setItem(KEY, JSON.stringify(data));
      else localStorage.removeItem(KEY);
    } catch (e) {}
    document.dispatchEvent(new Event('nestora:auth'));
  }

  async function post(path, body) {
    try {
      var res = await fetch(API + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      var data = await res.json().catch(function () { return {}; });
      return { ok: res.ok, data: data };
    } catch (e) {
      return { ok: false, data: { error: 'Cannot reach the server. Please try again later.' } };
    }
  }

  function errorText(data) {
    if (data && data.fields) return Object.values(data.fields).join(' · ');
    return (data && data.error) || 'Something went wrong. Please try again.';
  }

  function build() {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="auth-modal" id="authModal" hidden>
        <div class="auth-card" role="dialog" aria-modal="true" aria-labelledby="authTitle">
          <button type="button" class="auth-close" id="authClose" aria-label="Close">×</button>
          <h2 id="authTitle">Welcome to <em>Nestora</em></h2>
          <p class="auth-reason" id="authReason"></p>
          <div id="gBtn" class="g-btn"></div>
          <p class="auth-or"><span>or use email</span></p>
          <div class="seg auth-tabs" id="authTabs">
            <button type="button" role="radio" data-mode="login" aria-checked="true">Sign in</button>
            <button type="button" role="radio" data-mode="register" aria-checked="false">Create account</button>
          </div>
          <form id="authForm" class="auth-form">
            <input type="text" id="aName" placeholder="Your name" autocomplete="name" hidden>
            <input type="email" id="aEmail" placeholder="Email address" autocomplete="email" required>
            <input type="password" id="aPass" placeholder="Password" autocomplete="current-password" required>
            <p class="form-error" id="authError" role="alert"></p>
            <button type="submit" class="btn btn-accent" id="authSubmit">Sign in</button>
          </form>
        </div>
      </div>`);
    modal = document.getElementById('authModal');

    document.getElementById('authClose').addEventListener('click', function () { close(false); });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) close(false);
    });

    document.getElementById('authTabs').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) setMode(b.dataset.mode);
    });

    document.getElementById('authForm').addEventListener('submit', submit);
  }

  function setMode(m) {
    mode = m;
    document.querySelectorAll('#authTabs button').forEach(function (b) {
      b.setAttribute('aria-checked', b.dataset.mode === m);
    });
    document.getElementById('aName').hidden = m !== 'register';
    document.getElementById('aName').required = m === 'register';
    document.getElementById('aPass').autocomplete = m === 'register' ? 'new-password' : 'current-password';
    document.getElementById('authSubmit').textContent = m === 'register' ? 'Create account' : 'Sign in';
    document.getElementById('authError').textContent = '';
  }

  async function submit(e) {
    e.preventDefault();
    var err = document.getElementById('authError');
    var btn = document.getElementById('authSubmit');
    err.textContent = '';
    btn.disabled = true;

    var body = { email: document.getElementById('aEmail').value, password: document.getElementById('aPass').value };
    if (mode === 'register') body.name = document.getElementById('aName').value;
    var res = await post('/api/auth/' + mode, body);

    btn.disabled = false;
    if (!res.ok) { err.textContent = errorText(res.data); return; }
    done(res.data);
  }

  function done(data) {
    save({ token: data.token, user: data.user });
    close(true);
  }

  function close(ok) {
    if (modal) modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (resolver) { resolver(ok); resolver = null; }
  }

  function loadGoogle() {
    if (googleReady) return;
    googleReady = true;
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = function () {
      google.accounts.id.initialize({
        client_id: GOOGLE_ID,
        callback: async function (resp) {
          var res = await post('/api/auth/google', { credential: resp.credential });
          if (!res.ok) { document.getElementById('authError').textContent = errorText(res.data); return; }
          done(res.data);
        }
      });
      google.accounts.id.renderButton(document.getElementById('gBtn'), {
        theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: 300
      });
    };
    s.onerror = function () { document.getElementById('gBtn').hidden = true; };
    document.head.appendChild(s);
  }

  function open(reason) {
    if (!modal) build();
    document.getElementById('authReason').textContent =
      reason || 'Sign in to save homes, list a property and keep track of your enquiries.';
    setMode('login');
    modal.hidden = false;
    document.body.classList.add('modal-open');
    loadGoogle();
    document.getElementById('aEmail').focus();
  }

  window.NestoraAuth = {
    user: function () { var a = load(); return a ? a.user : null; },
    token: function () { var a = load(); return a ? a.token : null; },
    require: function (reason) {
      if (load()) return Promise.resolve(true);
      return new Promise(function (resolve) { resolver = resolve; open(reason); });
    },
    signOut: function () { save(null); }
  };
})();