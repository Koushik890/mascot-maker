# Building the character in the kit

Contents: 1 Order of work · 2 The body · 3 The face · 4 What signals · 5 Arms · 6 Feet, marks, things · 7 Faults and their causes

## 1. Order of work

Black outline first, then colour, then face, then arms. Compare with the approved picture after each step:

```
node sheet.mjs out.png --still --size 900 --black idle
node sheet.mjs out.png --still --size 900 idle
node sheet.mjs out.png --small FFFFFF,<each page colour>
```

Units are about one pixel at 420 tall. `0, 0` is the ground between its feet and up is negative. A point is `v([x, y], [in], [out])`, with both handles measured **from the point**. Handles that point opposite ways give a smooth curve; anything else gives a corner. A spiky shape is nearly always a wrong handle.

## 2. The body

`half` is the right side, from the middle of the top to the middle of the base; the left mirrors it. Four to seven points are enough. The middle points at top and base need level handles, or a dent shows. The rig gives the body a spine, so `lean`, `bend`, `h`, `w`, `sag` move the outline and everything on it together.

A square, a drop, a bean and a blob all work. The moods measure themselves from `C.tall`, the widest point and the shoulder, so they fit a new body without edits, but look at all of them: a short wide body needs its shoulders and hands checked first.

## 3. The face

`C.face.art` holds a beak, nose, muzzle or glasses; it moves with the face and may reach past the body. `eyes` is a list: one, two or more, each `[x, y, size]` from the middle of the face. `eye.dot: true` gives plain dark eyes with a shine and no white; then the lids narrow the dot instead of covering a white. `tilt` slants the lids: with one eye it is sly; with two, negative is cross and positive is worried. Two eyes with a flat, low lid look cross whatever the mouth does, so arch the lid (`arch` about -26) for calm moods.

The mouth is never a closed line, because an open shape can become any other. Set `mouth.size` below 1 on a low face so a laugh stays off the eyes.

Turning: `turn` slides the face round the body and slides the lit side the other way. The far eye becomes a little smaller.

## 4. What signals

A tuft, ears, a leaf, an antenna, a flame, a fold: in `tops`. It says the feeling before the face is read, and gives the outline something of its own. Give all five shapes (`rest`, `up`, `droop`, `stream`, `loose`) the **same number of points in the same order**, so any shape can turn into any other.

- Its root starts 15 or more inside the body, or its corners show as it moves.
- A `behind` part must hang **outside** the outline when it droops, or it vanishes just when it should speak.
- Make the difference between `rest` and `up` large. A small one reads as wobble.

## 5. Arms and legs

The commonest fault in made-up mascots: arms that look attached. Three things join them, all in `paint.mjs`:

1. The shoulder starts deep inside the lit side, not on the edge, and the face is drawn over the arm's root.
2. Where the arm's edge leaves the body, a small web of skin rounds the corner on both sides (`arm.web`). It overlaps to the arm's middle line, or a hairline slit shows.
3. A darker edge shows only outside the body, or under a hand that rests on it. A dark line at the shoulder is what makes an arm look laid on.

An arm is a curve, never straight pieces, thicker towards the hand. Bend it with `e` (elbow to the side). A hand on the hip needs a big `e`, about 95. When a hand crosses the face, set `grip` in that mood to the share of the arm that stays under the face; working it out per frame flips between two answers and a notch pops.

A white thing next to a white or pale hand melts into it. Give things a rim or a colour the body doesn't have.

With a drawn outline (`C.line`) the same joins hold: the line runs round the whole figure, the arm's own line starts at the elbow, and there is no line across the shoulder.

`C.leg` joins the body to its feet. Raise `lift` for long legs, and look at every mood that lifts a foot.

## 6. Feet, marks, things

Loose feet show weight: they stay on the ground while the body lifts, then follow. `marks` are cut to the body and bend with it (spots, a belly, a stitch).

Objects, hats, glasses and decorations are in `things.mjs` and follow `props.md`. A new thing must be used in a mood, so the kit knows where it waits.

If the character needs a part the kit lacks (a tail, wings, a second body), add it in `rig.mjs` as flat numbers (`tail.0.x`...) and draw it in `paint.mjs`. Everything else, checks included, then covers it without more work. No arms, feet or mouth: set them to `null`. Without arms the things in `receiving`, `working` and `found` float, so balance them on its head, lean on them, or drop those moods.

## 7. Faults and their causes

| You see | Cause |
|---|---|
| Arm looks stuck on | Shoulder at the edge; a dark edge across the shoulder; no web |
| Thin slit or hairline by the shoulder | Web too short, or the shade as wide as the skin (it is one unit thinner on purpose) |
| Spikes on an ear or tuft | Handles not opposite, or not measured from the point |
| Hands below the feet | Fixed distances in a mood; use shares of the shoulder's height |
| Grumpy when it should be calm | Flat low lids on two eyes, or `tilt` below 0 |
| Dead stare | Pupils in the middle, lids fully open, nothing slides when it turns |
| Two moods look the same | Only the face differs. Change the line of action or the arms |
| Lost at 24 px | Too many parts. The icon and tiny sizes show the face only |
| Fades into one page | Chosen on one page colour only |
