// Skia for Node. `npm install` here first, or set KIT_NODE to a project whose node_modules has canvaskit-wasm.
import { createRequire } from 'node:module'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
export { pen } from './pen.mjs';
export const need = createRequire(process.env.KIT_NODE ? pathToFileURL(path.join(path.resolve(process.env.KIT_NODE), 'package.json')) : import.meta.url);
export const CK = await need('canvaskit-wasm')();
export const picture = (s) => { const i = s.makeImageSnapshot(), b = i.encodeToBytes(); i.delete(); return b; };
