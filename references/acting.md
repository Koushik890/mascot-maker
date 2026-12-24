# Moods and movement

Contents: 1 Which moods · 2 Writing one · 3 Recipes · 4 Timing · 5 Changing from one to another · 6 Reviewing

## 1. Which moods

List the app's real events first: *what happens, what the app shows, what the character does, how it ends*. A mood without an event is cut or kept off the app. Cover at least: nothing going on, first hello, the app's main job (received, working, given back), a real wait, an empty page, something failed, an earned celebration. A small app needs 8 to 12. A character that lives on every screen may reach 40; past about 20, each new one must pass `alike.mjs` and earn its place.

The kit starts with 16: idle, hello, receiving, working, thinking, found, cheering, laughing, shocked, proud, sorry, nothing, waiting, asleep, pointing, curious. Rename and rewrite them for the app: `receiving`, `working` and `found` carry only a "?" placeholder, and what stands there comes from the event table in `props.md`. Others that proved useful: watching, listening, reading, writing, filing, searching, private (hugs a lock), offline (holds two ends of a plug), ringing, following (eyes follow a point), nodding, saluting, shy, walking, stacking, promising, stretching, oops.

Each should be the app's **own** version. "Working" for a recipe app stirs; for a bank it counts.

## 2. Writing one

A mood is `{ show, T, f: (t) => pose }` plus `from`, `once`, `in`, `held`, `marks` (explained at the top of `moods.mjs`). `f` returns only what differs from `REST` in `rig.mjs`, which lists every number and what it does.

1. Say the feeling in one word and the **line of action**: a lean of 0.05 to 0.2 with a bend the same or the other way.
2. Set the still at `show`: body, then lids and pupils, then the top, then the hands. Look at it in black.
3. Add the entrance: a dip, a `spring` or `hop` that goes too far, a settle.
4. Add the loop after `from`: a breath, one small extra action, never the same period for everything (3 s for breath, 2 s for the top, so it doesn't tick like a machine).
5. Make the top and hands late with a phase of -0.1 to -0.2.
6. Say in `held` what the hands touch and when, so the check guards it.

Tools in `moods.mjs`: `k(t, time, value, ...)` smooth keys, `spring(t, at)`, `hop(t, at, long, high)`, `bump(t, from, to)`, `S(t, period, phase)`, `arm(side, angle, far, elbow)`, `rise(...)` for hearts and notes.

What flies in and is caught must end exactly where it is held: work out the held place with `bent(...)` from the same pose, as `receiving` does. Otherwise it snaps by a few units in one frame.

## 3. Recipes

| Feeling | Lids and pupils | Top | Body | Hands |
|---|---|---|---|---|
| Calm | half lid, pupils a little up and to one side | rest, sways late | slow breath | low, a little out |
| Joy | wide, cheeks up, extra glints | loose | squash, stretch, off the ground | up |
| Found it | star in the pupils | up | one hop, then held high | gives the thing |
| Proud | low lid, slanted, eyes away | rest | chest out, leaning back | on the hips |
| Shock | wide open, tiny pupils, "o" mouth | straight up | tall and thin, fast in (0.15 s) | out |
| Sorry | half lid, big wet pupils looking down, then up | droop | low, sagging, wide | hang |
| Nothing found | half lid, small frown | half droop | low | shrug |
| Thinking | up and aside | sways | leans away from the look | one at the chin |
| Working | down on the job, glances up when it goes well | twitches | leans over it | on the thing |
| Asleep | downward arcs | droop | low, slow | hang |
| Laughing | upward arcs | bounces at the laugh's own beat | leans back | one on the belly |

Trouble stays small: something failed for the user, so no jumping, no tears for show, no guilt. Say what happened in words, then one kind look.

## 4. Timing

| | Seconds |
|---|---|
| Preparing: eyes shut, squash | 0.1 to 0.2 |
| Burst, a little too far | 0.15 to 0.3 |
| Hold | 0.4 to 1 |
| A big moment, all of it | 1 to 2, once |
| Blink | 0.2, every 2 to 5, quicker down than up |
| Breath | 3 to 4 |
| Idle glance | one in 5 to 7 |
| After the app has answered | 0.3 to 0.5 later |

## 5. Changing from one to another

Any mood can cut into any other. `play.mjs` blends in 0.25 s and longer when a hand has far to swing, hides the change with a blink, swings hands round the shoulder on the outside so they never cut through the body, and lets a thing fade in where it belongs instead of flying there. A mood with `once` returns to how the mood before it stays, not to its loud beginning.

`check.mjs` runs every pair. If a hand is thrown, bow its path or make the change longer; don't raise the limit. A hand going from raised to hugging passes near its own shoulder; bow it outwards as `receiving` does.

## 6. Reviewing

For each mood: the still in black, the still in colour, the film strip, then live at quarter speed. Ask: could I name it without the words? Is there one line through it? Does anything hang late? Are the arms part of the body in **every** frame? Do hands touch what they hold? Would I still like it the twentieth time? Say what is off in plain words, change one thing, look again.

A jump that `jumps.mjs` reports is a fault until the strip at that second shows a real catch or landing. Then add it to `OK` in that file with the reason.
