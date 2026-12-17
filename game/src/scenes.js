// The five scenes. Each builder returns a backdrop painter plus a list of
// items (see shapes.js). Items flagged `m: 1` may carry a difference; the
// mutation engine below picks well-spread items and applies one fair change
// each (recolour, hide, resize, flip or pattern swap) to the right panel only.
import { rand, randInt, pick, shuffle } from './random.js';

export const W = 640, H = 480;

const I = (kind, x, y, s, c, c2, o = {}) => ({ kind, x, y, s, c, c2, flip: !!o.flip, pat: o.pat || 0, m: !!o.m, r: o.r || s * 0.75 });

function gradient(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function band(ctx, y, h, fill) { ctx.fillStyle = fill; ctx.fillRect(0, y, W, h); }
function hills(ctx, base, amp, fill, seedOff) {
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 16) {
    ctx.lineTo(x, base + Math.sin((x + seedOff) / 130) * amp + Math.sin((x + seedOff) / 47) * amp * 0.3);
  }
  ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

const BOAT_COLS = [['#c8553d', '#f2d492'], ['#2a7f8f', '#f6e7c8'], ['#e0a458', '#7a4a2b'], ['#5b7fb4', '#f2d492'], ['#7fb069', '#f6e7c8']];
const LANTERN_COLS = [['#e4572e', '#ffb35c'], ['#d1495b', '#f6c6d9'], ['#f2b04e', '#ffe3a3'], ['#2a9d8f', '#a8e6cf']];

function harbor(rng) {
  const items = [];
  items.push(I('sun', 512, 92, 58, '#ffb35c', '#ffd98a', { m: 1, r: 44 }));
  items.push(I('cloud', 120, 70, 52, '#fff3e2', '#f6d9b8', { m: 1 }));
  items.push(I('cloud', 330, 52, 40, '#fff8ec', '#f6d9b8', { m: 1 }));
  items.push(I('cloud', 452, 128, 34, '#ffeedd', '#f2cfa5', {}));
  for (let i = 0; i < 5; i++) items.push(I('gull', rand(rng, 60, 580), rand(rng, 40, 150), rand(rng, 20, 30), '#5a6b7d', '#e4572e', { m: i < 3, flip: rng() < 0.5 }));
  items.push(I('lighthouse', 78, 318, 62, '#c8553d', '#ffd98a', { m: 1, r: 52 }));
  items.push(I('rock', 78, 332, 66, '#7d8a99', '#5f6d7d', {}));
  items.push(I('rock', 150, 344, 40, '#8b98a8', '#6b7a8c', { m: 1 }));
  const boatAt = [[215, 330, 56], [360, 352, 68], [505, 326, 48], [440, 392, 60], [255, 404, 44]];
  boatAt.forEach(([x, y, s], i) => {
    const [c, c2] = BOAT_COLS[i % BOAT_COLS.length];
    items.push(I('boat', x, y, s, c, c2, { m: 1, flip: i % 2 === 1, pat: i % 3, r: s * 0.72 }));
  });
  for (let i = 0; i < 9; i++) items.push(I('wave', rand(rng, 40, 610), rand(rng, 330, 452), rand(rng, 26, 44), 'rgba(255,255,255,0.55)', '', { m: i < 3 }));
  // pier with crates, barrels and lanterns
  items.push(I('crate', 548, 438, 46, '#b08954', '#7a5a40', { m: 1 }));
  items.push(I('crate', 596, 442, 38, '#c49a63', '#7a5a40', { m: 1 }));
  items.push(I('crate', 566, 398, 34, '#a67c4e', '#6e4f33', { m: 1 }));
  items.push(I('barrel', 492, 440, 40, '#8a6a52', '#5b4632', { m: 1 }));
  items.push(I('barrel', 128, 444, 36, '#96714f', '#5b4632', { m: 1 }));
  [[180, 210], [300, 196], [420, 210], [540, 196]].forEach(([x, y], i) => {
    const [c, c2] = LANTERN_COLS[i % 4];
    items.push(I('lantern', x, y, 34, c, c2, { m: 1, pat: i % 3 }));
  });
  items.push(I('bunting', 320, 168, 150, '#e4572e', '#2a9d8f', { m: 1, r: 60 }));
  items.push(I('cat', 452, 448, 34, '#4a4a55', '#d9d9e3', { m: 1, pat: 1 }));
  return {
    name: 'Harbor Dawn', sub: 'Boats, lanterns and one patient cat',
    bg(ctx) {
      gradient(ctx, '#f7c98b', '#fdeeda');
      band(ctx, 300, 180, '#3e7d96');
      band(ctx, 300, 10, '#5b9db4');
      ctx.fillStyle = 'rgba(255,179,92,0.35)';
      ctx.beginPath(); ctx.moveTo(470, 300); ctx.lineTo(556, 300); ctx.lineTo(590, 480); ctx.lineTo(436, 480); ctx.closePath(); ctx.fill();
      band(ctx, 428, 52, '#8a6a52'); band(ctx, 428, 8, '#a3805f');
      for (let x = 0; x < W; x += 64) { ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(x, 428, 3, 52); }
    },
    items,
  };
}

function market(rng) {
  const items = [];
  const houses = [[92, 330, 96, '#e8b4a0', '#b3543f'], [238, 330, 110, '#f2d492', '#8a5a44'], [402, 330, 100, '#a8c3a0', '#5d7a52'], [548, 330, 104, '#e6c9d8', '#9c5a78']];
  houses.forEach(([x, y, s, c, c2], i) => items.push(I('house', x, y, s, c, c2, { m: 1, pat: i % 3, r: 62 })));
  items.push(I('awning', 238, 300, 62, '#c8553d', '#fff3e2', { m: 1 }));
  items.push(I('awning', 548, 296, 58, '#2a9d8f', '#fff3e2', { m: 1 }));
  items.push(I('awning', 92, 306, 52, '#e0a458', '#fff3e2', { m: 1 }));
  items.push(I('stall', 150, 448, 62, '#e4572e', '#7fb069', { m: 1, r: 56 }));
  items.push(I('stall', 470, 452, 68, '#d1495b', '#f2b04e', { m: 1, pat: 1, r: 60 }));
  items.push(I('sign', 330, 356, 44, '#2a7f8f', '#ffd98a', { m: 1 }));
  items.push(I('sign', 596, 372, 38, '#b3543f', '#fff3e2', { m: 1, flip: true, pat: 1 }));
  items.push(I('bunting', 170, 108, 150, '#e4572e', '#f2b04e', { m: 1, r: 58 }));
  items.push(I('bunting', 470, 92, 150, '#2a9d8f', '#d1495b', { m: 1, pat: 2, r: 58 }));
  items.push(I('lamp', 316, 452, 52, '#3c4658', '#ffd98a', { m: 1, r: 44 }));
  items.push(I('lamp', 40, 448, 46, '#3c4658', '#ffd98a', { m: 1, r: 40 }));
  items.push(I('cat', 372, 440, 38, '#e08a3c', '#fff3e2', { m: 1, pat: 2, flip: true }));
  items.push(I('crate', 262, 448, 40, '#b08954', '#7a5a40', { m: 1 }));
  items.push(I('barrel', 306, 444, 38, '#8a6a52', '#5b4632', { m: 1 }));
  items.push(I('gift', 548, 436, 40, '#7a5aa0', '#ffd98a', { m: 1 }));
  items.push(I('balloon', 420, 150, 40, '#d1495b', '#f6c6d9', { m: 1, pat: 1 }));
  items.push(I('balloon', 96, 168, 34, '#2a9d8f', '#a8e6cf', { m: 1, pat: 2 }));
  items.push(I('cloud', 320, 56, 44, '#ffffff', '#e8eef5', { m: 1 }));
  items.push(I('sun', 584, 64, 46, '#ffd166', '#ffe3a3', { m: 1, r: 38 }));
  for (let i = 0; i < 6; i++) items.push(I('flower', rand(rng, 30, 620), rand(rng, 452, 472), rand(rng, 22, 30), pick(rng, ['#e07a9b', '#f2b04e', '#b388d9']), '#fff3d6', { m: i < 3 }));
  return {
    name: 'Market Street', sub: 'Awnings, fruit stalls and bunting',
    bg(ctx) {
      gradient(ctx, '#bfe3f2', '#fdf3e0');
      band(ctx, 330, 150, '#cbb59a'); band(ctx, 330, 8, '#b39a7a');
      for (let x = 0; x < W; x += 80) { ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, 330, 3, 150); }
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 408, W, 4);
    },
    items,
  };
}

