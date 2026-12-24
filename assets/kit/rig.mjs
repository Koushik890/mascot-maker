// A pose, a small set of numbers, in; every point of the drawing out. The body is soft: it stretches, squashes and bends along a spine,
// and everything on it (face, top, shoulders, held things) goes through the same bend, so nothing slides off.
import { C } from './character.mjs';
export const WIDEST = Math.max(...C.half.map(([a]) => a[0]));
if (C.left && C.left.length !== C.half.length) throw new Error('character.mjs: left needs as many points as half');

/** The rest pose, and the name of every number a mood may set. */
export const REST = {
  x: 0, y: 0, w: 1, h: 1, top: 1, base: 1, lean: 0, bend: 0, sag: 0, turn: 0.3,             // body: place, size, width of its top and base, lean, bend, sag, turn (-1 left, 1 right)
  fx: 0, fy: 0, fr: 0,                                                                      // face: moved, turned
  es: 1, lid: -52, tilt: C.eyes.length > 1 ? 0 : -0.05, arch: C.eyes.length > 1 ? -26 : -18, cheek: 92, px: 8, py: -4, ps: 1,                 // eyes: size, upper lid (-100 wide open, 40 nearly shut), its slant (two eyes: - is cross, + is worried) and arch, cheek (92 down, 50 pushes up), pupil
  wet: 0, star: 0, heart: 0, shut: 0, wink: 0,                                              // extra glints, a star or heart in the pupil, shut (1 happy arc, -1 sleeping arc), wink (-1 left, 1 right)
  mw: 56, mh: 36, ms: 1, mx: 0, my: 0, mr: 0, blush: 0, tear: 0, tearY: 0,                  // mouth: width, height, shape (1 grin, 0 "o", -1 frown)
  to: 'rest', to2: 'rest', tu: 0, tr: 0, tx: 1, ty: 1,                                      // top: a shape, the next one, how far between, turn, size
  L: { b: [-150, -84], e: 10 }, R: { b: [150, -84], e: -10 },                               // hands: b on the body or x, y in the picture; e elbow, back: behind what it holds, grip: the share of the arm that stays under, paw: with an outline, only the hand shows over the thing
  l: [-44, 0, 0], r: [44, 0, 0], feet: 0, shadow: 1, things: {},                            // feet: x, up, turn; feet 1: in front of the body
};
const mix = (a, b, u) => a + (b - a) * u, len = Math.hypot;

/** The spine: a point of the straight body, taken to where the bent one has it. */
export function bent(p, [x, y]) {
  const H = C.tall * p.h, u = -y / C.tall, a = p.lean + p.bend * u, b = p.bend, flat = Math.abs(b) < 1e-4;
  const X = flat ? Math.sin(p.lean) * u * H : H * (Math.cos(p.lean) - Math.cos(a)) / b, Y = flat ? -Math.cos(p.lean) * u * H : -H * (Math.sin(a) - Math.sin(p.lean)) / b, n = x * p.w;
  return { x: p.x + X + n * Math.cos(a), y: -C.lift - p.y + Y + n * Math.sin(a), a };
}
/** The outline: the right half, then its mirror, or `left` for a body that isn't the same on both sides. `lit`: the lit side, slid towards the light. */
function outline(p, lit) {
  const d = lit ? [C.light * p.turn, -18] : [0, 0];
  const side = (half) => half.map(([a, i, o]) => {
    const u = Math.max(0, Math.min(1, -a[1] / C.tall)), low = 1 - u, k = mix(p.base, p.top, u) * (lit ? 0.985 : 1), out = a[0] / WIDEST;
    return [[a[0] * k + 44 * p.sag * low * out, a[1] + 26 * p.sag * low * Math.min(1, -a[1] / 60) * out - (lit ? 10 * low : 0)], [i[0] * k, i[1]], [o[0] * k, o[1]]];
  });
  const flip = ([a, i, o]) => [[-a[0], a[1]], [-o[0], o[1]], [-i[0], i[1]]];
  return [...side(C.half), ...side(C.left ?? C.half).slice(1, -1).reverse().map(flip)].map(([a, i, o]) => [a, [a[0] + i[0], a[1] + i[1]], [a[0] + o[0], a[1] + o[1]]].map((q) => { const m = bent(p, [q[0] + d[0], q[1] + d[1]]); return [m.x, m.y]; }));
}

