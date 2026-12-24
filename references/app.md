# Into the app

Contents: 1 Which technique · 2 Porting · 3 React Native and Android pitfalls · 4 Placing it · 5 Blending with the app's motion · 6 Icon and files · 7 Removing the old one · 8 Checking on a device

## 1. Which technique

| App | Use |
|---|---|
| React Native, Expo | React Native Skia with Reanimated: `port.mjs` and `app/Mascot.tsx` |
| Web | The kit's files as they are, with CanvasKit as on the live page. If the download is too big, write a pen over Canvas 2D: it needs only the seven methods in `pen.mjs` (`Path2D` for `path`) |
| SwiftUI, Flutter, Compose | Port the files by hand with the same pen idea and compare frames, or export clips |
| Places that run none of the app's code (share sheets, widgets, splash) | Clips or stills rendered from the same files |

Rive is a good tool, but check its current plan first: on a free plan its runtime showed Rive's own logo for about 2.6 s at each load. Lottie needs the drawing made in another tool, so it is a second source that drifts. If the user names a tool, use it; keep the kit as the source and compare.

## 2. Porting

`node port.mjs ../../app/src/mascot`, then copy `app/Mascot.tsx` beside the result. `port.mjs` writes `parts.ts` and `moods.ts` and then draws both copies stroke by stroke, in every mood and through every change; it stops at the first difference. **Never edit the written files.** Change the kit and port again. Copying by hand is where characters get altered.

`<Mascot mood="hello" size={240} label="..." />`. It rests after 8 seconds in a mood and blinks now and then; a real wait passes `rest={Infinity}`; `active={false}` while its screen is behind another. With reduced motion it is one still.

## 3. React Native and Android pitfalls

- **Everything in one worklet.** Constants shared by worklets side by side are copied; inside one function they are shared. Default parameter values aren't captured, and closures made in a loop share the loop's variable on Hermes, so Node can pass what the phone gets wrong.
- **One canvas, drawn only while it moves.** Each frame of any Skia canvas makes Android draw the whole window again. An idle that never stops costs battery and slows scrolling.
- **Android 17 with some React Native Skia versions shows only every second frame** (react-native-skia issue 4058). Frame counters such as `gfxinfo` count the window and miss it. Film the screen and count pictures that repeat. Check the installed version's issues before patching.
- **A layer without bounds is a second picture as big as the screen.** Give `saveLayer` a rectangle.
- **A canvas can be empty or half painted for a moment** when its screen returns. Draw the first still for some frames, not once.
- **A debug build can be many times slower.** Judge smoothness on a real phone, in a release-like build. An emulator can't tell you.

Look up the current docs of the installed versions before changing the component; these interfaces move.

## 4. Placing it

Every place gets a reason. Usual ones: first open, the main job in progress, done, empty pages, errors, a wait, a reminder. It is about 15 to 30% of the screen's width in the app and large only on pages with nothing else to do.

Judge a place by the mood's **widest moment**, not its rest pose: an arm that swings out will cover the first letter of a title in one mood only. Step through every mood used there, at the narrowest phone and with large text. Draw it on the app's real page colours. Its body never sits behind text.

Users know it by the app's name or its own public name. Working names from the files never appear in text or screen reader labels.

## 5. Blending with the app's motion

A character pasted over an app's animation looks like a sticker. List the app's existing motion first (transitions, particles, progress, counters), then tie them together:

- Use the seconds in `marks` for whatever lands with it: a sound, a buzz, a number, a dot.
- Its eyes follow what moves: give `watch` the moving point, in its own units.
- What it holds should be the app's own object, and it should come from and go to where the app shows that object.
- Things that circle it go round its outline, never straight across it.
- If the app draws with dots or particles, sample points inside each part of the body once, keep each with its part, and place them through the same `bent()` and face numbers. They then form the living character wherever they fly. Keep the order they are drawn in, or white ones cover the pupil. Look at such a picture enlarged.
- One moving thing at a time. When the character acts, the rest is still.

## 6. Icon and files

`node icon.mjs OUT RRGGBB` writes the icon, the Android foreground (only the middle two thirds shows), the favicon and a small face. The icon is the face, large, on one flat colour. Look at it at 48 px in a row with the apps the user competes with. Any clip elsewhere (a native share sheet, a store page) is rendered from the same files, never drawn again.

## 7. Removing the old one

If the app had a mascot, finish by leaving one. Search the code, assets, native folders, strings and docs for its name, components, image files and hashes; replace each use; then delete the art and code, with the last commit that had it noted. Look at the files before deleting, and ask if they hold anything the user didn't mention. Search again until nothing is left, and open every screen.

## 8. Checking on a device

Every screen where it appears, filmed: normal, reduced motion, narrow phone, large text, each language with longer words, dark mode if there is one, coming back from the background, no connection. Then a real phone, because colour, size and smoothness differ. Say which of these you did and which are left to the user.
