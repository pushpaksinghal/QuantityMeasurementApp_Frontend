// ── Config ──────────────────────────────────────────────────────────────────
const API_BASE = 'https://localhost:7217/api'; // adjust port to match your launchSettings.json

// ── Unit definitions per type ─────────────────────────────────────────────
const UNITS = {
  length:      ['FEET', 'INCH', 'YARD', 'CENTIMETERS'],
  weight:      ['KILOGRAM', 'GRAM', 'POUND'],
  temperature: ['CELSIUS', 'FAHRENHEIT', 'KELVIN'],
  volume:      ['LITRE', 'MILLILITRE', 'GALLON'],
};

// Friendly display names
const UNIT_LABELS = {
  FEET: 'Feet', INCH: 'Inch', YARD: 'Yard', CENTIMETERS: 'Centimeters',
  KILOGRAM: 'Kilogram', GRAM: 'Gram', POUND: 'Pound',
  CELSIUS: 'Celsius', FAHRENHEIT: 'Fahrenheit', KELVIN: 'Kelvin',
  LITRE: 'Litre', MILLILITRE: 'Millilitre', GALLON: 'Gallon',
};

// ── State ────────────────────────────────────────────────────────────────────
let currentType   = 'length';
let currentAction = 'comparison';
let currentOp     = 'same-add';

// ── Auth guard ───────────────────────────────────────────────────────────────
const token = localStorage.getItem('qma_token');
if (!token) window.location.href = '../index.html';
document.getElementById('userEmail').textContent = localStorage.getItem('qma_email') || '';

function logout() {
  localStorage.removeItem('qma_token');
  localStorage.removeItem('qma_email');
  window.location.href = '../index.html';
}

// ── API helper ───────────────────────────────────────────────────────────────
async function apiFetch(path, method = 'GET', body = null) {
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  };
  if (body) opts.body = JSON.stringify(body);

  const resp = await fetch(`${API_BASE}${path}`, opts);

  if (resp.status === 401) {
    logout();
    return null;
  }

  const text = await resp.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }

  if (!resp.ok) {
    const msg = Array.isArray(data) ? data.join(' ')
               : (typeof data === 'object' ? JSON.stringify(data) : data);
    throw new Error(msg || `HTTP ${resp.status}`);
  }

  return data;
}

// ── Type Selection ────────────────────────────────────────────────────────────
function selectType(btn) {
  document.querySelectorAll('.type-card').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  currentType = btn.dataset.type;
  populateAllSelects();
  clearResults();
}

