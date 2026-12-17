// The weaver and the guards, drawn large and high-contrast so they read against lit stone and
// deep shade alike. Each guard wears its kind's colour, shows a suspicion ring and a state mark.
import { STATE_COLORS, COLORS } from '../ui/theme.js';

const KIND_COLORS = {
  warden: { coat: '#c23b3b', trim: '#ffd77a' },
  lamplighter: { coat: '#e07b1f', trim: '#fff1b8' },
  sentinel: { coat: '#4f6fb3', trim: '#e6ecff' },
  listener: { coat: '#8b4fb3', trim: '#f2d9ff' },
};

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
    return;
  }
  const shaded = exposure < 0.42;
  // Rim glow keeps the silhouette readable in deep shade.
  ctx.shadowColor = COLORS.weave;
  ctx.shadowBlur = shaded ? 14 : 6;
  ctx.rotate(p.facing);
  ctx.fillStyle = shaded ? '#155e66' : '#1b8f93';
  ctx.beginPath();
  ctx.moveTo(-14, -9);
  ctx.quadraticCurveTo(-4, -13, 6, -8);
  ctx.lineTo(6, 8);
  ctx.quadraticCurveTo(-4, 13, -14, 9);
  ctx.quadraticCurveTo(-10 + Math.sin(time * 8) * 2, 0, -14, -9);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = shaded ? '#2bb8ac' : COLORS.weave;
  ctx.beginPath();
  ctx.arc(2, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d2f33';
  ctx.beginPath();
  ctx.arc(5, 0, 4.5, -1.2, 1.2);
  ctx.fill();
  ctx.strokeStyle = '#e9fffb';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(2, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawGuard(ctx, g, time) {
  const k = KIND_COLORS[g.kind] ?? KIND_COLORS.warden;
  const bob = g.moving ? Math.sin(time * 10 + g.x * 0.1) * 1.5 : 0;
  ctx.save();
  ctx.translate(g.x, g.y);
  // Suspicion ring.
  if (g.suspicion > 0.02) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = STATE_COLORS[g.state === 'patrol' || g.state === 'return' ? 'suspicious' : g.state];
    ctx.beginPath();
    ctx.arc(0, 0, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * g.suspicion);
    ctx.stroke();
  }
  ctx.rotate(g.dir);
  ctx.translate(bob * 0.3, 0);
  ctx.fillStyle = 'rgba(10, 6, 30, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-2, 3, 13, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = k.coat;
  ctx.strokeStyle = '#1a1026';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = k.trim;
  ctx.beginPath();
  ctx.arc(3, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1a1026';
  ctx.fillRect(7, -2, 5, 4);
  if (g.kind === 'sentinel') {
    ctx.strokeStyle = '#e6ecff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 11);
    ctx.lineTo(20, 11);
    ctx.stroke();
  }
  if (g.kind === 'lamplighter') {
    ctx.fillStyle = '#fff1b8';
    ctx.shadowColor = '#ffbf4d';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(8, 12, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (g.kind === 'listener') {
    ctx.fillStyle = '#f2d9ff';
    ctx.beginPath();
    ctx.arc(-1, -9, 3.5, 0, Math.PI * 2);
    ctx.arc(-1, 9, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  drawNameTag(ctx, g);
  drawStateMark(ctx, g, time);
}

/** Small name under each guard, so the roster on the right maps onto the map at a glance. */
function drawNameTag(ctx, g) {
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
  ctx.restore();
}

function drawStateMark(ctx, g, time) {
  let mark = null;
  if (g.state === 'suspicious') mark = '?';
  if (g.state === 'investigate' || g.state === 'search') mark = '?';
  if (g.state === 'alert') mark = '!';
  if (!mark) return;
  const color = STATE_COLORS[g.state];
  const y = g.y - 30 + Math.sin(time * 6) * 1.5;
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
