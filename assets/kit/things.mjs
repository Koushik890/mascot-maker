// What it holds, wears and has round it. Each: layers from the back, [path, colour] a fill, [path, colour, width] a stroke.
// These come from the app's own events, never from this file: a medal because a goal was met, headphones because something plays.
// See references/props.md. Draw each round 0, 0, where the hand holds it or where it sits on the body.
// `z`: 'back' behind the body, 'worn' on the body and face, 'hold' over the body and under its hands, 'front' over everything.
// `line`: true gives a thing behind or in front the character's outline, if it has one; held and worn things have it anyway.
// `at`: 'head', 'face' or 'body': it is worn. It sits at that place of C.wear and goes with the body by itself; a mood only turns it on.
import { C } from './character.mjs';
import { HEART, box, oval, poly, shape, spark, turned } from './art.mjs';
const { accent, accent2, white, pupil, body } = C.hue;
export const ART = {
  item: { z: 'hold', placeholder: true, art: [[box(116, 92, 14), 'D5DADF'], [box(116, 92, 14), '8A939C', 5], [shape([[[-16, -14], [0, 0], [0, -20]], [[16, -14], [0, -20], [0, 14]], [[0, 8], [0, -8]]], false), '8A939C', 9], [oval(12, 12, 0, 26), '8A939C']] },   // NOT a prop: it marks where the app's own object goes. port.mjs refuses it
  rays: { z: 'front', art: [[-104, -8, 0.5], [-70, -48, 0.95], [70, -48, Math.PI - 0.95], [104, -8, Math.PI - 0.5]].map(([x, y, r], i) => [turned(box(i % 3 ? 34 : 26, 13, 5), x, y, r), accent]) },
  bubble: { z: 'front', art: [[[...oval(56, 50, 26, -20), ...poly([[0, 0], [10, -22], [22, -4]])], white]] },
};
for (const n of [1, 2, 3]) { ART['heart' + n] = { z: 'front', art: [[HEART, accent]] }; ART['dot' + n] = { z: 'front', art: [[oval(20, 20), accent]] }; }
for (const n of [1, 2]) ART['spark' + n] = { z: 'front', art: [[spark(22), accent]] };
export const BITS = Array.from({ length: 12 }, (_, i) => 'bit' + (i + 1));
BITS.forEach((n, i) => { ART[n] = { z: 'back', art: [[i % 2 ? oval(15, 15) : box(20, 11, 4), [accent, pupil, body, accent2][i % 4]]] }; });
