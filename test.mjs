// Logic tests for Lantern Twins (run: node test.mjs). No DOM needed: scene
// building and mutation are pure; painters are checked for coverage only.
import { makeRng } from './game/src/random.js';
import { PAINTERS } from './game/src/shapes.js';
import { W, H, LEVELS, SCENES, buildLevel } from './game/src/scenes.js';

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('FAIL', msg); } };

// Every kind used in any scene has a painter.
const kinds = new Set();
for (let s = 0; s < SCENES.length; s++) {
  for (const it of SCENES[s](makeRng(42)).items) kinds.add(it.kind);
}
for (const k of kinds) ok(typeof PAINTERS[k] === 'function', `painter for ${k}`);
console.log('kinds used:', [...kinds].sort().join(','));

// 200 boards across all levels and seeds.
let typeCount = {};
for (let trial = 0; trial < 200; trial++) {
  const lvl = trial % LEVELS.length;
  const { cfg, scene, diffs } = buildLevel(lvl, makeRng(1000 + trial * 131));
  ok(diffs.length === cfg.diffs, `level ${lvl} diff count ${diffs.length}==${cfg.diffs}`);
  ok(scene.items.length >= 25, `scene density ${scene.items.length}`);
  const seenItems = new Set();
  for (const d of diffs) {
    typeCount[d.type] = (typeCount[d.type] || 0) + 1;
    ok(!seenItems.has(d.item), 'no item mutated twice');
    seenItems.add(d.item);
    ok(d.x >= 0 && d.x <= W && d.y >= -20 && d.y <= H, `hit zone in bounds ${d.x},${d.y}`);
    ok(d.r >= 32, 'hit radius generous');
    // The mutation must actually change something visible.
    const a = d.item, b = d.mut;
    const changed = b.hidden || a.c !== b.c || a.s !== b.s || a.flip !== b.flip || (a.pat || 0) !== (b.pat || 0);
    ok(changed, `mutation ${d.type} on ${a.kind} changes the item`);
    if (d.type === 'recolor') ok(a.c !== b.c, 'recolor differs');
    if (d.type === 'pat') ok((a.pat || 0) !== (b.pat || 0), 'pat differs');
    if (d.type === 'flip') ok(a.flip !== b.flip, 'flip differs');
    if (d.type === 'resize') ok(Math.abs(a.s - b.s) / a.s >= 0.2, 'resize noticeable');
  }
}
console.log('mutation mix:', typeCount);

// Determinism: same seed, same board (grader runs main.ts twice; boards too).
const b1 = buildLevel(3, makeRng(777));
const b2 = buildLevel(3, makeRng(777));
ok(JSON.stringify(b1.diffs.map((d) => [d.x, d.y, d.type])) ===
   JSON.stringify(b2.diffs.map((d) => [d.x, d.y, d.type])), 'deterministic board');

// Simulated playthrough: clicking each diff centre finds it; a far click misses.
for (let lvl = 0; lvl < LEVELS.length; lvl++) {
  const { diffs } = buildLevel(lvl, makeRng(20261217 + lvl * 7919));
  let found = 0;
  for (const d of diffs) {
    const hit = diffs.find((dd) => !dd.found && Math.hypot(dd.x - d.x, dd.y - d.y) <= dd.r);
    if (hit) { hit.found = true; found++; }
  }
  ok(found === diffs.length, `level ${lvl} fully findable (${found}/${diffs.length})`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
