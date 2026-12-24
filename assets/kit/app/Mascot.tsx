import { Canvas, ClipOp, PaintStyle, Picture, Skia, StrokeCap, StrokeJoin, type SkCanvas, type SkColor, type SkPath, type SkPicture } from '@shopify/react-native-skia';
import { useEffect, useRef, useState } from 'react';
import { AppState, type StyleProp, type ViewStyle } from 'react-native';
import { runOnJS, runOnUI, useFrameCallback, useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { MOODS, type Mood } from './moods';
import { parts } from './parts';

/**
 * The mascot, live, in one Skia canvas. It lives on the UI thread. It acts while something goes on, then comes to rest and the frame loop
 * stops, since every frame of one canvas makes Android draw the whole window again; a blink now and then wakes it for a moment.
 *
 * mood    what it does now. A new one starts at once, from whatever it was doing.
 * play    raise this number to play `mood` again from its beginning.
 * rest    seconds in a mood until it settles. A real wait (thinking, working) should pass Infinity.
 * active  false while its screen is behind another one.
 * watch   a point it looks at, in its own units: 0, 0 is the ground between its feet, up is negative.
 * label   what a screen reader says. Leave it out when the words beside it say the same.
 */
type Props = { mood: Mood; size: number; play?: number; rest?: number; active?: boolean; watch?: [number, number] | null; label?: string; style?: StyleProp<ViewStyle> };
type Drawn = Record<string, number>;
type Actor = { now: Drawn; watch: [number, number] | null; still: boolean; pace: number; eye: number };
type Kit = {
  actor: (mood: Mood) => Actor; act: (a: Actor, mood: Mood) => void; step: (a: Actor, dt: number) => Drawn; blink: (a: Actor) => void; blinking: (a: Actor) => boolean;
  lidOf: (a: Actor) => number; hold: (mood: Mood, at: number) => Actor; painter: (pen: object) => (now: Drawn, lid: number, shade: number) => void;
};
type Brush = { c: SkCanvas | null; kit: Kit; paint: (now: Drawn, lid: number, shade: number) => void };

/** The one brush of this thread: the character's code and its fixed paths are made once. */
function brush(): Brush {
  'worklet';
  const G = globalThis as { __mascot?: Brush };
  if (G.__mascot) return G.__mascot;
  const fill = Skia.Paint(), line = Skia.Paint(), hues: Record<string, SkColor> = {}, b = { c: null, kit: parts() } as unknown as Brush;
  fill.setAntiAlias(true); line.setAntiAlias(true); line.setStyle(PaintStyle.Stroke); line.setStrokeCap(StrokeCap.Round); line.setStrokeJoin(StrokeJoin.Round);
  const hue = (h: string) => hues[h] || (hues[h] = Skia.Color('#' + h));
  b.paint = b.kit.painter({
    path: (cmds: number[][]) => Skia.Path.MakeFromCmds(cmds)!,
    push(x: number, y: number, r: number, sx: number, sy: number) { const c = b.c!; c.save(); c.translate(x, y); if (r) c.rotate((r * 180) / Math.PI, 0, 0); if (sx !== 1 || sy !== 1) c.scale(sx, sy); },
    pop() { b.c!.restore(); },
    clip(p: SkPath) { b.c!.clipPath(p, ClipOp.Intersect, true); },
    fill(p: SkPath, h: string, a: number) { fill.setColor(hue(h)); fill.setAlphaf(a); b.c!.drawPath(p, fill); },
    line(p: SkPath, h: string, w: number, a: number) { line.setColor(hue(h)); line.setAlphaf(a); line.setStrokeWidth(w); b.c!.drawPath(p, line); },
  });
  return (G.__mascot = b);
}
/** One frame as a picture. The character's own frame is 720 square, the ground at 610. */
function picture(a: Actor, size: number): SkPicture {
  'worklet';
  const b = brush(), rec = Skia.PictureRecorder(), c = rec.beginRecording(Skia.XYWHRect(0, 0, size, size));
  c.scale(size / 720, size / 720); c.translate(360, 610); b.c = c; b.paint(a.now, b.kit.lidOf(a), 0.14);
  return rec.finishRecordingAsPicture();
}
const blank = (() => { const rec = Skia.PictureRecorder(); rec.beginRecording(Skia.XYWHRect(0, 0, 1, 1)); return rec.finishRecordingAsPicture(); })();

export function Mascot({ mood, size, play = 0, rest = 8, active = true, watch = null, label, style }: Props) {
  const reduced = useReducedMotion(), pic = useSharedValue<SkPicture>(blank), S = useSharedValue<{ a: Actor; t: number } | null>(null), turn = useSharedValue(0);
  const mine = useRef(0), nap = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), wake = useRef(() => {});
  const [open, setOpen] = useState(AppState.currentState === 'active');
  useEffect(() => { const sub = AppState.addEventListener('change', (s) => setOpen(s === 'active')); return () => sub.remove(); }, []);
  const run = active && open && !reduced, long = MOODS[mood], until = Math.max(rest, 'from' in long ? long.from : 0), show = long.show, wx = watch?.[0], wy = watch?.[1];

  // A late word from the UI thread can't stop a newer move, so it says which one it means.
  const sleep = (n: number) => { if (n !== mine.current) return; frame.setActive(false); nap.current = setTimeout(() => { runOnUI(() => { 'worklet'; if (S.value) brush().kit.blink(S.value.a); })(); wake.current(); }, 5000 + Math.random() * 7000); };
  const frame = useFrameCallback(({ timeSincePreviousFrame }) => {
    'worklet';
    const s = S.value; if (!s) return;
    const kit = brush().kit, dt = Math.min(timeSincePreviousFrame ?? 16.7, 100) / 1000;
    s.t += dt; s.a.pace = Math.max(0, Math.min(1, (until - s.t) / 0.6 + 1));   // it slows to a stop, never freezes in mid-move
    kit.step(s.a, dt); pic.value = picture(s.a, size);
    if (s.a.pace === 0 && !kit.blinking(s.a)) runOnJS(sleep)(turn.value);
  }, false);
  wake.current = () => { clearTimeout(nap.current); turn.value = mine.current += 1; frame.setActive(true); };

  useEffect(() => {
    if (reduced) { runOnUI(() => { 'worklet'; pic.value = picture(brush().kit.hold(mood, show), size); })(); return; }   // reduced motion: the second that says it best
    runOnUI(() => { 'worklet'; const kit = brush().kit; if (S.value) { S.value.t = 0; S.value.a.pace = 1; kit.act(S.value.a, mood); } else S.value = { a: kit.actor(mood), t: 0 }; })();
  }, [mood, play, reduced, size]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { runOnUI(() => { 'worklet'; if (S.value) S.value.a.watch = wx === undefined || wy === undefined ? null : [wx, wy]; })(); }, [wx, wy]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!run) return;
    wake.current();
    return () => { clearTimeout(nap.current); mine.current += 1; frame.setActive(false); };
  }, [run, mood, play, wx, wy]); // eslint-disable-line react-hooks/exhaustive-deps

  return <Canvas style={[{ width: size, height: size }, style]} pointerEvents="none" accessible={!!label} accessibilityRole="image" accessibilityLabel={label} importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}><Picture picture={pic} /></Canvas>;
}
