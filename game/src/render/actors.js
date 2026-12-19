// The weaver and the guards, drawn large and high-contrast so they read against lit stone and
// deep shade alike (the figures themselves live in figures.js). Each guard shows a suspicion ring
// and a state mark; the weaver carries a small YOU tag that says how exposed you are right now.
import { STATE_COLORS, COLORS } from '../ui/theme.js';
import { drawYouTag, drawNameTag, drawStateMark, drawDazzle } from './actorMarks.js';
import { drawWeaverFigure, drawGuardFigure, weaverHandsAt } from './figures.js';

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
  ctx.scale(1.45, 1.45);
  drawWeaverFigure(ctx, p, p.facing, shaded, time, COLORS.weave);
  if (sun?.cores) {
    const h = weaverHandsAt(p.facing);
    ctx.translate(h.x, h.y);
    drawCarriedSun(ctx, sun, time);
  }
  ctx.restore();
  if (sun?.cores) drawYouTag(ctx, p, sun.wrapped ? 'YOU · SUN WRAPPED' : 'YOU · CARRYING THE SUN', sun.wrapped ? COLORS.weave : COLORS.sun);
  else if (exposure >= 0.42) drawYouTag(ctx, p, 'YOU · LIT', COLORS.sun);
  else drawYouTag(ctx, p, exposure >= 0.2 ? 'YOU · HALF-SHADE' : 'YOU · IN SHADOW', COLORS.weave);
}

// The stolen core held out in front: a white-gold sun with turning rays, or a dull wrapped bundle.
function drawCarriedSun(ctx, sun, time) {
  ctx.save();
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
// Drawn colourless and pale, over a dashed floor ring, so a forecast is never read as a guard on duty.
export function drawGuardGhost(ctx, g, x, y, dir, time, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(235, 240, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.ellipse(0, 18, 24, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = alpha;
  ctx.filter = 'grayscale(1) brightness(1.35)';
  ctx.scale(1.885, 1.885); // the scene draws actors 1.3x their figures' 1.45 scale; the forecast double matches
  drawGuardFigure(ctx, { ...g, suspicion: 0, moving: false }, dir, time);
  ctx.restore();
}

export function drawGuard(ctx, g, time) {
  const bob = g.moving ? Math.sin(time * 10 + g.x * 0.1) * 1.5 : 0;
  ctx.save();
  ctx.translate(g.x, g.y);
  // Suspicion ring, flat on the floor round the guard's feet.
  if (g.suspicion > 0.02) {
    ctx.save();
    ctx.translate(0, 12);
    ctx.scale(1, 0.45);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = STATE_COLORS[g.state === 'patrol' || g.state === 'return' ? 'suspicious' : g.state];
    ctx.beginPath();
    ctx.arc(0, 0, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * g.suspicion);
    ctx.stroke();
    ctx.restore();
  }
  ctx.translate(0, -Math.abs(bob) * 0.3);
  ctx.scale(1.45, 1.45);
  drawGuardFigure(ctx, g, g.dir, time);
  ctx.restore();
  drawNameTag(ctx, g);
  if (g.dazzle > 0) drawDazzle(ctx, g, time);
  else drawStateMark(ctx, g, time);
}

// The decoy flickers gold. Its remaining life is independent of a guard's search.
export function drawSunDouble(ctx, image, time) {
  ctx.save();
  ctx.translate(image.x, image.y);
  ctx.strokeStyle = '#fff8b2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 18, 29, 10, 0, 0, 2 * Math.PI);
  ctx.stroke();
  // Sun rays round its feet: the double is light the weaver left behind, not a guard.
  ctx.strokeStyle = '#ffe36d';
  ctx.lineWidth = 2.5;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + time * 0.8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 32, 18 + Math.sin(a) * 11);
    ctx.lineTo(Math.cos(a) * 42, 18 + Math.sin(a) * 15);
    ctx.stroke();
  }
  ctx.fillStyle = '#38204a';
  ctx.fillRect(-61, 27, 122, 20);
  ctx.fillStyle = '#fff39d';
  ctx.font = '800 14px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`DOUBLE · ${image.life.toFixed(1)}s`, 0, 42);
  ctx.globalAlpha = 0.63 + 0.13 * Math.sin(time * 10);
  ctx.shadowColor = '#ffea6d';
  ctx.shadowBlur = 9;
  ctx.scale(1.8, 1.8);
  drawWeaverFigure(ctx, image, image.facing, true, time, '#ffce64');
  ctx.restore();
}
