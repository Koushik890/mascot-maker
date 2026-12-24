// Writes the app's copy of the character from these files, then proves it is the same: node port.mjs ../../app/src/mascot
// Change the character here and run this; never edit what it writes. parts.ts is one function that holds everything: a React Native
// worklet's parts share their numbers only inside one worklet, while worklets side by side get copies. On the web it is a plain function.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import assert from 'node:assert'; import { pathToFileURL } from 'node:url';
import { MOODS, THINGS } from './moods.mjs'; import * as play from './play.mjs'; import { painter } from './paint.mjs'; import { ART } from './things.mjs';
const FILES = ['art', 'character', 'rig', 'things', 'moods', 'paint', 'play'], [out, draft] = process.argv.slice(2); if (!out) throw new Error('node port.mjs FOLDER [--draft]');
const blank = Object.keys(ART).filter((n) => ART[n].placeholder); if (blank.length && draft !== '--draft') throw new Error(`things.mjs: "${blank}" is still the placeholder. Draw what this app is about, or take it out of the moods (references/props.md). --draft ports it anyway, to try the code`);
const part = async (name) => {
  let code = fs.readFileSync(new URL(name + '.mjs', import.meta.url), 'utf8').replace(/\r\n/g, '\n'); const names = Object.keys(await import(`./${name}.mjs`));
  if (name === 'moods') { const at = code.indexOf("// A thing that isn't in a mood"); if (at < 0) throw new Error('moods.mjs: where are the waiting places worked out?'); code = code.slice(0, at) + `Object.assign(THINGS, ${JSON.stringify(THINGS)});\n`; }   // worked out here, not on the phone
  code = code.replace(/^import \{([^}]*)\} from '\.\/(\w+)\.mjs';.*$/gm, 'const {$1} = $2;').replace(/^export (?=const|function)/gm, '');
  if (/^(import|export) /m.test(code)) throw new Error(`${name}.mjs: an import or export this script can't carry over`);
  return `const ${name} = (() => {\n${code}return { ${names.join(', ')} };\n})();\n`;
};
const code = `// @ts-nocheck\n/* eslint-disable */\n// Made by port.mjs from the character's own files. Do not edit.\nexport function parts() {\n'worklet';\n${(await Promise.all(FILES.map(part))).join('')}return { ...play, painter: paint.painter };\n}\n`;
const info = (m) => { const { f: _, in: __, held: ___, ...q } = MOODS[m]; return JSON.stringify(q); };
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'parts.ts'), code);
fs.writeFileSync(path.join(out, 'moods.ts'), `// Made by port.mjs. Do not edit.\n/** What it can do, and the seconds that everything round it hangs on. show: a still. T: one turn. from: it acts once up to there, then loops. once: played over another mood. marks: when a sound or a tap goes with it. */\nexport const MOODS = {\n${Object.keys(MOODS).map((m) => `  ${m}: ${info(m)},`).join('\n')}\n} as const;\nexport type Mood = keyof typeof MOODS;\n`);
// The proof: both copies draw the same strokes, call by call, in every mood and through a run of changes.
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mascot-')), 'parts.mjs'); fs.writeFileSync(tmp, code); const copy = (await import(pathToFileURL(tmp).href)).parts(); fs.rmSync(path.dirname(tmp), { recursive: true });
const pen = () => { const log = []; return { log, path: (c) => JSON.stringify(c), push: (...a) => log.push(['push', ...a]), pop: () => log.push('pop'), clip: (p) => log.push(['clip', p]), fill: (...a) => log.push(['fill', ...a]), line: (...a) => log.push(['line', ...a]) }; };
const A = pen(), B = pen(), pa = painter(A), pb = copy.painter(B); let calls = 0;
const same = (x, y, what) => { A.log.length = B.log.length = 0; pa(...x); pb(...y); assert.deepStrictEqual(B.log, A.log, what); calls += A.log.length; };
for (const m in MOODS) for (let i = 0; i <= 24; i++) { const t = MOODS[m].T * i / 24; same([play.frame(m, t)], [copy.frame(m, t)], `${m} at ${t}`); }
const a = play.actor(), b = copy.actor(); for (const m of [...Object.keys(MOODS), 'idle']) { play.act(a, m); copy.act(b, m); for (let i = 0; i < 24; i++) { play.step(a, 1 / 30); copy.step(b, 1 / 30); same([a.now, play.lidOf(a)], [b.now, copy.lidOf(b)], `into ${m}`); } }
console.log(`${out}: parts.ts ${(code.length / 1024).toFixed(0)} KB, moods.ts; the same ${calls} strokes in both`);
