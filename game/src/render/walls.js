// Walls and solid props seen from above: dark violet stone with a lit rim, a front face where a
// wall meets the floor below it, and crates, shelves and urns as clear, chunky cover shapes.
import { TILE, cellAt } from '../world/tilemap.js';
import { COVER_ART } from './coverProps.js';
import { drawLandmark } from './landmarks.js';
import { hash2 } from './floor.js';

// Each district builds in its own stone: [body, inner face, lit rim, shadowed front].
const WALL_PALETTES = {
  sandstone: ['#3a325f', '#463d73', '#7b6bb8', '#251f45'],
  foundry: ['#4a2c2a', '#5c3631', '#c0703f', '#2c1817'],
  glass: ['#1f4a4f', '#285c60', '#6fd1c4', '#123033'],
  archive: ['#25305e', '#2f3c72', '#7c8fe0', '#161d40'],
  residence: ['#4d2440', '#5e2d4f', '#c46a9a', '#2e1427'],
  terrace: ['#4f3524', '#63432c', '#f0b860', '#2f1d12'],
  observatory: ['#1d1a3d', '#28244f', '#a98cff', '#100e24'],
};

export function drawWallsAndProps(ctx, map, palette = 'sandstone') {
  const colors = WALL_PALETTES[palette] ?? WALL_PALETTES.sandstone;
  drawWallShadows(ctx, map);
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const c = cellAt(map, tx, ty);
      if (!c.solid) continue;
      const x = tx * TILE;
      const y = ty * TILE;
      if (c.kind === 'wall') drawWall(ctx, map, tx, ty, x, y, colors);
      else drawFloorUnder(ctx, x, y);
      if (c.kind !== 'wall' && drawLandmark(ctx, map, palette, tx, ty, c.kind)) continue;
      if (c.kind === 'wall' || c.kind === 'machine') {
        if (c.kind === 'machine') drawMachineBase(ctx, x, y);
        continue;
      }
      // Cover stands PROP_H tall: a dark side down to the floor, the dressed top lifted above it.
      drawPropSide(ctx, x, y, c.kind, colors);
      ctx.save();
      ctx.translate(0, -PROP_H);
      if (c.kind === 'crate') (COVER_ART[palette] ?? drawCrate)(ctx, x, y, hash2(tx, ty));
      if (c.kind === 'shelf') drawShelf(ctx, x, y, tx, ty);
      if (c.kind === 'urn') drawUrn(ctx, x, y);
      ctx.restore();
    }
  }
}

// Walls stand WALL_H pixels tall, seen slightly from the south: the top slab is lifted by that much and
// a south face fills the gap down to the floor. Rows draw north to south, so a nearer wall covers the face behind it.
const WALL_H = 20;
function drawWall(ctx, map, tx, ty, x, y, [body, face, rim, front]) {
  const open = (dx, dy) => {
    const n = cellAt(map, tx + dx, ty + dy);
    return n && !n.solid;
  };
  const top = y - WALL_H;
  if (open(0, 1)) {
    const g = ctx.createLinearGradient(0, y + TILE - WALL_H, 0, y + TILE);
    g.addColorStop(0, face);
    g.addColorStop(1, front);
    ctx.fillStyle = g;
    ctx.fillRect(x, y + TILE - WALL_H, TILE, WALL_H);
  }
  ctx.fillStyle = body;
  ctx.fillRect(x, top, TILE, TILE);
  ctx.fillStyle = face;
  ctx.fillRect(x + 3, top + 3, TILE - 6, TILE - 6);
  ctx.fillStyle = rim;
  if (open(0, -1)) ctx.fillRect(x, top, TILE, 3);
  if (open(-1, 0)) ctx.fillRect(x, top, 3, TILE);
  if (open(1, 0)) ctx.fillRect(x + TILE - 3, top, 3, TILE);
  if (open(0, 1)) {
    ctx.fillStyle = rim;
    ctx.fillRect(x, top + TILE - 2, TILE, 2);
  }
}

// Walls are tall: each casts a soft shadow onto the floor south and east of it, under everything else.
function drawWallShadows(ctx, map) {
  const floorAt = (tx, ty) => {
    const n = cellAt(map, tx, ty);
    return n && !n.solid;
  };
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (cellAt(map, tx, ty).kind !== 'wall') continue;
      const x = tx * TILE;
      const y = ty * TILE;
      if (floorAt(tx, ty + 1)) {
        const g = ctx.createLinearGradient(0, y + TILE, 0, y + TILE + 18);
        g.addColorStop(0, 'rgba(12, 8, 28, 0.6)');
        g.addColorStop(1, 'rgba(12, 8, 28, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x, y + TILE, TILE, 18);
      }
      if (floorAt(tx + 1, ty)) {
        const g = ctx.createLinearGradient(x + TILE, 0, x + TILE + 12, 0);
        g.addColorStop(0, 'rgba(12, 8, 28, 0.4)');
        g.addColorStop(1, 'rgba(12, 8, 28, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x + TILE, y, 12, TILE);
      }
    }
  }
}

const PROP_H = 10;
function drawPropSide(ctx, x, y, kind, [, , , front]) {
  ctx.fillStyle = front;
  if (kind === 'urn') {
    ctx.beginPath();
    ctx.ellipse(x + TILE / 2, y + TILE / 2 + 2, 13, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + TILE / 2 - 13, y + TILE / 2 - PROP_H, 26, PROP_H + 2);
    return;
  }
  ctx.fillRect(x + 2, y + TILE - PROP_H - 2, TILE - 4, PROP_H);
  ctx.fillStyle = 'rgba(255, 230, 180, 0.12)';
  ctx.fillRect(x + 2, y + TILE - PROP_H - 2, TILE - 4, 2);
}

function drawFloorUnder(ctx, x, y) {
  ctx.fillStyle = '#cdb68a';
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = 'rgba(20, 14, 40, 0.3)';
  ctx.fillRect(x + 4, y + 6, TILE - 2, TILE - 2);
}

function drawCrate(ctx, x, y, r) {
  ctx.fillStyle = r > 0.5 ? '#8a5a2b' : '#7d5226';
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.strokeStyle = '#4e3013';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 4);
  ctx.lineTo(x + TILE - 4, y + TILE - 4);
  ctx.moveTo(x + TILE - 4, y + 4);
  ctx.lineTo(x + 4, y + TILE - 4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 220, 160, 0.25)';
  ctx.fillRect(x + 3, y + 3, TILE - 6, 3);
}

function drawShelf(ctx, x, y, tx, ty) {
  ctx.fillStyle = '#4b2e1a';
  ctx.fillRect(x + 1, y + 4, TILE - 2, TILE - 8);
  const colors = ['#c0392b', '#2e86ab', '#e0b04a', '#6c5b7b', '#3ee0d0'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = colors[Math.floor(hash2(tx * 5 + i, ty) * colors.length)];
    ctx.fillRect(x + 3 + i * 4.5, y + 7, 3.5, TILE - 14);
  }
  ctx.strokeStyle = '#e0b04a';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 1.5, y + 4.5, TILE - 3, TILE - 9);
}

function drawUrn(ctx, x, y) {
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  ctx.fillStyle = '#9b6a2f';
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a6b3a';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawMachineBase(ctx, x, y) {
  ctx.fillStyle = '#5b4524';
  ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 2.5, y + 2.5, TILE - 5, TILE - 5);
}