function camp(rng) {
  const items = [];
  items.push(I('moon', 540, 84, 56, '#f6ecd2', '#2b3350', { m: 1, r: 40 }));
  for (let i = 0; i < 16; i++) items.push(I('star', rand(rng, 24, 620), rand(rng, 24, 190), rand(rng, 12, 22), '#ffe9b0', '', { m: i < 5, pat: i % 3 }));
  const pines = [[56, 400, 92], [140, 420, 76], [520, 408, 96], [596, 428, 72], [452, 396, 64], [210, 392, 58]];
  pines.forEach(([x, y, s], i) => items.push(I('pine', x, y, s, '#2e5d4b', '#3c7a5e', { m: 1, pat: i % 3, r: s * 0.62 })));
  items.push(I('tent', 300, 428, 96, '#e07a3f', '#b3543f', { m: 1, pat: 1, r: 72 }));
  items.push(I('campfire', 428, 446, 56, '#e4572e', '#f2b04e', { m: 1, pat: 1 }));
  items.push(I('owl', 140, 300, 40, '#8a6a52', '#e8dcc8', { m: 1, pat: 1 }));
  items.push(I('backpack', 196, 446, 44, '#2a7f8f', '#e0a458', { m: 1, pat: 1 }));
  items.push(I('lantern', 356, 404, 32, '#f2b04e', '#ffe3a3', { m: 1 }));
  items.push(I('lantern', 500, 356, 28, '#e4572e', '#ffb35c', { m: 1, pat: 2 }));
  const shrooms = [[84, 452, 30], [250, 462, 24], [556, 460, 34], [368, 466, 22]];
  shrooms.forEach(([x, y, s], i) => items.push(I('mushroom', x, y, s, i % 2 ? '#c8553d' : '#d1495b', '#fff3e2', { m: 1, pat: i % 3 })));
  for (let i = 0; i < 8; i++) items.push(I('grass', rand(rng, 30, 620), rand(rng, 430, 474), rand(rng, 24, 36), '#3c7a5e', '#2e5d4b', { m: i < 3 }));
  items.push(I('rock', 470, 466, 38, '#6b7a8c', '#4e5a6a', { m: 1 }));
  items.push(I('butterfly', 240, 210, 30, '#b388d9', '#7a5aa0', { m: 1 }));
  items.push(I('cat', 96, 452, 32, '#3a3a44', '#8a8a99', { m: 1, flip: true }));
  return {
    name: 'Forest Camp', sub: 'Pines, a tent and a watchful owl',
    bg(ctx) {
      gradient(ctx, '#232c4a', '#3d4a6e');
      hills(ctx, 330, 26, '#2c4a3e', 40);
      hills(ctx, 392, 18, '#22402f', 190);
      band(ctx, 440, 40, '#1d3628');
    },
    items,
  };
}

