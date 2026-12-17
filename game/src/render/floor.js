// Paints each floor surface so its sound is readable at a glance: sandstone slabs, hushed crimson
// carpet, speckled loud gravel, slotted brass grates, soft moss and glazed tile.
import { TILE, cellAt } from '../world/tilemap.js';
import { SURFACES } from '../world/surfaces.js';

export function hash2(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function drawFloor(ctx, map) {
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const c = cellAt(map, tx, ty);
      if (c.solid) continue;
      drawFloorTile(ctx, map, tx, ty, c.surface ?? 'stone');
      if (c.hide) drawAlcoveCurtain(ctx, tx * TILE, ty * TILE);
    }
  }
}

function drawFloorTile(ctx, map, tx, ty, surface) {
  const s = SURFACES[surface] ?? SURFACES.stone;
  const x = tx * TILE;
  const y = ty * TILE;
  const r = hash2(tx, ty);
  ctx.fillStyle = (tx + ty) % 2 === 0 ? s.base : s.alt;
  ctx.fillRect(x, y, TILE, TILE);
  ctx.strokeStyle = s.line;
  ctx.lineWidth = 1;
  if (surface === 'stone') {
    ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
    if (r > 0.7) {
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 10 + r * 10);
      ctx.lineTo(x + 14, y + 14 + r * 8);
      ctx.stroke();
    }
  } else if (surface === 'carpet') {
    const edge = (dx, dy) => cellAt(map, tx + dx, ty + dy)?.surface !== 'carpet';
    ctx.strokeStyle = '#e0b04a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (edge(0, -1)) { ctx.moveTo(x, y + 4); ctx.lineTo(x + TILE, y + 4); }
    if (edge(0, 1)) { ctx.moveTo(x, y + TILE - 4); ctx.lineTo(x + TILE, y + TILE - 4); }
    if (edge(-1, 0)) { ctx.moveTo(x + 4, y); ctx.lineTo(x + 4, y + TILE); }
    if (edge(1, 0)) { ctx.moveTo(x + TILE - 4, y); ctx.lineTo(x + TILE - 4, y + TILE); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 210, 120, 0.18)';
    ctx.beginPath();
    ctx.arc(x + 16, y + 16, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (surface === 'gravel') {
    for (let i = 0; i < 9; i++) {
      const a = hash2(tx * 7 + i, ty * 13 - i);
      const b = hash2(tx * 3 - i, ty * 5 + i * 7);
      ctx.fillStyle = a > 0.5 ? '#8e8170' : '#d8cdbd';
      ctx.fillRect(x + a * 28 + 1, y + b * 28 + 1, 3, 3);
    }
  } else if (surface === 'grate') {
    ctx.fillStyle = '#6e5020';
    for (let i = 5; i < TILE; i += 7) ctx.fillRect(x + 4, y + i, TILE - 8, 3);
    ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
  } else if (surface === 'moss') {
    ctx.strokeStyle = '#5f7f40';
    for (let i = 0; i < 5; i++) {
      const a = hash2(tx + i * 11, ty - i * 3);
      ctx.beginPath();
      ctx.moveTo(x + 4 + a * 24, y + 24);
      ctx.lineTo(x + 6 + a * 24, y + 16);
      ctx.stroke();
    }
  } else if (surface === 'tile') {
    ctx.strokeRect(x + 0.5, y + 0.5, 15, 15);
    ctx.strokeRect(x + 16.5, y + 16.5, 15, 15);
  }
}

function drawAlcoveCurtain(ctx, x, y) {
  ctx.fillStyle = '#4a2a6b';
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.fillStyle = '#6d3f99';
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 4 + i * 7, y + 3, 4, TILE - 6);
  ctx.strokeStyle = '#e0b04a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
}
