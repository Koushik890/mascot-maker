# From nothing to an approved model sheet

Contents: 1 Brief and brand · 2 Studying references · 3 Ideas · 4 Concept pictures · 5 The model sheet · 6 Look-alikes

## 1. Brief and brand: words only

One line each. No pictures yet, and nothing about how it looks. If you can answer from the project (its spec, store text, screens), draft the answers and let the user correct them; that is easier than an interview.

1. What does the user feel **before** they have the app?
2. What should they feel **after**?
3. What is the character's job, that no other app's character has?
4. What is its temper, in three words, one of them a small flaw? The flaw gives it something to act with.
5. What is its **one** emotional job: comfort, cheer, or make you laugh?
6. What does the user do **to it**, and how does that show what the app is for?

Then the line that holds it together, and the test: try the line on four other apps, two of them competitors. If it fits one of them, it belongs to the whole field; look for what only this app does. Add what it must never do (nag, pretend to be sure, seem to watch the user, clown when something failed).

These answers go into every later prompt.

**Then read the brand.** Look for guidelines, a design system, tokens, the logo, the website and the app's real screens. Write down, with where each came from:

| Take from the brand | It decides |
|---|---|
| Shapes: the logo's geometry, corner radius, icon style | Round, square, angular, tall, uneven |
| Line: do its icons and pictures have outlines, and how thick | Outline or none |
| Colour: main, accents, page colours, what is reserved | Body, things, and what the mascot must not use |
| Voice: how it writes to people | Temper, and how big its movements are |
| Audience and setting | How childlike, how much detail, how loud |
| Rules already written about illustration or characters | Followed as given; they win over anything in this skill |

If guidelines conflict with an idea the user likes, say so and let them choose. If there are none, derive the table from the screens and show it to the user in a few lines. A mascot the user made for another app is no guide for this one.

## 2. Studying references

When the user shares character sheets, look at each one enlarged and write down what is **the same** in every pose and what **changes**. That list is the lesson. A flat, soft-bodied mascot sheet teaches the list below. Other styles teach other rules (a line-drawn character by its line, a geometric one by its angles), so write the list you see, not this one, and keep only what suits this brand:

1. One mass with no neck. The outline changes from pose to pose (pear, capsule, ball, loaf); the face stays the same kit.
2. The face slides round the body to show a turn, and the far side is a darker plane.
3. Eyelids carry the feeling. Flat is smug, slanted is sly or cross. The pupil shrinks with shock, grows with love, becomes a star or a heart. Cheeks push up from below. A closed eye is one arc.
4. The mouth is open with a tongue in it, and stretches for a scream.
5. Arms are body-coloured, told apart by a short darker edge. Feet are loose, so they show weight and air.
6. Two or three flat tones. No outline, no gradient.
7. One line of action, leaning 10 to 25 degrees, almost never the same on both sides.
8. One large plain thing in a contrasting colour, and small marks outside the body for emphasis.

Say which picture shows each rule. If the user already has a mascot, hold it against the same list: that names what is wrong with it far better than "stiff".

From videos and shipped apps: either the face or the outline must be its own, tested alone. Around 15 shapes is enough for a whole character. The strongest ideas often come from the problem itself turned friendly, or from one rule of the product made into a creature.

## 3. Ideas

Four ways in, a few ideas from each, one line per idea:

- **The app as one object.** What thing already does this job?
- **The problem turned friendly.** What monster is this problem, and what if it were on your side?
- **A creature that already lives this way.**
- **The name.** What does it bring to mind?

Score each 0 to 2: says the job at a glance; can do the job with its own body; fits no other app; can be drawn in about 15 shapes; you would miss it if it left. Search for look-alikes (section 6) before showing the list. Give the user about six, with your pick first.

## 4. Concept pictures

Use whatever image generation is at hand (a `codex-image` skill, an image tool, an API the user has). Images cost quota, so make few and make them count. Without one, go straight to the kit and sketch six outlines in `character.mjs` with `sheet.mjs --black`; that works too.

**Six bodies, one personality.** One sheet, 3 by 2, so they are compared under one style. The six must be different *kinds* of body (see `forms.md`), not six variations of one. Fill the style from the brand table; the brackets are where every brand differs:

> Character design exploration sheet for an app mascot: six different body designs of the SAME idea, [the idea in one phrase], arranged in a clean 3 columns x 2 rows grid on a plain light grey background, lots of space around each. No text, no labels, no numbers. Personality: [temper and flaw from the brief]. Shared style for all six: professional vector mascot illustration for a mobile app, [shape language: rounded, geometric, angular...], [outline: none, or its colour and weight], no gradients, no texture, no 3D. Only these flat colours: [each hex and its use]. [How the eyes are drawn, and only the other parts this idea has.] The six silhouettes must be clearly different from each other and each instantly recognisable as a solid black shape: 1. ... 2. ... [describe all six]. All in a relaxed three-quarter standing pose, tilted slightly. Original characters, not resembling any existing brand mascot or film character, [what this idea could be mistaken for: not a bird, no beak, ...].

**The same six in black,** then at 48 and 24 px. Drop what is not known as a solid shape.

**The pick, redrawn alone,** large. Then, with that picture as the reference image, sheets of poses: one of the app's own events (with the objects and costumes from the table in `props.md`, each named in the prompt), one of feelings with no objects, one of it at work. Start each prompt with:

> The attached picture is the character. Keep it EXACTLY this character: [body, face, eyes, mouth, arms, feet and every hex, each named]. CHANGE ONLY [the one thing].

Square sheets of 2 by 2 keep proportions better than a wide row, which stretches bodies. Compare every new picture with the **first** approved one, not with the last. Some generators return a see-through background even when asked for white; put it on white before judging.

Show the user the six side by side and name your pick with a reason. Expect one round of "this one, but change the feet": change one thing at a time.

## 5. The model sheet

One page the user approves, and the only source for the kit:

| | Say exactly |
|---|---|
| Form and why | The kind of body, and the line in the brand table it comes from |
| Body | Its outline in words and a picture; soft or hard, and so what it may do (squash, stretch, bend, sag, or only tilt) |
| Face | Patch or not, eyes, lids, mouth, and what each does in five feelings |
| What signals | The part that acts as ears do, wherever it is (ears, crest, tail, leaf, antenna): at rest, up when startled, drooping when sad, streaming when moving |
| Limbs, if any | Which it has, where they join, how they end, how long they may look |
| Colours | Every hex with its use, and one colour kept for the things it holds |
| Never | What must not change, and pages it must not stand on loudly |

Check the colours on **every page colour the app has**, light and dark, before locking. A pale body with no outline disappears on a pale page even though it looked fine on the one page it was designed on.

## 6. Look-alikes

Before the user falls in love: search the app stores for the idea in the app's own field (`https://itunes.apple.com/search?term=...&entity=software` returns names and icons without a login), **and** the web, because apps outside the stores are missed otherwise. Look at names close to the app's own name, at logos, and at the famous mascots of any field. Colour counts: feet, beak or shade in a famous mascot's colour pull a new one towards it. Say plainly that this is not a trademark search, which the user should have done before the icon ships.
