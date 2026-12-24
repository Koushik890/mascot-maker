// Pictures of the character, drawn with Skia. Look at them, enlarged: a check in numbers can't tell you it is ugly.
//   node sheet.mjs OUT.png                      a still of every mood
//   node sheet.mjs OUT.png hello found          a film strip of each mood named (--n 10 frames a row)
//   node sheet.mjs OUT.png --still --size 900 hello    one large still
//   --sky RRGGBB   the page's colour      --black   filled in black: is it known, and is each pose its own?
//   node sheet.mjs OUT.png --small FFFFFF,F4F4F4,101820    its face at 24, 48 and 96 px on each of these page colours, twice enlarged
import fs from 'node:fs';
import { CK, pen, picture } from './skia.mjs'; import { C } from './character.mjs'; import { MOODS } from './moods.mjs'; import { frame } from './play.mjs'; import { painter } from './paint.mjs';
const a = process.argv.slice(2), take = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a.splice(i, 2)[1]; }, flag = (k) => { const i = a.indexOf('--' + k); return i >= 0 && !!a.splice(i, 1); };
const still = flag('still'), black = flag('black'), small = take('small'), strip = +take('n', 10), sky = take('sky', 'F4F4F4'), sized = +take('size', 0), [out, ...names] = a;
if (!out) throw new Error('node sheet.mjs OUT.png [mood ...]'); for (const m of names) if (!MOODS[m]) throw new Error(`no mood ${m}: ${Object.keys(MOODS).join(', ')}`);
const g = pen(CK), paint = painter(g), size = sized || (names.length ? 230 : 380), colour = (h) => CK.parseColorString('#' + h);
/** Its bust in a square, as its app icon has it: the face large, the top not cut. */
const bust = (c, x, y, w) => { const k = w / (C.tall + 100); c.save(); c.clipRect(CK.XYWHRect(x, y, w, w), CK.ClipOp.Intersect, true); c.translate(x + w / 2, y + w * 1.08); c.scale(k, k); paint(frame('idle', 0.6), 0, 0); c.restore(); };
let s;
if (small) { const pages = small.split(','), Z = 2; s = CK.MakeSurface(260 * Z, 120 * pages.length * Z); const c = s.getCanvas(); g.on(c); c.scale(Z, Z); pages.forEach((p, i) => { const f = new CK.Paint(); f.setColor(colour(p)); c.drawRect(CK.XYWHRect(0, i * 120, 260, 120), f); f.delete(); [[24, 16, 48], [48, 60, 36], [96, 136, 12]].forEach(([w, x, y]) => bust(c, x, i * 120 + y, w)); }); }
else {
  const cells = names.length && !still ? names.flatMap((m) => Array.from({ length: strip }, (_, i) => [m, MOODS[m].T * i / strip])) : (names.length ? names : Object.keys(MOODS)).map((m) => [m, MOODS[m].show]), cols = names.length && !still ? strip : Math.min(5, cells.length);
  s = CK.MakeSurface(cols * size, Math.ceil(cells.length / cols) * size); const c = s.getCanvas(); g.on(c); c.clear(colour(sky)); const layer = new CK.Paint(); if (black) layer.setColorFilter(CK.ColorFilter.MakeBlend(CK.BLACK, CK.BlendMode.SrcIn));
  cells.forEach(([m, t], i) => { c.save(); c.translate(i % cols * size, Math.floor(i / cols) * size); c.scale(size / 720, size / 720); c.translate(360, 610); if (black) c.saveLayer(layer); paint(frame(m, t), 0, black ? 0 : 0.14); if (black) c.restore(); c.restore(); });
}
s.flush(); fs.writeFileSync(out, picture(s)); console.log(out);
