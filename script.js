'use strict';

const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Randomness ---------- */
// Uniform random integer from 0 to n-1, using the browser's secure generator.
function randInt(n) {
  const limit = Math.floor(0x100000000 / n) * n; // reject values that would bias the result
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % n;
}

/* ---------- History ---------- */
const history = [];

function addHistory(text) {
  history.unshift(text);
  if (history.length > 10) history.pop();
  renderHistory();
}

function renderHistory() {
  const list = $('history');
  list.textContent = '';
  if (history.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Nothing yet. Flip, roll, or spin to get started.';
    list.appendChild(li);
    return;
  }
  history.forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    list.appendChild(li);
  });
}

$('clear-btn').addEventListener('click', () => { history.length = 0; renderHistory(); });

/* ---------- Tabs ---------- */
document.querySelectorAll('.tabs button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach(b => {
      const active = b === btn;
      b.setAttribute('aria-pressed', active);
      $('panel-' + b.dataset.tab).hidden = !active;
    });
  });
});

/* ---------- Coin ---------- */
const tally = { Heads: 0, Tails: 0 };

function flipCoin() {
  const result = randInt(2) === 0 ? 'Heads' : 'Tails';
  const coin = $('coin');
  const finish = () => {
    coin.classList.remove('flipping');
    coin.textContent = result;
    tally[result]++;
    $('heads-count').textContent = tally.Heads;
    $('tails-count').textContent = tally.Tails;
    addHistory('Coin: ' + result);
    $('flip-btn').disabled = false;
  };
  $('flip-btn').disabled = true;
  if (reducedMotion) { finish(); return; }
  coin.textContent = '';
  coin.classList.add('flipping');
  setTimeout(finish, 700);
}
$('flip-btn').addEventListener('click', flipCoin);

/* ---------- Dice ---------- */
for (let i = 1; i <= 6; i++) {
  const opt = document.createElement('option');
  opt.value = i;
  opt.textContent = i;
  $('dice-count').appendChild(opt);
}

function rollDice() {
  const count = Number($('dice-count').value);
  const sides = Number($('dice-sides').value);
  const rolls = Array.from({ length: count }, () => randInt(sides) + 1);
  const total = rolls.reduce((a, b) => a + b, 0);

  const out = $('dice-out');
  out.textContent = '';
  const list = document.createElement('div');
  list.className = 'dice-list';
  rolls.forEach(r => {
    const d = document.createElement('div');
    d.className = 'die';
    d.textContent = r;
    list.appendChild(d);
  });
  out.appendChild(list);

  if (count > 1) {
    const t = document.createElement('div');
    t.className = 'total';
    t.textContent = total;
    const small = document.createElement('small');
    small.textContent = 'total';
    t.appendChild(small);
    out.appendChild(t);
  }
  addHistory(`${count}d${sides}: ${rolls.join(', ')}` + (count > 1 ? ` (total ${total})` : ''));
}
$('roll-btn').addEventListener('click', rollDice);

/* ---------- Wheel ---------- */
const canvas = $('wheel');
const ctx = canvas.getContext('2d');
let options = [];
let rotation = 0;
let spinning = false;

function readOptions() {
  return $('options').value
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 24);
}

function drawWheel() {
  const size = canvas.width, c = size / 2, r = c - 8;
  ctx.clearRect(0, 0, size, size);
  const n = options.length;

  if (n < 2) {
    ctx.beginPath();
    ctx.arc(c, c, r, 0, TAU);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--soft');
    ctx.fill();
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--muted');
    ctx.font = '18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Add at least 2 options', c, c + 6);
    return;
  }

  const seg = TAU / n;
  const fontSize = Math.max(11, Math.min(18, Math.round(230 / n) + 6));
  for (let i = 0; i < n; i++) {
    const start = rotation + i * seg;
    ctx.beginPath();
    ctx.moveTo(c, c);
    ctx.arc(c, c, r, start, start + seg);
    ctx.closePath();
    ctx.fillStyle = `hsl(${(i * 137.5) % 360}, 55%, 40%)`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(start + seg / 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'right';
    const label = options[i].length > 16 ? options[i].slice(0, 15) + '…' : options[i];
    ctx.fillText(label, r - 14, fontSize / 3);
    ctx.restore();
  }
}

function refreshOptions() {
  options = readOptions();
  drawWheel();
}

function spinWheel() {
  if (spinning) return;
  refreshOptions();
  const winnerEl = $('winner');
  if (options.length < 2) { winnerEl.textContent = 'Add at least 2 options first.'; return; }

  const n = options.length, seg = TAU / n;
  const pick = randInt(n);
  // Rotation that puts the middle of the chosen segment under the pointer (top of the wheel),
  // with a small random offset inside the segment and several full turns.
  const jitter = (randInt(1001) / 1000 - 0.5) * seg * 0.7;
  const base = -Math.PI / 2 - (pick + 0.5) * seg + jitter;
  const delta = (((base - rotation) % TAU) + TAU) % TAU;
  const startRot = rotation;
  const target = rotation + TAU * (4 + randInt(3)) + delta;
  const duration = 4000;
  winnerEl.textContent = '';

  const finish = () => {
    rotation = target % TAU;
    drawWheel();
    spinning = false;
    $('spin-btn').disabled = false;
    winnerEl.textContent = options[pick];
    addHistory('Wheel: ' + options[pick]);
    if ($('remove-picked').checked) {
      options.splice(pick, 1);
      $('options').value = options.join('\n');
      rotation = 0;
      drawWheel();
    }
  };

  spinning = true;
  $('spin-btn').disabled = true;
  if (reducedMotion) { rotation = target; finish(); return; }

  const t0 = performance.now();
  (function frame(now) {
    const t = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out
    rotation = startRot + (target - startRot) * eased;
    drawWheel();
    if (t < 1) requestAnimationFrame(frame); else finish();
  })(t0);
}

$('options').addEventListener('input', () => { if (!spinning) { $('winner').textContent = ''; refreshOptions(); } });
$('spin-btn').addEventListener('click', spinWheel);

/* ---------- Start ---------- */
$('options').value = 'Pizza\nBurgers\nSushi\nTacos';
refreshOptions();
renderHistory();
