// Sound made visible: each sound event spreads a ring out to its true reach (after masking), so
// you see exactly who could hear it. Guard footsteps leave fading prints that show where they walk.
const KIND_COLOR = {
  footstep: '62, 224, 208',
  grind: '255, 155, 61',
  rattle: '255, 155, 61',
  pebble: '255, 215, 122',
  chime: '255, 215, 122',
};

export function drawNoiseRings(ctx, sounds) {
  ctx.save();
  for (const s of sounds) {
    const reach = s.reach ?? s.loudness;
    const t = Math.min(1, s.age / 0.45);
    const r = reach * t;
    const alpha = Math.max(0, 1 - s.age / 1.2) * (s.kind === 'footstep' ? 0.55 : 0.9);
    ctx.strokeStyle = `rgba(${KIND_COLOR[s.kind] ?? '255,255,255'}, ${alpha})`;
    ctx.lineWidth = s.kind === 'footstep' ? 1.5 : 2.5;
    ctx.beginPath();
    ctx.arc(s.x, s.y, Math.max(2, r), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Render-side footprint trail for guards (visual only). */
export function createFootprints() {
  return { prints: [], timers: new Map() };
}

export function updateFootprints(fp, guards, dt) {
  for (const g of guards) {
    if (!g.moving) continue;
    const t = (fp.timers.get(g.id) ?? 0) - dt;
    if (t <= 0) {
      const side = (fp.prints.length % 2 ? 1 : -1) * 4;
      fp.prints.push({ x: g.x + Math.cos(g.dir + Math.PI / 2) * side, y: g.y + Math.sin(g.dir + Math.PI / 2) * side, dir: g.dir, age: 0, alert: g.state === 'alert' });
      fp.timers.set(g.id, g.state === 'alert' ? 0.22 : 0.4);
    } else fp.timers.set(g.id, t);
  }
  for (const p of fp.prints) p.age += dt;
  fp.prints = fp.prints.filter((p) => p.age < 2.4);
}

export function drawFootprints(ctx, fp) {
  ctx.save();
  for (const p of fp.prints) {
    ctx.fillStyle = p.alert ? `rgba(255, 74, 74, ${0.5 * (1 - p.age / 2.4)})` : `rgba(40, 24, 60, ${0.45 * (1 - p.age / 2.4)})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 4, 2.5, p.dir, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
