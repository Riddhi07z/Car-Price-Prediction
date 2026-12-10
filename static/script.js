/* ═══════════════════════════════════════════════════════════
   CarAI — script.js
   ═══════════════════════════════════════════════════════════ */

// ── Company → Cars mapping (injected from Flask) ──────────
// COMPANY_CARS is defined in the HTML <script> block.

// ── DOM References ────────────────────────────────────────
const companySelect = document.getElementById('companySelect');
const nameSelect    = document.getElementById('nameSelect');
const yearSelect    = document.getElementById('yearSelect');
const fuelPills     = document.querySelectorAll('.fuel-pill');
const fuelInput     = document.getElementById('fuelInput');
const kmsInput      = document.getElementById('kmsInput');
const predictForm   = document.getElementById('predictForm');
const submitBtn     = document.getElementById('submitBtn');
const btnText       = submitBtn.querySelector('.btn-text');
const btnLoading    = submitBtn.querySelector('.btn-loading');
const resultCard    = document.getElementById('resultCard');
const priceValue    = document.getElementById('priceValue');
const priceSub      = document.getElementById('priceSub');
const insightsGrid  = document.getElementById('insightsGrid');
const marketIndicator = document.getElementById('marketIndicator');
const resetBtn      = document.getElementById('resetBtn');

// ── Company → Car Name Filtering ─────────────────────────
companySelect.addEventListener('change', () => {
  const selected = companySelect.value;
  clearValidation(companySelect);

  nameSelect.innerHTML = '<option value="">Select a model…</option>';
  nameSelect.disabled = !selected;

  if (selected && COMPANY_CARS[selected]) {
    COMPANY_CARS[selected].forEach(car => {
      const opt = document.createElement('option');
      opt.value = car;
      opt.textContent = car;
      nameSelect.appendChild(opt);
    });
    nameSelect.disabled = false;
  }
});

nameSelect.addEventListener('change', () => clearValidation(nameSelect));
yearSelect.addEventListener('change',  () => clearValidation(yearSelect));
kmsInput.addEventListener('input',     () => clearValidation(kmsInput));

// ── Fuel Pills ────────────────────────────────────────────
fuelPills.forEach(pill => {
  pill.addEventListener('click', () => {
    fuelPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    fuelInput.value = pill.dataset.fuel;
    document.getElementById('fuelMsg').style.display = 'none';
    fuelInput.classList.remove('is-invalid');
  });
});

// ── Form Submission ───────────────────────────────────────
predictForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  setLoading(true);

  const payload = {
    company:    companySelect.value,
    name:       nameSelect.value,
    year:       parseInt(yearSelect.value),
    fuel_type:  fuelInput.value,
    kms_driven: parseInt(kmsInput.value),
  };

  try {
    const res = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok || data.error) {
      throw new Error(data.error || 'Prediction failed.');
    }

    showResult(data.price, payload);
    showToast('success', 'Prediction Complete', 'Your car\'s market value has been estimated!');

  } catch (err) {
    console.error(err);
    showToast('danger', 'Error', err.message || 'Something went wrong. Please try again.');
  } finally {
    setLoading(false);
  }
});

// ── Reset ─────────────────────────────────────────────────
resetBtn.addEventListener('click', () => {
  resultCard.classList.add('d-none');
  predictForm.reset();
  nameSelect.innerHTML = '<option value="">First select a company…</option>';
  nameSelect.disabled = true;
  fuelPills.forEach(p => p.classList.remove('active'));
  fuelInput.value = '';
  priceValue.textContent = '0';
  document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
  window.scrollTo({ top: document.getElementById('predict').offsetTop - 80, behavior: 'smooth' });
});

// ── Validation ────────────────────────────────────────────
function validateForm() {
  let valid = true;

  if (!companySelect.value) {
    markInvalid(companySelect);
    valid = false;
  }
  if (!nameSelect.value) {
    markInvalid(nameSelect);
    valid = false;
  }
  if (!yearSelect.value) {
    markInvalid(yearSelect);
    valid = false;
  }
  if (!fuelInput.value) {
    fuelInput.classList.add('is-invalid');
    document.getElementById('fuelMsg').style.display = 'block';
    valid = false;
  }

  const kms = parseInt(kmsInput.value);
  if (!kmsInput.value || isNaN(kms) || kms < 0 || kms > 999999) {
    markInvalid(kmsInput);
    document.getElementById('kmsMsg').style.display = 'block';
    valid = false;
  }

  if (!valid) {
    showToast('warning', 'Incomplete Form', 'Please fill in all the fields correctly.');
  }

  return valid;
}

function markInvalid(el) {
  el.classList.add('is-invalid');
  const msg = el.parentElement.nextElementSibling;
  if (msg && msg.classList.contains('invalid-msg')) msg.style.display = 'block';
}

function clearValidation(el) {
  el.classList.remove('is-invalid');
  const msg = el.parentElement?.nextElementSibling;
  if (msg && msg.classList.contains('invalid-msg')) msg.style.display = 'none';
}

// ── Loading State ─────────────────────────────────────────
function setLoading(loading) {
  submitBtn.disabled = loading;
  btnText.classList.toggle('d-none', loading);
  btnLoading.classList.toggle('d-none', !loading);
}

