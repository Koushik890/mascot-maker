// The character as an actor: a mood goes in, every number of the drawing comes out. Any mood cuts into any other, its eyes follow a
// point, its arm points at one, and a blink has its own clock.
import { C } from './character.mjs';
import { MOODS, THINGS } from './moods.mjs';
import { REST, bent, draw, limb } from './rig.mjs';
const mix = (a, b, u) => a + (b - a) * u;
/** Its eyes, and a little of its body, turn to what it is looking at: `q.gaze` is [x, y] of the way there and how much of it is wanted. */
const follow = (p, { gaze: [x, y, w] }) => { p.px = mix(p.px ?? REST.px, C.eye.look[0] * x, w); p.py = mix(p.py ?? REST.py, C.eye.look[1] * y, w); p.turn = mix(p.turn ?? REST.turn, 0.5 * x, 0.6 * w); };
/** The numbers of one frame, with every thing that isn't in this mood put away. `q.hide`: things it leaves away because the app shows them itself. */
export const frame = (name, t, q) => {
  const p = MOODS[name].f(t, q), things = {}; for (const n in THINGS) things[n] = { ...THINGS[n], ...(p.things?.[n] ? { on: 1, ...p.things[n] } : { on: 0 }) };
  for (const n of q?.hide ?? []) for (const k in things) if (k.startsWith(n)) things[k] = { ...things[k], on: 0 };
  if (q?.gaze?.[2] > 0.003) follow(p, q);
  const o = draw({ ...p, things }); Object.defineProperty(o, 'pose', { value: { ...REST, ...p }, enumerable: false }); return o;
};
/** A mood's own clock: it acts once up to `from` and then goes round what comes after, or goes round all of it. */
export const clock = (name, t) => { const { T, from = 0 } = MOODS[name]; return t < T ? t : from + ((t - from) % (T - from)); };
const CHANGE = 0.25, SHUT = 0.2;
/** cubic-bezier(0.3, 0, 0.2, 1) */
const ease = (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1; for (let i = 0; i < 14; i++) { const u = (a + b) / 2, w = 1 - u; if (0.9 * w * w * u + 0.6 * w * u * u + u * u * u < x) a = u; else b = u; } return 3 * (1 - a) * a * a + a * a * a; };
const soft = (u) => u * u * (3 - 2 * u);
/** How far the lid is down, `u` seconds into a blink: quicker down than up. */
const lid = (u) => (u <= 0 || u >= SHUT ? 0 : u < 0.07 ? soft(u / 0.07) : u < 0.1 ? 1 : soft((SHUT - u) / 0.1));
/** Where a hand is round its shoulder: how far out, and the angle from straight up, growing outward. */
const around = (q, n, k) => { const x = (q['hand' + n + '.x'] - q['arm' + n + '.0.x']) * k, y = q['hand' + n + '.y'] - q['arm' + n + '.0.y'], a = Math.atan2(x, -y); return [Math.hypot(x, y), a < -1.9 ? a + 2 * Math.PI : a]; };
/** From one frame's numbers to another's. A thing that comes or goes does it on its own place. */
function between(a, b, u) {
  const o = {}, own = {}; for (const n in THINGS) own[n] = THINGS[n].at ? 0 : a[n + '.on'] > 0 ? (b[n + '.on'] > 0 ? 0 : 1) : 2;   // 1: it goes, 2: it comes
  for (const c in b) { const w = own[c.slice(0, c.indexOf('.'))], step = c.endsWith('.back') || c.endsWith('.front'); o[c] = step ? b[c] : w && !c.endsWith('.on') ? (w === 1 ? a[c] : b[c]) : a[c] + (b[c] - a[c]) * u; }
  if (C.arm) for (const [n, k] of [['L', -1], ['R', 1]]) {   // a hand swings round its shoulder, on the outside: it never cuts straight through
    const p = around(a, n, k), q = around(b, n, k), d = mix(p[0], q[0], u), w = mix(p[1], q[1], u), x = o['arm' + n + '.0.x'], y = o['arm' + n + '.0.y']; limb(o, n, x, y, x + k * d * Math.sin(w), y - d * Math.cos(w), o['hand' + n + '.e']);
  }
  Object.defineProperty(o, 'pose', { value: Object.fromEntries(Object.entries(b.pose).map(([n, v]) => [n, typeof v === 'number' ? mix(a.pose[n], v, u) : v])), enumerable: false });
  return o;
}
/** Where things of the app can hang on it, in its own units. */
function spots(o) {
  const c = Math.cos(o['face.r']), s = Math.sin(o['face.r']), y = o['eye0.y'] * o['face.sy'], head = bent(o.pose, [0, -C.tall]), hand = (n) => (C.arm ? [o[`hand${n}.x`], o[`hand${n}.y`]] : [head.x, head.y]);
  return { eye: [o['face.x'] - y * s, o['face.y'] + y * c], head: [head.x, head.y], handL: hand('L'), handR: hand('R'), foot: [o['shadow.x'], 0] };
}

