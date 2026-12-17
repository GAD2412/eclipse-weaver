// Learnable patrols: each guard's round as a dotted loop with numbered stops, and each sentinel's
// sweep as an arc. Faint by default; Tab shows them bright for planning.
import { STATE_COLORS } from '../ui/theme.js';
import { hexAlpha } from './visionCones.js';

export function drawPatrolRoutes(ctx, guards, bright) {
  ctx.save();
  const a = bright ? 0.85 : 0.32;
  for (const g of guards) {
    const color = '#fff3c4';
    if (g.post) {
      ctx.strokeStyle = hexAlpha(color, a);
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.arc(g.post.x, g.post.y, 26, g.post.from, g.post.to, g.post.to < g.post.from);
      ctx.stroke();
      continue;
    }
    if (g.route.length < 2) continue;
    ctx.strokeStyle = hexAlpha(color, a);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 6]);
    ctx.beginPath();
    g.route.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '800 9px "Avenir Next", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    g.route.forEach((p, i) => {
      ctx.fillStyle = hexAlpha('#1a1026', a);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hexAlpha(STATE_COLORS.patrol, a);
      ctx.stroke();
      ctx.fillStyle = hexAlpha(color, Math.min(1, a + 0.2));
      ctx.fillText(String(i + 1), p.x, p.y + 0.5);
    });
  }
  ctx.restore();
}
