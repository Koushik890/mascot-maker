// node alike.mjs: fills every mood's still in black and lays each over each. Over 0.90 alike, two moods are one picture to a viewer:
// change the line of action, the arms or the thing it holds, not the face. The face is not in a silhouette.
import { CK, pen } from './skia.mjs'; import { MOODS } from './moods.mjs'; import { frame } from './play.mjs'; import { painter } from './paint.mjs';
const Z = 240, s = CK.MakeSurface(Z, Z), c = s.getCanvas(), g = pen(CK), paint = painter(g), info = { width: Z, height: Z, colorType: CK.ColorType.RGBA_8888, alphaType: CK.AlphaType.Unpremul, colorSpace: CK.ColorSpace.SRGB };
const all = Object.keys(MOODS).map((m) => { g.on(c); c.clear(CK.TRANSPARENT); c.save(); c.scale(Z / 720, Z / 720); c.translate(360, 610); paint(frame(m, MOODS[m].show), 0, 0); c.restore(); s.flush(); const i = s.makeImageSnapshot(), px = i.readPixels(0, 0, info); i.delete(); return [m, Uint8Array.from({ length: Z * Z }, (_, j) => (px[j * 4 + 3] > 127 ? 1 : 0))]; });
const pairs = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { let both = 0, any = 0; for (let q = 0; q < Z * Z; q++) { both += all[i][1][q] & all[j][1][q]; any += all[i][1][q] | all[j][1][q]; } pairs.push([both / any, all[i][0], all[j][0]]); }
pairs.sort((a, b) => b[0] - a[0]); const over = pairs.filter(([v]) => v > 0.9);
for (const [v, a, b] of over.length ? over : pairs.slice(0, 3)) console.log(v.toFixed(2), a, b); console.log(over.length ? `${over.length} pairs are one picture` : 'ok'); process.exitCode = over.length ? 1 : 0;
