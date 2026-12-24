// Shapes as lists of Skia's own path commands: 0 move, 1 line, 4 cubic, 5 close. No library is needed to make them.
const K = 0.5522847;
export const oval = (w, h, x = 0, y = 0) => { const a = w / 2, b = h / 2; return [[0, x + a, y], [4, x + a, y + b * K, x + a * K, y + b, x, y + b], [4, x - a * K, y + b, x - a, y + b * K, x - a, y], [4, x - a, y - b * K, x - a * K, y - b, x, y - b], [4, x + a * K, y - b, x + a, y - b * K, x + a, y], [5]]; };
export const box = (w, h, r = 0, x = 0, y = 0) => {
  const a = w / 2, b = h / 2, l = x - a, t = y - b, e = x + a, d = y + b; r = Math.min(r, a, b); const q = r * (1 - K);
  return r ? [[0, l + r, t], [1, e - r, t], [4, e - q, t, e, t + q, e, t + r], [1, e, d - r], [4, e, d - q, e - q, d, e - r, d], [1, l + r, d], [4, l + q, d, l, d - q, l, d - r], [1, l, t + r], [4, l, t + q, l + q, t, l + r, t], [5]] : [[0, l, t], [1, e, t], [1, e, d], [1, l, d], [5]];
};
/** From points [x, y] or [x, y, in x, in y, out x, out y]. */
export const poly = (pts, closed = true) => { const c = [[0, pts[0][0], pts[0][1]]], n = pts.length; for (let i = 1; i < n + (closed ? 1 : 0); i++) { const a = pts[i - 1], b = pts[i % n]; c.push(a.length + b.length === 4 ? [1, b[0], b[1]] : [4, a[4] ?? a[0], a[5] ?? a[1], b[2] ?? b[0], b[3] ?? b[1], b[0], b[1]]); } if (closed) c.push([5]); return c; };
/** For drawing things: points [[x, y], [in], [out]] with the handles measured from the point, as in character.mjs. Leave the handles out for a corner. */
export const shape = (pts, closed = true) => poly(pts.map(([[x, y], i = [0, 0], o = [0, 0]]) => [x, y, x + i[0], y + i[1], x + o[0], y + o[1]]), closed);
export const turned = (cmds, x, y, r) => { const c = Math.cos(r), s = Math.sin(r); return cmds.map((q) => q.map((n, i) => (i === 0 ? n : i % 2 ? x + n * c - q[i + 1] * s : y + q[i - 1] * s + n * c))); };
/** On from the first of these points through all the others, as one smooth curve. */
export const through = (p) => p.slice(1).map((b, i) => { const a = p[i], z = p[Math.max(0, i - 1)], d = p[Math.min(p.length - 1, i + 2)]; return [4, a[0] + (b[0] - z[0]) / 6, a[1] + (b[1] - z[1]) / 6, b[0] - (d[0] - a[0]) / 6, b[1] - (d[1] - a[1]) / 6, b[0], b[1]]; });
export const star = (size) => poly(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? size / 4 : size / 2, a = Math.PI * (i / 5 - 0.5); return [r * Math.cos(a), r * Math.sin(a)]; }));
export const HEART = poly([[0, 14], [-15, -3, -8, 8, -21, -12], [0, -9, -4, -21, 4, -21], [15, -3, 21, -12, 8, 8]]);
export const spark = (s) => poly([[0, -s, -s * 0.12, -s * 0.35, s * 0.12, -s * 0.35], [s, 0, s * 0.35, -s * 0.12, s * 0.35, s * 0.12], [0, s, s * 0.12, s * 0.35, -s * 0.12, s * 0.35], [-s, 0, -s * 0.35, s * 0.12, -s * 0.35, -s * 0.12]]);
