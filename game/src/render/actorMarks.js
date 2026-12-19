// The small marks drawn over actors: the weaver's YOU tag with how exposed you are, each guard's
// name tag (so the roster maps onto the map), the ? / ! state mark, and dazzle sparks.
import { STATE_COLORS } from '../ui/theme.js';
import { SUSPICION } from '../perception/suspicion.js';
import { FIELD_W } from './layout.js';

/**
 * What a guard is about to do, read from his brain: how long until he raises the alarm while he
 * sees you, how long until he calms down once he does not, what he is checking, how long he will
 * search. Null while he walks his round untroubled.
 */
export function guardIntent(g) {
  const s = g.suspicion;
  if (g.dazzle > 0) return null;
  if (g.state === 'alert') return g.seesPlayer ? 'CHASING YOU' : 'LOST YOU · HUNTING';
  if (g.seesPlayer && g.sightRate > 0) return `SEES YOU · ALARM IN ${Math.max(0, (SUSPICION.spottedAt - s) / g.sightRate).toFixed(1)}s`;
  if (g.state === 'search') return `SEARCHING · ${Math.max(0, g.searchLeft ?? 0).toFixed(0)}s LEFT`;
  if (g.state === 'investigate') return g.target?.double ? 'CHECKING DOUBLE' : 'COMING TO LOOK';
  if (g.state === 'suspicious') return `UNSURE · CALM IN ${Math.max(0, (s - 0.06) / SUSPICION.decay).toFixed(1)}s`;
  if (g.state === 'return') return 'BACK TO HIS ROUND';
  return null;
}

export function drawYouTag(ctx, p, text, color) {
  ctx.save();
  ctx.font = '800 10px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 10;
  const y = p.y - 42;
  ctx.fillStyle = 'rgba(14, 10, 30, 0.8)';
  ctx.fillRect(p.x - w / 2, y - 7, w, 14);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(p.x - w / 2 + 0.5, y - 6.5, w - 1, 13);
  ctx.fillStyle = color;
  ctx.fillText(text, p.x, y + 0.5);
  ctx.restore();
}

/** Small name under each guard, so the roster on the right maps onto the map at a glance. */
export function drawNameTag(ctx, g) {
  ctx.save();
  ctx.font = '700 10px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const text = g.name.toUpperCase();
  const w = ctx.measureText(text).width + 8;
  ctx.fillStyle = 'rgba(22, 16, 38, 0.72)';
  ctx.fillRect(g.x - w / 2, g.y + 17, w, 13);
  ctx.fillStyle = STATE_COLORS[g.state] ?? '#f5edd5';
  ctx.fillText(text, g.x, g.y + 24);
  const intent = guardIntent(g);
  if (intent) {
    ctx.font = '800 9px "Avenir Next", Arial, sans-serif';
    const iw = ctx.measureText(intent).width + 8;
    // Kept inside the field: the actor layer is drawn 1.3x about the guard, so allow for that.
    const ix = Math.max(iw * 0.65 + 2, Math.min(FIELD_W - iw * 0.65 - 2, g.x));
    ctx.fillStyle = 'rgba(22, 16, 38, 0.85)';
    ctx.fillRect(ix - iw / 2, g.y + 31, iw, 12);
    ctx.fillStyle = g.seesPlayer || g.state === 'alert' ? '#ff6a5a' : STATE_COLORS[g.state] ?? '#f5edd5';
    ctx.fillText(intent, ix, g.y + 37.5);
  }
  ctx.restore();
}

export function drawStateMark(ctx, g, time) {
  let mark = null;
  if (g.state === 'suspicious') mark = '?';
  if (g.state === 'investigate' || g.state === 'search') mark = '?';
  if (g.state === 'alert') mark = '!';
  if (!mark) return;
  const color = STATE_COLORS[g.state];
  const y = g.y - 52 + Math.sin(time * 6) * 1.5;
  ctx.save();
  ctx.fillStyle = '#1a1026';
  ctx.beginPath();
  ctx.arc(g.x, y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(g.x, y, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1026';
  ctx.font = '800 14px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(mark, g.x, y + 1);
  ctx.restore();
}

/** Sparks circling a dazzled guard's head: blind until they stop. */
export function drawDazzle(ctx, g, time) {
  ctx.save();
  ctx.fillStyle = '#fff3c4';
  ctx.shadowColor = '#ffd77a';
  ctx.shadowBlur = 8;
  for (let i = 0; i < 4; i++) {
    const a = time * 5 + (i * Math.PI) / 2;
    const x = g.x + Math.cos(a) * 15;
    const y = g.y - 22 + Math.sin(a) * 5;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const r = k % 2 === 0 ? 5 : 1.8;
      const b = (k / 8) * Math.PI * 2;
      ctx.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