function observatory(rng) {
  const items = [];
  items.push(I('moon', 92, 80, 52, '#f6ecd2', '#1d2440', { m: 1, flip: true, r: 38 }));
  for (let i = 0; i < 18; i++) items.push(I('star', rand(rng, 20, 624), rand(rng, 20, 210), rand(rng, 11, 21), pick(rng, ['#ffe9b0', '#cfe3ff', '#ffffff']), '', { m: i < 5, pat: i % 3 }));
  items.push(I('planet', 500, 108, 54, '#e0a458', '#c47b3a', { m: 1, r: 46 }));
  items.push(I('planet', 356, 66, 34, '#7fb4d9', '#4a7fa5', { m: 1, pat: 1 }));
  items.push(I('rocket', 586, 238, 46, '#c8553d', '#7fb4d9', { m: 1, r: 44 }));
  items.push(I('dome', 250, 436, 118, '#8fa3c4', '#e8e2d4', { m: 1, r: 84 }));
  items.push(I('pine', 72, 448, 84, '#274a3a', '#35634d', { m: 1, pat: 2, r: 52 }));
  items.push(I('pine', 560, 452, 76, '#274a3a', '#35634d', { m: 1, r: 48 }));
  items.push(I('pine', 452, 428, 58, '#2e5d4b', '#3c7a5e', { m: 1, pat: 1 }));
  items.push(I('fence', 120, 462, 56, '#a3805f', '#7a5a40', { m: 1, r: 50 }));
  items.push(I('fence', 500, 466, 56, '#a3805f', '#7a5a40', { m: 1, r: 50 }));
  items.push(I('lamp', 388, 458, 48, '#3c4658', '#ffe9b0', { m: 1, r: 42 }));
  items.push(I('sign', 420, 392, 40, '#4a5a8a', '#ffe9b0', { m: 1, pat: 2 }));
  items.push(I('cat', 330, 456, 34, '#d9d9e3', '#8a8a99', { m: 1, pat: 2 }));
  items.push(I('gift', 150, 446, 36, '#4a7fa5', '#ffe9b0', { m: 1 }));
  for (let i = 0; i < 7; i++) items.push(I('flower', rand(rng, 26, 620), rand(rng, 448, 474), rand(rng, 20, 29), pick(rng, ['#e07a9b', '#b388d9', '#f2e38a']), '#fff3d6', { m: i < 3 }));
  for (let i = 0; i < 5; i++) items.push(I('grass', rand(rng, 30, 620), rand(rng, 440, 472), rand(rng, 22, 32), '#35634d', '#274a3a', { m: i < 2 }));
  return {
    name: 'Observatory Hill', sub: 'A dome, two planets and a small rocket',
    bg(ctx) {
      gradient(ctx, '#1d2440', '#3a4470');
      hills(ctx, 348, 30, '#2c3a52', 90);
      hills(ctx, 408, 20, '#22331f', 260);
      band(ctx, 448, 32, '#1a2b1a');
    },
    items,
  };
}

