// District landmarks: a run of solid prop tiles of one kind is drawn as one large piece of
// furniture or machinery that says where you are: banquet tables and marble columns in the
// ballroom, bunk beds in the barracks, standing heliograph mirrors on the terrace, a fountain
// basin in the reflecting pool, the great orrery under the observatory dome. A landmark covers
// exactly the solid tiles it is drawn on, so it blocks sight, light and feet just as they do.
import { TILE } from '../world/tilemap.js';

function shadow(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20, 14, 40, 0.38)';
  ctx.fillRect(x + 4, y + 6, w - 2, h - 2);
}

function banquetTable(ctx, x, y, w, h) {
  shadow(ctx, x, y, w, h);
  ctx.fillStyle = '#f4ecd8';
  ctx.fillRect(x + 2, y + 3, w - 4, h - 6);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 3, y + 4, w - 6, h - 8);
  ctx.fillStyle = '#7a2a3a';
  ctx.fillRect(x + 2, y + h / 2 - 3, w - 4, 6); // table runner
  for (let px = x + 10; px < x + w - 6; px += 14) {
    for (const py of [y + 9, y + h - 9]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b8a27a';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd77a';
    ctx.fillRect(px - 1, y + h / 2 - 1.5, 2.5, 3);
  }
}

function marbleColumn(ctx, x, y) {
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  ctx.fillStyle = 'rgba(20, 14, 40, 0.38)';
  ctx.beginPath();
  ctx.arc(cx + 3, cy + 4, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9e2f2';
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = '#b9aecb';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5);
    ctx.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12);
    ctx.stroke();
  }
}

function pottedPalm(ctx, x, y) {
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f7a46';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 8, 3.5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4fae6a';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
}

function bunkBeds(ctx, x, y, w, h) {
  shadow(ctx, x, y, w, h);
  const n = Math.max(1, Math.round(w / TILE));
  const bw = w / n;
  for (let i = 0; i < n; i++) {
    const bx = x + i * bw;
    ctx.fillStyle = '#5b3a24';
    ctx.fillRect(bx + 2, y + 2, bw - 4, h - 4);
    ctx.fillStyle = '#9fb3c8';
    ctx.fillRect(bx + 5, y + 5, bw - 10, h - 10);
    ctx.fillStyle = '#f3e6c4';
    ctx.fillRect(bx + 7, y + 7, bw - 14, 8); // pillow
    ctx.strokeStyle = '#2e1d12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx + 5, y + h / 2 + 4);
    ctx.lineTo(bx + bw - 5, y + h / 2 + 4);
    ctx.stroke();
  }
}

function guardDesk(ctx, x, y, w, h) {
  shadow(ctx, x, y, w, h);
  ctx.fillStyle = '#6b3f2a';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  // A city map pinned under glass, with the patrol rota marked in red.
  ctx.fillStyle = '#d8c9a0';
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  ctx.strokeStyle = '#b8282f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h - 12);
  ctx.lineTo(x + w / 2, y + 14);
  ctx.lineTo(x + w - 12, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = '#2a2236';
  ctx.fillRect(x + w / 2 - 3, y + h / 2 - 3, 6, 6);
}

function stonePillar(ctx, x, y) {
  shadow(ctx, x, y, TILE, TILE);
  ctx.fillStyle = '#7d5a7a';
  ctx.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);
  ctx.fillStyle = '#a3809f';
  ctx.fillRect(x + 7, y + 7, TILE - 14, TILE - 14);
  ctx.fillStyle = '#c46a9a';
  ctx.fillRect(x + 12, y + 12, TILE - 24, TILE - 24);
}

function standingMirror(ctx, x, y, w, h) {
  shadow(ctx, x, y, w, h);
  ctx.fillStyle = '#5b4524';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#e8f7ff');
  g.addColorStop(0.5, '#9cc7e0');
  g.addColorStop(1, '#f4fbff');
  ctx.fillStyle = g;
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  ctx.strokeStyle = '#f0b860';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h - 12);
  ctx.lineTo(x + w / 2, y + 10);
  ctx.stroke();
}

function fountainBasin(ctx, x, y, w, h) {
  shadow(ctx, x, y, w, h);
  ctx.fillStyle = '#c9b48a';
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = '#2b6f8e';
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  ctx.strokeStyle = 'rgba(190, 240, 255, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, (w / 2 - 8) * (i / 3), (h / 2 - 8) * (i / 3), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8d3a0';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 6, 0, Math.PI * 2);
  ctx.fill();
}

function greatOrrery(ctx, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(w, h) / 2;
  ctx.fillStyle = 'rgba(20, 14, 40, 0.45)';
  ctx.beginPath();
  ctx.arc(cx + 4, cy + 5, r + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2050';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (const [rx, ry, rot] of [[r + 2, r * 0.45, 0.4], [r + 2, r * 0.45, -0.7], [r * 0.7, r * 0.7, 0]]) {
    ctx.strokeStyle = '#f0c66a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.shadowColor = '#ffbf4d';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  for (const [a, d, s, c] of [[0.5, r * 0.7, 4, '#7fb4ff'], [2.6, r + 2, 5, '#ff9b3d'], [4.4, r * 0.95, 3.5, '#bffcf6']]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6, s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function starGlobe(ctx, x, y) {
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  ctx.fillStyle = '#1b2a5e';
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  for (const [dx, dy] of [[-5, -3], [3, -6], [6, 2], [-2, 5], [1, 0]]) ctx.fillRect(cx + dx, cy + dy, 1.6, 1.6);
}

// palette -> tile kind -> how a group of that kind is drawn. `group` art takes the whole run;
// `tile` art is drawn on each tile of it.
const ART = {
  sandstone: { shelf: { group: banquetTable }, crate: { tile: marbleColumn }, urn: { tile: pottedPalm } },
  residence: { shelf: { group: bunkBeds }, crate: { group: guardDesk }, urn: { tile: stonePillar } },
  terrace: { shelf: { group: standingMirror }, urn: { group: fountainBasin } },
  observatory: { machine: { group: greatOrrery }, urn: { tile: starGlobe } },
  glass: { urn: { tile: pottedPalm } },
};

/**
 * Draw the landmark for the prop at (tx, ty) if this district has one. Returns true when it
 * handled the tile (drew it, or it belongs to a group already drawn from its top-left tile).
 */
export function drawLandmark(ctx, map, palette, tx, ty, kind) {
  const art = ART[palette]?.[kind];
  if (!art) return false;
  const same = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x].kind === kind;
  if (art.tile) {
    art.tile(ctx, tx * TILE, ty * TILE);
    return true;
  }
  if (same(tx - 1, ty) || same(tx, ty - 1)) return true; // drawn from the group's top-left tile
  let w = 1;
  while (same(tx + w, ty)) w++;
  let h = 1;
  while (Array.from({ length: w }, (_, i) => same(tx + i, ty + h)).every(Boolean)) h++;
  art.group(ctx, tx * TILE, ty * TILE, w * TILE, h * TILE);
  return true;
}
