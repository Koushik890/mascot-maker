// WHO IT IS. Everything that makes this character itself, as numbers: change this file first, then the moods.
// What is here is a plain grey stand-in, so the kit runs on day one. It is nobody's mascot: redraw it from your own locked model sheet.
// Units: about one pixel at 420 tall. 0, 0 is the ground between its feet, y goes up as it gets smaller (negative is up).
const v = (a, i, o) => [a, i, o];   // a point, its handle in, its handle out, both measured FROM the point. In and out opposite each other: smooth. Not: a corner.

export const C = {
  name: 'stand-in',
  // Two flat tones of one colour of its own, a lighter face, and one accent for its things. No outline, no gradient.
  hue: { body: '9AA3AD', shade: '78828D', face: 'BCC4CC', lid: '8D96A1', lidLine: '66707B', pupil: '22262B', white: 'FFFFFF', foot: '4A525B', mouth: '4B2A33', tongue: 'D98A98', accent: 'E8B23A', accent2: 'C08C1E', blush: 'D98A98', tear: '5BB8F5' },

  tall: 262, lift: 34,             // the body's height, and how far its base is off the ground
  // The right half of the outline, from the middle of the top to the middle of the base. The left half is its mirror. Any number of points.
  half: [v([0, -262], [-74, 0], [74, 0]), v([118, -160], [-6, -60], [6, 46]), v([117, -58], [4, -40], [-4, 36]), v([60, 0], [38, 0], [-24, 0]), v([0, 2], [24, 0], [-24, 0])],
  left: null,                      // a body that isn't the same on both sides: its left half, drawn as if it were the right, with as many points
  line: null,                      // a drawn outline round everything, if the brand draws that way: { hue: '1B2A41', w: 7 }
  light: 54,                       // how far the lit side slides over the shaded one as it turns

  face: { y: -150, w: 176, h: 168, slide: 60, patch: true, art: [] },      // w, h: the part that slides round the body; patch: shown lighter. art: a beak, nose, muzzle, glasses: [path, colour] or [path, colour, width]
  eye: { w: 154, h: 142, pupil: 98, shine: [31, 20, -23], look: [25, 21] },
  eyes: [[-44, -26, 0.5], [44, -26, 0.5]],                          // x, y from the face's middle, size. One eye: [[0, -35, 1]]
  mouth: { y: 44, size: 1 },                                        // smaller on a low face, so a laugh stays off the eyes. null: it has no mouth

  // What signals for it, as ears do: at rest, up, drooping, streaming, loose. Each shape has the same number of points, so any one can turn
  // into any other. It needn't be on the head: a tail, wings, fins or a trunk are the same thing at another x, y. hue, shade: a colour of its own. Its root starts 15 or more inside the body, or its corners show when it moves; a drooping ear hangs OUTSIDE the outline, or it's gone. `side` -1 mirrors it. `fill`: a closed shape, not a stroke. `behind`: under the body. []: it has none.
  tops: [{
    x: 0, y: -256, side: 1, wide: 26, fill: false, behind: false,
    shapes: {
      rest: [v([0, 8], [0, 4], [0, -22]), v([10, -30], [-8, 12], [4, -8]), v([34, -44], [-10, -2], [6, 2])],
      up: [v([0, 8], [0, 4], [0, -22]), v([0, -34], [0, 14], [0, -12]), v([0, -66], [0, 10], [0, -4])],
      droop: [v([0, 8], [0, 4], [6, -22]), v([26, -14], [-12, -4], [12, 6]), v([46, 14], [0, -12], [0, 6])],
      stream: [v([0, 8], [6, 4], [-8, -18]), v([-30, -20], [12, 0], [-12, 0]), v([-62, -26], [10, 4], [-6, -2])],
      loose: [v([0, 8], [0, 4], [-6, -26]), v([8, -44], [-14, 10], [8, -8]), v([34, -58], [-8, -4], [6, 4])],
    },
  }],

  // Arms grow OUT of the body: the shoulder is deep inside the outline. reach: how short and how long an arm may ever look. null: no arms.
  arm: { shoulder: [86, -132], wide: 21, hand: 26, web: 32, reach: [34, 176] },
  foot: { w: 58, h: 27, r: 13.5 },                                  // loose pills. null: it has no feet
  leg: null,                                                        // legs that join the body to its feet: { hip: [40, -14], knee: 8, wide: 16, hue: '...' }; raise `lift` to make them long
  wear: { head: [0, -258, 1], face: [0, -26, 1], body: [0, -52, 1] },   // where a hat, glasses and a medal or scarf sit, and their size. head and body: on the straight body; face: from the face's middle
  marks: [],                                                        // spots, a belly, stripes: [{ x, y, art: [[path, colour]] }], cut to the body
  room: 352,                                                        // half the width of its picture (720 wide)
};
