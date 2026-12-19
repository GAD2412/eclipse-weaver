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

/** A palm in a glazed pot: long fronds with a dark underside, kept inside its own tile. */
function pottedPalm(ctx, x, y) {
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  ctx.fillStyle = 'rgba(14, 8, 24, 0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3e8fa0';
  ctx.beginPath();
  ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    ctx.fillStyle = '#1d5a2e';
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 9, 4, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 ? '#3f9a52' : '#5dbb62';
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 7.5, 2.4, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8fd86a';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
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

/** A monumental heliograph mirror on a gilded stand: sky in the glass, a sun boss on the crest. */
function standingMirror(ctx, x, y, w, h) {
  shadow(ctx, x, y, w, h);
  ctx.fillStyle = 'rgba(14, 8, 24, 0.95)';
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = '#8a5a1c';
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, '#a8dcff');
  g.addColorStop(0.7, '#5fa8e0');
  g.addColorStop(1, '#d8f0ff');
  ctx.fillStyle = g;
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h - 10);
  ctx.lineTo(x + 18, y + h - 10);
  ctx.lineTo(x + w - 10, y + 18);
  ctx.lineTo(x + w - 10, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd86b';
  for (const [cx, cy] of [[x + 5, y + 5], [x + w - 5, y + 5], [x + 5, y + h - 5], [x + w - 5, y + h - 5]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe9a0';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 4, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a1c';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** A reflecting basin: a marble rim, deep water that mirrors the sky, a bronze sun spout. */
function fountainBasin(ctx, x, y, w, h) {
  shadow(ctx, x, y, w, h);
  ctx.fillStyle = '#efe4cc';
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeStyle = 'rgba(14, 8, 24, 0.9)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x + 4, y + 4, w - 8, 2);
  const g = ctx.createLinearGradient(x, y + 6, x, y + h - 6);
  g.addColorStop(0, '#1d5f86');
  g.addColorStop(1, '#2f8db0');
  ctx.fillStyle = g;
  ctx.fillRect(x + 7, y + 7, w - 14, h - 14);
  // The sky in the water: a pale streak and a few ripple arcs.
  ctx.fillStyle = 'rgba(220, 245, 255, 0.45)';
  ctx.fillRect(x + 12, y + 10, (w - 24) * 0.6, 3);
  ctx.strokeStyle = 'rgba(200, 240, 255, 0.6)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, 7 * i + 4, 4 * i + 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#b07a2a';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe08a';
  ctx.beginPath();
  ctx.arc(x + w / 2 - 1, y + h / 2 - 1, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

/** The Last Artificial Sun: a brass armature cradling a burning core, rings and planets round it. */
function greatOrrery(ctx, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(w, h) / 2;
  ctx.fillStyle = 'rgba(10, 6, 30, 0.5)';
  ctx.beginPath();
  ctx.arc(cx + 4, cy + 6, r + 2, 0, Math.PI * 2);
  ctx.fill();
  // Plinth: an eight-sided brass base with a dark well.
  ctx.fillStyle = '#14102e';
  octagon(ctx, cx, cy, r);
  ctx.fill();
  ctx.strokeStyle = '#e0b04a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 2;
  octagon(ctx, cx, cy, r - 6);
  ctx.stroke();
  // Corona: alternating long and short flame rays.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const len = i % 2 ? r * 0.62 : r * 0.82;
    ctx.fillStyle = i % 2 ? '#ff9b3d' : '#ffd36b';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a - 0.16) * r * 0.32, cy + Math.sin(a - 0.16) * r * 0.32);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.lineTo(cx + Math.cos(a + 0.16) * r * 0.32, cy + Math.sin(a + 0.16) * r * 0.32);
    ctx.fill();
  }
  // Orbital rings with their planets.
  for (const [rx, ry, rot, pa, pc] of [[r * 0.95, r * 0.36, 0.45, 0.9, '#7fb4ff'], [r * 0.95, r * 0.36, -0.7, 3.8, '#bffcf6'], [r * 0.72, r * 0.72, 0, 2.2, '#ff7a6a']]) {
    ctx.strokeStyle = '#f0c66a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
    ctx.stroke();
    const px = cx + Math.cos(pa) * rx * Math.cos(rot) - Math.sin(pa) * ry * Math.sin(rot);
    const py = cy + Math.cos(pa) * rx * Math.sin(rot) + Math.sin(pa) * ry * Math.cos(rot);
    ctx.fillStyle = '#14102e';
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pc;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The core itself: white-hot centre in a gold shell.
  const g = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, r * 0.34);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.45, '#fff0a8');
  g.addColorStop(1, '#ffae3d');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a10';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function octagon(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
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
