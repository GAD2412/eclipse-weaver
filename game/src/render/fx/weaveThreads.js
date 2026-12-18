// The shadow weave on screen: while Q is held, a thread from the weaver to where the weave would
// land (turquoise when it can, red with the reason when it cannot); after a weave, the spent thread
// lingers and fades along the path that was taken.
import { COLORS } from '../../ui/theme.js';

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
function drawForecastTrails(ctx, f, guards) {
  ctx.save();
  f.trails.forEach((trail, k) => {
    if (!guards[k] || trail.length < 2) return;
    ctx.strokeStyle = 'rgba(255, 236, 200, 0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    trail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
    ctx.setLineDash([]);
    const end = trail[trail.length - 1];
    if (Math.hypot(end.x - guards[k].x, end.y - guards[k].y) < 6) return;
    ctx.fillStyle = 'rgba(255, 236, 200, 0.35)';
    ctx.strokeStyle = 'rgba(255, 236, 200, 0.9)';
    ctx.beginPath();
    ctx.arc(end.x, end.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1a1026';
    ctx.font = '800 10px "Avenir Next", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('3s', end.x, end.y + 1);
  });
  ctx.restore();
}

export function drawWeavePreview(ctx, player, plan, threads, time, guards = []) {
  if (!plan) return;
  const f = plan.ok ? plan.forecast : null;
  if (f) drawForecastTrails(ctx, f, guards);
  const color = !plan.ok ? '#ff6b6b' : f && f.seenIn !== null ? (f.seenIn < 1.5 ? '#ff6b6b' : '#ffb347') : COLORS.weave;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 2;
  ctx.setLineDash(plan.ok ? [] : [5, 5]);
  thread(ctx, player.x, player.y, plan.x, plan.y, time * 6, plan.ok ? 5 : 0);
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(plan.x, plan.y, 11 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  if (plan.ok) {
    ctx.fillStyle = 'rgba(62, 224, 208, 0.25)';
    ctx.fill();
  }
  const verdict = !f ? '' : f.seenIn === null ? ' · DARK 3s+' : ` · SEEN IN ${f.seenIn.toFixed(1)}s`;
  const text = plan.ok ? `RELEASE Q · WEAVE${verdict} (${threads} left)` : plan.reason;
  ctx.font = '800 12px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const half = ctx.measureText(text).width / 2 + 6;
  const x = Math.max(half, Math.min(1024 - half, plan.x));
  const y = plan.y + 26 > 694 ? plan.y - 24 : plan.y + 26;
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1a1026';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}