/** `watch`: a point it can't take its eyes off, `aim`: one it points at, both in its own units. `pace`: how fast its mood goes. */
export function actor(mood = 'idle', seed = 7) {
  const a = { mood, t: 0, once: null, was: null, left: 0, long: CHANGE, eye: 0, blinkAt: 1.6, seed, watch: null, aim: null, hide: [], pace: 1, gaze: [0, 0, 0], still: false };
  show(a, frame(mood, 0, a)); return a;
}
const show = (a, now) => { a.now = now; a.spot = spots(now); };
export const blinking = (a) => a.eye >= a.blinkAt && a.eye - a.blinkAt < SHUT;
export const blink = (a) => { if (!blinking(a)) a.blinkAt = a.eye; };
export const lidOf = (a) => (a.still ? 0 : lid(a.eye - a.blinkAt));
const time = (a) => (a.once ? [a.once.mood, a.once.t] : [a.mood, a.t]);
/** What it is doing now, and how many seconds into it. */
export const doing = (a) => { const [m, t] = time(a); return [m, a.once || MOODS[m].from ? t : t % MOODS[m].T]; };
const at = (a) => { const [m, t] = time(a); return frame(m, a.once ? t : clock(m, t), a); };
const cut = (a) => { a.was = { now: a.now, mood: time(a)[0], t: time(a)[1], hold: a.left > 0 }; };
/** A change takes longer the further a hand has to swing, so no arm whips round. */
const unhurried = (a, base = CHANGE) => { const b = at(a), far = (n, k) => (C.arm ? Math.abs(around(b, n, k)[1] - around(a.now, n, k)[1]) : 0); a.long = a.left = base + 0.05 * Math.max(far('L', -1), far('R', 1)); };
/** Into a mood for as long as it is wanted. One with `once` is played over the one it is in, then back to how that one stays, not to its loud beginning; `stay` keeps it. A blink hides the change. */
export function act(a, mood, stay) {
  cut(a); if (MOODS[mood].once && !stay) a.once = { mood, t: 0 }; else { a.mood = mood; a.t = 0; a.once = null; }
  unhurried(a, MOODS[mood].in); blink(a);
}
/** One frame of `dt` seconds. */
export function step(a, dt) {
  const go = dt * a.pace; a.eye += dt;
  if (a.once) { a.once.t += go; if (a.once.t >= MOODS[a.once.mood].once) { cut(a); a.once = null; a.t = MOODS[a.mood].from ?? 0; unhurried(a); } } else a.t += go;
  const g = a.gaze, e = a.spot.eye, w = a.watch ? 1 : 0, k = 1 - Math.exp(-dt / 0.075);
  if (w) { const x = a.watch[0] - e[0], y = a.watch[1] - e[1], d = Math.max(90, Math.hypot(x, y)), first = g[2] < 0.02 ? 1 : k; g[0] = mix(g[0], x / d, first); g[1] = mix(g[1], y / d, first); }
  g[2] = mix(g[2], w, k);
  let next = at(a);
  if (a.left > 0) {
    a.left -= dt; const was = a.was; if (!was.hold) { was.t += go; was.now = frame(was.mood, MOODS[was.mood].once ? Math.min(was.t, MOODS[was.mood].T) : clock(was.mood, was.t), a); }
    if (a.left > 0) next = between(was.now, next, ease(1 - a.left / a.long));
  }
  if (a.eye - a.blinkAt >= SHUT) { a.seed = (a.seed * 16807) % 2147483647; a.blinkAt = a.eye + 2.2 + (a.seed / 2147483647) * 3.2; }
  show(a, next); return next;
}
/** The moment that says a mood best: nothing moves, the eyes are open. For stills and reduced motion. */
export function hold(mood, t = MOODS[mood].show) { const a = actor(mood); a.still = true; a.t = t; show(a, at(a)); return a; }
