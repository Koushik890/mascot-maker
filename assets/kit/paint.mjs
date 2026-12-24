// Draws the character from the numbers of rig.mjs, back to front. It knows no library: `g` is a pen over Skia (pen.mjs in Node and the
// browser, Mascot.tsx in the app), so every place draws the very same shapes.
import { C } from './character.mjs';
import { box, oval, poly, star, through, HEART } from './art.mjs';
import { ART } from './things.mjs';
const K = 0.5522847, H = C.hue, HALF = C.half.length, ALL = 2 * HALF - 2;

/** A stroke's middle line, from share `a` to share `b` of its length. */
function part(pts, a, b) {
  const dots = run(pts, 0, pts.length - 1, 14), far = [0]; for (let i = 1; i < dots.length; i++) far.push(far[i - 1] + Math.hypot(dots[i][0] - dots[i - 1][0], dots[i][1] - dots[i - 1][1]));
  const all = far[far.length - 1], from = a * all, to = b * all, at = (d) => { let i = 1; while (i < far.length - 1 && far[i] < d) i++; const u = (d - far[i - 1]) / (far[i] - far[i - 1] || 1); return [dots[i - 1][0] + (dots[i][0] - dots[i - 1][0]) * u, dots[i - 1][1] + (dots[i][1] - dots[i - 1][1]) * u]; };
  const out = [at(from)]; dots.forEach((q, i) => { if (far[i] > from + 0.01 && far[i] < to - 0.01) out.push(q); }); out.push(at(to));
  return out.map((q, i) => [i ? 1 : 0, q[0], q[1]]);
}
// ---- arms. An arm is no part laid on the body: it starts deep inside it, the face lies over its root, and where its edge leaves the
// body a small web of skin rounds the corner, so the outline runs from the body into the arm in one line.
const soft = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
/** Points along a run of cubics, `each` a cubic. */
function run(pts, from, to, each) { const r = []; for (let i = from; i < to; i++) { const a = pts[i % pts.length], b = pts[(i + 1) % pts.length]; for (let k = i > from ? 1 : 0; k <= each; k++) { const u = k / each, w = 1 - u, A = w * w * w, B = 3 * w * w * u, D = 3 * w * u * u, E = u * u * u; r.push([A * a[0] + B * (a[4] ?? a[0]) + D * (b[2] ?? b[0]) + E * b[0], A * a[1] + B * (a[5] ?? a[1]) + D * (b[3] ?? b[1]) + E * b[1]]); } } return r; }
/** Where a line of points first crosses another: [index, share, index, share]. */
function cross(a, b) {
  for (let i = 0; i < a.length - 1; i++) {
    const [x, y] = a[i], dx = a[i + 1][0] - x, dy = a[i + 1][1] - y; let best = 2, hit;
    for (let j = 0; j < b.length - 1; j++) { const ex = b[j + 1][0] - b[j][0], ey = b[j + 1][1] - b[j][1], n = dx * ey - dy * ex; if (!n) continue; const px = b[j][0] - x, py = b[j][1] - y, u = (px * ey - py * ex) / n, v = (px * dy - py * dx) / n; if (u >= 0 && u <= 1 && v >= 0 && v <= 1 && u < best) { best = u; hit = [i, u, j, v]; } }
    if (hit) return hit;
  }
  return null;
}
/** What lies along a line of points from [i, u], forwards or backwards, `far` long. */
function walk(p, i, u, way, far) {
  let at = [p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u], n = way > 0 ? i + 1 : i; const seen = [at];
  while (n >= 0 && n < p.length) { const d = Math.hypot(p[n][0] - at[0], p[n][1] - at[1]); if (d >= far) { seen.push([at[0] + (p[n][0] - at[0]) * far / d, at[1] + (p[n][1] - at[1]) * far / d]); return seen; } far -= d; at = p[n]; seen.push(at); n += way; }
  return seen;
}

