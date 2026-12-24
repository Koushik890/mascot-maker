// Its acting. A mood is a pose as a function of time: f(t) gives the numbers of rig.mjs that differ from its rest pose.
//   show   the second that says it best, for a still and for reduced motion
//   T      how long one turn is, in seconds. It must end where it began (or where `from` is), or it jumps.
//   from   it acts once up to here, and what comes after is how it stays, in a loop. Without it, all of it loops.
//   once   played over another mood for this long, then back
//   in     how long it takes to come into it (a fright is quick)
//   held   what a hand must touch: [thing, 'L' | 'R' | 'LR', how far the thing's middle may be from the hand, from second, to second]
//   marks  the seconds a sound, a tap or something of the app hangs on
// The rules: the lids, the pupils and the top say the feeling, the body says how much of it. One line of action through every pose.
// A move is prepared, goes too far, and settles; the top and the hands arrive after the body.
import { C } from './character.mjs';
import { ART, BITS } from './things.mjs';
import { bent, REST, WIDEST } from './rig.mjs';
const { sin, cos, exp, PI, max, min } = Math, [SX, SY] = C.arm?.shoulder ?? [90, -140];   // hands hang and hold at shares of the shoulder's height, so a short body's stay off the ground
export const S = (t, T, ph = 0) => sin(2 * PI * (t / T + ph));
/** Smooth keys: k(t, time, value, time, value, ...) */
export const k = (t, ...q) => { if (t <= q[0]) return q[1]; for (let i = 2; i < q.length; i += 2) if (t < q[i]) { const u = (t - q[i - 2]) / (q[i] - q[i - 2]); return q[i - 1] + (q[i + 1] - q[i - 1]) * u * u * (3 - 2 * u); } return q[q.length - 1]; };
/** 0 to 1 at time a, past it and back. */
export const spring = (t, a, hz = 2.2, die = 6) => { const s = t - a; return s <= 0 ? 0 : 1 - exp(-die * s) * (cos(2 * PI * hz * s) + die / (2 * PI * hz) * sin(2 * PI * hz * s)); };
export const hop = (t, a, d, h) => { const u = (t - a) / d; return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; };
export const bump = (t, a, b) => { const u = (t - a) / (b - a); return u > 0 && u < 1 ? sin(PI * u) ** 2 : 0; };
export const mix = (a, b, u) => a + (b - a) * u;
export const on = (u) => max(0, min(1, u));
/** A hand by its angle from straight up, outwards (radians), and how far it is from the shoulder. */
export const arm = (side, a, d = 100, e = 0, more) => ({ b: [side * (SX + 12 + d * sin(a)), SY - d * cos(a)], e: e * side, ...more });
export const breath = (t, T = 4, a = 1) => ({ h: 1 + 0.016 * a * S(t, T), w: 1 - 0.01 * a * S(t, T) });
/** A small thing that rises from a point and goes, over and over. */
export const rise = (t, T, ph, x, y, dx, dy, big = 1) => { const u = (((t / T + ph) % 1) + 1) % 1; return { x: x + dx * u + 8 * sin(u * 9), y: y + dy * u, r: 0.25 * sin(u * 7), s: big * min(1, 5 * u) * min(1, 4 * (1 - u)), on: 1 }; };
const RL = 2.2, RR = 2.1, TOP = -C.tall - C.lift, many = (n, f) => Object.fromEntries(Array.from({ length: n }, (_, i) => f(i)));

/** Where every thing is when it isn't in a mood: worked out at the end of this file. */
export const THINGS = Object.fromEntries(Object.keys(ART).map((n) => [n, { x: 0, y: 0, r: 0, on: 0, s: ART[n].z === 'hold' || ART[n].at ? 1 : 0, ...(ART[n].at && { at: ART[n].at }) }]));

