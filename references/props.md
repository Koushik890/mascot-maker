# Objects, costumes and decorations

Contents: 1 Where they come from · 2 Which kind · 3 Drawing them · 4 Wearing and holding · 5 Limits · 6 Checking

## 1. Where they come from

From what is happening in the app, in this order: **event, then what the character does about it, then what that needs.** Never from a list of nice props, and never the same object in every mood. The kit's "?" box only marks the spot; `port.mjs` refuses to put it in an app.

Look at how well-known character sheets do it. A chef's hat belongs to a cooking lesson, a medal to a win, headphones to a listening exercise, a magnifier to searching, a flag to a language. Take away the object and the pose is half as clear; put it in another mood and it is wrong. That is the test.

Make this table with the user before drawing. Example for a sleep app and a bank:

| Event in the app | It does | Holds | Wears | Round it |
|---|---|---|---|---|
| Time for bed | shows you the clock | alarm clock | nightcap | |
| A sound is playing | sways, eyes shut | | headphones | small moons |
| Statement is ready | reads it | the statement | reading glasses | |
| Saving goal grows | drops a coin in | coin; a jar beside it | | one spark |
| Card is frozen | hugs a lock | padlock | scarf | |
| Something failed | sinks, looks at you | nothing | nothing | nothing |
| Nothing going on | breathes | nothing | nothing | nothing |

Many cells are empty, and should be: about half the moods need no object at all. The face and body carry those.

Also use the app's own words, icons and data. If the app shows a jar for a goal, the character uses that jar, in that colour. Seasonal or local costumes are extra events with a start and an end date; ask before using religious, national or cultural dress.

## 2. Which kind

- **Held** (`z: 'hold'`): the thing the event is about. One, large.
- **Worn** (`at: 'head' | 'face' | 'body'`): the role it plays in that event. A hat or glasses says a role faster than anything held.
- **Beside or behind** (`z: 'back'`, or a held thing standing on the ground): what it works at: a desk, a jar, a board.
- **Decoration** (`z: 'front'`): hearts, notes, sparks, steam, drops. Small, few, outside the body, in the app's subject: moons for sleep, not hearts for everything. The starter's hearts, confetti and rays are examples too; replace the ones that say nothing about this app.

A transformation (muscles, a colour change, melting) is a costume made of the body itself: use the pose numbers, `marks` or another colour for a moment, only for a rare, earned event.

## 3. Drawing them

In `things.mjs`, with `oval`, `box`, `shape` and `turned` from `art.mjs`. `shape` takes points `[[x, y], [in], [out]]` with handles measured from the point, like the body. Draw each round `0, 0` at the place the hand holds it or it sits on the body.

Same style as the character: same roundness, same number of tones, outline if the character has one. Two to four flat shapes, one detail that names it (a clock's hands, a coin's rim). Colours from the brand, but never the body's own colour, or it melts in. Real brands, logos and flags only when the event is truly about them.

Look at each alone at `--size 900` first. A nightcap that reads as a hard hat is a drawing fault, and no check will tell you.

## 4. Wearing and holding

`C.wear` in `character.mjs` says once where head, face and body things sit on this character and how large. After that a mood only turns one on: `things: { nightcap: {} }`, with `x, y, r` for small offsets, such as a tassel that lags. It bends, turns, squashes and hops with the body by itself.

A hat goes in front of ears or crest: look whether they still show, and lower the crest in that mood if they fight. Headphones are two things: a band behind, cups worn.

For held things, `held` guards the distance in `check.mjs`. If an arm crosses a thing or a scarf, set `grip` to the share of the arm that stays under; for an outlined character holding something flat, add `paw: true` so only the hand shows over it.

Bring an object in with the action (picked up, dropped in, put on) in the big moments; let it fade in for small ones. It leaves when the event ends.

## 5. Limits

One held, one worn, one kind of decoration at a time. The character must be known without any of them, and its signature part must stay visible in most moods. Below about 48 px leave them out (`hide`). In the app icon, none, unless the object is the app's whole idea.

## 6. Checking

- Cover the mood's name: can someone tell the event? If only the object tells, the acting is too weak; if the object could be swapped for any other, it is the wrong object.
- Lay all moods side by side: does one object turn up again and again? Then the events were not thought through.
- In black: is the object known by its outline?
- Film strip: does it stay in the hand and on the head in **every** frame, and does it never cover the eyes?
