(function () {
  var API = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'http://localhost:3000'
    : 'https://property-listing-site-gx02.onrender.com';
  var KEY = 'nestora_favs';
  var origSet = window.setFavs;
  var syncing = Promise.resolve();
  var queue = Promise.resolve();

  function local() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }

  async function call(method, ids) {
    var opts = { method: method, headers: { Authorization: 'Bearer ' + NestoraAuth.token() } };
    if (ids) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify({ ids: ids });
    }
    var res = await fetch(API + '/api/me/favorites', opts);
    if (res.status === 401) { NestoraAuth.signOut(); throw new Error('signed out'); }
    if (!res.ok) throw new Error('failed');
    return (await res.json()).ids;
  }

  function paint(ids) {
    document.querySelectorAll('.heart').forEach(function (h) {
      h.classList.toggle('on', ids.indexOf(Number(h.dataset.id)) !== -1);
    });
    var sb = document.getElementById('saveBtn');
    if (sb && typeof prop !== 'undefined' && prop) {
      sb.textContent = ids.indexOf(prop.id) !== -1 ? 'Saved ♥' : 'Save ♡';
    }
    if (document.getElementById('emptyNote') && typeof renderGrid === 'function') {
      renderGrid(getPageList());
    }
  }

  function store(ids) {
    origSet(ids);
    paint(ids);
  }

  async function sync() {
    if (!NestoraAuth.user()) {
      origSet([]);
      paint([]);
      return;
    }
    try {
      var server = await call('GET');
      var merged = Array.from(new Set(server.concat(local())));
      store(await call('PUT', merged));
    } catch (e) { /* keep the browser copy */ }
  }

  window.setFavs = function (list) {
    origSet(list);
    if (!NestoraAuth.user()) return;
    queue = queue.then(function () { return call('PUT', list); }).catch(function () {});
  };

  document.addEventListener('click', function (e) {
    var t = e.target.closest('.heart, #saveBtn');
    if (!t || NestoraAuth.user()) return;
    e.preventDefault();
    e.stopPropagation();
    NestoraAuth.require('Sign in to save homes and keep them on every device.').then(function (ok) {
      if (!ok) return;
      syncing.then(function () {
        var already = t.classList.contains('heart')
          ? t.classList.contains('on')
          : t.textContent.indexOf('♥') !== -1;
        if (!already) t.click();
      });
    });
  }, true);

  document.addEventListener('nestora:auth', function () { syncing = sync(); });
  syncing = sync();
})();