// The pen of paint.mjs over CanvasKit, which is Skia for the browser and for Node. app/Mascot.tsx has the same pen over React Native Skia.
export function pen(CK) {
  const fill = new CK.Paint(), line = new CK.Paint(), hues = {}; let c, made = [], live = false;
  fill.setAntiAlias(true); line.setAntiAlias(true); line.setStyle(CK.PaintStyle.Stroke); line.setStrokeCap(CK.StrokeCap.Round); line.setStrokeJoin(CK.StrokeJoin.Round);
  const hue = (h, a) => { const q = (hues[h] ??= CK.parseColorString('#' + h)); return CK.Color4f(q[0], q[1], q[2], a); };
  return {
    /** Everything drawn from here goes on `canvas`; paths made for the frame before are let go. */
    on(canvas) { c = canvas; for (const p of made) p.delete(); made = []; live = true; },
    path(cmds) { const p = CK.Path.MakeFromCmds(cmds.flat()); if (live) made.push(p); return p; },
    push(x, y, r, sx, sy) { c.save(); c.translate(x, y); if (r) c.rotate(r * 180 / Math.PI, 0, 0); if (sx !== 1 || sy !== 1) c.scale(sx, sy); },
    pop() { c.restore(); },
    clip(p) { c.clipPath(p, CK.ClipOp.Intersect, true); },
    fill(p, h, a) { fill.setColor(hue(h, a)); c.drawPath(p, fill); },
    line(p, h, w, a) { line.setColor(hue(h, a)); line.setStrokeWidth(w); c.drawPath(p, line); },
  };
}
