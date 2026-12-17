// Item painters: every object in every scene is drawn from these small vector
// routines. An item is {kind, x, y, s, c, c2, flip, pat}; (x, y) is its anchor
// (usually its visual centre), s its size in px, c/c2 its two colours, pat a
// pattern variant 0..2. Mutations only ever change c, c2, s, flip, pat or hide
// the item, so a difference is always a fair, visible change to one object.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
const F = (it) => (it.flip ? -1 : 1);

export const PAINTERS = {
  sun(ctx, it) {
    const { x, y, s } = it;
    ctx.save(); ctx.globalAlpha = 0.35; circle(ctx, x, y, s * 0.95, it.c); ctx.restore();
    circle(ctx, x, y, s * 0.62, it.c);
    circle(ctx, x - s * 0.18, y - s * 0.18, s * 0.2, it.c2);
  },
  moon(ctx, it) {
    const { x, y, s } = it;
    circle(ctx, x, y, s * 0.55, it.c);
    circle(ctx, x + F(it) * s * 0.28, y - s * 0.14, s * 0.46, it.c2);
    circle(ctx, x - F(it) * s * 0.2, y + s * 0.18, s * 0.09, it.c2);
  },
  cloud(ctx, it) {
    const { x, y, s } = it;
    ellipse(ctx, x, y, s * 0.62, s * 0.3, it.c);
    circle(ctx, x - s * 0.34, y + s * 0.02, s * 0.3, it.c);
    circle(ctx, x + s * 0.1, y - s * 0.2, s * 0.38, it.c);
    circle(ctx, x + s * 0.42, y + s * 0.04, s * 0.27, it.c);
    ellipse(ctx, x, y + s * 0.16, s * 0.55, s * 0.16, it.c2);
  },
  star(ctx, it) {
    const { x, y, s } = it;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.22 : s * 0.52;
      const a = -Math.PI / 2 + (i * Math.PI) / 5 + (it.pat || 0) * 0.35;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
  },
  gull(ctx, it) {
    const { x, y, s } = it, f = F(it);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55, y);
    ctx.quadraticCurveTo(x - s * 0.25, y - s * 0.34, x, y);
    ctx.quadraticCurveTo(x + s * 0.25, y - s * 0.34, x + s * 0.55, y);
    ctx.strokeStyle = it.c; ctx.lineWidth = Math.max(2, s * 0.09); ctx.lineCap = 'round'; ctx.stroke();
    circle(ctx, x + f * s * 0.06, y + s * 0.03, s * 0.09, it.c2);
  },
  boat(ctx, it) {
    const { x, y, s } = it, f = F(it);
    // hull
    ctx.beginPath();
    ctx.moveTo(x - s * 0.62, y);
    ctx.lineTo(x + s * 0.62, y);
    ctx.lineTo(x + s * 0.42, y + s * 0.34);
    ctx.lineTo(x - s * 0.42, y + s * 0.34);
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
    rect(ctx, x - s * 0.62, y - s * 0.07, s * 1.24, s * 0.09, it.c2);
    // mast + sails
    line(ctx, x, y, x, y - s * 1.05, '#5b4632', Math.max(2, s * 0.06));
    tri(ctx, x + f * s * 0.05, y - s * 1.02, x + f * s * 0.05, y - s * 0.1, x + f * s * 0.52, y - s * 0.1, it.c2);
    tri(ctx, x - f * s * 0.05, y - s * 0.92, x - f * s * 0.05, y - s * 0.1, x - f * s * 0.4, y - s * 0.1, '#fff6e8');
    if (it.pat === 1) circle(ctx, x + f * s * 0.22, y - s * 0.45, s * 0.11, it.c);
    if (it.pat === 2) { line(ctx, x + f * s * 0.08, y - s * 0.7, x + f * s * 0.36, y - s * 0.7, it.c, s * 0.07); line(ctx, x + f * s * 0.08, y - s * 0.42, x + f * s * 0.44, y - s * 0.42, it.c, s * 0.07); }
    // pennant
    tri(ctx, x, y - s * 1.05, x + f * s * 0.3, y - s * 0.97, x, y - s * 0.89, it.c);
  },
  lighthouse(ctx, it) {
    const { x, y, s } = it; // y = base
    tri(ctx, x - s * 0.34, y, x + s * 0.34, y, x + s * 0.2, y - s * 1.7, '#f4ead8');
    tri(ctx, x - s * 0.34, y, x + s * 0.34, y, x + s * 0.2, y - s * 1.7, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.34, y); ctx.lineTo(x + s * 0.34, y);
    ctx.lineTo(x + s * 0.2, y - s * 1.7); ctx.lineTo(x - s * 0.2, y - s * 1.7);
    ctx.closePath(); ctx.clip();
    for (let i = 0; i < 3; i++) rect(ctx, x - s * 0.4, y - s * (0.45 + i * 0.55), s * 0.8, s * 0.28, it.c);
    ctx.restore();
    rrect(ctx, x - s * 0.26, y - s * 2.02, s * 0.52, s * 0.34, s * 0.05, '#3c4658');
    circle(ctx, x, y - s * 1.85, s * 0.13, it.c2);
    tri(ctx, x - s * 0.34, y - s * 2.02, x + s * 0.34, y - s * 2.02, x, y - s * 2.34, it.c);
    rrect(ctx, x - s * 0.11, y - s * 0.42, s * 0.22, s * 0.42, s * 0.09, '#3c4658');
  },
  lantern(ctx, it) {
    const { x, y, s } = it;
    line(ctx, x, y - s * 0.85, x, y - s * 0.5, '#4a3b2c', Math.max(1.5, s * 0.05));
    ellipse(ctx, x, y, s * 0.42, s * 0.52, it.c);
    ctx.save(); ctx.globalAlpha = 0.5; ellipse(ctx, x, y, s * 0.24, s * 0.4, it.c2); ctx.restore();
    rect(ctx, x - s * 0.2, y - s * 0.58, s * 0.4, s * 0.1, '#4a3b2c');
    rect(ctx, x - s * 0.2, y + s * 0.48, s * 0.4, s * 0.1, '#4a3b2c');
    line(ctx, x, y + s * 0.58, x, y + s * 0.85, it.c, Math.max(2, s * 0.07));
    if (it.pat === 1) circle(ctx, x, y, s * 0.13, '#fff3d6');
    if (it.pat === 2) { line(ctx, x - s * 0.3, y - s * 0.2, x + s * 0.3, y - s * 0.2, it.c2, s * 0.06); line(ctx, x - s * 0.34, y + s * 0.16, x + s * 0.34, y + s * 0.16, it.c2, s * 0.06); }
  },
  crate(ctx, it) {
    const { x, y, s } = it;
    rrect(ctx, x - s * 0.5, y - s * 0.5, s, s, s * 0.06, it.c);
    ctx.strokeStyle = it.c2; ctx.lineWidth = Math.max(2, s * 0.07);
    ctx.strokeRect(x - s * 0.5, y - s * 0.5, s, s);
    line(ctx, x - s * 0.5, y - s * 0.5, x + s * 0.5, y + s * 0.5, it.c2, Math.max(2, s * 0.06));
    line(ctx, x + s * 0.5, y - s * 0.5, x - s * 0.5, y + s * 0.5, it.c2, Math.max(2, s * 0.06));
  },
  barrel(ctx, it) {
    const { x, y, s } = it;
    rrect(ctx, x - s * 0.36, y - s * 0.52, s * 0.72, s * 1.04, s * 0.16, it.c);
    rect(ctx, x - s * 0.37, y - s * 0.3, s * 0.74, s * 0.11, it.c2);
    rect(ctx, x - s * 0.37, y + s * 0.2, s * 0.74, s * 0.11, it.c2);
    ellipse(ctx, x, y - s * 0.52, s * 0.36, s * 0.1, it.c2);
  },
  house(ctx, it) {
    const { x, y, s } = it; // y = ground line
    rect(ctx, x - s * 0.55, y - s * 1.15, s * 1.1, s * 1.15, it.c);
    tri(ctx, x - s * 0.68, y - s * 1.15, x + s * 0.68, y - s * 1.15, x, y - s * 1.72, it.c2);
    rrect(ctx, x - s * 0.14, y - s * 0.62, s * 0.28, s * 0.62, s * 0.1, '#4a3b2c');
    circle(ctx, x + s * 0.07, y - s * 0.32, s * 0.035, '#ffd98a');
    const win = (wx, wy) => {
      rrect(ctx, wx - s * 0.13, wy - s * 0.15, s * 0.26, s * 0.3, s * 0.04, '#ffe9b0');
      line(ctx, wx, wy - s * 0.15, wx, wy + s * 0.15, '#4a3b2c', Math.max(1.5, s * 0.035));
      line(ctx, wx - s * 0.13, wy, wx + s * 0.13, wy, '#4a3b2c', Math.max(1.5, s * 0.035));
    };
    win(x - s * 0.34, y - s * 0.88); win(x + s * 0.34, y - s * 0.88);
    if (it.pat !== 1) win(x - s * 0.34, y - s * 0.34);
    if (it.pat === 2) win(x + s * 0.34, y - s * 0.34);
    rect(ctx, x + s * 0.3, y - s * 1.62, s * 0.16, s * 0.34, '#8a6a52');
  },
  awning(ctx, it) {
    const { x, y, s } = it;
    const n = 6;
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      const x0 = x - s * 0.75 + (i * s * 1.5) / n, x1 = x - s * 0.75 + ((i + 1) * s * 1.5) / n;
      ctx.moveTo(x0, y - s * 0.34); ctx.lineTo(x1, y - s * 0.34);
      ctx.lineTo(x1 + s * 0.06, y); ctx.lineTo(x0 + s * 0.06, y);
      ctx.closePath(); ctx.fillStyle = i % 2 ? it.c2 : it.c; ctx.fill();
      circle(ctx, (x0 + x1) / 2 + s * 0.06, y, s * 0.125, i % 2 ? it.c2 : it.c);
    }
  },
  stall(ctx, it) {
    const { x, y, s } = it; // y = ground
    rect(ctx, x - s * 0.62, y - s * 0.55, s * 1.24, s * 0.55, '#7a5a40');
    rect(ctx, x - s * 0.68, y - s * 0.66, s * 1.36, s * 0.13, '#96714f');
    const cols = [it.c, it.c2, '#f2b04e', '#7fb069'];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
      circle(ctx, x - s * 0.48 + i * s * 0.24 + (r ? s * 0.1 : 0), y - s * (0.78 + r * 0.2), s * 0.115, cols[(i + r + (it.pat || 0)) % 4]);
    }
    line(ctx, x - s * 0.66, y - s * 0.6, x - s * 0.66, y - s * 1.5, '#5b4632', Math.max(2, s * 0.05));
    line(ctx, x + s * 0.66, y - s * 0.6, x + s * 0.66, y - s * 1.5, '#5b4632', Math.max(2, s * 0.05));
  },
  sign(ctx, it) {
    const { x, y, s } = it, f = F(it);
    line(ctx, x - f * s * 0.5, y - s * 0.55, x - f * s * 0.5, y + s * 0.7, '#5b4632', Math.max(2, s * 0.07));
    ctx.beginPath();
    ctx.moveTo(x - f * s * 0.5, y - s * 0.5);
    ctx.lineTo(x + f * s * 0.42, y - s * 0.5);
    ctx.lineTo(x + f * s * 0.66, y - s * 0.22);
    ctx.lineTo(x + f * s * 0.42, y + s * 0.06);
    ctx.lineTo(x - f * s * 0.5, y + s * 0.06);
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
    circle(ctx, x + f * s * 0.05, y - s * 0.22, s * 0.13, it.c2);
    if (it.pat === 1) circle(ctx, x + f * s * 0.32, y - s * 0.22, s * 0.09, it.c2);
    if (it.pat === 2) line(ctx, x - f * s * 0.3, y - s * 0.22, x + f * s * 0.3, y - s * 0.22, it.c2, s * 0.08);
  },
  bunting(ctx, it) {
    const { x, y, s } = it;
    ctx.beginPath();
    ctx.moveTo(x - s, y - s * 0.3);
    ctx.quadraticCurveTo(x, y + s * 0.28, x + s, y - s * 0.3);
    ctx.strokeStyle = '#4a3b2c'; ctx.lineWidth = Math.max(1.5, s * 0.03); ctx.stroke();
    const cols = [it.c, it.c2, '#f2b04e', '#7fb069', '#e07a5f'];
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const px = x - s + 2 * s * t;
      const py = (1 - t) * (1 - t) * (y - s * 0.3) + 2 * (1 - t) * t * (y + s * 0.28) + t * t * (y - s * 0.3);
      tri(ctx, px - s * 0.1, py, px + s * 0.1, py, px, py + s * 0.3, cols[(i + (it.pat || 0)) % 5]);
    }
  },
  cat(ctx, it) {
    const { x, y, s } = it, f = F(it);
    ellipse(ctx, x, y, s * 0.42, s * 0.3, it.c);
    circle(ctx, x + f * s * 0.38, y - s * 0.26, s * 0.26, it.c);
    tri(ctx, x + f * s * 0.2, y - s * 0.44, x + f * s * 0.3, y - s * 0.68, x + f * s * 0.42, y - s * 0.46, it.c);
    tri(ctx, x + f * s * 0.44, y - s * 0.46, x + f * s * 0.58, y - s * 0.66, x + f * s * 0.6, y - s * 0.4, it.c);
    ctx.beginPath();
    ctx.moveTo(x - f * s * 0.4, y - s * 0.05);
    ctx.quadraticCurveTo(x - f * s * 0.78, y - s * 0.3, x - f * s * 0.66, y - s * 0.62);
    ctx.strokeStyle = it.c; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round'; ctx.stroke();
    circle(ctx, x + f * s * 0.46, y - s * 0.3, s * 0.045, '#2b2118');
    if (it.pat === 1) { line(ctx, x - s * 0.15, y - s * 0.28, x - s * 0.15, y + s * 0.05, it.c2, s * 0.08); line(ctx, x + s * 0.08, y - s * 0.3, x + s * 0.08, y + s * 0.05, it.c2, s * 0.08); }
    if (it.pat === 2) circle(ctx, x - s * 0.1, y - s * 0.05, s * 0.14, it.c2);
  },
  lamp(ctx, it) {
    const { x, y, s } = it; // y = ground
    line(ctx, x, y, x, y - s * 1.5, '#3c4658', Math.max(2.5, s * 0.07));
    ctx.save(); ctx.globalAlpha = 0.3; circle(ctx, x, y - s * 1.62, s * 0.42, it.c2); ctx.restore();
    circle(ctx, x, y - s * 1.62, s * 0.2, it.c2);
    tri(ctx, x - s * 0.3, y - s * 1.74, x + s * 0.3, y - s * 1.74, x, y - s * 1.98, it.c);
    rect(ctx, x - s * 0.16, y - s * 0.06, s * 0.32, s * 0.08, '#3c4658');
  },
  pine(ctx, it) {
    const { x, y, s } = it; // y = ground
    rect(ctx, x - s * 0.07, y - s * 0.34, s * 0.14, s * 0.34, '#5b4632');
    for (let i = 0; i < 3; i++) {
      const w = s * (0.62 - i * 0.15), ty = y - s * (0.3 + i * 0.52);
      tri(ctx, x - w, ty, x + w, ty, x, ty - s * 0.78, i % 2 ? it.c2 : it.c);
    }
    if (it.pat === 1) { circle(ctx, x - s * 0.2, y - s * 0.9, s * 0.07, '#e07a5f'); circle(ctx, x + s * 0.16, y - s * 1.25, s * 0.07, '#f2b04e'); circle(ctx, x, y - s * 0.55, s * 0.07, '#e07a5f'); }
    if (it.pat === 2) circle(ctx, x, y - s * 1.95, s * 0.1, '#ffd98a');
  },
  tent(ctx, it) {
    const { x, y, s } = it; // y = ground
    tri(ctx, x - s * 0.85, y, x + s * 0.85, y, x, y - s * 1.05, it.c);
    tri(ctx, x - s * 0.34, y, x + s * 0.34, y, x, y - s * 0.68, it.c2);
    line(ctx, x, y - s * 1.05, x, y - s * 1.28, '#5b4632', Math.max(2, s * 0.045));
    tri(ctx, x, y - s * 1.28, x + s * 0.34, y - s * 1.19, x, y - s * 1.1, it.c2);
    if (it.pat === 1) circle(ctx, x - s * 0.45, y - s * 0.3, s * 0.1, '#fff3d6');
    if (it.pat === 2) line(ctx, x - s * 0.62, y - s * 0.28, x + s * 0.62, y - s * 0.28, it.c2, s * 0.07);
  },
  campfire(ctx, it) {
    const { x, y, s } = it;
    ellipse(ctx, x, y + s * 0.28, s * 0.55, s * 0.16, '#6b5847');
    line(ctx, x - s * 0.42, y + s * 0.3, x + s * 0.3, y + s * 0.08, '#5b4632', s * 0.13);
    line(ctx, x + s * 0.42, y + s * 0.3, x - s * 0.3, y + s * 0.08, '#7a5a40', s * 0.13);
    const flame = (fx, fh, col) => {
      ctx.beginPath();
      ctx.moveTo(fx - s * 0.2, y + s * 0.14);
      ctx.quadraticCurveTo(fx - s * 0.24, y - fh * 0.55, fx, y - fh);
      ctx.quadraticCurveTo(fx + s * 0.24, y - fh * 0.55, fx + s * 0.2, y + s * 0.14);
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    };
    flame(x, s * 0.85, it.c); flame(x - s * 0.16, s * 0.55, it.c2); flame(x + s * 0.17, s * 0.62, it.c2);
    flame(x, s * 0.42, '#ffe9b0');
    circle(ctx, x - s * 0.3, y - s * 0.75, s * 0.045, '#ffd98a');
    circle(ctx, x + s * 0.24, y - s * 0.95, s * 0.04, '#ffd98a');
    if (it.pat === 1) circle(ctx, x + s * 0.05, y - s * 1.15, s * 0.05, '#ffd98a');
  },
  mushroom(ctx, it) {
    const { x, y, s } = it;
    rrect(ctx, x - s * 0.13, y - s * 0.05, s * 0.26, s * 0.42, s * 0.1, '#f4ead8');
    ctx.beginPath(); ctx.arc(x, y, s * 0.48, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = it.c; ctx.fill();
    circle(ctx, x - s * 0.2, y - s * 0.24, s * 0.09, it.c2);
    circle(ctx, x + s * 0.16, y - s * 0.34, s * 0.07, it.c2);
    if (it.pat !== 1) circle(ctx, x + s * 0.3, y - s * 0.12, s * 0.06, it.c2);
    if (it.pat === 2) circle(ctx, x - s * 0.36, y - s * 0.08, s * 0.055, it.c2);
  },
  owl(ctx, it) {
    const { x, y, s } = it;
    ellipse(ctx, x, y, s * 0.34, s * 0.46, it.c);
    ellipse(ctx, x, y + s * 0.14, s * 0.22, s * 0.3, it.c2);
    tri(ctx, x - s * 0.3, y - s * 0.34, x - s * 0.36, y - s * 0.58, x - s * 0.1, y - s * 0.44, it.c);
    tri(ctx, x + s * 0.3, y - s * 0.34, x + s * 0.36, y - s * 0.58, x + s * 0.1, y - s * 0.44, it.c);
    circle(ctx, x - s * 0.14, y - s * 0.2, s * 0.13, '#fff6e8');
    circle(ctx, x + s * 0.14, y - s * 0.2, s * 0.13, '#fff6e8');
    circle(ctx, x - s * 0.14, y - s * 0.2, s * 0.06, '#2b2118');
    circle(ctx, x + s * 0.14, y - s * 0.2, s * 0.06, '#2b2118');
    tri(ctx, x - s * 0.06, y - s * 0.06, x + s * 0.06, y - s * 0.06, x, y + s * 0.05, '#f2b04e');
    if (it.pat === 1) { line(ctx, x - s * 0.34, y + s * 0.5, x + s * 0.34, y + s * 0.5, '#5b4632', s * 0.08); }
  },
  backpack(ctx, it) {
    const { x, y, s } = it;
    rrect(ctx, x - s * 0.36, y - s * 0.52, s * 0.72, s * 1.04, s * 0.2, it.c);
    rrect(ctx, x - s * 0.24, y - s * 0.66, s * 0.48, s * 0.3, s * 0.14, it.c2);
    rrect(ctx, x - s * 0.22, y + s * 0.05, s * 0.44, s * 0.36, s * 0.1, it.c2);
    line(ctx, x - s * 0.36, y - s * 0.2, x + s * 0.36, y - s * 0.2, 'rgba(0,0,0,0.18)', s * 0.06);
    if (it.pat === 1) circle(ctx, x, y - s * 0.36, s * 0.1, '#ffd98a');
  },
  dome(ctx, it) {
    const { x, y, s } = it; // y = ground
    rect(ctx, x - s * 0.72, y - s * 0.85, s * 1.44, s * 0.85, it.c2);
    ctx.beginPath(); ctx.arc(x, y - s * 0.85, s * 0.72, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = it.c; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y - s * 0.85, s * 0.72, Math.PI, 0); ctx.closePath(); ctx.clip();
    rect(ctx, x + s * 0.18, y - s * 1.6, s * 0.2, s * 0.8, '#2b3350');
    ctx.restore();
    line(ctx, x + s * 0.28, y - s * 1.5, x + s * 0.85, y - s * 1.95, '#dfe6f5', s * 0.13);
    circle(ctx, x + s * 0.88, y - s * 1.97, s * 0.1, '#dfe6f5');
    rrect(ctx, x - s * 0.15, y - s * 0.55, s * 0.3, s * 0.55, s * 0.12, '#2b3350');
    circle(ctx, x - s * 0.45, y - s * 0.5, s * 0.11, '#ffe9b0');
    if (it.pat !== 1) circle(ctx, x + s * 0.45, y - s * 0.5, s * 0.11, '#ffe9b0');
  },
  planet(ctx, it) {
    const { x, y, s } = it;
    circle(ctx, x, y, s * 0.42, it.c);
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, s * 0.42, 0, Math.PI * 2); ctx.clip();
    ellipse(ctx, x - s * 0.15, y - s * 0.12, s * 0.3, s * 0.12, it.c2);
    ellipse(ctx, x + s * 0.2, y + s * 0.18, s * 0.26, s * 0.1, it.c2);
    ctx.restore();
    if (it.pat !== 1) {
      ctx.beginPath(); ctx.ellipse(x, y, s * 0.72, s * 0.2, -0.32, 0, Math.PI * 2);
      ctx.strokeStyle = it.c2; ctx.lineWidth = s * 0.1; ctx.stroke();
    }
    if (it.pat === 2) circle(ctx, x + s * 0.62, y - s * 0.5, s * 0.13, it.c2);
  },
  rocket(ctx, it) {
    const { x, y, s } = it, f = F(it);
    ctx.save(); ctx.translate(x, y); ctx.rotate(f * 0.5);
    ellipse(ctx, 0, 0, s * 0.3, s * 0.62, '#eef1f8');
    tri(ctx, -s * 0.3, -s * 0.32, s * 0.3, -s * 0.32, 0, -s * 0.85, it.c);
    circle(ctx, 0, -s * 0.12, s * 0.15, it.c2);
    circle(ctx, 0, -s * 0.12, s * 0.09, '#bfe3ff');
    tri(ctx, -s * 0.28, s * 0.2, -s * 0.58, s * 0.62, -s * 0.24, s * 0.58, it.c);
    tri(ctx, s * 0.28, s * 0.2, s * 0.58, s * 0.62, s * 0.24, s * 0.58, it.c);
    tri(ctx, -s * 0.14, s * 0.6, s * 0.14, s * 0.6, 0, s * 1.0, '#f2b04e');
    ctx.restore();
  },
  fence(ctx, it) {
    const { x, y, s } = it; // y = ground
    for (let i = 0; i < 5; i++) {
      const px = x - s * 0.8 + i * s * 0.4;
      rect(ctx, px - s * 0.06, y - s * 0.55, s * 0.12, s * 0.55, it.c);
      tri(ctx, px - s * 0.06, y - s * 0.55, px + s * 0.06, y - s * 0.55, px, y - s * 0.68, it.c);
    }
    rect(ctx, x - s * 0.86, y - s * 0.42, s * 1.72, s * 0.09, it.c2);
    rect(ctx, x - s * 0.86, y - s * 0.18, s * 1.72, s * 0.09, it.c2);
  },
  flower(ctx, it) {
    const { x, y, s } = it; // y = ground
    line(ctx, x, y, x, y - s * 0.55, '#4e7a45', Math.max(2, s * 0.07));
    ellipse(ctx, x - s * 0.16, y - s * 0.28, s * 0.16, s * 0.07, '#5d8a52', -0.6);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      circle(ctx, x + Math.cos(a) * s * 0.2, y - s * 0.68 + Math.sin(a) * s * 0.2, s * 0.17, it.c);
    }
    circle(ctx, x, y - s * 0.68, s * 0.14, it.c2);
  },
  pagoda(ctx, it) {
    const { x, y, s } = it; // y = ground
    const tier = (ty, w, h) => {
      rect(ctx, x - w * 0.36, ty - h, w * 0.72, h, '#f4ead8');
      ctx.beginPath();
      ctx.moveTo(x - w * 0.62, ty - h);
      ctx.quadraticCurveTo(x, ty - h - s * 0.34, x + w * 0.62, ty - h);
      ctx.quadraticCurveTo(x, ty - h - s * 0.08, x - w * 0.62, ty - h);
      ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
      circle(ctx, x - w * 0.62, ty - h - s * 0.02, s * 0.045, it.c2);
      circle(ctx, x + w * 0.62, ty - h - s * 0.02, s * 0.045, it.c2);
    };
    tier(y, s * 1.5, s * 0.62);
    tier(y - s * 0.95, s * 1.15, s * 0.55);
    tier(y - s * 1.78, s * 0.82, s * 0.48);
    line(ctx, x, y - s * 2.45, x, y - s * 2.75, it.c2, Math.max(2, s * 0.05));
    circle(ctx, x, y - s * 2.8, s * 0.08, it.c2);
    rrect(ctx, x - s * 0.14, y - s * 0.5, s * 0.28, s * 0.5, s * 0.1, '#4a3b2c');
    circle(ctx, x, y - s * 1.22, s * 0.11, '#ffe9b0');
    if (it.pat !== 1) circle(ctx, x, y - s * 2.0, s * 0.09, '#ffe9b0');
  },
  bridge(ctx, it) {
    const { x, y, s } = it;
    ctx.beginPath();
    ctx.moveTo(x - s, y);
    ctx.quadraticCurveTo(x, y - s * 0.85, x + s, y);
    ctx.lineTo(x + s, y + s * 0.22);
    ctx.quadraticCurveTo(x, y - s * 0.55, x - s, y + s * 0.22);
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
    for (let i = 0; i < 5; i++) {
      const t = i / 4, px = x - s + 2 * s * t;
      const py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y - s * 0.85) + t * t * y;
      line(ctx, px, py, px, py - s * 0.3, it.c2, Math.max(2.5, s * 0.06));
      circle(ctx, px, py - s * 0.34, s * 0.06, it.c2);
    }
    ctx.beginPath();
    ctx.moveTo(x - s, y - s * 0.3);
    ctx.quadraticCurveTo(x, y - s * 1.12, x + s, y - s * 0.3);
    ctx.strokeStyle = it.c2; ctx.lineWidth = Math.max(2.5, s * 0.055); ctx.stroke();
  },
  koi(ctx, it) {
    const { x, y, s } = it, f = F(it);
    ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); ctx.rotate(it.pat === 2 ? 0.5 : 0.12);
    ellipse(ctx, 0, 0, s * 0.52, s * 0.24, it.c);
    tri(ctx, -s * 0.45, 0, -s * 0.85, -s * 0.3, -s * 0.8, s * 0.28, it.c);
    circle(ctx, s * 0.34, -s * 0.07, s * 0.05, '#2b2118');
    circle(ctx, -s * 0.05, s * 0.02, s * 0.13, it.c2);
    if (it.pat !== 1) circle(ctx, s * 0.22, s * 0.1, s * 0.09, it.c2);
    ellipse(ctx, s * 0.05, s * 0.24, s * 0.16, s * 0.07, it.c, 0.5);
    ctx.restore();
  },
  lilypad(ctx, it) {
    const { x, y, s } = it;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, s * 0.5, 0.5, Math.PI * 2 - 0.5);
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, s * 0.34, 0.6, Math.PI * 2 - 0.6);
    ctx.strokeStyle = it.c2; ctx.lineWidth = Math.max(1.5, s * 0.045); ctx.stroke();
    if (it.pat === 1) {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ellipse(ctx, x + Math.cos(a) * s * 0.13, y - s * 0.1 + Math.sin(a) * s * 0.08, s * 0.11, s * 0.06, '#f6c6d9', a);
      }
      circle(ctx, x, y - s * 0.1, s * 0.07, '#f2b04e');
    }
  },
  bamboo(ctx, it) {
    const { x, y, s } = it; // y = ground
    for (let i = -1; i <= 1; i++) {
      const px = x + i * s * 0.34, h = s * (1.9 - Math.abs(i) * 0.35);
      rrect(ctx, px - s * 0.09, y - h, s * 0.18, h, s * 0.08, i === 0 ? it.c : it.c2);
      for (let j = 1; j < 4; j++) line(ctx, px - s * 0.09, y - (h * j) / 4, px + s * 0.09, y - (h * j) / 4, 'rgba(0,0,0,0.22)', Math.max(1.5, s * 0.04));
      ellipse(ctx, px - s * 0.3, y - h + s * 0.15, s * 0.3, s * 0.08, it.c, -0.7);
      ellipse(ctx, px + s * 0.3, y - h + s * 0.4, s * 0.3, s * 0.08, it.c2, 0.7);
    }
  },
  teapot(ctx, it) {
    const { x, y, s } = it, f = F(it);
    ellipse(ctx, x, y, s * 0.46, s * 0.36, it.c);
    ellipse(ctx, x, y - s * 0.34, s * 0.24, s * 0.1, it.c2);
    circle(ctx, x, y - s * 0.46, s * 0.09, it.c2);
    ctx.beginPath();
    ctx.moveTo(x + f * s * 0.4, y - s * 0.12);
    ctx.quadraticCurveTo(x + f * s * 0.78, y - s * 0.3, x + f * s * 0.82, y - s * 0.52);
    ctx.lineTo(x + f * s * 0.62, y - s * 0.5);
    ctx.quadraticCurveTo(x + f * s * 0.55, y - s * 0.2, x + f * s * 0.36, y + s * 0.08);
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
    ctx.beginPath();
    ctx.arc(x - f * s * 0.52, y - s * 0.05, s * 0.24, -1.2, 1.2, f < 0);
    ctx.strokeStyle = it.c2; ctx.lineWidth = s * 0.09; ctx.stroke();
    if (it.pat === 1) circle(ctx, x, y + s * 0.02, s * 0.12, '#fff3d6');
    if (it.pat === 2) line(ctx, x - s * 0.36, y + s * 0.14, x + s * 0.36, y + s * 0.14, it.c2, s * 0.07);
  },
  cup(ctx, it) {
    const { x, y, s } = it;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.4, y - s * 0.3); ctx.lineTo(x + s * 0.4, y - s * 0.3);
    ctx.lineTo(x + s * 0.3, y + s * 0.32); ctx.lineTo(x - s * 0.3, y + s * 0.32);
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
    ellipse(ctx, x, y - s * 0.3, s * 0.4, s * 0.09, it.c2);
    ellipse(ctx, x, y + s * 0.42, s * 0.48, s * 0.09, it.c2);
    if (it.pat === 1) circle(ctx, x, y, s * 0.11, '#fff3d6');
  },
  wave(ctx, it) {
    const { x, y, s } = it;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.7, y);
    ctx.quadraticCurveTo(x - s * 0.35, y - s * 0.3, x, y);
    ctx.quadraticCurveTo(x + s * 0.35, y + s * 0.3, x + s * 0.7, y);
    ctx.strokeStyle = it.c; ctx.lineWidth = Math.max(2, s * 0.09); ctx.lineCap = 'round'; ctx.stroke();
  },
  rock(ctx, it) {
    const { x, y, s } = it;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55, y + s * 0.3);
    ctx.lineTo(x - s * 0.4, y - s * 0.15); ctx.lineTo(x - s * 0.05, y - s * 0.38);
    ctx.lineTo(x + s * 0.38, y - s * 0.2); ctx.lineTo(x + s * 0.55, y + s * 0.3);
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
    tri(ctx, x - s * 0.05, y - s * 0.38, x + s * 0.38, y - s * 0.2, x + s * 0.05, y + s * 0.3, it.c2);
  },
  grass(ctx, it) {
    const { x, y, s } = it;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * s * 0.16, y);
      ctx.quadraticCurveTo(x + i * s * 0.2, y - s * 0.4, x + i * s * 0.3, y - s * (0.55 - Math.abs(i) * 0.07));
      ctx.strokeStyle = i % 2 ? it.c2 : it.c; ctx.lineWidth = Math.max(2, s * 0.07); ctx.lineCap = 'round'; ctx.stroke();
    }
  },
  butterfly(ctx, it) {
    const { x, y, s } = it, f = F(it);
    ellipse(ctx, x - s * 0.3, y - s * 0.18, s * 0.3, s * 0.2, it.c, -0.6);
    ellipse(ctx, x + s * 0.3, y - s * 0.18, s * 0.3, s * 0.2, it.c, 0.6);
    ellipse(ctx, x - s * 0.24, y + s * 0.16, s * 0.22, s * 0.15, it.c2, 0.6);
    ellipse(ctx, x + s * 0.24, y + s * 0.16, s * 0.22, s * 0.15, it.c2, -0.6);
    ellipse(ctx, x, y, s * 0.09, s * 0.34, '#3a2e22');
    line(ctx, x, y - s * 0.3, x - f * s * 0.24, y - s * 0.55, '#3a2e22', Math.max(1.5, s * 0.04));
    line(ctx, x, y - s * 0.3, x + f * s * 0.24, y - s * 0.55, '#3a2e22', Math.max(1.5, s * 0.04));
    circle(ctx, x - s * 0.32, y - s * 0.2, s * 0.07, '#fff3d6');
    circle(ctx, x + s * 0.32, y - s * 0.2, s * 0.07, '#fff3d6');
  },
  balloon(ctx, it) {
    const { x, y, s } = it;
    ellipse(ctx, x, y - s * 0.3, s * 0.42, s * 0.52, it.c);
    ellipse(ctx, x - s * 0.15, y - s * 0.5, s * 0.13, s * 0.2, 'rgba(255,255,255,0.45)', -0.4);
    tri(ctx, x - s * 0.08, y + s * 0.2, x + s * 0.08, y + s * 0.2, x, y + s * 0.34, it.c2);
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.34);
    ctx.quadraticCurveTo(x + s * 0.18, y + s * 0.6, x, y + s * 0.9);
    ctx.strokeStyle = '#4a3b2c'; ctx.lineWidth = Math.max(1.5, s * 0.035); ctx.stroke();
    if (it.pat === 1) circle(ctx, x + s * 0.12, y - s * 0.18, s * 0.1, it.c2);
    if (it.pat === 2) line(ctx, x - s * 0.38, y - s * 0.3, x + s * 0.38, y - s * 0.3, it.c2, s * 0.08);
  },
  gift(ctx, it) {
    const { x, y, s } = it;
    rrect(ctx, x - s * 0.45, y - s * 0.35, s * 0.9, s * 0.8, s * 0.05, it.c);
    rect(ctx, x - s * 0.52, y - s * 0.52, s * 1.04, s * 0.2, it.c2);
    rect(ctx, x - s * 0.09, y - s * 0.52, s * 0.18, s * 0.97, it.c2);
    ellipse(ctx, x - s * 0.18, y - s * 0.66, s * 0.18, s * 0.1, it.c2, -0.6);
    ellipse(ctx, x + s * 0.18, y - s * 0.66, s * 0.18, s * 0.1, it.c2, 0.6);
  },
};