// ── Show Result ───────────────────────────────────────────
function showResult(price, payload) {
  resultCard.classList.remove('d-none');

  // Smooth scroll to result
  setTimeout(() => {
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 150);

  // Count-up animation
  countUp(0, price, 1600, priceValue);

  // Human-readable sub-label
  priceSub.textContent = \`≈ \${formatINR(price)} Indian Rupees\`;

  // Insights
  buildInsights(price, payload);

  // Market indicator
  buildMarketIndicator(price);
}

// ── Count-Up Animation ────────────────────────────────────
function countUp(start, end, duration, el) {
  const startTime = performance.now();
  const range = end - start;

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOutExpo(progress);
    const current = Math.floor(start + range * eased);
    el.textContent = current.toLocaleString('en-IN');
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = end.toLocaleString('en-IN');
  }

  requestAnimationFrame(step);
}

function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

// ── Price Category Logic ──────────────────────────────────
function getPriceCategory(price) {
  if (price < 200000)  return { label: 'Budget Car',   cls: 'badge-budget',  icon: 'bi-wallet2',         desc: 'Affordable everyday mobility' };
  if (price < 500000)  return { label: 'Mid-Range Car', cls: 'badge-mid',    icon: 'bi-car-front-fill',  desc: 'Great value for features' };
  if (price < 1000000) return { label: 'Premium Car',  cls: 'badge-premium', icon: 'bi-gem',             desc: 'Superior comfort and performance' };
  return                      { label: 'Luxury Car',   cls: 'badge-luxury',  icon: 'bi-trophy-fill',     desc: 'Top-tier prestige vehicle' };
}

function getResaleIndicator(price) {
  if (price >= 500000) {
    return {
      type: 'high',
      icon: 'bi-graph-up-arrow',
      title: '⬆ High Resale Value',
      desc: 'This vehicle is expected to retain its market value well.',
    };
  }
  return {
    type: 'low',
    icon: 'bi-graph-down-arrow',
    title: '⬇ Moderate Resale Value',
    desc: 'Resale value may depreciate faster with age and usage.',
  };
}

// ── Build Insights Grid ───────────────────────────────────
function buildInsights(price, payload) {
  const cat  = getPriceCategory(price);
  const age  = new Date().getFullYear() - payload.year;
  const kmsK = (payload.kms_driven / 1000).toFixed(1);

  const items = [
    {
      label: 'Category',
      value: \`<i class="bi \${cat.icon}"></i> \${cat.label}\`,
      cls: cat.cls,
    },
    {
      label: 'Vehicle Age',
      value: \`<i class="bi bi-calendar2-week"></i> \${age} yr\${age !== 1 ? 's' : ''}\`,
      cls: '',
    },
    {
      label: 'Odometer',
      value: \`<i class="bi bi-speedometer2"></i> \${kmsK}k km\`,
      cls: '',
    },
    {
      label: 'Fuel Type',
      value: \`<i class="bi bi-fuel-pump-fill"></i> \${payload.fuel_type}\`,
      cls: '',
    },
  ];

  insightsGrid.innerHTML = items.map(item => \`
    <div class="insight-item">
      <span class="insight-label">\${item.label}</span>
      <span class="insight-value \${item.cls}">\${item.value}</span>
    </div>
  \`).join('');
}

// ── Build Market Indicator ────────────────────────────────
function buildMarketIndicator(price) {
  const ind = getResaleIndicator(price);
  marketIndicator.innerHTML = \`
    <div class="market-icon \${ind.type}">
      <i class="bi \${ind.icon}"></i>
    </div>
    <div class="market-text">
      <strong>\${ind.title}</strong>
      <small>\${ind.desc}</small>
    </div>
  \`;
}

// ── Toast Notifications ───────────────────────────────────
const toastEl    = document.getElementById('liveToast');
const toastTitle = document.getElementById('toastTitle');
const toastBody  = document.getElementById('toastBody');
const toastIcon  = document.getElementById('toastIcon');
const toastHeader = document.getElementById('toastHeader');

function showToast(type, title, message) {
  const config = {
    success: { icon: 'bi-check-circle-fill', color: '#06d6a0', bg: 'rgba(6,214,160,.12)' },
    danger:  { icon: 'bi-x-circle-fill',     color: '#ef233c', bg: 'rgba(239,35,60,.12)' },
    warning: { icon: 'bi-exclamation-triangle-fill', color: '#ffd60a', bg: 'rgba(255,214,10,.1)' },
  }[type] || {};

  toastTitle.textContent = title;
  toastBody.textContent  = message;
  toastIcon.className    = \`bi \${config.icon} me-2\`;
  toastIcon.style.color  = config.color;
  toastHeader.style.background = config.bg;

  const bsToast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3500 });
  bsToast.show();
}

// ── Format as Indian currency words ──────────────────────
function formatINR(price) {
  if (price >= 10000000) return \`\${(price / 10000000).toFixed(2)} Crore\`;
  if (price >= 100000)   return \`\${(price / 100000).toFixed(2)} Lakh\`;
  if (price >= 1000)     return \`\${(price / 1000).toFixed(1)} Thousand\`;
  return \`\${price}\`;
}

// ── Scroll-reveal for cards ───────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animation = 'fadeUp .5s ease both';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.step-card, .form-glass-card').forEach(el => observer.observe(el));