// The mouth is never a closed line. One of three shapes: a grin (1), an "o" (0), a frown (-1).
const v = (a, i, o) => [a, i, o];
const GRIN = [v([-0.5, 0.04], [-0.47, 0.55], [-0.36, 0.06]), v([0, 0.14], [-0.2, 0.13], [0.2, 0.13]), v([0.5, 0.04], [0.36, 0.06], [0.47, 0.55]), v([0, 1], [0.32, 1], [-0.32, 1])];
const OH = [v([-0.5, 0.5], [-0.5, 0.78], [-0.5, 0.22]), v([0, 0], [-0.28, 0], [0.28, 0]), v([0.5, 0.5], [0.5, 0.22], [0.5, 0.78]), v([0, 1], [0.28, 1], [-0.28, 1])];
const SAD = [v([-0.5, 0.88], [-0.42, 1.02], [-0.5, 0.34]), v([0, 0], [-0.32, 0], [0.32, 0]), v([0.5, 0.88], [0.5, 0.34], [0.42, 1.02]), v([0, 0.86], [0.24, 0.84], [-0.24, 0.84])];

/** One arm, from its shoulder to its hand, its elbow `e` to the side. Answers how long it looks. */
export function limb(o, n, sx, sy, hx, hy, e) {
  const dx = hx - sx, dy = hy - sy, d = len(dx, dy) || 1, ux = dx / d, uy = dy / d, mx = (sx + hx) / 2 - uy * e, my = (sy + hy) / 2 + ux * e, q = d * 0.27, name = 'arm' + n + '.';
  [[sx, sy, sx, sy, sx + (mx - sx) * 0.4, sy + (my - sy) * 0.4], [mx, my, mx - ux * q, my - uy * q, mx + ux * q, my + uy * q], [hx, hy, hx - (hx - mx) * 0.4, hy - (hy - my) * 0.4, hx, hy]].forEach((p, i) => ['x', 'y', 'ix', 'iy', 'ox', 'oy'].forEach((k, j) => { o[name + i + '.' + k] = p[j]; }));
  o['hand' + n + '.x'] = hx; o['hand' + n + '.y'] = hy; o['hand' + n + '.e'] = e;
  return d;
}
/** Everything that is drawn, as flat numbers: { 'body.0.x': ..., 'pupil.x': ... } */
export function draw(pose) {
  const p = { ...REST, ...pose }, o = {};
  const path = (name, pts) => pts.forEach(([a, i, q], n) => { const k = `${name}.${n}.`; o[k + 'x'] = a[0]; o[k + 'y'] = a[1]; o[k + 'ix'] = i[0]; o[k + 'iy'] = i[1]; o[k + 'ox'] = q[0]; o[k + 'oy'] = q[1]; });
  const put = (name, q) => { for (const k in q) o[`${name}.${k}`] = q[k]; };
  path('body', outline(p, false)); path('lit', outline(p, true));
  C.marks.forEach((m, i) => { const q = bent(p, [m.x, m.y]); put('mark' + i, { x: q.x, y: q.y, r: q.a, sx: p.w, sy: p.h }); });

  const tall = 1 + (p.h - 1) * 0.55, thin = 1 - 0.2 * p.turn * p.turn, f = bent(p, [p.turn * C.face.slide + p.fx, C.face.y + p.fy]);
  put('face', { x: f.x, y: f.y, r: f.a + p.fr, sx: thin * mix(1, p.w, 0.6), sy: mix(1, p.h, 0.35) }); put('patch', { sy: tall });
  C.eyes.forEach(([x, y, s], i) => {
    const side = Math.sign(x), far = 1 - 0.12 * Math.max(0, side * p.turn), closed = p.shut || (p.wink && p.wink === side ? 1 : 0);   // the far eye is a little smaller
    put('eye' + i, { x, y: y * tall, s: s * p.es * far, on: closed ? 0 : 1, tilt: side < 0 ? -p.tilt : p.tilt });
    put('arc' + i, { on: closed ? 1 : 0, y: y * tall + 6 * s, m: -26 * closed, e: 14 * closed });
  });
  put('pupil', { x: p.px, y: p.py, s: p.ps }); put('wet', { on: p.wet }); put('star', { s: p.star }); put('heart', { s: p.heart });
  put('lid', { y: p.lid, m: p.arch }); put('cheek', { y: p.cheek }); put('blush', { on: p.blush }); put('tear', { on: p.tear, y: p.tearY });
  if (C.mouth) {
    const z = C.mouth.size ?? 1, mw = p.mw * z, mh = p.mh * z;
    path('mouth', GRIN.map((g, n) => g.map((q, j) => q.map((c, i) => { const to = p.ms >= 0 ? c : SAD[n][j][i]; return mix(OH[n][j][i], to, Math.abs(p.ms)) * (i ? mh : mw) - (i ? mh * 0.4 : 0); }))));
    put('say', { x: p.mx, y: C.mouth.y * tall + p.my, r: p.mr }); put('tongue', { y: mh * 0.54, w: mw * 0.6, h: mh * 0.62 });
  }
  C.tops.forEach((t, i) => {
    const c = bent(p, [t.x, t.y]); put('top' + i, { x: c.x, y: c.y, r: c.a + p.tr * (t.x ? t.side : 1), sx: p.tx * t.side, sy: p.ty });
    path('top' + i, t.shapes[p.to].map((g, n) => g.map((q, j) => q.map((z, m) => mix(z, t.shapes[p.to2][n][j][m], p.tu)))).map(([a, i, q]) => [a, [a[0] + i[0], a[1] + i[1]], [a[0] + q[0], a[1] + q[1]]]));
  });
  const reach = {};
  if (C.arm) for (const [n, k] of [['L', -1], ['R', 1]]) {
    const s = bent(p, [k * (C.arm.shoulder[0] - C.light * Math.max(0, -k * p.turn)), C.arm.shoulder[1]]), a = p[n], h = a.b ? bent(p, a.b) : { x: a.x, y: a.y };
    reach[n] = { d: limb(o, n, s.x, s.y, h.x, h.y, a.e ?? 0), s, h }; put('order' + n, { back: a.back ? 1 : 0 }); o[`hand${n}.grip`] = a.grip ?? 0; o[`hand${n}.paw`] = a.paw ? 1 : 0;
    o[`hand${n}.on`] = Math.max(0, Math.min(1, (WIDEST + 4 - Math.abs(a.b ? a.b[0] : (a.x - p.x) / p.w)) / 34));   // how much it lies on the body: only there has it an edge of its own
  }
  if (C.foot) for (const n of ['l', 'r']) {
    const y = -C.foot.h / 2 - p[n][1]; put('foot' + n, { x: p[n][0], y, r: p[n][2] });
    if (C.leg) { const k = n === 'l' ? -1 : 1, h = bent(p, [k * C.leg.hip[0], C.leg.hip[1]]); put('leg' + n, { hx: h.x, hy: h.y, kx: (h.x + p[n][0]) / 2 + k * C.leg.knee, ky: (h.y + y) / 2 }); }
  }
  put('orderF', { front: p.feet }); put('shadow', { s: p.shadow, x: p.x });
  const wear = (k) => { const [x, y, s = 1] = C.wear[k]; if (k === 'face') { const c = Math.cos(f.a + p.fr), d = Math.sin(f.a + p.fr), X = x * o['face.sx'], Y = y * o['face.sy']; return { x: f.x + X * c - Y * d, y: f.y + X * d + Y * c, a: f.a + p.fr, s }; } return { ...bent(p, [x + p.turn * C.face.slide * (k === 'head' ? 0.35 : 0.6), y]), s }; };
  for (const n in p.things) if (p.things[n].at) { const { at, x = 0, y = 0, r = 0, s = 1, on = 1 } = p.things[n], q = wear(at), c = Math.cos(q.a), d = Math.sin(q.a); put(n, { x: q.x + x * c - y * d, y: q.y + x * d + y * c, r: q.a + r, s: s * q.s, on }); }
  else { const { b, r = 0, on = 1, ...rest } = p.things[n], at = b ? bent(p, b) : { a: 0 }; put(n, { ...rest, ...(b ? { x: at.x, y: at.y } : {}), r: r + (b ? at.a : 0), on }); }
  Object.defineProperty(o, 'reach', { value: reach, enumerable: false });
  return o;
}