// ── Action Selection ──────────────────────────────────────────────────────────
function selectAction(btn) {
  document.querySelectorAll('.action-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  currentAction = btn.dataset.action;

  document.querySelectorAll('.op-panel').forEach(p => p.classList.add('hidden'));
  document.getElementById(`panel-${currentAction}`).classList.remove('hidden');

  clearResults();
}

// ── Arithmetic op selection ───────────────────────────────────────────────────
function selectOp(btn) {
  document.querySelectorAll('.op-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentOp = btn.dataset.op;

  const sym = { 'same-add': '+', 'same-subtract': '−', 'divide': '÷' };
  document.getElementById('opSymbol').textContent = sym[currentOp] || '+';

  // Show/hide target unit row (not needed for divide)
  const targetRow = document.getElementById('targetUnitRow');
  targetRow.style.display = currentOp === 'divide' ? 'none' : 'flex';

  clearResults();
}

// ── Populate unit dropdowns ───────────────────────────────────────────────────
function populateSelect(selectId, units, defaultIdx = 0) {
  const el = document.getElementById(selectId);
  if (!el) return;
  el.innerHTML = '';
  units.forEach((u, i) => {
    const opt = document.createElement('option');
    opt.value = u;
    opt.textContent = UNIT_LABELS[u] || u;
    if (i === defaultIdx) opt.selected = true;
    el.appendChild(opt);
  });
}

function populateAllSelects() {
  const units = UNITS[currentType] || [];
  populateSelect('cmp-unit1', units, 0);
  populateSelect('cmp-unit2', units, 1);
  populateSelect('conv-srcUnit', units, 0);
  populateSelect('conv-tgtUnit', units, 1);
  populateSelect('arith-unit1', units, 0);
  populateSelect('arith-unit2', units, 1);
  populateSelect('arith-targetUnit', units, 0);
}

// ── Results & Errors ──────────────────────────────────────────────────────────
function showResult(panelId, html, extraClass = '') {
  const el = document.getElementById(panelId);
  el.innerHTML = html;
  el.className = `result-box ${extraClass}`.trim();
}

function showGlobalError(msg) {
  const el = document.getElementById('globalError');
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 6000);
}

function clearResults() {
  ['cmp-result', 'conv-result', 'arith-result'].forEach(id => {
    const el = document.getElementById(id);
    el.innerHTML = '';
    el.className = 'result-box hidden';
  });
  document.getElementById('globalError').classList.add('hidden');
}

// ── COMPARISON ───────────────────────────────────────────────────────────────
async function runComparison() {
  clearResults();
  const val1  = parseFloat(document.getElementById('cmp-val1').value);
  const val2  = parseFloat(document.getElementById('cmp-val2').value);
  const unit1 = document.getElementById('cmp-unit1').value;
  const unit2 = document.getElementById('cmp-unit2').value;

  if (isNaN(val1) || isNaN(val2)) { showGlobalError('Please enter valid numbers.'); return; }

  const btn = document.querySelector('#panel-comparison .go-btn');
  btn.disabled = true;

  try {
    const data = await apiFetch(`/Quantity/${currentType}/equals`, 'POST', {
      firstQuantity:  { value: val1, unit: unit1 },
      secondQuantity: { value: val2, unit: unit2 },
    });

    const eq = data.areEqual;
    showResult('cmp-result',
      `<span class="result-value">${eq ? '✓ Equal' : '✗ Not Equal'}</span>
       <span class="result-label">${data.message || ''}</span>`,
      eq ? 'equal' : 'unequal'
    );
  } catch (err) {
    showGlobalError(err.message);
  } finally {
    btn.disabled = false;
  }
}

// ── CONVERSION ───────────────────────────────────────────────────────────────
async function runConversion() {
  clearResults();
  const val     = parseFloat(document.getElementById('conv-val').value);
  const srcUnit = document.getElementById('conv-srcUnit').value;
  const tgtUnit = document.getElementById('conv-tgtUnit').value;

  if (isNaN(val)) { showGlobalError('Please enter a valid number.'); return; }

  const btn = document.querySelector('#panel-conversion .go-btn');
  btn.disabled = true;

  try {
    const data = await apiFetch(`/Quantity/${currentType}/convert`, 'POST', {
      sourceQuantity: { value: val, unit: srcUnit },
      targetUnit: tgtUnit,
    });

    showResult('conv-result',
      `<span class="result-value">${+data.value.toFixed(6)} <small style="font-size:1rem;font-weight:500">${UNIT_LABELS[data.unit] || data.unit}</small></span>
       <span class="result-label">${data.message || ''}</span>`
    );
  } catch (err) {
    showGlobalError(err.message);
  } finally {
    btn.disabled = false;
  }
}

// ── ARITHMETIC ───────────────────────────────────────────────────────────────
async function runArithmetic() {
  clearResults();
  const val1    = parseFloat(document.getElementById('arith-val1').value);
  const val2    = parseFloat(document.getElementById('arith-val2').value);
  const unit1   = document.getElementById('arith-unit1').value;
  const unit2   = document.getElementById('arith-unit2').value;
  const tgtUnit = document.getElementById('arith-targetUnit').value;

  if (isNaN(val1) || isNaN(val2)) { showGlobalError('Please enter valid numbers.'); return; }

  const btn = document.querySelector('#panel-arithmetic .go-btn');
  btn.disabled = true;

  // Build request body
  const body = {
    firstQuantity:  { value: val1, unit: unit1 },
    secondQuantity: { value: val2, unit: unit2 },
  };

  // For add/subtract we need to choose endpoint variant
  let endpoint;
  if (currentOp === 'divide') {
    endpoint = `/Quantity/${currentType}/divide`;
  } else if (currentOp === 'same-add') {
    // If target unit differs from first unit, use target-add
    if (tgtUnit && tgtUnit !== unit1) {
      endpoint = `/Quantity/${currentType}/target-add`;
      body.targetUnit = tgtUnit;
    } else {
      endpoint = `/Quantity/${currentType}/same-add`;
    }
  } else {
    // same-subtract or target-subtract
    if (tgtUnit && tgtUnit !== unit1) {
      endpoint = `/Quantity/${currentType}/target-subtract`;
      body.targetUnit = tgtUnit;
    } else {
      endpoint = `/Quantity/${currentType}/same-subtract`;
    }
  }

  try {
    const data = await apiFetch(endpoint, 'POST', body);

    if (currentOp === 'divide') {
      showResult('arith-result',
        `<span class="result-value">${+data.value.toFixed(6)}</span>
         <span class="result-label">${data.message || ''}</span>`
      );
    } else {
      showResult('arith-result',
        `<span class="result-value">${+data.value.toFixed(6)} <small style="font-size:1rem;font-weight:500">${UNIT_LABELS[data.unit] || data.unit}</small></span>
         <span class="result-label">${data.message || ''}</span>`
      );
    }
// refresh history after operation
  } catch (err) {
    showGlobalError(err.message);
  } finally {
    btn.disabled = false;
  }
}
// ── Init ─────────────────────────────────────────────────────────────────────
(function init() {
  populateAllSelects();
})();
