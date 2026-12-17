// Lantern Twins — game state, rendering loop, input and screens.
// The two panels are painted from the same item list; the right panel swaps
// in each difference's mutated item. Found differences get a pulsing ring on
// both panels, so a click on either picture counts.
import { makeRng } from './random.js';
import { PAINTERS } from './shapes.js';
import { W, H, LEVELS, buildLevel } from './scenes.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const cvL = $('cvL'), cvR = $('cvR'), lens = $('lens');
const ctxL = cvL.getContext('2d'), ctxR = cvR.getContext('2d'), ctxLens = lens.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = Number(params.get('seed') || 20261217);

const G = {
  state: 'menu', // menu | play | clear | over | win | pause
  level: 0, score: 0, combo: 0, bestCombo: 0, hints: 3,
  timeLeft: 0, timeTotal: 1, lastTickSec: -1,
  board: null, particles: [], ripples: [], hintPulse: null,
  lensOn: false, mouse: null, startedAt: 0, mistakes: 0, totalFound: 0,
};

function paintPanel(ctx, mutated) {
  const { scene, diffs } = G.board;
  scene.bg(ctx);
  const mutByItem = new Map(diffs.map((d) => [d.item, d.mut]));
  for (const it of scene.items) {
    const draw = mutated && mutByItem.has(it) ? mutByItem.get(it) : it;
    if (draw.hidden) continue;
    PAINTERS[draw.kind](ctx, draw);
  }
  const t = performance.now() / 1000;
  for (const d of diffs) {
    if (!d.found) continue;
    const pulse = 1 + Math.sin(t * 3.2) * 0.05;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(36,26,51,0.85)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#f2b04e'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3d6'; ctx.fill();
  }
  if (G.hintPulse && performance.now() < G.hintPulse.until) {
    const d = G.hintPulse.diff;
    const k = 1 - (G.hintPulse.until - performance.now()) / 1600;
    for (const rr of [0.5 + k * 0.9, 0.5 + ((k + 0.5) % 1) * 0.9]) {
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * rr, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(42,157,143,${0.9 - rr * 0.5})`; ctx.lineWidth = 5; ctx.stroke();
    }
  }
  for (const r of G.ripples) {
    const k = (performance.now() - r.at) / 450;
    if (k > 1) continue;
    ctx.beginPath(); ctx.arc(r.x, r.y, 8 + k * 34, 0, Math.PI * 2);
    ctx.strokeStyle = r.ok ? `rgba(242,176,78,${1 - k})` : `rgba(228,87,46,${1 - k})`;
    ctx.lineWidth = 4; ctx.stroke();
    if (!r.ok) {
      ctx.strokeStyle = `rgba(228,87,46,${1 - k})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r.x - 11, r.y - 11); ctx.lineTo(r.x + 11, r.y + 11);
      ctx.moveTo(r.x + 11, r.y - 11); ctx.lineTo(r.x - 11, r.y + 11);
      ctx.stroke();
    }
  }
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0, ttl: 0.55 + Math.random() * 0.5,
      r: 2 + Math.random() * 3.5,
      c: ['#f2b04e', '#fff3d6', '#2a9d8f', '#e07a9b'][i % 4],
    });
  }
}
function stepParticles(dt) {
  for (const p of G.particles) {
    p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
  }
  G.particles = G.particles.filter((p) => p.life < p.ttl);
  for (const ctx of [ctxL, ctxR]) {
    for (const p of G.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function syncHud() {
  $('score').textContent = G.score;
  $('combo').textContent = `×${1 + Math.min(G.combo, 9)}`;
  const t = $('time');
  t.textContent = fmtTime(G.timeLeft);
  t.classList.toggle('warn', G.state === 'play' && G.timeLeft <= 15);
  const found = G.board ? G.board.diffs.filter((d) => d.found).length : 0;
  const total = G.board ? G.board.diffs.length : 0;
  $('found').textContent = `${found} / ${total}`;
  $('timerfill').style.width = `${Math.max(0, (G.timeLeft / G.timeTotal) * 100)}%`;
  $('timerfill').classList.toggle('low', G.timeLeft <= 15);
  $('btnHint').textContent = `Hint · ${G.hints}`;
  $('btnHint').disabled = G.hints <= 0 || G.state !== 'play';
  const pips = $('pips');
  if (pips.childElementCount !== total) {
    pips.innerHTML = '';
    for (let i = 0; i < total; i++) { const d = document.createElement('div'); d.className = 'pip'; pips.appendChild(d); }
  }
  [...pips.children].forEach((el, i) => el.classList.toggle('on', i < found));
}
let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

function overlay(html) {
  const ov = $('overlay');
  if (!html) { ov.hidden = true; ov.innerHTML = ''; return; }
  ov.hidden = false;
  ov.innerHTML = `<div class="card">${html}</div>`;
  ov.querySelectorAll('[data-act]').forEach((b) =>
    b.addEventListener('click', () => { sfx.click(); actions[b.dataset.act](); }));
}

function startLevel(idx, keepScore = true) {
  G.level = idx;
  if (!keepScore) { G.score = 0; G.mistakes = 0; G.totalFound = 0; G.bestCombo = 0; }
  G.combo = 0; G.hints = 3; G.particles = []; G.ripples = []; G.hintPulse = null;
  G.board = buildLevel(idx, makeRng(SEED + idx * 7919));
  G.timeTotal = G.board.cfg.time;
  G.timeLeft = G.timeTotal;
  G.lastTickSec = -1;
  G.state = 'play';
  $('levelName').textContent = `Level ${idx + 1} · ${G.board.scene.name}`;
  $('levelSub').textContent = G.board.scene.sub;
  overlay(null);
  syncHud();
  toast(`${G.board.diffs.length} differences hiding in ${G.board.scene.name}`);
}

const actions = {
  start: () => startLevel(0, false),
  next: () => startLevel(G.level + 1),
  retry: () => startLevel(G.level),
  again: () => startLevel(0, false),
  resume: () => { G.state = 'play'; overlay(null); syncHud(); },
};

function showMenu() {
  G.state = 'menu';
  G.board = buildLevel(0, makeRng(SEED));
  G.timeTotal = G.board.cfg.time; G.timeLeft = G.timeTotal;
  $('levelName').textContent = `Level 1 · ${G.board.scene.name}`;
  $('levelSub').textContent = G.board.scene.sub;
  overlay(`
    <h1>Lantern <span class="amp">Twins</span></h1>
    <p>Every scene exists twice — an original and its twin — but the twin
       has quietly changed a few things. A boat repainted. A cat gone.
       A lantern with one stripe too many.</p>
    <p>Click either picture where they differ. Find them all before the
       lanterns burn down.</p>
    <div class="rules">
      <span><b>8</b> levels</span><span><b>5</b> scenes</span>
      <span>wrong click <b>−5s</b></span><span><b>3</b> hints a level</span>
    </div>
    <div class="row"><button data-act="start">Start hunting</button></div>`);
  syncHud();
}

function levelCleared() {
  const bonus = Math.ceil(G.timeLeft) * 10;
  G.score += bonus;
  sfx.levelClear();
  if (G.level + 1 >= LEVELS.length) {
    G.state = 'win';
    overlay(`
      <h2>Every twin, untangled</h2>
      <p>You cleared all ${LEVELS.length} levels and spotted
         <b>${G.totalFound}</b> differences with only ${G.mistakes} wrong clicks.
         Best combo ×${1 + Math.min(G.bestCombo, 9)}.</p>
      <p class="big">Final score ${G.score}</p>
      <div class="row"><button data-act="again">Play again</button></div>`);
  } else {
    G.state = 'clear';
    overlay(`
      <h2>${G.board.scene.name} — solved</h2>
      <p>All ${G.board.diffs.length} differences found with ${fmtTime(G.timeLeft)} to spare.
         Time bonus <b>+${bonus}</b>.</p>
      <p class="big">Score ${G.score}</p>
      <div class="row"><button data-act="next">Next level</button>
      <button class="ghost" data-act="retry">Replay level</button></div>`);
  }
  syncHud();
}

function gameOver() {
  G.state = 'over';
  sfx.gameOver();
  const left = G.board.diffs.filter((d) => !d.found).length;
  overlay(`
    <h2>The lanterns went out</h2>
    <p>${left} difference${left === 1 ? '' : 's'} stayed hidden in ${G.board.scene.name}.
       They are circled in teal — study them, then try again.</p>
    <p class="big">Score ${G.score}</p>
    <div class="row"><button data-act="retry">Retry level</button>
    <button class="ghost" data-act="again">Start over</button></div>`);
  syncHud();
}

function onPick(x, y, panelEl) {
  if (G.state !== 'play') return;
  const d = G.board.diffs.find((dd) => !dd.found && Math.hypot(dd.x - x, dd.y - y) <= dd.r);
  if (d) {
    d.found = true;
    G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo); G.totalFound++;
    const gain = 100 * (1 + Math.min(G.combo - 1, 9));
    G.score += gain;
    G.ripples.push({ x: d.x, y: d.y, at: performance.now(), ok: true });
    burst(d.x, d.y);
    sfx.found(G.combo);
    const left = G.board.diffs.filter((dd) => !dd.found).length;
    toast(left ? `Found it! +${gain} · ${left} to go` : `Last one! +${gain}`);
    syncHud();
    if (!left) setTimeout(levelCleared, 650);
  } else {
    G.combo = 0; G.mistakes++;
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.ripples.push({ x, y, at: performance.now(), ok: false });
    panelEl.classList.remove('shake'); void panelEl.offsetWidth; panelEl.classList.add('shake');
    sfx.wrong();
    toast('Nothing different there · −5s');
    syncHud();
    if (G.timeLeft <= 0) gameOver();
  }
}

function useHint() {
  if (G.state !== 'play' || G.hints <= 0) return;
  const left = G.board.diffs.filter((d) => !d.found);
  if (!left.length) return;
  G.hints--; G.combo = 0;
  const d = left[Math.floor(Math.random() * left.length)];
  G.hintPulse = { diff: d, until: performance.now() + 1600 };
  sfx.hint();
  toast('A lantern flickers near something…');
  syncHud();
}

function togglePause() {
  if (G.state === 'play') {
    G.state = 'pause';
    overlay(`<h2>Paused</h2><p>The twins wait, patiently.</p>
      <div class="row"><button data-act="resume">Keep hunting</button></div>`);
  } else if (G.state === 'pause') actions.resume();
  syncHud();
}

function panelPos(ev, canvas) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * W,
    y: ((ev.clientY - r.top) / r.height) * H,
    px: ev.clientX, py: ev.clientY,
  };
}
for (const [cv, panel] of [[cvL, $('panelL')], [cvR, $('panelR')]]) {
  cv.addEventListener('click', (ev) => {
    const p = panelPos(ev, cv);
    onPick(p.x, p.y, panel);
  });
  cv.addEventListener('mousemove', (ev) => {
    G.mouse = { ...panelPos(ev, cv), canvas: cv };
  });
  cv.addEventListener('mouseleave', () => { G.mouse = null; lens.style.display = 'none'; });
}

