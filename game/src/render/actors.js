// The weaver and the guards, drawn large and high-contrast so they read against lit stone and
// deep shade alike (the figures themselves live in figures.js). Each guard shows a suspicion ring
// and a state mark; the weaver carries a small YOU tag that says how exposed you are right now.
import { STATE_COLORS, COLORS } from '../ui/theme.js';
import { drawYouTag, drawNameTag, drawStateMark, drawDazzle } from './actorMarks.js';
import { drawWeaverFigure, drawGuardFigure } from './figures.js';

export function drawPlayer(ctx, p, exposure, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.hidden) {
    ctx.fillStyle = COLORS.weave;
    ctx.beginPath();
    ctx.arc(-4, -1, 2, 0, Math.PI * 2);
    ctx.arc(4, -1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawYouTag(ctx, p, 'YOU · HIDDEN', COLORS.weave);
    return;
  }
  const shaded = exposure < 0.42;
  ctx.rotate(p.facing);
  ctx.scale(1.2, 1.2);
  drawWeaverFigure(ctx, p, shaded, time, COLORS.weave);
  ctx.restore();
  if (exposure >= 0.42) drawYouTag(ctx, p, 'YOU · LIT', COLORS.sun);
  else drawYouTag(ctx, p, exposure >= 0.2 ? 'YOU · HALF-SHADE' : 'YOU · IN SHADOW', COLORS.weave);
}

export function drawGuard(ctx, g, time) {
  const bob = g.moving ? Math.sin(time * 10 + g.x * 0.1) * 1.5 : 0;
  ctx.save();
  ctx.translate(g.x, g.y);
  // Suspicion ring.
  if (g.suspicion > 0.02) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = STATE_COLORS[g.state === 'patrol' || g.state === 'return' ? 'suspicious' : g.state];
    ctx.beginPath();
    ctx.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * g.suspicion);
    ctx.stroke();
  }
  ctx.rotate(g.dir);
  ctx.translate(bob * 0.3, 0);
  ctx.scale(1.2, 1.2);
  drawGuardFigure(ctx, g, time);
  ctx.restore();
  drawNameTag(ctx, g);
  if (g.dazzle > 0) drawDazzle(ctx, g, time);
  else drawStateMark(ctx, g, time);
}
