/* ===== Property detail page =====
   Uses helpers from main.js: getFavs, setFavs, formatPrice, artHTML, cardHTML */

const detailParams = new URLSearchParams(location.search);
const prop = PROPERTIES.find(p => p.id === Number(detailParams.get('id')));
const detailRoot = document.getElementById('detail');

const HOOD = {
  'Lakeside': 'Morning walks and quiet evenings by the water.',
  'Old Town': 'Cafés, markets and streets full of history are on your doorstep.',
  'Hillcrest': 'Space, greenery and city views from above.',
  'Harbour': 'Fresh air, open skies and weekend energy.'
};

const TYPE_FEATURES = {
  Villa:     ['Private garden', 'Covered parking', 'Open-plan kitchen', 'Master suite with dressing room', 'Outdoor dining terrace', 'Smart home wiring'],
  Apartment: ['Balcony', 'Secure entry', 'Built-in wardrobes', 'Modern kitchen', 'Lift access', 'Resident parking'],
  Townhouse: ['Private courtyard', 'Garage', 'Two living areas', 'Fitted kitchen', 'Roof terrace', 'Storage room'],
  Studio:    ['Smart space-saving layout', 'Large window', 'Compact kitchenette', 'Built-in storage', 'Shared rooftop', 'Bike storage']
};

const VIBE_FEATURES = {
  'Sunlit mornings': 'East-facing windows for bright mornings',
  'Quiet street': 'Tucked away from main-road noise',
  'Work-from-home ready': 'Spare corner for a desk, with fast fibre internet',
  'Pet friendly': 'Pets welcome, with green space nearby',
  'Great for hosting': 'Generous living space for guests and dinners'
};

/* ---- Gallery scenes ---- */
function interiorHTML(p) {
  const [top, bottom, ground] = p.palette;
  return `
    <svg class="card-art" viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="300" height="360" fill="${top}"/>
      <rect y="272" width="300" height="88" fill="${ground}"/>
      <path d="M92 252 V132 a58 58 0 0 1 116 0 V252 Z" fill="${bottom}" stroke="#F6F0E6" stroke-width="7"/>
      <line x1="150" y1="74" x2="150" y2="252" stroke="#F6F0E6" stroke-width="5"/>
      <line x1="92" y1="170" x2="208" y2="170" stroke="#F6F0E6" stroke-width="5"/>
      <circle cx="176" cy="130" r="16" fill="#F6F0E6" opacity=".85"/>
      <rect x="30" y="236" width="150" height="48" rx="16" fill="#F6F0E6"/>
      <rect x="30" y="262" width="150" height="34" rx="12" fill="#E2B866"/>
      <rect x="226" y="262" width="28" height="36" rx="4" fill="#E2B866"/>
      <ellipse cx="240" cy="246" rx="20" ry="10" fill="#1F3D2F" transform="rotate(-25 240 246)"/>
      <ellipse cx="248" cy="238" rx="18" ry="9" fill="#2a5441" transform="rotate(30 248 238)"/>
    </svg>`;
}

function buildScenes(p) {
  /* listings with uploaded photos: use the real photos */
  if (p.photos && p.photos.length) {
    return p.photos.map((src, i) => ({
      label: 'Photo ' + (i + 1),
      html: `<img src="${src}" alt="${p.title}, photo ${i + 1}">`
    }));
  }
  const golden = { ...p, id: p.id + 100, palette: ['#E2B866', '#C8553D', p.palette[2]] };
   return [
    { label: 'Exterior',    html: artHTML(p),      nightLabel: 'Exterior',     night: nightArtHTML(p, false) },
    { label: 'Golden hour', html: artHTML(golden), nightLabel: 'Moonlight',    night: nightArtHTML(p, true) },
    { label: 'Living room', html: interiorHTML(p), nightLabel: 'Evening lamp', night: nightInteriorHTML() }
  ];
}

/* ---- Mortgage maths ---- */
function calcPayment(price, downPct, ratePct, years) {
  const loan = price * (1 - downPct / 100);
  const r = ratePct / 100 / 12;
  const n = years * 12;
  const monthly = loan * r / (1 - Math.pow(1 + r, -n));
  return { loan, monthly, totalInterest: monthly * n - loan };
}

