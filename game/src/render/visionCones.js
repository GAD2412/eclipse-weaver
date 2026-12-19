// Guard vision cones, clipped by walls, crates and sun-screens exactly as evaluateGuardVision tests
// them. Colour tracks the guard's state; the darker inner arc is the close range where shade no
// longer hides you. Sentinel cones are dashed: they only see what is lit.
import { computeVisibilityPolygon } from '../geometry/visibilityPolygon.js';
import { viewCone, VISION } from '../perception/vision.js';
import { STATE_COLORS } from '../ui/theme.js';

const FILL_ALPHA = { patrol: 0.52, return: 0.52, suspicious: 0.46, investigate: 0.48, search: 0.48, alert: 0.55 };

export function drawVisionCones(ctx, m) {
  for (const g of m.guards) {
    if (g.dazzle > 0) continue;
    const cone = viewCone(g);
    const poly = computeVisibilityPolygon(cone.x, cone.y, cone.range, m.occluders.all, cone.dir, cone.half, 22);
    if (poly.length < 3) continue;
    const color = STATE_COLORS[g.state] ?? STATE_COLORS.patrol;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
    ctx.closePath();
    const grad = ctx.createRadialGradient(cone.x, cone.y, 8, cone.x, cone.y, cone.range);
    const a = FILL_ALPHA[g.state] ?? 0.2;
    grad.addColorStop(0, hexAlpha(color, a + 0.1));
    grad.addColorStop(1, hexAlpha(color, a * 0.8));
    ctx.fillStyle = grad;
    ctx.fill();
    // A dark edge under the coloured one, so the cone holds its shape on pale floors as on dark ones.
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(24, 8, 30, 0.55)';
    if (g.def.needsLight) ctx.setLineDash([7, 5]);
    ctx.stroke();
    ctx.lineWidth = g.state === 'alert' ? 3 : 2.5;
    ctx.strokeStyle = hexAlpha(color, 0.95);
    if (g.def.needsLight) ctx.setLineDash([7, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(cone.x, cone.y, VISION.closeRange, 0, Math.PI * 2);
    ctx.fillStyle = hexAlpha(color, 0.18);
    ctx.fill();
    ctx.restore();
  }
}

export function hexAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