function garden(rng) {
  const items = [];
  items.push(I('sun', 84, 78, 50, '#ffd166', '#ffe3a3', { m: 1, r: 40 }));
  items.push(I('cloud', 300, 62, 46, '#ffffff', '#e3ecf2', { m: 1 }));
  items.push(I('cloud', 520, 92, 38, '#fdf6ec', '#ecdfc8', { m: 1 }));
  items.push(I('pagoda', 118, 372, 92, '#a63d40', '#f2b04e', { m: 1, r: 78 }));
  items.push(I('bamboo', 560, 396, 78, '#5d8a52', '#7fb069', { m: 1, r: 64 }));
  items.push(I('bamboo', 252, 384, 62, '#6b9a5e', '#8fbc7a', { m: 1, r: 54 }));
  items.push(I('bridge', 400, 372, 108, '#b3543f', '#7a3b2b', { m: 1, r: 76 }));
  const koi = [[150, 428, 44], [330, 448, 52], [520, 434, 40], [440, 404, 34]];
  koi.forEach(([x, y, s], i) => items.push(I('koi', x, y, s, i % 2 ? '#f2f2f2' : '#e07a3f', i % 2 ? '#e07a3f' : '#fff3e2', { m: 1, flip: i % 2 === 1, pat: i % 3 })));
  const pads = [[86, 452, 40], [238, 424, 34], [586, 458, 44], [368, 470, 30]];
  pads.forEach(([x, y, s], i) => items.push(I('lilypad', x, y, s, '#4e7a45', '#6b9a5e', { m: 1, pat: i % 2 })));
  [[206, 300], [330, 282], [478, 300]].forEach(([x, y], i) => {
    const [c, c2] = LANTERN_COLS[(i + 1) % 4];
    items.push(I('lantern', x, y, 32, c, c2, { m: 1, pat: i % 3 }));
  });
  items.push(I('teapot', 96, 452, 40, '#2a7f8f', '#1d5a66', { m: 1, pat: 1 }));
  items.push(I('cup', 156, 458, 30, '#f4ead8', '#2a7f8f', { m: 1, pat: 1 }));
  items.push(I('cup', 540, 402, 26, '#f4ead8', '#a63d40', { m: 1 }));
  items.push(I('butterfly', 430, 180, 32, '#e07a9b', '#b3543f', { m: 1 }));
  items.push(I('butterfly', 180, 150, 26, '#7fb4d9', '#4a5a8a', { m: 1, flip: true }));
  items.push(I('rock', 300, 392, 42, '#8b98a8', '#6b7a8c', { m: 1 }));
  items.push(I('cat', 486, 352, 32, '#e8e2d4', '#b3543f', { m: 1, pat: 2 }));
  for (let i = 0; i < 6; i++) items.push(I('flower', rand(rng, 24, 624), rand(rng, 368, 396), rand(rng, 20, 28), pick(rng, ['#e07a9b', '#f2b04e', '#ffffff']), '#f2b04e', { m: i < 3 }));
  return {
    name: 'Tea Garden', sub: 'Koi, a red bridge and quiet lanterns',
    bg(ctx) {
      gradient(ctx, '#cfe8d8', '#fdf3e0');
      band(ctx, 356, 44, '#7fae6b');
      band(ctx, 396, 84, '#5b9db4');
      band(ctx, 396, 8, '#7fb8cc');
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let i = 0; i < 7; i++) ctx.fillRect(30 + i * 92, 416 + (i % 3) * 20, 44, 4);
    },
    items,
  };
}