/* ---- Page ---- */
function renderDetail(p) {
  document.title = p.title + ' | Nestora';
  const scenes = buildScenes(p);
  const saved = getFavs().includes(p.id);
  const features = [...TYPE_FEATURES[p.type], ...p.vibes.map(v => VIBE_FEATURES[v])];
  const description =
    `${p.title} is a ${p.beds}-bedroom ${p.type.toLowerCase()} with ${p.baths} bathroom${p.baths > 1 ? 's' : ''} ` +
    `and ${p.area.toLocaleString('en-US')} sq ft of living space in ${p.location}. ${HOOD[p.location]} ` +
    `Light, calm and easy to live in, it's a home you can picture your everyday life in.`;

  detailRoot.innerHTML = `
    <a href="listings.html" class="back-link reveal">← Back to all homes</a>

    <div class="detail-top">
            <div class="gallery reveal">
        <div class="arch gallery-main" id="galleryMain">${scenes[0].html}</div>
        ${scenes[0].night ? `
        <button type="button" class="dn-toggle" id="dnToggle" aria-pressed="false" aria-label="Switch to night view">
          <span class="dn-track"><i class="dn-knob"></i></span>
          <span id="dnLabel">Day</span>
        </button>` : ''}
        <div class="gallery-tabs" id="galleryTabs">
          ${scenes.map((s, i) => `<button type="button" class="vibe-pill ${i === 0 ? 'active' : ''}" data-i="${i}">${s.label}</button>`).join('')}
        </div>
      </div>

      <div class="detail-info reveal" style="--d:.15s">
        <p class="eyebrow">${p.location} · ${p.type}</p>
        <h1>${p.title}</h1>
        <p class="detail-price">${formatPrice(p.price)}</p>
        <p class="detail-monthly">≈ ${formatPrice(monthlyPayment(p.price))} / month</p>

        <div class="spec-row">
          <div><strong>${p.beds}</strong><span>Bedrooms</span></div>
          <div><strong>${p.baths}</strong><span>Bathrooms</span></div>
          <div><strong>${p.area.toLocaleString('en-US')}</strong><span>Sq ft</span></div>
        </div>

        <div class="chips">${p.vibes.map(v => `<span class="chip">${v}</span>`).join('')}</div>

        <div class="hero-actions">
          <a href="#enquire" class="btn btn-primary">Book a viewing</a>
          <button type="button" class="btn btn-ghost" id="saveBtn">${saved ? 'Saved ♥' : 'Save ♡'}</button>
        </div>
      </div>
    </div>

    <div class="detail-about reveal">
      <div>
        <h2>About this home</h2>
        <p>${description}</p>
      </div>
      <div>
        <h3>What's included</h3>
        <ul class="feature-list">${features.map(f => `<li>${f}</li>`).join('')}</ul>
      </div>
    </div>

    <div class="calc reveal">
      <h2>Your monthly <em>cost</em></h2>
      <div class="calc-grid">
        <div class="calc-controls">
          <label>Down payment <output id="oDown"></output>
            <input type="range" id="rDown" min="5" max="50" step="5" value="20"></label>
          <label>Interest rate <output id="oRate"></output>
            <input type="range" id="rRate" min="3" max="10" step="0.1" value="6.5"></label>
          <label>Loan length <output id="oYears"></output>
            <input type="range" id="rYears" min="10" max="30" step="5" value="30"></label>
        </div>
        <div class="calc-result">
          <p class="calc-label">Estimated monthly payment</p>
          <p class="calc-big" id="cMonthly"></p>
          <div class="calc-bar"><span id="cBar"></span></div>
          <div class="calc-rows">
            <p>Loan amount <strong id="cLoan"></strong></p>
            <p>Total interest <strong id="cInterest"></strong></p>
          </div>
          <small>Estimate only. Taxes, insurance and fees are not included.</small>
        </div>
      </div>
    </div>

    <div class="enquire reveal" id="enquire">
      <h2>Love it? Let's <em>talk</em></h2>
      <form id="enquiryForm" class="enquire-form">
        <input type="text" placeholder="Your name" required>
        <input type="email" placeholder="Email address" required>
        <textarea rows="3" placeholder="I'd like to view ${p.title}...">I'd like to book a viewing of ${p.title}.</textarea>
                <p class="form-error" id="enquiryError" role="alert"></p>
        <button type="submit" class="btn btn-accent">Send enquiry</button>
      </form>
    </div>

    <div class="similar">
      <div class="section-head reveal"><div>
        <p class="eyebrow">Keep looking</p><h2>You might also like</h2>
      </div></div>
      <div class="grid" id="similarGrid"></div>
    </div>
  `;

  /* animate sections in */
  detailRoot.querySelectorAll('.reveal').forEach(el => window.observeReveal(el));

    /* gallery tabs + day/night toggle */
  const main = document.getElementById('galleryMain');
  const tabsBox = document.getElementById('galleryTabs');
  const dnToggle = document.getElementById('dnToggle');
  let sceneIndex = 0;
  let night = false;

  function showScene() {
    const s = scenes[sceneIndex];
    main.innerHTML = (night && s.night) ? s.night : s.html;
    main.classList.toggle('is-night', night);
    main.classList.remove('swap');
    void main.offsetWidth;
    main.classList.add('swap');

    tabsBox.querySelectorAll('.vibe-pill').forEach((t, i) => {
      t.classList.toggle('active', i === sceneIndex);
      t.textContent = (night && scenes[i].nightLabel) ? scenes[i].nightLabel : scenes[i].label;
    });
  }

  tabsBox.addEventListener('click', (e) => {
    const tab = e.target.closest('.vibe-pill');
    if (!tab) return;
    sceneIndex = Number(tab.dataset.i);
    showScene();
  });

  if (dnToggle) {
    dnToggle.addEventListener('click', () => {
      night = !night;
      dnToggle.classList.toggle('night', night);
      dnToggle.setAttribute('aria-pressed', night);
      dnToggle.setAttribute('aria-label', night ? 'Switch to day view' : 'Switch to night view');
      document.getElementById('dnLabel').textContent = night ? 'Night' : 'Day';
      showScene();
    });
  }

  /* save button */
  document.getElementById('saveBtn').addEventListener('click', (e) => {
    let favs = getFavs();
    favs = favs.includes(p.id) ? favs.filter(f => f !== p.id) : [...favs, p.id];
    setFavs(favs);
    e.target.textContent = favs.includes(p.id) ? 'Saved ♥' : 'Save ♡';
  });

  /* calculator */
  const rDown = document.getElementById('rDown');
  const rRate = document.getElementById('rRate');
  const rYears = document.getElementById('rYears');

  function updateCalc() {
    const down = Number(rDown.value), rate = Number(rRate.value), years = Number(rYears.value);
    const res = calcPayment(p.price, down, rate, years);
    document.getElementById('oDown').textContent = down + '%  (' + formatPrice(Math.round(p.price * down / 100)) + ')';
    document.getElementById('oRate').textContent = rate.toFixed(1) + '%';
    document.getElementById('oYears').textContent = years + ' years';
    document.getElementById('cMonthly').textContent = formatPrice(Math.round(res.monthly));
    document.getElementById('cLoan').textContent = formatPrice(Math.round(res.loan));
    document.getElementById('cInterest').textContent = formatPrice(Math.round(res.totalInterest));
    document.getElementById('cBar').style.width = (res.loan / (res.loan + res.totalInterest) * 100) + '%';
  }
  [rDown, rRate, rYears].forEach(r => r.addEventListener('input', updateCalc));
  updateCalc();

  /* enquiry form (front-end only) */
    const enquiryForm = document.getElementById('enquiryForm');
  enquiryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
        if (!(await NestoraAuth.require('Sign in to send an enquiry about this home.'))) return;
    const err = document.getElementById('enquiryError');
    const btn = enquiryForm.querySelector('button[type="submit"]');
    const fields = enquiryForm.querySelectorAll('input, textarea');
    err.textContent = '';
    btn.disabled = true;
    btn.textContent = 'Sending…';

    const res = await apiPost('/api/enquiries', {
      propertyId: p.id,
      name: fields[0].value,
      email: fields[1].value,
      message: fields[2].value
    });

    if (!res.ok) {
      err.textContent = apiErrorText(res.data);
      btn.disabled = false;
      btn.textContent = 'Send enquiry';
      return;
    }
    enquiryForm.outerHTML = '<p class="thanks"></p>';
    detailRoot.querySelector('.enquire .thanks').textContent = res.data.message + ' 🏡';
  });

  /* similar homes */
  const favs = getFavs();
  const similar = PROPERTIES
    .filter(x => x.id !== p.id && (x.location === p.location || x.type === p.type))
    .slice(0, 3);
  const sGrid = document.getElementById('similarGrid');
  sGrid.innerHTML = similar.map(x => cardHTML(x, favs)).join('');
  sGrid.querySelectorAll('.card').forEach(c => window.observeReveal(c));
  sGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.heart');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    let f = getFavs();
    f = f.includes(id) ? f.filter(v => v !== id) : [...f, id];
    setFavs(f);
    btn.classList.toggle('on', f.includes(id));
  });
}

 if (prop) {
  renderDetail(prop);
  try {
    const key = 'nestora_recent';
    const seen = JSON.parse(localStorage.getItem(key) || '[]').filter(id => id !== prop.id);
    seen.unshift(prop.id);
    localStorage.setItem(key, JSON.stringify(seen.slice(0, 6)));
  } catch (e) {}
} else {
  detailRoot.innerHTML = `
    <h1>We couldn't find that <em>home</em></h1>
    <p class="hero-sub">It may have been sold. <a href="listings.html" class="back-link">Browse all homes →</a></p>`;
}