export const MOODS = {
  // ---- how it is when nothing happens: quiet, so the loud ones count
  idle: { show: 0.6, T: 6, f: (t) => { const g = k(t, 0, 0, 2.4, 0, 2.7, 1, 4.3, 1, 4.6, 0, 6, 0); return { ...breath(t, 3), turn: mix(0.3, -0.12, g), px: mix(8, -14, g), py: mix(-4, 2, g), lean: mix(0.015, -0.02, g), tr: 0.07 * S(t, 3, -0.14), L: arm(-1, RL + 0.06 * S(t, 3, -0.1), 70, 8), R: arm(1, RR + 0.06 * S(t, 3, -0.1), 70, 8) }; } },

  hello: { show: 1.4, marks: { wave: [0.7, 1.26, 1.82] }, T: 6.2, from: 3.2, f: (t) => { const u = spring(t, 0.12, 1.7, 6) * k(t, 0, 1, 2.5, 1, 3.1, 0), o = on(u), w = o * bump(t, 0.2, 2.8), b = k(t, 0, 0, 3.1, 0, 3.2, 1);
    return { ...breath(t - 3.2, 3), lean: 0.16 * u, bend: -0.1 * u + 0.05 * w * S(t, 0.56), turn: 0.3 + 0.1 * u, lid: mix(-52, -66, o), cheek: mix(92, 68, o), mh: mix(36, 50, o), mw: mix(56, 62, o), py: -7 * u - 3, tr: -0.1 * u + 0.16 * w * S(t, 0.56, -0.2) + 0.06 * b * S(t - 3.2, 3, -0.14), y: 6 * o, L: arm(-1, mix(RL, 1.9, o), mix(70, 78, o), 10), R: arm(1, mix(RR, 0.42, u) + 0.42 * w * S(t, 0.56), mix(70, 112, o), mix(8, -10, o)), l: [-40, 0, 0], r: [mix(44, WIDEST + 8, o), 26 * o, -0.6 * o] }; } },

  // ---- the app's own job: something is handed over, worked on, given back
  receiving: { show: 4.2, marks: { got: 0.62 }, held: [['item', 'LR', 90, 1]], T: 7, from: 3, f: (t) => { const c = k(t, 0, 0, 0.62, 1), h = on(spring(t, 0.62, 2.1, 6.5)), hit = bump(t, 0.56, 0.95), sway = t > 3 ? S(t - 3, 4) : 0, b = [6, 0.32 * SY + 6 * hit];
    const p = { h: 1 - 0.1 * hit + 0.012 * sway, w: 1 + 0.07 * hit, lean: 0.05 * sway + 0.06 * bump(t, 0.2, 0.7), bend: -0.08 * h, turn: mix(0.5, 0, h), fy: -14 * h, px: mix(22, 4, h), py: mix(-18, 12, h), lid: mix(-70, C.eyes.length > 1 ? -44 : -22, k(t, 0.7, 0, 1.3, 1)), cheek: mix(92, 64, h), tr: 0.3 * bump(t, 0.5, 1.2) + 0.07 * sway,
      L: { b: [mix(-150, -62, h) - 40 * sin(PI * h), mix(SY - 40, b[1] + 6, h)], e: 28 * h }, R: { b: [mix(160, 76, h) + 40 * sin(PI * h), mix(SY - 50, b[1] + 2, h)], e: -28 * h, back: h < 0.2 } }, to = bent({ ...REST, ...p }, b);   // what comes flying ends exactly where it is held
    return { ...p, things: { item: c < 1 ? { x: mix(250, to.x, c), y: mix(-330, to.y, c) - 90 * sin(PI * c), r: mix(1.6, to.a - 0.04, c) } : { b, r: -0.04 - 0.03 * sway }, ...(t > 1.1 ? many(3, (i) => ['heart' + (i + 1), rise(t - 1.1, 2, i / 3, 112 + 14 * i, TOP + 10, 40, -90, [1.1, 0.75, 0.9][i] * on(2 * (t - 1.1)))]) : {}) } }; } },

  working: { show: 1.2, held: [['item', 'R', 74]], T: 5, f: (t) => { const L = 5 / 3, i = min(2, Math.floor(t / L)), u = t / L - i, x = k(u, 0, 4, 0.8, 20, 0.98, 4), got = bump(t, 3.5, 4.5), c = [SX + 78, 0.41 * SY];
    return { ...breath(t, 2.5), x: -46, lean: 0.12 + 0.02 * S(t, 5), bend: 0.12, turn: 0.42, px: x, py: 20 - 24 * got, lid: -40 - 20 * got, tilt: 0, mw: 32 + 22 * got, mh: 24 + 14 * got, ms: got, tr: 0.05 * S(t, 2.5) + 0.2 * got, ty: 1 + 0.08 * got, L: arm(-1, 2.0 - 0.3 * got, 78, 12), R: { b: [c[0] - 22, c[1] - 58], e: -10 }, l: [-70, 0, 0], r: [16, 0, 0], things: { item: { b: c, r: -0.1 + 0.012 * S(t, 2.5), s: 1.1 } } }; } },

  thinking: { show: 1.7, T: 4, f: (t) => { const s = S(t, 4), tap = max(0, S(t, 0.8)) * bump(t, 1.4, 3.8);
    return { ...breath(t), lean: -0.05 + 0.02 * s, bend: 0.12, turn: -0.12 + 0.04 * s, lid: -48, tilt: C.eyes.length > 1 ? 0.06 : -0.1, px: 20 + 3 * s, py: -20, mw: 32, mh: 24, ms: 0.35, mx: -8, tr: 0.16 * S(t, 2), R: { b: [46, 0.36 * SY + 5 * tap], e: -32, grip: 0.5 }, L: arm(-1, 2.35, 74, 12), r: [50, 8 * tap, -0.2 * tap], things: many(3, (i) => ['dot' + (i + 1), { x: 116 + 34 * i, y: TOP - 32 - 10 * i - 7 * S(t, 1, -0.14 * i), s: 0.75 + 0.35 * max(0, S(t, 1, -0.14 * i)) }]) }; } },

  found: { show: 3, marks: { land: 0.94 }, held: [['item', 'R', 74, 0.5]], T: 6.2, from: 2.2, f: (t) => { const dip = bump(t, 0, 0.42), y = hop(t, 0.32, 0.62, 110), land = bump(t, 0.9, 1.3), u = spring(t, 0.26, 2, 6), o = on(u), b = t > 2.2 ? S(t - 2.2, 2) : 0, R = arm(1, 0.42 + 0.05 * b, 112 + 8 * o, -10), a = on(y / 60);
    return { y, h: 1 - 0.18 * dip + 0.12 * bump(t, 0.3, 0.9) - 0.12 * land + 0.012 * b, w: 1 + 0.11 * dip - 0.06 * bump(t, 0.3, 0.9) + 0.08 * land, lean: 0.07 * u, lid: mix(-52, -76, o), ps: 1 + 0.12 * o, py: -7 * o - 4, star: 1.05 * on(spring(t, 0.4, 2.4, 6)) + 0.06 * b, cheek: mix(92, 72, o), mw: 64, mh: mix(36, 52, o) - 4 * b, to2: 'up', tu: u, tr: 0.05 * b, ty: 1 + 0.18 * bump(t, 0.35, 1) - 0.12 * land,
      R, L: arm(-1, mix(RL, 1.35, u) + 0.05 * b, 84, 14), l: [-46 - 14 * a, y * 0.86, 0.5 * a], r: [46 + 14 * a, y * 0.86, -0.5 * a], shadow: 1 - y / 260, things: { item: { b: [R.b[0] + 8, R.b[1] - 56], r: 0.12, s: 0.9 }, rays: { b: [-12, -C.tall - 62], s: o * (1 + 0.08 * b) } } }; } },

  // ---- big feelings, for earned moments
  cheering: { show: 0.38, marks: { land: [0.64, 1.34, 2.04] }, T: 2.1, f: (t) => { const J = 0.7, s = t % J, y = hop(s, 0.14, 0.5, 88), c = cos(2 * PI * (s - 0.02) / J), sq = c > 0 ? c * c : 0, a = on(y / 70), side = S(t, 2.1, 0.15);
    const bit = (i) => { const u = (t / 2.1 + i * 0.383) % 1, x0 = [-196, -150, -232, 150, 188, 240, -120, 128, -212, 214, -168, 168][i]; return { x: x0 + 18 * S(t, 2.1, i * 0.2), y: -470 - (i * 53) % 40 + 430 * u, r: 2 * PI * u * (i % 2 ? 1 : -1), s: 1.15 * min(1, 8 * u) * min(1, 7 * (1 - u)) }; };
    return { y, h: 1 - 0.12 * sq + 0.1 * a, w: 1 + 0.09 * sq - 0.05 * a, lean: 0.05 * side * a, turn: 0.2 * side, lid: -74, ps: 1.1, wet: 1, px: 5 * side, py: -10, mw: 62, mh: 46 + 8 * a, cheek: 80, to2: 'loose', tu: a, tr: 0.12 * side * (sq - a), L: arm(-1, 0.66 - 0.2 * a + 0.3 * sq, 108, -8), R: arm(1, 0.66 - 0.2 * a + 0.3 * sq, 108, -8), l: [-46 - 24 * a, y * 0.84, 0.6 * a], r: [46 + 24 * a, y * 0.84, -0.6 * a], shadow: 1 - y / 260, things: Object.fromEntries(BITS.map((n, i) => [n, bit(i)])) }; } },

  laughing: { show: 0.45, once: 1.6, T: 1.6, f: (t) => { const b = S(t, 0.4), s = S(t, 1.6); return { lean: -0.1 + 0.03 * s, bend: -0.12, h: 1 + 0.03 * b, w: 1 - 0.02 * b, y: 3 + 3 * b, shut: 1, mw: 66, mh: 56 + 6 * b, my: -2, tr: 0.18 * S(t, 0.4, -0.2), to2: 'loose', tu: 0.4, L: { b: [-62, 0.3 * SY], e: 36 }, R: arm(1, 1.5 + 0.12 * b, 86, 14), l: [-48, 0, 0], r: [58, 10 + 6 * b, -0.3] }; } },

  shocked: { show: 1.8, once: 1.9, in: 0.15, T: 3.4, from: 1.4, f: (t) => { const dip = bump(t, 0, 0.2), y = hop(t, 0.1, 0.5, 88), u = spring(t, 0.08, 2.3, 6), o = on(u), z = S(t, 0.1) * (t > 1.4 ? 1 : on(t - 0.6)), land = bump(t, 0.56, 0.95), a = on(y / 60);
    return { y, h: 1 - 0.15 * dip + 0.16 * u - 0.1 * land, w: 1 + 0.08 * dip - 0.1 * u + 0.06 * land, x: 1.6 * z, turn: 0.1, px: 2, py: 0, ps: mix(1, C.eye.dot ? 0.7 : 0.3, o), es: 1 + 0.08 * o, lid: mix(-52, -100, o), mw: mix(50, 38, o), mh: mix(36, 62, o), ms: 1 - o, to2: 'up', tu: u, tr: 0.02 * z, ty: 1 + 0.12 * bump(t, 0.1, 0.6), L: arm(-1, mix(RL, 1.05, u), 88 + 2 * z, 12), R: arm(1, mix(RR, 1.05, u), 88 + 2 * z, 12), l: [-42 - 12 * a, y * 0.86, 0.7 * a], r: [42 + 12 * a, y * 0.86, -0.7 * a], shadow: 1 - y / 260, things: { rays: { b: [0, -C.tall - 66], s: 1.1 * o + 0.03 * z } } }; } },

  proud: { show: 2.5, T: 4, f: (t) => { const b = S(t, 2), n = bump(t, 2.2, 3), hip = [SX + 14, 0.3 * SY];
    return { h: 1.02 + 0.02 * b, w: 1.06 + 0.015 * b, top: 1.05, lean: -0.06 - 0.03 * n, bend: -0.08, turn: 0.32, lid: -18 + 8 * n, tilt: C.eyes.length > 1 ? 0 : -0.17, arch: 0, px: 16, py: -6, mw: 56, mh: 36 + 8 * n, mr: -0.1, tr: 0.1 * S(t, 2, -0.2) + 0.12 * n, L: { b: [-hip[0], hip[1]], e: 96, grip: 0.62 }, R: { b: hip, e: -96, grip: 0.62 }, l: [-62, 0, 0], r: [62, 12 * n, -0.25 * n], things: { spark1: { x: 164, y: TOP - 24, s: 0.95 * max(0, S(t, 2)) }, spark2: { x: 204, y: TOP + 28, s: 0.65 * max(0, S(t, 2, -0.2)) } } }; } },

  // ---- when things go wrong: small, low and slow, never clowning
  sorry: { show: 1, T: 5, f: (t) => { const b = S(t, 5), up = k(t, 0, 1, 1.7, 1, 2, 0, 3.6, 0, 3.9, 1, 5, 1), sigh = bump(t, 1.8, 3.4);
    return { h: 0.82 + 0.02 * b - 0.04 * sigh, w: 1.03 + 0.02 * sigh, sag: 0.7, turn: mix(-0.2, 0.12, up), lid: mix(-20, -46, up), tilt: C.eyes.length > 1 ? 0.18 : mix(-0.16, 0.06, up), arch: -30, ps: 1.1, wet: 1, px: mix(-16, 4, up), py: mix(16, -8, up), mw: 32, mh: 22 + 8 * sigh, ms: -0.5, to2: 'droop', tu: 0.92, tr: 0.05 * S(t, 5, -0.15), L: { b: [-SX - 22, 0.27 * SY], e: 22 }, R: { b: [SX + 22, 0.27 * SY], e: -22 }, l: [-66, 0, 0], r: [66, 0, 0], fy: 8, shadow: 1.15 }; } },

  nothing: { show: 1.6, T: 4.4, f: (t) => { const u = k(t, 0, 0, 0.45, 1.1, 0.7, 1, 2.5, 1, 3.1, 0, 4.4, 0), no = S(t, 0.8) * bump(t, 0.7, 2.7), o = on(u);
    return { h: 0.93 - 0.05 * u + 0.01 * S(t, 2.2), w: 1.03, sag: 0.3 + 0.12 * u, turn: 0.3 * no, lid: -34, tilt: C.eyes.length > 1 ? 0.12 : 0, arch: -34, px: 12 * no, py: mix(6, -8, o), wet: 1, mw: 36, mh: 26, ms: -0.7, tr: 0.14 * S(t, 2.2) - 0.16 * no, to2: 'droop', tu: 0.4, L: arm(-1, mix(2.3, 1.12, u), mix(74, 92, o), mix(6, 26, o)), R: arm(1, mix(2.3, 1.12, u), mix(74, 92, o), mix(6, 26, o)), l: [-58, 0, 0], r: [58, 0, 0] }; } },

  waiting: { show: 2, T: 6, f: (t) => { const tap = max(0, S(t, 0.6)) * min(1, bump(t, 0.6, 5.4) * 3), g = k(t, 0, 0, 2.5, 0, 2.8, 1, 4.1, 1, 4.4, 0, 6, 0);
    return { ...breath(t, 3), h: 0.96 + 0.012 * S(t, 3), lean: -0.05, bend: 0.06, turn: mix(0.3, -0.2, g), px: mix(14, -14, g), py: mix(-4, 8, g), lid: (C.eyes.length > 1 ? -40 : -28) - 6 * g, tilt: 0, mw: 38, mh: 24, ms: 0.4, mr: -0.08, tr: 0.06 * S(t, 3, -0.2), to2: 'droop', tu: 0.25, L: arm(-1, 2.35, 74, 10), R: { b: [SX + 14, 0.3 * SY], e: -92, grip: 0.62 }, r: [56, 12 * tap, -0.3 * tap] }; } },

  asleep: { show: 1.8, T: 4, f: (t) => { const b = S(t, 4, -0.25); return { h: 0.84 + 0.03 * b, w: 1.05 + 0.012 * b, sag: 0.5, lean: 0.1, bend: 0.1, turn: -0.2, fy: 8, shut: -1, mw: 22 + 5 * b, mh: 18 + 5 * b, ms: 0, my: -4, to2: 'droop', tu: 0.8, tr: 0.05 * S(t, 4, -0.35), L: { b: [-SX - 20, 0.27 * SY], e: 18 }, R: { b: [SX + 20, 0.27 * SY], e: -18 }, l: [-60, 0, 0], r: [60, 0, 0], shadow: 1.1, things: { bubble: { b: [34, C.face.y + 44], s: 0.72 + 0.45 * b, r: 0.6 } } }; } },

  // ---- towards the user and the screen
  pointing: { show: 0.3, T: 2.4, f: (t, q) => { const u = max(0, S(t, 1.2)) ** 2, b = S(t, 2.4), [ax, ay] = q?.aim ?? [600, SY - 60], left = ax < 0, a = max(-0.5, min(1.25, Math.atan2(-(ay - SY), max(1, Math.abs(ax) - 70)))), c = cos(a), s = sin(a);   // q.aim: the point it points at
    const p = { lean: (0.16 + 0.05 * u) * c * c, bend: 0.08 * c, x: (-40 + 10 * u) * c, h: 0.98 + 0.02 * u + 0.06 * max(0, s), turn: 0.3 + 0.25 * c, px: 22 * c, py: 2 - 18 * s, lid: -60 - 12 * max(0, s), tilt: -0.02, mw: 54, mh: 42, cheek: 80, tr: -0.3 * c - 0.12 * u + 0.05 * b, far: 122 + 14 * u }, o = bent({ ...REST, ...p }, [SX, SY]), hand = { x: o.x + p.far * c, y: o.y - p.far * s, e: -4 }, rest = arm(1, 1.95 - 0.15 * u, 84, 14); delete p.far;
    if (!left) return { ...p, R: hand, L: { b: [-rest.b[0], rest.b[1]], e: -rest.e }, l: [-84, 0, 0.12], r: [40, 0, 0] };
    for (const n of ['x', 'lean', 'bend', 'turn', 'px', 'tr']) p[n] = -p[n]; return { ...p, L: { x: -hand.x, y: hand.y, e: 4 }, R: rest, l: [-40, 0, 0], r: [84, 0, -0.12] }; } },

  curious: { show: 1, T: 4.4, f: (t) => { const s = S(t, 4.4), n = bump(t, 1.4, 2.6); return { ...breath(t, 2.2), lean: 0.09 + 0.02 * s, bend: 0.14, turn: 0.36, px: 14 + 5 * n, py: -10, lid: -72 - 6 * n, tilt: 0.06, ps: 1.05, mw: 30 + 6 * n, mh: 26 + 6 * n, ms: 0.3 - 0.3 * n, to2: 'up', tu: 0.6, tr: 0.14 * S(t, 2.2, -0.1), L: { b: [-SX - 14, 0.3 * SY], e: 92, grip: 0.62 }, R: arm(1, 1.3 - 0.12 * n, 88, 24), l: [-52, 0, 0], r: [52, 0, 0] }; } },
};

// A thing that isn't in a mood waits where its own mood has it, so it fades in at its place and doesn't fly there.
for (const n in THINGS) for (const name in MOODS) {
  const M = MOODS[name]; let hit; for (let i = 0; i <= 60 && !hit; i++) { const p = M.f(M.T * i / 60), q = p.things?.[n]; if (q && (q.on ?? 1)) hit = [q, p]; }
  if (!hit) continue;
  const [{ b, on: _, ...q }, p] = hit; if (b) { const w = bent({ ...REST, ...p }, b); q.x = w.x; q.y = w.y; q.r = (q.r ?? 0) + w.a; } Object.assign(THINGS[n], q); break;
}
