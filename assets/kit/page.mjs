// Everything its live page shows: node page.mjs, then serve page/ (npx serve page, or python -m http.server -d page). It copies the
// character's files and Skia into page/ and draws the stills, which also stand in when Skia can't start or motion is reduced.
import fs from 'node:fs'; import { CK, need, pen, picture } from './skia.mjs';
import { C } from './character.mjs'; import { MOODS } from './moods.mjs'; import { frame } from './play.mjs'; import { painter } from './paint.mjs';
const dir = new URL('page/', import.meta.url), S = 320, names = Object.keys(MOODS), COLS = 5;
for (const f of ['character', 'art', 'rig', 'things', 'moods', 'paint', 'pen', 'play']) fs.writeFileSync(new URL(f + '.js', dir), fs.readFileSync(new URL(f + '.mjs', import.meta.url), 'utf8').replace(/from '\.\/(\w+)\.mjs'/g, "from './$1.js'"));
for (const f of ['canvaskit.js', 'canvaskit.wasm']) fs.copyFileSync(need.resolve('canvaskit-wasm').replace(/canvaskit\.js$/, f), new URL(f, dir));
const s = CK.MakeSurface(COLS * S, Math.ceil(names.length / COLS) * S), c = s.getCanvas(), g = pen(CK), paint = painter(g); g.on(c); c.clear(CK.TRANSPARENT);
names.forEach((m, i) => { c.save(); c.translate(i % COLS * S, Math.floor(i / COLS) * S); c.scale(S / 720, S / 720); c.translate(360, 610); paint(frame(m, MOODS[m].show)); c.restore(); });
s.flush(); fs.writeFileSync(new URL('stills.png', dir), picture(s)); console.log(`page/ is ready: ${names.length} moods of ${C.name}`);
