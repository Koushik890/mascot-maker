---
name: mascot-maker
description: Create an original app or brand mascot from nothing to a living character in the app, drawn in code with Skia so every pose and movement is exact. Covers the brief, studying reference sheets, concept pictures, the locked model sheet, a soft-bodied rig, a full set of moods, transitions and blinks, checks that find mistakes frame by frame, a live review page, the port to React Native or the web, app icons, and replacing an old mascot. Use this whenever the user wants a mascot, app character, brand character, buddy or companion like Duolingo's owl; wants more poses, emotions or animations for one; says a mascot looks stiff, generic, stuck together or "AI-made"; shares character sheets to learn from; or wants an existing mascot redrawn, animated or put on every screen, even if they never say the word "mascot".
---

# Mascot maker

Makes a character that is known at a glance, acts instead of posing, and is the very same drawing in every place it appears.

The central idea: **the final character is code, not pictures.** Generated images drift: each looks right beside the last and wrong beside the first. So pictures are used to find the idea, and then the character is rebuilt as a small set of numbers (a rig). Every mood is a function of time that sets those numbers. One painter draws them. The design page, the checks, the icon and the app all run the same files, so nothing can be altered or misaligned on the way.

`assets/kit/` is that machinery, working on day one with a plain grey stand-in. You replace the stand-in with the user's character.

**The brand decides the form, not the kit.** There is no house mascot here. A bank, a children's game, a developer tool and a sleep app should end up with characters that share nothing: not the body, the number of eyes, the limbs, the outline, the colours or the energy. The stand-in is a round thing with short arms only because something had to be there; if your design is drifting towards it, or towards a mascot this user already has for another app, go back to the brand. What stays the same between characters is the care: joined limbs, exact drawing, real acting, the checks. The kit has been used for soft blobs, a pillow with ears, a one-eyed body with no limbs, a tall outlined bird on long legs, and a lopsided angular block; `references/forms.md` shows how each kind is built and what to do when none fits.

## Stages

Work through these in order. A look added too early hides a weak idea, and the usual failure is a finished-looking character with forty moods that nobody has used on a real screen. If a stage fails, go back one; don't add detail to rescue it.

| | Stage | Done when | Read |
|---|---|---|---|
| 1 | Brief and brand | One line fits this app and no other, and the brand's rules are written down | `references/design.md` |
| 2 | Study references | You can state rules, with the picture that shows each | `references/design.md` |
| 3 | Form, style and concept pictures | **The user picks one** from bodies that truly differ | `references/forms.md`, `references/design.md` |
| 4 | Model sheet | **The user approves it.** Parts, colours, what stretches, what never changes | `references/design.md` |
| 5 | Build it in the kit | The still beside the approved picture reads as the same character | `references/drawing.md` |
| 6 | Moods, with what they hold and wear | Every mood has a real event in the app, every object belongs to that event, and all checks pass | `references/acting.md`, `references/props.md` |
| 7 | Live page | **The user has watched it move** and said what feels off | below |
| 8 | Into the app | Port proves identical; seen on every screen, on a device | `references/app.md` |
| 9 | Icon, clean-up | One mascot is left in the whole app | `references/app.md` |

Stop for the user at 3, 4 and 7, because taste is theirs and later stages are expensive to redo. If they asked you to run through without stopping, choose, say what you chose and why in one line, and carry on.

Start where the work is. An approved picture means start at 4. "More poses for our mascot" means 6. "It looks stuck together" means `references/drawing.md`, then 6. If the project already has a mascot, look at its files, brief and earlier decisions before drawing anything: what the user has already ruled out must not come back.

## Setting up the kit

Copy `assets/kit/` into the project where design work lives (for example `design/mascot/`), then `npm install` there. If a project nearby already has `canvaskit-wasm` (React Native Skia brings it), skip the install and set `KIT_NODE` to that project's folder.

