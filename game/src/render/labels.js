// Text in the world: room names on brass plates, floor hints, guard speech bubbles and the
// LAST SEEN marker a hunting guard is heading for.
import { TILE } from '../world/tilemap.js';
import { COLORS } from '../ui/theme.js';

export function drawRoomLabels(ctx, level) {
  ctx.save();
  ctx.font = '800 11px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const r of level.rooms ?? []) {
    const x = r.x * TILE;
    const y = r.y * TILE;
    const w = ctx.measureText(r.label).width + 14;
    ctx.fillStyle = 'rgba(30, 22, 50, 0.78)';
    ctx.fillRect(x - w / 2, y - 8, w, 16);
    ctx.strokeStyle = '#b88a3e';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - w / 2 + 0.5, y - 7.5, w - 1, 15);
    ctx.fillStyle = '#f3e6c8';
    ctx.fillText(r.label, x, y + 0.5);
  }
  ctx.restore();
}

/** Floor hints, each shown only while the weaver is within a few tiles of it. */
export function drawHints(ctx, level, player) {
  ctx.save();
  ctx.font = 'italic 600 12px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  for (const h of level.hints ?? []) {
    const x = h.x * TILE;
    const y = h.y * TILE;
    const near = 1 - (Math.hypot(player.x - x, player.y - y) - TILE * 4) / (TILE * 2);
    if (near <= 0) continue;
    ctx.globalAlpha = Math.min(1, near);
    ctx.fillStyle = 'rgba(14, 40, 44, 0.8)';
    const w = ctx.measureText(h.text).width + 12;
    ctx.fillRect(x - w / 2, y - 10, w, 19);
    ctx.fillStyle = COLORS.weave;
    ctx.fillText(h.text, x, y + 4);
  }
  ctx.restore();
}

/** What guards say, above them, or below them when the bubble would cover the weaver. */
export function drawSpeechBubbles(ctx, guards, player) {
  ctx.save();
  ctx.font = '700 12px "Avenir Next", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  for (const g of guards) {
    if (!g.bubble) continue;
    const text = g.bubble.text;
    const w = ctx.measureText(text).width + 14;
    const x = Math.max(4, Math.min(1020 - w, g.x - w / 2));
    let y = Math.max(6, g.y - 62);
    const coversPlayer = player.x > x - 14 && player.x < x + w + 14 && player.y > y - 14 && player.y < y + 36;
    const below = coversPlayer && g.y + 40 < 680;
    if (below) y = g.y + 40;
    const alpha = Math.min(1, g.bubble.time * 2);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = '#1a1026';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 22, 7);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    const edge = below ? y : y + 22;
    ctx.moveTo(g.x - 5, edge);
    ctx.lineTo(g.x, below ? y - 8 : y + 30);
    ctx.lineTo(g.x + 5, edge);
    ctx.fill();
    ctx.fillStyle = '#1a1026';
    ctx.fillText(text, x + 7, y + 11.5);
  }
  ctx.restore();
}

/** Where hunting or searching guards think you are. */
export function drawLastSeenMarkers(ctx, guards, time) {
  const shown = new Set();
  ctx.save();
  for (const g of guards) {
    const p = g.state === 'alert' ? g.lastSeen : g.state === 'investigate' || g.state === 'search' ? g.target : null;
    if (!p) continue;
    const key = `${Math.round(p.x / 16)},${Math.round(p.y / 16)}`;
    if (shown.has(key)) continue;
    shown.add(key);
    ctx.strokeStyle = g.state === 'alert' ? 'rgba(255, 74, 74, 0.9)' : 'rgba(255, 155, 61, 0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -time * 20;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '800 10px "Avenir Next", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fillText(g.state === 'alert' ? 'LAST SEEN' : 'CHECKING', p.x, p.y + 26);
  }
  ctx.restore();
}
