# Choosing the form and building it

Contents: 1 From brand to form · 2 Kinds of body · 3 Style · 4 When the kit isn't enough · 5 Is it done properly?

## 1. From brand to form

Go from the brand table (`design.md`, section 1) to two or three kinds of body, and only then to ideas. Say the chain in one line, so the user can disagree with the right step: *"Your icons are thin navy lines and your voice is calm, so: a tall, line-drawn bird that moves little."* If you can't say the chain, the form is a habit, not a choice.

Put at least three different kinds side by side for the user. Six round creatures with different ears is one idea, not six.

## 2. Kinds of body

| Kind | Suits, for example | In `character.mjs` |
|---|---|---|
| One soft mass | warm, simple, all ages | `half` with smooth points, short `arm`, loose `foot` |
| Head and body with a waist or neck | animals, people-like, tall and calm | `half` narrows and widens again; eyes on the upper part; raise `face.y` |
| Long legs | elegant, quick, funny | `leg`, larger `lift`, smaller `tall` |
| Angular or folded | tools, technical, bold | points with `[0, 0]` handles; square feet (`foot.r` small); no face patch |
| Uneven | playful, handmade | `left` differs from `half`; eyes of two sizes |
| An object come alive | the app's own thing: a cup, a card, a lamp | its real outline as `half`; its handle, cord or lid as a `top` |
| No limbs | quiet, modern, tiny sizes | `arm`, `foot`, `leg` null; all acting in body and eyes |
| Animal | a creature with the brand's temper | ears, tail, crest, wings as `tops` anywhere on the body; beak or muzzle as `face.art` |

Eyes: one, two or more, with a white or plain dots, large or tiny. Mouth: open shape, or none when there is a beak or the brand is restrained. None of these is a default to keep.

A hard body shouldn't squash like jelly: cut `h`, `w`, `sag` and `bend` in the moods to a third and put the movement into `lean`, `y`, `turn` and timing.

## 3. Style

`line: null` gives flat tones. `line: { hue, w }` draws an outline round everything; use the weight of the brand's own icons at the size the mascot is mostly seen. `face.patch: false` leaves out the lighter patch. For one-tone shading, set `shade` equal to `body` (with an outline this looks intended; without one the arms merge into the body).

If the brand's style needs gradients, texture or real 3D, the painter can take shaders in the pen, but say that cost and small sizes suffer, and test one mood in the app first.

## 4. When the kit isn't enough

Four legs, a snake, a character seen from the side, two characters in one, a body that opens: extend the kit instead of bending the idea to fit it.

1. Add the numbers to `REST` and the points to `draw()` in `rig.mjs`, through `bent()` if the part rides on the body.
2. Draw it in `paint.mjs`, in the right place back to front, and once in the outline pass if there is a line.
3. Set its limits in `check.mjs` (how long, what it must touch).

Everything else, from transitions to the port's proof, then covers it. If the skeleton itself is different (a side-view runner, a swarm), write a new `rig.mjs` and `paint.mjs` with the same two promises: a pose becomes flat numbers, and a painter draws them through the pen. The rest of the kit works on any pair that keeps them.

## 5. Is it done properly?

Different in form, equal in care:

- In black, it could not be taken for the stand-in, a famous mascot, or this user's other mascots.
- Someone who knows the brand would guess it belongs to it with the name covered.
- Every limb joins, every held thing is held, in every mood, looked at large.
- All moods were seen on **this** body. The starter moods scale themselves, but a new form always finds something: hands too low, a foot hidden, an arm over a beak.
- `check.mjs`, `alike.mjs`, `jumps.mjs` and `port.mjs` pass.
