// node check.mjs: every mood, every 120th of a second, in numbers. It fails on anything a viewer would see as a mistake.
import assert from 'node:assert';
import { C } from './character.mjs'; import { ART } from './things.mjs'; import { MOODS, THINGS } from './moods.mjs'; import { REST, draw } from './rig.mjs'; import { act, actor, frame, step } from './play.mjs';
const HZ = 120, bad = [], FAST = 20; let frames = 0; const worst = { arm: 0, step: 0 };
const say = (m, t, what) => bad.push(`${m} at ${t.toFixed(2)}: ${what}`), thing = (c) => c.split('.')[0] in THINGS, topmost = -(C.tall * 1.3 + C.lift + 150);
for (const t of C.tops) for (const n in t.shapes) assert.equal(t.shapes[n].length, t.shapes.rest.length, `the top's shape "${n}" needs as many points as "rest"`);
for (const name in MOODS) {
  const { T, from = 0, show, once, held, f } = MOODS[name]; let was; assert.ok(show >= 0 && show <= T, `${name}: show is outside its time`); assert.ok(!once || once <= T, `${name}: once is longer than T`);
  for (const q in f(0)) assert.ok(q in REST, `${name}: the rig has no "${q}"`);
  for (let i = 0; i <= Math.round(T * HZ); i++) {
    const t = i / HZ, o = frame(name, t), p = { ...REST, ...f(t) }; frames++;
    for (const c in o) if (!Number.isFinite(o[c])) say(name, t, c + ' is not a number');
    if (C.arm) for (const s of 'LR') { const d = o.reach[s].d; worst.arm = Math.max(worst.arm, d); if (d < C.arm.reach[0] || d > C.arm.reach[1]) say(name, t, `arm ${s} is ${d.toFixed(0)} long`); }
    if (!p.shut && !C.eye.dot && Math.hypot(p.px / 77, p.py / 71) > 0.62) say(name, t, 'the pupil leaves the eye');
    if (C.foot) for (const s of 'lr') if (o[`foot${s}.y`] > -C.foot.h / 2 + 0.1) say(name, t, `foot ${s} is in the ground`);
    for (const c in o) if (/\.x$/.test(c) && !thing(c) && !/^(tongue|say|pupil|eye|top\d\.)/.test(c) && Math.abs(o[c]) > C.room) say(name, t, c + ' leaves the picture');
    for (const c in o) if (/^(body)\.\d+\.y$/.test(c) && (o[c] < topmost || o[c] > 6)) say(name, t, `the body is at ${o[c].toFixed(0)}`);
    if (was) for (const c in o) {   // nothing jumps from one frame to the next
      const k = c.slice(c.lastIndexOf('.') + 1), n = c.split('.')[0]; if ((k !== 'x' && k !== 'y') || (n in THINGS && (!o[n + '.on'] || !was[n + '.on'] || o[n + '.s'] < 0.1 || was[n + '.s'] < 0.1))) continue;
      const v = Math.abs(o[c] - was[c]); if (v > worst.step) { worst.step = v; worst.at = `${name} ${c} ${t.toFixed(2)}`; } if (v > FAST) say(name, t, `${c} jumps ${v.toFixed(0)}`);
    }
    was = o;
    for (const [n, hands, far, a = 0, z = T] of held ?? []) if (t >= a && t <= z) for (const h of hands) { const d = Math.hypot(o[n + '.x'] - o[`hand${h}.x`], o[n + '.y'] - o[`hand${h}.y`]); if (d > far) say(name, t, `hand ${h} is ${d.toFixed(0)} from the ${n}`); }
  }
  const a = frame(name, from), z = frame(name, T);   // it ends where it began
  for (const c in a) { const n = c.split('.')[0]; if (n in THINGS && (!a[n + '.on'] || !z[n + '.on'] || a[n + '.s'] < 0.1)) continue; let d = Math.abs(a[c] - z[c]); if (/\.r$/.test(c)) d = Math.min(d, Math.abs(d - 2 * Math.PI)); if (d > 0.6) say(name, T, `${c} ends ${d.toFixed(2)} from where it began`); }
}
// Every mood into every other: a hand may be quick, but never thrown.
let whip = 0, whipAt = '';
if (C.arm) for (const m in MOODS) for (const n in MOODS) if (m !== n) {
  const a = actor(m); for (let i = 0; i < 40; i++) step(a, 1 / 60); act(a, n, true); let was = a.now;
  for (let i = 0; i < 40; i++) { const o = step(a, 1 / 60); for (const h of 'LR') { const v = Math.hypot(o[`hand${h}.x`] - was[`hand${h}.x`], o[`hand${h}.y`] - was[`hand${h}.y`]); if (v > whip) { whip = v; whipAt = `${m} to ${n}, hand ${h}`; } } was = o; }
}
if (whip > 62) say(whipAt, 0, `the hand moves ${whip.toFixed(0)} in one 60th of a second`);
const by = {}; for (const b of bad) { const q = b.replace(/ at [\d.]+/, '').replace(/[\d.]+/g, '#'); (by[q] ??= [b, 0])[1]++; }
for (const [first, n] of Object.values(by)) console.log(`${first}${n > 1 ? `  (${n} frames)` : ''}`);
console.log(`${Object.keys(MOODS).length} moods, ${frames} frames; longest arm ${worst.arm.toFixed(0)}, fastest move ${worst.step.toFixed(1)} a frame (${worst.at}); quickest change ${whip.toFixed(0)} a frame (${whipAt})`);
for (const n in ART) if (ART[n].placeholder) console.log(`still to do: "${n}" is a placeholder, not a prop`);
assert.equal(bad.length, 0, `${Object.keys(by).length} kinds of mistake`); console.log('ok');
