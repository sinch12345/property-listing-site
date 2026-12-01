(function () {
  var root = document.getElementById('accountRoot');
  var API = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'http://localhost:3000'
    : 'https://property-listing-site-gx02.onrender.com';

  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  async function get(path) {
    var res = await fetch(API + path, { headers: { Authorization: 'Bearer ' + NestoraAuth.token() } });
    if (res.status === 401) { NestoraAuth.signOut(); throw new Error('signed out'); }
    if (!res.ok) throw new Error('failed');
    return res.json();
  }

  function date(v) {
    return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  async function draw() {
    var user = NestoraAuth.user();
    if (!user) {
      root.innerHTML = '<div class="cmp-empty"><h2>Sign in to see your <em>account</em></h2>' +
        '<p>Your listings and enquiries appear here.</p>' +
        '<button type="button" class="btn btn-primary" id="acctSignIn">Sign in</button></div>';
      document.getElementById('acctSignIn').addEventListener('click', function () { NestoraAuth.require(); });
      return;
    }
    root.innerHTML = '<p class="empty-note">Loading…</p>';
    try {
      var data = await Promise.all([get('/api/me/listings'), get('/api/me/enquiries')]);
      var listings = data[0].listings;
      var enquiries = data[1].enquiries;

      var listHTML = listings.length
        ? listings.map(function (l) {
            var link = l.status === 'approved'
              ? '<a href="property.html?id=' + l.id + '">' + esc(l.title) + '</a>'
              : esc(l.title);
            return '<li><span>' + link + '<small>' + esc(l.location) + ' · ' + esc(l.type) +
              ' · $' + l.price.toLocaleString('en-US') + ' · ' + date(l.created_at) +
              '</small></span><b class="status ' + l.status + '">' + l.status + '</b>' +
              (l.status !== 'approved' ? '<button type="button" class="btn btn-ghost btn-sm" data-del="' + l.id + '">Delete</button>' : '') +
              '</li>';          }).join('')
        : '<li class="acct-empty">No listings yet. <a href="list.html">List a property →</a></li>';

      var enqHTML = enquiries.length
        ? enquiries.map(function (q) {
            return '<li><span><a href="property.html?id=' + q.property_id + '">' + esc(q.property_title) +
              '</a><small>' + esc(q.message.slice(0, 90)) + ' · ' + date(q.created_at) + '</small></span></li>';
          }).join('')
        : '<li class="acct-empty">No enquiries yet.</li>';

      root.innerHTML =
        '<div class="acct-head"><div><strong>' + esc(user.name) + '</strong><small>' + esc(user.email) + '</small></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="acctOut">Sign out</button></div>' +
        '<div class="acct-grid">' +
        '<article class="set-card"><h3>My listings</h3><ul class="acct-list">' + listHTML + '</ul></article>' +
        '<article class="set-card"><h3>My enquiries</h3><ul class="acct-list">' + enqHTML + '</ul></article>' +
        '</div>';
      document.getElementById('acctOut').addEventListener('click', function () { NestoraAuth.signOut(); });
    } catch (e) {
      if (NestoraAuth.user()) root.innerHTML = '<p class="empty-note">Could not load your account. Please try again.</p>';
    }
  }
  root.addEventListener('click', async function (e) {
    var b = e.target.closest('[data-del]');
    if (!b) return;
    if (!b.classList.contains('armed')) {
      b.classList.add('armed');
      b.textContent = 'Tap again to confirm';
      setTimeout(function () { b.classList.remove('armed'); b.textContent = 'Delete'; }, 3000);
      return;
    }
    var res = await fetch(API + '/api/me/listings/' + b.dataset.del, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + NestoraAuth.token() }
    });
    if (res.status === 401) NestoraAuth.signOut();
    else draw();
  });
  document.addEventListener('nestora:auth', draw);
  draw();
})();