// An eye is drawn 154 wide and 142 tall and scaled to its size.
const FIXED = {
  ground: oval(1.7 * Math.max(...C.half.map(([a]) => a[0])), 20), foot: C.foot ? box(C.foot.w, C.foot.h, C.foot.r) : [], patch: oval(C.face.w, C.face.h),
  socket: oval(172, 162, 0, -4), white: oval(154, 142), pupil: oval(C.eye.pupil, C.eye.pupil), shine: oval(...[C.eye.shine[0], C.eye.shine[0], C.eye.shine[1], C.eye.shine[2]]), wet1: oval(15, 15, -18, 16), wet2: oval(9, 9, 4, 24),
  star: star(66), heart: HEART, cheek: oval(210, 110, 0, 55), blush: oval(30, 17), tear: poly([[0, -20], [12, 4, 4, -10, 20, 24], [-12, 4, -20, 24, -4, -10]]),
};

/** Makes the brush. paint(numbers, lidDown, shade): `lidDown` how far a blink is down, 0 to 1; `shade` how dark its shadow is. */
export function painter(pen) {
  let g = pen; const L = C.line, fat = L && { path: (c) => pen.path(c), push: (x, y, r, sx, sy) => pen.push(x, y, r, sx, sy), pop: () => pen.pop(), clip: (p) => pen.clip(p), fill: (p) => pen.line(p, L.hue, 2 * L.w, 1), line: (p, _, w) => pen.line(p, L.hue, w + 2 * L.w, 1) };   // an outline: the whole figure once more, fatter, in the line's colour, behind itself
  const F = {}, T = {}, M = C.marks.map((m) => m.art.map(([c, hue]) => [g.path(c), hue]));
  const onFace = (C.face.art ?? []).map(([c, hue, wide]) => [g.path(c), hue, wide]);
  for (const n in FIXED) F[n] = g.path(FIXED[n]);
  for (const n in ART) T[n] = ART[n].art.map(([c, hue, wide]) => [g.path(c), hue, wide]);
  return function paint(o, lidDown = 0, shade = 0.14) {
    const pts = (n, count) => { const r = []; for (let i = 0; i < count; i++) { const k = n + '.' + i + '.'; r.push([o[k + 'x'], o[k + 'y'], o[k + 'ix'], o[k + 'iy'], o[k + 'ox'], o[k + 'oy']]); } return r; };
    const thing = (n) => { const a = Math.min(1, o[n + '.on']), s = o[n + '.s'] ?? 1; if (!(a > 0.003) || !s) return; g.push(o[n + '.x'], o[n + '.y'], o[n + '.r'], s, s); if (L && (ART[n].line ?? (ART[n].z === 'hold' || !!ART[n].at))) for (const [path, , wide] of T[n]) if (!wide) pen.line(path, L.hue, 2 * L.w, a); for (const [path, hue, wide] of T[n]) if (wide) g.line(path, hue, wide, a); else g.fill(path, hue, a); g.pop(); };
    const things = (z) => { for (const n in ART) if (ART[n].z === z) thing(n); };
    const feet = () => { if (C.foot) for (const n of ['footr', 'footl']) {
      if (C.leg) { const l = 'leg' + n[4] + '.'; g.line(g.path([[0, o[l + 'hx'], o[l + 'hy']], [4, o[l + 'kx'], o[l + 'hy'] * 0.5 + o[l + 'ky'] * 0.5, o[l + 'kx'], o[l + 'ky'], o[n + '.x'], o[n + '.y']]]), C.leg.hue ?? H.shade, C.leg.wide, 1); }
      g.push(o[n + '.x'], o[n + '.y'], o[n + '.r'], 1, 1); g.fill(F.foot, H.foot, 1); g.pop(); } };
    const top = (i) => {
      const t = C.tops[i], skin = t.hue ?? H.body, dark = t.shade ?? H.shade, q = pts('top' + i, t.shapes.rest.length), n = 'top' + i; g.push(o[n + '.x'], o[n + '.y'], o[n + '.r'], o[n + '.sx'], o[n + '.sy']);
      if (t.fill) { const p = g.path(poly(q)); g.push(-3, 6, 0, 1, 1); g.fill(p, dark, 1); g.pop(); g.fill(p, skin, 1); if (t.inner) { const [x, y] = q.reduce(([a, b], z) => [a + z[0] / q.length, b + z[1] / q.length], [0, 0]); g.push(x, y, 0, 0.55, 0.62); g.push(-x, -y, 0, 1, 1); g.fill(p, t.inner === true ? H.face : t.inner, 1); g.pop(); g.pop(); } }
      else { g.push(-3, 6, 0, 1, 1); g.line(g.path(part(q, 0.3, 1)), dark, t.wide, 1); g.pop(); g.line(g.path(poly(q, false)), skin, t.wide, 1); }
      g.pop();
    };

    g.push(o['shadow.x'], 4, 0, o['shadow.s'], 1); g.fill(F.ground, H.pupil, shade); g.pop();
    things('back'); const skin = pts('body', ALL), lit = pts('lit', ALL), body = g.path(poly(skin)), sideOf = (q, right) => (right ? run(q, 0, HALF - 2, 6) : run(q, HALF, ALL, 6));

    // ---- arms
    const A = C.arm, limbs = !A ? [] : ['L', 'R'].map((n) => {
      const mid = run(pts('arm' + n, 3), 0, 2, 10), N = mid.length - 1, way = mid.map((_, i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; });
      return { n, mid, way, N, right: n === 'R' };
    });
    /** An arm in one colour from point `from` on. `dx, dy`: how far it lies off, growing from nothing at the shoulder. `sides`: the outlines it may leave. */
    const flesh = (m, hue, dx, dy, from, sides) => {
      const thin = dx ? 1 : 0, wide = A.wide - thin, R = A.hand - thin;   // the shade is a hair thinner, so none shows round the skin where both lie on one place
      const p = m.mid.map(([x, y], i) => { const k = soft((i - from) / m.N / 0.4); return [x + dx * k, y + dy * k]; }), edge = (s, w) => p.map(([x, y], i) => [x - m.way[i][1] * s * w(i), y + m.way[i][0] * s * w(i)]);
      const spine = p.slice(from); g.line(g.path([[0, spine[0][0], spine[0][1]], ...through(spine)]), hue, 2 * wide, 1);
      const w = (i) => wide + (R - wide) * soft((i / m.N - 0.5) / 0.4), h = Math.max(from, Math.floor(m.N * 0.5)), a = edge(1, w).slice(h), b = edge(-1, w).slice(h).reverse(), e = p[m.N], [ux, uy] = m.way[m.N], z = K * R;
      g.fill(g.path([[0, a[0][0], a[0][1]], ...through(a), [4, a[a.length - 1][0] + ux * z, a[a.length - 1][1] + uy * z, e[0] + ux * R - uy * z, e[1] + uy * R + ux * z, e[0] + ux * R, e[1] + uy * R], [4, e[0] + ux * R + uy * z, e[1] + uy * R - ux * z, b[0][0] + ux * z, b[0][1] + uy * z, b[0][0], b[0][1]], ...through(b), [5]]), hue, 1);
      for (const s of sides ? [1, -1] : []) {
        const line = edge(s, () => wide); let hit, side; for (const o of sides) { const c = cross(line, o); if (c && (!hit || c[0] + c[1] < hit[0] + hit[1])) { hit = c; side = o; } } if (!hit) continue;
        // An arm that bends back to the body, a hand on the hip, keeps the gap it makes.
        const [i, u, j, v] = hit, home = cross(line.slice(i + 1), side), rest = walk(line, i, u, 1, 1e9), gap = (home ? rest.slice(0, home[0] + 2) : rest).reduce((d, z, n, all) => (n ? d + Math.hypot(z[0] - all[n - 1][0], z[1] - all[n - 1][1]) : 0), 0), web = Math.min(A.web, (home ? 0.2 : 0.6) * gap);
        const out = walk(line, i, u, 1, web), c = p[i], X = out[0], up = walk(side, j, v, 1, web), down = walk(side, j, v, -1, web), end = (z) => z[z.length - 1], far = (z) => Math.hypot(z[0] - c[0], z[1] - c[1]), B = far(end(up)) > far(end(down)) ? end(up) : end(down), E = end(out);
        // the web overlaps to the arm's middle line, or a hairline slit shows
        g.fill(g.path([[0, B[0], B[1]], [4, B[0] + (X[0] - B[0]) * 0.62, B[1] + (X[1] - B[1]) * 0.62, E[0] + (X[0] - E[0]) * 0.62, E[1] + (X[1] - E[1]) * 0.62, E[0], E[1]], ...p.slice(0, i + out.length).reverse().map((z) => [1, z[0], z[1]]), [5]]), hue, 1);
      }
    };
    /** The part of an arm that is clear of the face goes over the things too. */
    const front = (m) => {
      if (o[`order${m.n}.back`] > 0.5) return;
      const c = Math.cos(o['face.r']), s = Math.sin(o['face.r']), rx = C.face.w / 2 * o['face.sx'] + A.wide, ry = C.face.h / 2 * o['patch.sy'] * o['face.sy'] + A.wide; let i = Math.round(o[`hand${m.n}.grip`] * m.N), most = 1;
      if (!i) for (let k = 0; k <= m.N; k++) { const x = m.mid[k][0] - o['face.x'], y = m.mid[k][1] - o['face.y'], far = ((x * c + y * s) / rx) ** 2 + ((y * c - x * s) / ry) ** 2; if (far > most) { most = far; i = k; if (far > 1.25) break; } else if (most > 1) break; }
      if (L) { g = fat; flesh(m, L.hue, 0, 0, o[`hand${m.n}.paw`] > 0.5 ? i : Math.max(Math.min(i + 3, m.N - 2), Math.round(m.N * 0.55)), null); g = pen; } const k = o[`hand${m.n}.on`]; if (k > 0.02 && !L) flesh(m, H.shade, -3 * k, 7 * k, i, null); flesh(m, H.body, 0, 0, i, null);   // with an outline, only the forearm has a line of its own: at the shoulder it would cut the arm off the body
    };

    if (L) { g = fat; feet(); C.tops.forEach((_, i) => top(i)); g.fill(body); for (const m of limbs) flesh(m, L.hue, 0, 0, 0, [sideOf(skin, m.right)]); g = pen; }
    if (!(o['orderF.front'] > 0.5)) feet();
    C.tops.forEach((t, i) => { if (t.behind) top(i); });

    // ---- body
    g.fill(body, H.shade, 1); if (!L) for (const m of limbs) flesh(m, H.shade, -3, 7, 0, [sideOf(skin, m.right)]);
    g.push(0, 0, 0, 1, 1); g.clip(body); g.fill(g.path(poly(lit)), H.body, 1);
    M.forEach((m, i) => { const n = 'mark' + i; g.push(o[n + '.x'], o[n + '.y'], o[n + '.r'], o[n + '.sx'], o[n + '.sy']); for (const [p, hue] of m) g.fill(p, hue, 1); g.pop(); }); g.pop();
    for (const m of limbs) flesh(m, H.body, 0, 0, 0, L ? [sideOf(skin, m.right)] : [sideOf(lit, m.right), sideOf(skin, m.right)]);
    C.tops.forEach((t, i) => { if (!t.behind) top(i); });

    // ---- face, cut to the body
    g.push(0, 0, 0, 1, 1); g.clip(body); g.push(o['face.x'], o['face.y'], o['face.r'], o['face.sx'], o['face.sy']);
    if (C.face.patch) { g.push(0, 0, 0, 1, o['patch.sy']); g.fill(F.patch, H.face, 1); g.pop(); }
    const wideEyes = Math.max(...C.eyes.map(([x, , s]) => Math.abs(x) + 77 * s));
    if (o['blush.on'] > 0) for (const s of [-1, 1]) { g.push(s * (wideEyes - 6), o['eye0.y'] + 77 * C.eyes[0][2] + 2, 0, 1, 1); g.fill(F.blush, H.blush, o['blush.on']); g.pop(); }
    C.eyes.forEach((_, i) => {
      const e = 'eye' + i, open = o[e + '.on'], shut = o[`arc${i}.on`], s = o[e + '.s'];
      if (open > 0.003) {
        const dot = C.eye.dot, slit = dot ? Math.max(0.1, Math.min(1, (24 - o['lid.y']) / 66) * (1 - 0.9 * lidDown)) : 1;
        g.push(o[e + '.x'], o[e + '.y'], 0, s, s); g.push(0, 0, 0, 1, 1); if (!dot) { g.clip(F.white); g.fill(F.white, H.white, open); }
        g.push(o['pupil.x'], o['pupil.y'], 0, o['pupil.s'], o['pupil.s'] * slit); g.fill(F.pupil, H.pupil, open);
        if (o['wet.on'] > 0) { g.fill(F.wet1, H.white, open * o['wet.on']); g.fill(F.wet2, H.white, open * o['wet.on']); } g.fill(F.shine, H.white, open);
        if (o['heart.s'] > 0) { g.push(0, 0, 0, 1.6 * o['heart.s'], 1.6 * o['heart.s']); g.fill(F.heart, H.tongue, open); g.pop(); } if (o['star.s'] > 0) { g.push(0, 0, 0, o['star.s'], o['star.s']); g.fill(F.star, H.accent, open); g.pop(); }
        g.pop(); g.pop();
        if (!dot) {
          g.push(0, 0, 0, 1, 1); g.clip(F.socket); g.push(0, o['cheek.y'], 0, 1, 1); g.fill(F.cheek, C.face.patch ? H.face : H.body, open); g.pop();
          const m = o['lid.m'], lid = g.path([[0, -120, -190], [1, 120, -190], [1, 104, 4], [4, 104, 4, 54, m, 0, m], [4, -54, m, -104, 4, -104, 4], [5]]);
          g.push(0, o['lid.y'], o[e + '.tilt'], 1, 1); g.push(0, 7, 0, 1, 1); g.fill(lid, H.lidLine, open); g.pop(); g.fill(lid, H.lid, open); g.pop();
          if (lidDown > 0) g.fill(g.path(box(200, 184 * lidDown, 0, 0, -92 + 92 * lidDown)), H.lid, open);
          g.pop();
        }
        g.pop();
      }
      if (shut > 0.003) { const m = o[`arc${i}.m`], d = o[`arc${i}.e`]; g.push(o[e + '.x'], o[`arc${i}.y`], 0, s, s); g.line(g.path([[0, -54, d], [4, -54, d, -36, m, 0, m], [4, 36, m, 54, d, 54, d]]), H.pupil, 7 + 7 / s, shut); g.pop(); }
    });
    if (C.mouth) {
      g.push(o['say.x'], o['say.y'], o['say.r'], 1, 1); const mouth = g.path(poly(pts('mouth', 4)));
      g.line(mouth, H.mouth, 7, 1); g.push(0, 0, 0, 1, 1); g.clip(mouth); g.fill(mouth, H.mouth, 1); g.fill(g.path(oval(o['tongue.w'], o['tongue.h'], 0, o['tongue.y'])), H.tongue, 1); g.pop(); g.pop();
    }
    if (o['tear.on'] > 0) { g.push(wideEyes - 11, o['tear.y'], 0, 1, 1); g.fill(F.tear, H.tear, o['tear.on']); g.pop(); }
    g.pop(); g.pop();

    if (onFace.length) { g.push(o['face.x'], o['face.y'], o['face.r'], o['face.sx'], o['face.sy']); if (L) for (const [p, , wide] of onFace) if (!wide) fat.fill(p); for (const [p, hue, wide] of onFace) if (wide) g.line(p, hue, wide, 1); else g.fill(p, hue, 1); g.pop(); }   // a beak may reach past the body
    if (o['orderF.front'] > 0.5) feet();
    things('worn'); things('hold'); limbs.forEach(front); things('front');
  };
}