export const SCENES = [harbor, market, camp, observatory, garden];

// Difficulty ladder: more differences, less time, subtler mutations.
export const LEVELS = [
  { scene: 0, diffs: 5, time: 150, subtle: 0 },
  { scene: 1, diffs: 6, time: 150, subtle: 0 },
  { scene: 2, diffs: 7, time: 140, subtle: 1 },
  { scene: 3, diffs: 8, time: 140, subtle: 1 },
  { scene: 4, diffs: 9, time: 130, subtle: 2 },
  { scene: 1, diffs: 10, time: 120, subtle: 2 },
  { scene: 0, diffs: 11, time: 120, subtle: 2 },
  { scene: 3, diffs: 12, time: 110, subtle: 2 },
];

const RECOLORS = ['#c8553d', '#2a7f8f', '#e0a458', '#7fb069', '#7a5aa0', '#d1495b', '#4a7fa5', '#e07a9b'];

// Which mutations are actually visible on each kind (a flipped sun looks the
// same; a pattern swap needs a pattern). Hide/resize/recolour work anywhere.
const PAT_OK = new Set(['boat', 'lantern', 'house', 'stall', 'sign', 'bunting', 'cat', 'pine', 'tent', 'campfire', 'mushroom', 'owl', 'backpack', 'dome', 'planet', 'pagoda', 'koi', 'lilypad', 'teapot', 'cup', 'balloon', 'star']);
const FLIP_OK = new Set(['boat', 'sign', 'cat', 'moon', 'koi', 'teapot', 'rocket']);

// Build one level: a scene plus `diffs` mutations applied to the right panel.
// Returns {scene, diffs:[{item, type, x, y, r}]} where (x,y,r) is the hit zone.
export function buildLevel(levelIdx, rng) {
  const cfg = LEVELS[levelIdx % LEVELS.length];
  const scene = SCENES[cfg.scene](rng);
  const candidates = shuffle(rng, scene.items.filter((it) => it.m));
  const chosen = [];
  for (const it of candidates) {
    if (chosen.length >= cfg.diffs) break;
    if (chosen.some((c) => Math.hypot(c.x - it.x, c.y - it.y) < 78)) continue;
    chosen.push(it);
  }
  // If spacing starved us (dense scene), top up ignoring spacing.
  for (const it of candidates) {
    if (chosen.length >= cfg.diffs) break;
    if (!chosen.includes(it)) chosen.push(it);
  }
  const diffs = chosen.map((it) => {
    const types = ['recolor', 'hide', 'resize'];
    if (PAT_OK.has(it.kind)) types.push('pat', 'pat');
    if (FLIP_OK.has(it.kind)) types.push('flip');
    let type = pick(rng, types);
    if (cfg.subtle >= 2 && type === 'hide' && rng() < 0.6) type = 'recolor';
    const mut = { ...it };
    if (type === 'recolor') {
      let c = pick(rng, RECOLORS);
      if (c === it.c) c = RECOLORS[(RECOLORS.indexOf(c) + 3) % RECOLORS.length];
      mut.c = c;
    } else if (type === 'hide') mut.hidden = true;
    else if (type === 'pat') mut.pat = ((it.pat || 0) + randInt(rng, 1, 2)) % 3;
    else if (type === 'flip') mut.flip = !it.flip;
    else if (type === 'resize') mut.s = it.s * (cfg.subtle >= 1 ? pick(rng, [0.78, 1.28]) : pick(rng, [0.7, 1.4]));
    const groundKinds = new Set(['house', 'lighthouse', 'pine', 'tent', 'dome', 'pagoda', 'bamboo', 'lamp', 'fence', 'flower', 'stall', 'grass']);
    const cy = groundKinds.has(it.kind) ? it.y - it.s * 0.72 : it.y;
    return { item: it, mut, type, x: it.x, y: cy, r: Math.max(32, it.r), found: false };
  });
  return { cfg, scene, diffs };
}
