// The weaver and the guards, drawn large and high-contrast so they read against lit stone and
// deep shade alike (the figures themselves live in figures.js). Each guard shows a suspicion ring
// and a state mark; the weaver carries a small YOU tag that says how exposed you are right now.
import { STATE_COLORS, COLORS } from '../ui/theme.js';
import { drawYouTag, drawNameTag, drawStateMark, drawDazzle } from './actorMarks.js';
import { drawWeaverFigure, drawGuardFigure } from './figures.js';

export function drawPlayer(ctx, p, exposure, time, sun = null) {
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
  ctx.scale(1.5, 1.5);
  drawWeaverFigure(ctx, p, shaded, time, COLORS.weave);
  if (sun?.cores) drawCarriedSun(ctx, sun, time);
  ctx.restore();
  if (sun?.cores) drawYouTag(ctx, p, sun.wrapped ? 'YOU · SUN WRAPPED' : 'YOU · CARRYING THE SUN', sun.wrapped ? COLORS.weave : COLORS.sun);
  else if (exposure >= 0.42) drawYouTag(ctx, p, 'YOU · LIT', COLORS.sun);
  else drawYouTag(ctx, p, exposure >= 0.2 ? 'YOU · HALF-SHADE' : 'YOU · IN SHADOW', COLORS.weave);
}

// The stolen core held out in front: a white-gold sun with turning rays, or a dull wrapped bundle.
function drawCarriedSun(ctx, sun, time) {
  ctx.save();
  ctx.translate(11, 0);
  if (sun.wrapped) {
    ctx.fillStyle = '#4a3a5e';
    ctx.strokeStyle = '#ffd77a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.rotate(time * 1.6);
    ctx.strokeStyle = '#ffd77a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = 9 + Math.sin(time * 6 + i) * 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.shadowColor = '#ffbf4d';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#fffbe6';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A guard's see-through double where the Shadow Forecast puts it, facing the way it will face. */
export function drawGuardGhost(ctx, g, x, y, dir, time, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(dir);
  ctx.scale(1.95, 1.95); // the scene draws actors 1.3x their figures' 1.5 scale; the forecast double matches
  drawGuardFigure(ctx, { ...g, suspicion: 0, moving: false }, time);
  ctx.restore();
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
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = STATE_COLORS[g.state === 'patrol' || g.state === 'return' ? 'suspicious' : g.state];
    ctx.beginPath();
    ctx.arc(0, 0, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * g.suspicion);
    ctx.stroke();
  }
  ctx.rotate(g.dir);
  ctx.translate(bob * 0.3, 0);
  ctx.scale(1.5, 1.5);
  drawGuardFigure(ctx, g, time);
  ctx.restore();
  drawNameTag(ctx, g);
  if (g.dazzle > 0) drawDazzle(ctx, g, time);
  else drawStateMark(ctx, g, time);
}
