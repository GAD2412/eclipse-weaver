// The shadow weave on screen: while Q is held, a thread from the weaver to where the weave would
// land (turquoise when it can, red with the reason when it cannot); after a weave, the spent thread
// lingers and fades along the path that was taken.
import { COLORS } from '../../ui/theme.js';
import { drawGuardGhost } from '../actors.js';

export function createWeaveTrails() {
  return { list: [] };
}

export function addWeaveTrail(trails, fx) {
  trails.list.push({ ax: fx.fromX, ay: fx.fromY, bx: fx.x, by: fx.y, life: 0.8, max: 0.8 });
}

export function updateWeaveTrails(trails, dt) {
  for (const t of trails.list) t.life -= dt;
  trails.list = trails.list.filter((t) => t.life > 0);
}

/** A wavy thread between two points; `phase` animates the wave. */
function thread(ctx, ax, ay, bx, by, phase, amp) {
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d;
  const ny = dx / d;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const w = Math.sin(t * Math.PI * 4 + phase) * amp * Math.sin(t * Math.PI);
    const x = ax + dx * t + nx * w;
    const y = ay + dy * t + ny * w;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function drawWeaveTrails(ctx, trails, time) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const t of trails.list) {
    const k = t.life / t.max;
    ctx.strokeStyle = `rgba(62, 224, 208, ${0.8 * k})`;
    ctx.lineWidth = 3 * k + 1;
    thread(ctx, t.ax, t.ay, t.bx, t.by, time * 12, 6 * k);
    ctx.fillStyle = `rgba(20, 60, 70, ${0.5 * k})`;
    ctx.beginPath();
    ctx.arc(t.ax, t.ay, 12 * k, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Shadow Forecast: each guard's next three seconds as a fading trail with a ghost where it ends. */
const SAMPLES_PER_SECOND = 6; // the forecast samples guards every 10 frames

// Each guard's next three seconds: a dotted path with a tick at every second and its ghost where it
// will stand. The guard that would notice the weaver draws red, with when.
export function drawForecastTrails(ctx, f, guards, time) {
  ctx.save();
  ctx.font = '800 10px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  f.trails.forEach((trail, k) => {
    const g = guards[k];
    if (!g || trail.length < 2) return;
    const danger = k === f.by;
    const ink = danger ? 'rgba(255, 95, 95, 0.95)' : 'rgba(255, 236, 200, 0.9)';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    trail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
    ctx.setLineDash([]);
    const end = trail[trail.length - 1];
    const moved = Math.hypot(end.x - g.x, end.y - g.y) > 6;
    for (let s = SAMPLES_PER_SECOND; s < trail.length - 1 && moved; s += SAMPLES_PER_SECOND) {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(trail[s].x, trail[s].y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (moved || Math.abs(end.dir - g.dir) > 0.3) drawGuardGhost(ctx, g, end.x, end.y, end.dir, time, 0.5);
    const tag = danger ? `RISK ${f.seenIn.toFixed(1)}s` : f.lured.includes(g.id) ? 'LURED' : '+3s';
    if (!moved && !danger) return;
    const w = ctx.measureText(tag).width + 8;
    ctx.fillStyle = danger ? '#ff5f5f' : 'rgba(255, 236, 200, 0.95)';
    // Keep the destination ring free when the forecast guard crosses it.
    const labelY = end.y > 115 && Math.hypot(end.x - f.x, end.y + 25 - f.y) < 46 ? end.y - 63 : end.y + 25;
    ctx.fillRect(end.x - w / 2, labelY - 7, w, 14);
    ctx.fillStyle = '#1a1026';
    ctx.fillText(tag, end.x, labelY);
  });
  ctx.restore();
}

export function drawWeavePreview(ctx, player, plan, threads, time) {
  if (!plan) return;
  const f = plan.ok ? plan.forecast : null;
  const color = !plan.ok ? '#ff6b6b' : f && f.seenIn !== null ? (f.seenIn < 1.5 ? '#ff6b6b' : '#ffb347') : COLORS.weave;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 6;
  ctx.strokeStyle = COLORS.ink;
  ctx.setLineDash(plan.ok ? [] : [5, 5]);
  thread(ctx, player.x, player.y, plan.x, plan.y, time * 6, plan.ok ? 5 : 0);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(plan.x, plan.y, 11 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  if (plan.ok) {
    ctx.fillStyle = 'rgba(62, 224, 208, 0.25)';
    ctx.fill();
  }
  // Weaving out of light leaves a sun double where the weaver stands: mark that spot in gold.
  if (plan.ok && plan.castsDouble) drawDoubleMark(ctx, player, time);
  const verdict = !f ? 'WEAVE' : f.seenIn === null ? 'SAFE 3s' : `RISK IN ${f.seenIn.toFixed(1)}s`;
  const text = plan.ok ? `${verdict} · ${threads} left` : plan.reason;
  ctx.font = '800 15px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const half = ctx.measureText(text).width / 2 + 6;
  const x = Math.max(half, Math.min(1024 - half, plan.x));
  const y = plan.y + 26 > 694 ? plan.y - 24 : plan.y + 26;
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(x - half, y - 11, half * 2, 22);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1a1026';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawDoubleMark(ctx, player, time) {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.strokeStyle = '#ffe36d';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 4]);
  ctx.lineDashOffset = -time * 20;
  ctx.beginPath();
  ctx.ellipse(0, 22, 34, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '800 12px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const text = 'SUN DOUBLE STAYS HERE';
  const w = ctx.measureText(text).width + 10;
  ctx.fillStyle = '#38204a';
  ctx.fillRect(-w / 2, 37, w, 16);
  ctx.fillStyle = '#ffe36d';
  ctx.fillText(text, 0, 45);
  ctx.restore();
}