function drawLens() {
  if (!G.lensOn || !G.mouse || G.state !== 'play') { lens.style.display = 'none'; return; }
  const stage = $('stage').getBoundingClientRect();
  const size = 190, zoom = 2.2, src = size / zoom;
  lens.style.display = 'block';
  lens.style.left = `${G.mouse.px - stage.left - size / 2}px`;
  lens.style.top = `${G.mouse.py - stage.top - size / 2}px`;
  ctxLens.clearRect(0, 0, 380, 380);
  ctxLens.save();
  ctxLens.beginPath(); ctxLens.arc(190, 190, 190, 0, Math.PI * 2); ctxLens.clip();
  ctxLens.drawImage(G.mouse.canvas,
    G.mouse.x - src / 2, G.mouse.y - src / 2, src, src, 0, 0, 380, 380);
  ctxLens.restore();
  ctxLens.strokeStyle = 'rgba(242,176,78,0.9)'; ctxLens.lineWidth = 2;
  ctxLens.beginPath();
  ctxLens.moveTo(190 - 14, 190); ctxLens.lineTo(190 + 14, 190);
  ctxLens.moveTo(190, 190 - 14); ctxLens.lineTo(190, 190 + 14);
  ctxLens.stroke();
}

$('btnHint').addEventListener('click', useHint);
$('btnPause').addEventListener('click', togglePause);
$('btnRestart').addEventListener('click', () => { if (G.state !== 'menu') startLevel(G.level); });
$('btnLens').addEventListener('click', () => {
  G.lensOn = !G.lensOn;
  $('btnLens').setAttribute('aria-pressed', String(G.lensOn));
});
$('btnMute').addEventListener('click', () => {
  setMuted(!isMuted());
  $('btnMute').textContent = isMuted() ? 'Sound off' : 'Sound on';
  $('btnMute').setAttribute('aria-pressed', String(isMuted()));
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'r' && G.state !== 'menu') startLevel(G.level);
  else if (k === 'm') $('btnLens').click();
  else if (k === 'enter' && G.state === 'menu') actions.start();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (G.state === 'play' && !SHOT) {
    G.timeLeft -= dt;
    const sec = Math.ceil(G.timeLeft);
    if (sec !== G.lastTickSec) {
      G.lastTickSec = sec;
      if (sec <= 10 && sec > 0) sfx.tick();
      syncHud();
    } else {
      $('timerfill').style.width = `${Math.max(0, (G.timeLeft / G.timeTotal) * 100)}%`;
    }
    if (G.timeLeft <= 0) { G.timeLeft = 0; gameOver(); }
  }
  if (G.board) {
    paintPanel(ctxL, false);
    paintPanel(ctxR, true);
    if (G.state === 'over') {
      for (const ctx of [ctxL, ctxR]) {
        for (const d of G.board.diffs) {
          if (d.found) continue;
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2);
          ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = 4;
          ctx.setLineDash([9, 7]); ctx.stroke(); ctx.setLineDash([]);
        }
      }
    }
    stepParticles(dt);
  }
  drawLens();
  requestAnimationFrame(frame);
}

// Screenshot modes pin a deterministic, photogenic board for the entry's
// screenshots (shots.json): start screen, mid-hunt with rings, victory.
function setupShot() {
  if (SHOT === 'start') { showMenu(); return; }
  if (SHOT === 'play') {
    startLevel(Math.min(LEVELS.length - 1, Number(params.get('lvl') || 1)), false);
    G.score = 750; G.combo = 3;
    G.board.diffs.slice(0, 3).forEach((d) => { d.found = true; });
    G.timeLeft = 96;
    toast('Found it! +300 · 3 to go');
    syncHud();
    return;
  }
  if (SHOT === 'end') {
    startLevel(4, false);
    G.level = LEVELS.length - 1;
    G.score = 6420; G.totalFound = 61; G.mistakes = 4; G.bestCombo = 6;
    G.board.diffs.forEach((d) => { d.found = true; });
    G.timeLeft = 41;
    levelCleared();
    return;
  }
  showMenu();
}
setupShot();
requestAnimationFrame(frame);

// Exposed for local logic tests; harmless in play.
window.__game = { G, startLevel, onPick, useHint, buildLevel, LEVELS };
