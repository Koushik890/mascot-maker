// node jumps.mjs [mood ...]: draws every frame and finds a part that pops: a frame that differs from the one before far more than its
// neighbours do. check.mjs reads numbers and can't see this (a part drawn in another order, a web that flips sides).
// With a drawn outline the limit is higher, because a thick dark line that only moves counts too: there, look at the strips more closely.
// A catch, a landing or a drop into place is a real one: look at the strip at that second, then list it in OK with why.
import { CK, pen } from './skia.mjs'; import { C } from './character.mjs'; import { MOODS } from './moods.mjs'; import { frame } from './play.mjs'; import { painter } from './paint.mjs';
const OK = {};   // { receiving: [0.62] }
const Z = 300, s = CK.MakeSurface(Z, Z), c = s.getCanvas(), g = pen(CK), paint = painter(g), info = { width: Z, height: Z, colorType: CK.ColorType.RGBA_8888, alphaType: CK.AlphaType.Unpremul, colorSpace: CK.ColorSpace.SRGB };
const names = process.argv.slice(2); let found = 0;
for (const m of names.length ? names : Object.keys(MOODS)) {
  let was; const d = [];
  for (let i = 0; i <= Math.round(MOODS[m].T * 120); i++) {
    g.on(c); c.clear(CK.WHITE); c.save(); c.scale(Z / 720, Z / 720); c.translate(360, 610); paint(frame(m, i / 120)); c.restore(); s.flush();
    const shot = s.makeImageSnapshot(), px = shot.readPixels(0, 0, info); shot.delete();
    if (was) {   // only what is more than an edge counts: a pixel whose four neighbours changed too
      const h = new Uint8Array(Z * Z); let n = 0;
      for (let j = 0; j < px.length; j += 4) if (Math.abs(px[j] - was[j]) + Math.abs(px[j + 1] - was[j + 1]) + Math.abs(px[j + 2] - was[j + 2]) > 70) h[j / 4] = 1;
      for (let q = Z + 1; q < h.length - Z - 1; q++) if (h[q] && h[q - 1] && h[q + 1] && h[q - Z] && h[q + Z]) n++;
      d.push(n);
    }
    was = px;
  }
  const bad = d.map((v, i) => [v - 1.6 * Math.max(d[i - 1] ?? v, d[i + 1] ?? v), i / 120, v]).filter(([over, t]) => over > (C.line ? 70 : 8) && !(OK[m] ?? []).some((q) => Math.abs(q - t) < 0.03));
  found += bad.length; console.log(m, bad.length ? bad.map(([, t, v]) => `${t.toFixed(2)}s:${v}px`).join(' ') : 'smooth');
}
process.exitCode = found ? 1 : 0;