| File | Role |
|---|---|
| `character.mjs` | Who it is: colours, body, outline or none, eyes, mouth, beak, ears, tail or wings, arms, legs, feet. Any part can be left out. Change this first |
| `things.mjs` | What it holds, wears and has round it, drawn for this app's events. Ships with a "?" placeholder that cannot be ported |
| `moods.mjs` | What it does: each mood is a pose as a function of time |
| `rig.mjs`, `paint.mjs`, `play.mjs`, `pen.mjs`, `art.mjs` | The machinery: numbers to points, points to strokes, changes and blinks, the pen, shapes. Extend them only when the character needs a part they lack |
| `check.mjs` | Every mood at 120 frames a second, in numbers: jumps, arms too long, hands off what they hold, loops that don't close, and every mood into every other |
| `jumps.mjs` | Draws every frame and finds a part that pops |
| `alike.mjs` | Fills each mood in black and finds two that are one picture |
| `sheet.mjs` | Stills, film strips, `--black`, `--small`, `--sky` |
| `page.mjs`, `page/` | The live review page |
| `port.mjs`, `app/Mascot.tsx` | The app's copy, with proof that it is the same, and the React Native component |
| `icon.mjs` | App icon, Android foreground, small face |

## The loop

After any change to the character or a mood, in this order:

```
node check.mjs && node alike.mjs && node jumps.mjs [the moods you changed]
node sheet.mjs out.png                    # all stills
node sheet.mjs out.png hello found        # film strips of what you changed
```

Then **open the pictures and look**, one mood at a time, at `--still --size 900` for anything with hands near the face or on a thing. The checks find what is wrong in numbers; they cannot see that a hand hangs too low, a laugh covers the eyes, or a drooping ear has vanished behind the body. All of those passed every check while this kit was being tested. Fix, and run the loop again. Say honestly what you looked at and what you did not.

Two or three moods at a time, fully right, beats sixteen half right. Do `idle`, `hello` and the app's own main job first, show those, then the rest.

## What must always hold

These come from corrections real owners made. Each is the difference between a character and an assembly of parts.

- **Limbs grow out of the body.** An arm laid on top as a rounded stroke looks stuck on, in every pose. The kit starts it deep inside, draws the face over its root, and rounds the corner where it leaves the body. Check this at large size in every mood, not one.
- **Something stays constant, something gives.** For a soft character the face and colour are fixed and the outline changes per pose. For a hard one (a robot, a block, a folded shape) the outline keeps its corners and the life is in tilt, timing, eyes and limbs. Decide which on the model sheet. Neither may be frozen: one stare on one outline is why a mascot feels dead.
- **Feeling is in the eyes first,** then whatever acts as ears for this character, then the lean of the body. The mouth does least. A character with dots for eyes, or none, needs its body and that signalling part to do more.
- **A move is prepared, goes a little too far, and settles.** Things that hang (ears, tuft, hands) arrive after the body.
- **Objects and costumes come from the event.** A chef's hat because something is cooking, a medal because a goal was met, nothing at all when nothing calls for it. The same object in mood after mood means the events were not thought through.
- **It moves like its brand.** The starter moods are middling. A calm brand gets smaller hops, slower changes and no confetti; a playful one gets more. Rewrite the numbers, don't only recolour.
- **Loud moods happen once, then rest.** Quiet is what makes them count, and a character that never stops wears people out and drains the battery.
- **The app answers first; the character reacts.** Never cover a word, number or button, and never make anyone wait for it.
- **Precision is per frame, not per pose.** Stills hide most faults. Judge from film strips and the moving page.
- **Original.** Learn rules from other mascots; never copy their shapes, colours in the same arrangement, or art. Check for look-alikes before the user gets attached (`references/design.md`).

## The live page

`node page.mjs`, then serve `page/`. It shows every mood live, follows the pointer, plays the app's main job from start to end, changes moods at random, runs at quarter speed, and has page colours and 24, 48 and 96 px sizes. Put the app's real page colours in `SKIES` and its main job in `STORY` in `page/index.html`. If you can publish private pages, publish this folder and give the user the link; otherwise serve it locally. A hidden browser tab draws no frames, so for your own look use a headless browser.

Tell the user what to try: random changes, quarter speed, and the smallest size. Those show faults soonest.

## Finishing

Report in plain words: what the character is, how many moods and which app events they serve, what you checked and with which result, and what nobody has checked yet (a real phone, one platform, a trademark search). Leave a short note in the project with the design table, the loop above, and what was tried and dropped, so the next change starts from there.
