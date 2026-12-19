// A small picture of a mission's map for the menus: the real floor and walls drawn by the same
// renderer as the game, with dots for the guards' posts, the light-cores and the exit.
import { parseTilemap } from '../world/tilemap.js';
import { drawFloor } from './floor.js';
import { drawWallsAndProps } from './walls.js';
import { FIELD_W, FIELD_H } from './layout.js';

const cache = new Map();

function fullMap(level) {
  if (cache.has(level.id)) return cache.get(level.id);
  const canvas = document.createElement('canvas');
  canvas.width = FIELD_W;
  canvas.height = FIELD_H;
  const ctx = canvas.getContext('2d');
  const map = parseTilemap(level.map);
  drawFloor(ctx, map, level.palette);
  drawWallsAndProps(ctx, map, level.palette);
  ctx.fillStyle = 'rgba(28, 22, 84, 0.35)';
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);
  const dot = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const g of level.guards) {
    const [tx, ty] = g.post ?? g.route[0];
    dot((tx + 0.5) * 32, (ty + 0.5) * 32, 14, '#ff4a4a');
  }
  for (const it of level.items ?? []) dot((it.x + 0.5) * 32, (it.y + 0.5) * 32, 15, '#ffd77a');
  for (const c of map.markers.cores) dot(c.x, c.y, 16, '#bffcf6');
  for (const e of map.markers.exits) dot(e.x, e.y, 12, '#ffbf4d');
  dot(map.markers.start.x, map.markers.start.y, 14, '#3ee0d0');
  cache.set(level.id, canvas);
  return canvas;
}

/** Draw the thumbnail of `level` into the box (x, y, w, h), keeping the map's shape; returns where it went. */
export function drawLevelThumbnail(ctx, level, x, y, w, h) {
  const img = fullMap(level);
  const s = Math.min(w / img.width, h / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.strokeStyle = '#6d5330';
  ctx.strokeRect(x + (w - dw) / 2 + 0.5, y + (h - dh) / 2 + 0.5, dw - 1, dh - 1);
  ctx.restore();
  return { ox: x + (w - dw) / 2, oy: y + (h - dh) / 2, s };
}
