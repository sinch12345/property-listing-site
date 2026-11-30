(function () {
  var header = document.getElementById('siteHeader');
  if (!header) return;

  var ICON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>';

  var wrap = document.createElement('div');
  wrap.className = 'user-menu';
  wrap.innerHTML = `
    <button type="button" class="theme-btn user-btn" id="userBtn" aria-label="Sign in" aria-haspopup="true" aria-expanded="false"></button>
    <div class="user-drop" id="userDrop" hidden>
      <strong id="userName"></strong>
      <small id="userEmail"></small>
            <a href="account.html">My account</a>
      <a href="saved.html">Saved homes</a>
      <button type="button" id="signOutBtn">Sign out</button>
    </div>`;
   var anchor = header.querySelector('.settings-btn') || header.querySelector('.menu-btn');
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(wrap, anchor);
  else header.appendChild(wrap);

  var btn = document.getElementById('userBtn');
  var drop = document.getElementById('userDrop');

  function paint() {
    var u = NestoraAuth.user();
    drop.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    btn.classList.toggle('signed', !!u);
    if (u) {
      btn.textContent = u.name.charAt(0).toUpperCase();
      btn.setAttribute('aria-label', 'Account menu');
      document.getElementById('userName').textContent = u.name;
      document.getElementById('userEmail').textContent = u.email;
    } else {
      btn.innerHTML = ICON;
      btn.setAttribute('aria-label', 'Sign in');
    }
  }

  btn.addEventListener('click', function () {
    if (!NestoraAuth.user()) { NestoraAuth.require(); return; }
    drop.hidden = !drop.hidden;
    btn.setAttribute('aria-expanded', String(!drop.hidden));
  });

  document.getElementById('signOutBtn').addEventListener('click', function () {
    NestoraAuth.signOut();
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.user-menu')) drop.hidden = true;
  });

  document.addEventListener('nestora:auth', paint);
  window.addEventListener('storage', paint);
  paint();
})();