/* ---- Night scenes ---- */
function nightArtHTML(p, big) {
  const ground = p.palette[2];
  const gid = 'nsky' + p.id + (big ? 'b' : '');
  const moonX = p.id % 2 ? 225 : 75;
  const moonR = big ? 44 : 30;
  const spots = [[40,40],[95,75],[145,28],[200,62],[262,38],[58,138],[255,128],[172,98],[28,96],[282,96],[120,120]];
  const stars = spots.map((s, i) =>
    `<circle class="star" cx="${s[0]}" cy="${s[1]}" r="${i % 3 === 0 ? 2.2 : 1.5}" fill="#F6F0E6" style="animation-delay:${(i * 0.4).toFixed(1)}s"/>`
  ).join('');

  return `
    <svg class="card-art" viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0E1830"/>
          <stop offset="1" stop-color="#34436E"/>
        </linearGradient>
      </defs>
      <rect width="300" height="360" fill="url(#${gid})"/>
      ${stars}
      <circle cx="${moonX}" cy="105" r="${moonR + 14}" fill="#F6F0E6" opacity=".12"/>
      <circle cx="${moonX}" cy="105" r="${moonR}" fill="#F6F0E6" opacity=".95"/>
      <circle cx="${moonX - 8}" cy="98" r="${(moonR * 0.22).toFixed(1)}" fill="#DAD3C2"/>
      <ellipse cx="150" cy="385" rx="270" ry="115" fill="${ground}"/>
      <ellipse cx="150" cy="385" rx="270" ry="115" fill="#0A1224" opacity=".45"/>
      <ellipse cx="150" cy="300" rx="40" ry="7" fill="#E2B866" opacity=".25"/>
      <rect x="95" y="212" width="110" height="86" fill="#CFC8B8"/>
      <rect x="95" y="212" width="110" height="86" fill="#0A1224" opacity=".3"/>
      <polygon points="82,216 150,160 218,216" fill="#7E3426"/>
      <rect class="win" x="138" y="252" width="24" height="46" rx="12"/>
      <rect class="win" x="107" y="232" width="20" height="20" rx="3"/>
      <rect class="win" x="173" y="232" width="20" height="20" rx="3"/>
    </svg>`;
}

