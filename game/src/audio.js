// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
// Browsers require a user gesture first, so the context is created lazily.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, t0, dur, type = 'sine', vol = 0.16, slideTo = null) {
  const a = ac(); if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime + t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + t0 + dur);
  g.gain.setValueAtTime(0, a.currentTime + t0);
  g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
}

export const sfx = {
  found(combo = 0) {
    const base = 660 * Math.pow(1.059, Math.min(combo, 8));
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
    tone(base * 2, 0.14, 0.28, 'triangle', 0.1);
  },
  wrong() { tone(196, 0, 0.22, 'square', 0.07, 147); },
  hint() { tone(880, 0, 0.3, 'sine', 0.1, 1320); tone(1320, 0.12, 0.3, 'sine', 0.07); },
  tick() { tone(1046, 0, 0.06, 'square', 0.045); },
  levelClear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.15)); },
  gameOver() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.14)); },
  click() { tone(740, 0, 0.07, 'triangle', 0.09); },
};