function nightInteriorHTML() {
  return `
    <svg class="card-art" viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="300" height="360" fill="#1B2440"/>
      <rect y="272" width="300" height="88" fill="#10172B"/>
      <path d="M92 252 V132 a58 58 0 0 1 116 0 V252 Z" fill="#0B1430" stroke="#F6F0E6" stroke-opacity=".85" stroke-width="7"/>
      <circle class="star" cx="120" cy="108" r="1.8" fill="#F6F0E6"/>
      <circle class="star" cx="168" cy="90" r="1.5" fill="#F6F0E6" style="animation-delay:.8s"/>
      <circle class="star" cx="124" cy="150" r="1.4" fill="#F6F0E6" style="animation-delay:1.6s"/>
      <circle cx="176" cy="130" r="16" fill="#F6F0E6" opacity=".95"/>
      <line x1="150" y1="74" x2="150" y2="252" stroke="#F6F0E6" stroke-opacity=".85" stroke-width="5"/>
      <line x1="92" y1="170" x2="208" y2="170" stroke="#F6F0E6" stroke-opacity=".85" stroke-width="5"/>
      <polygon points="232,250 248,250 285,360 195,360" fill="#E2B866" opacity=".12"/>
      <rect x="30" y="236" width="150" height="48" rx="16" fill="#4A4A5C"/>
      <rect x="30" y="262" width="150" height="34" rx="12" fill="#8A6A2E"/>
      <rect x="226" y="262" width="28" height="36" rx="4" fill="#8A6A2E"/>
      <rect x="238" y="250" width="4" height="12" fill="#F6F0E6" opacity=".7"/>
      <path class="win" d="M226 250 L254 250 L248 226 L232 226 Z"/>
    </svg>`;
}