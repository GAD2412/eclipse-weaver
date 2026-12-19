// Architecture: what the walls are made of and what hangs on them. Every piece here is drawn on wall
// tiles only (or flat on a doorway's floor), so nothing suggests a wall where you can walk or a gap
// where you cannot. Each district dresses the south face of its walls, the face you see, in its own
// way: palace drapes and paintings, foundry pipes, conservatory glass, archive bookshelves, barracks
// banners and weapon racks, terrace marble arches, observatory star panels.
import { TILE, cellAt } from '../world/tilemap.js';
import { hash2 } from './floor.js';

export const WALL_H = 20;
const OUTLINE = 'rgba(14, 8, 24, 0.95)';

const open = (map, tx, ty) => {
  const n = cellAt(map, tx, ty);
  return !!n && !n.solid;
};
const isWall = (map, tx, ty) => cellAt(map, tx, ty)?.kind === 'wall';

/** One wall tile: the south face if it shows, the top slab with its coursing, a rim, a hard outline. */
export function drawWall(ctx, map, tx, ty, palette, [body, face, rim, front]) {
  const x = tx * TILE;
  const y = ty * TILE;
  const top = y - WALL_H;
  if (open(map, tx, ty + 1)) {
    const fy = y + TILE - WALL_H;
    const g = ctx.createLinearGradient(0, fy, 0, y + TILE);
    g.addColorStop(0, face);
    g.addColorStop(1, front);
    ctx.fillStyle = g;
    ctx.fillRect(x, fy, TILE, WALL_H);
    (FACES[palette] ?? FACES.sandstone)(ctx, x, fy, tx, ty, map);
    // Skirting and the hard line where the wall meets the floor.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(x, y + TILE - 3, TILE, 3);
  }
  ctx.fillStyle = body;
  ctx.fillRect(x, top, TILE, TILE);
  // Coursing on the top: two rows of blocks, offset, in 2-pixel joints that survive a small view.
  ctx.fillStyle = face;
  const k = (tx + ty) % 2 ? 0 : 8;
  ctx.fillRect(x + 2, top + 2, TILE - 4, TILE - 4);
  ctx.fillStyle = body;
  ctx.fillRect(x, top + 15, TILE, 2);
  ctx.fillRect(x + 8 + k, top + 2, 2, 13);
  ctx.fillRect(x + 24 - k, top + 17, 2, 13);
  ctx.fillStyle = rim;
  if (open(map, tx, ty - 1)) ctx.fillRect(x, top, TILE, 3);
  if (open(map, tx - 1, ty)) ctx.fillRect(x, top, 3, TILE);
  if (open(map, tx + 1, ty)) ctx.fillRect(x + TILE - 3, top, 3, TILE);
  if (open(map, tx, ty + 1)) ctx.fillRect(x, top + TILE - 3, TILE, 3);
}

/** Hard dark outlines round every wall mass, and pillars where a wall run ends or turns. */
export function drawWallOutlines(ctx, map, [, , rim]) {
  ctx.fillStyle = OUTLINE;
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (!isWall(map, tx, ty)) continue;
      const x = tx * TILE;
      const top = ty * TILE - WALL_H;
      if (open(map, tx, ty - 1)) ctx.fillRect(x - 1, top - 1, TILE + 2, 2);
      if (open(map, tx - 1, ty)) ctx.fillRect(x - 1, top - 1, 2, TILE + (open(map, tx, ty + 1) ? WALL_H : 0) + 2);
      if (open(map, tx + 1, ty)) ctx.fillRect(x + TILE - 1, top - 1, 2, TILE + (open(map, tx, ty + 1) ? WALL_H : 0) + 2);
      if (open(map, tx, ty + 1)) {
        ctx.fillRect(x - 1, top + TILE - 1, TILE + 2, 2);
        ctx.fillRect(x - 1, ty * TILE + TILE - 1, TILE + 2, 2);
      }
    }
  }
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      if (!isWall(map, tx, ty) || !isPillar(map, tx, ty)) continue;
      pillar(ctx, tx * TILE + TILE / 2, ty * TILE - WALL_H + TILE / 2, rim, open(map, tx, ty + 1));
    }
  }
}

/** A wall tile is a pillar where its run ends at a doorway or turns an L corner beside open floor. */
function isPillar(map, tx, ty) {
  const L = isWall(map, tx - 1, ty), R = isWall(map, tx + 1, ty), U = isWall(map, tx, ty - 1), D = isWall(map, tx, ty + 1);
  const end = (L !== R && !U && !D) || (U !== D && !L && !R);
  const corner = L !== R && U !== D;
  const touchesFloor = open(map, tx + 1, ty) || open(map, tx - 1, ty) || open(map, tx, ty + 1) || open(map, tx, ty - 1);
  return touchesFloor && (end || corner);
}

function pillar(ctx, cx, cy, rim, faceShows) {
  if (faceShows) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(cx - 9, cy + 12, 18, WALL_H - 2);
  }
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.arc(cx + 2, cy + 2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.arc(cx - 3, cy - 3, 3, 0, Math.PI * 2);
  ctx.fill();
}

/** A flat stone threshold across each doorway in a wall run: drawn on the floor, walkable. */
export function drawThresholds(ctx, map, [, , rim]) {
  for (let ty = 1; ty < map.height - 1; ty++) {
    for (let tx = 1; tx < map.width - 1; tx++) {
      if (!open(map, tx, ty)) continue;
      const x = tx * TILE;
      const y = ty * TILE;
      if (isWall(map, tx - 1, ty) && isWall(map, tx + 1, ty) && open(map, tx, ty - 1) && open(map, tx, ty + 1)) {
        ctx.fillStyle = 'rgba(30, 20, 30, 0.35)';
        ctx.fillRect(x, y + 2, TILE, TILE - 4);
        ctx.fillStyle = rim;
        ctx.fillRect(x, y + 2, TILE, 3);
        ctx.fillRect(x, y + TILE - 5, TILE, 3);
      } else if (isWall(map, tx, ty - 1) && isWall(map, tx, ty + 1) && open(map, tx - 1, ty) && open(map, tx + 1, ty)) {
        ctx.fillStyle = 'rgba(30, 20, 30, 0.35)';
        ctx.fillRect(x + 2, y, TILE - 4, TILE);
        ctx.fillStyle = rim;
        ctx.fillRect(x + 2, y, 3, TILE);
        ctx.fillRect(x + TILE - 5, y, 3, TILE);
      }
    }
  }
}

// South-face dressing, one 32 x WALL_H strip per wall tile; `tx` keeps runs varied but repeatable.
const FACES = {
  // Palace: gilded wainscot with a crimson drape on every third bay and a framed painting between.
  sandstone(ctx, x, y, tx) {
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(x, y + 2, TILE, 2);
    ctx.fillRect(x, y + WALL_H - 6, TILE, 2);
    if (tx % 3 === 0) {
      ctx.fillStyle = '#8e2436';
      ctx.fillRect(x + 6, y + 4, 20, WALL_H - 8);
      ctx.fillStyle = '#b8344a';
      for (let i = 0; i < 4; i++) ctx.fillRect(x + 7 + i * 5, y + 4, 2, WALL_H - 8);
    } else if (tx % 3 === 1) {
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(x + 8, y + 5, 16, 9);
      ctx.fillStyle = hash2(tx, 3) > 0.5 ? '#3b6e8f' : '#6b8f3b';
      ctx.fillRect(x + 10, y + 7, 12, 5);
    }
  },
  // Foundry: two copper pipes along the wall, a valve wheel now and then, rivets.
  foundry(ctx, x, y, tx) {
    ctx.fillStyle = '#7a3e22';
    ctx.fillRect(x, y + 4, TILE, 5);
    ctx.fillRect(x, y + 11, TILE, 4);
    ctx.fillStyle = '#e08a4a';
    ctx.fillRect(x, y + 4, TILE, 2);
    ctx.fillRect(x, y + 11, TILE, 1.5);
    if (tx % 4 === 1) {
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(x + 16, y + 7, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c1817';
      ctx.fillRect(x + 15, y + 3, 2, 8);
    }
    if (tx % 2 === 0) {
      ctx.fillStyle = '#3a2420';
      ctx.fillRect(x + 1, y + 3, 3, 14);
    }
  },
  // Conservatory: tall glass panes in green-brass mullions, with ivy trailing from the top.
  glass(ctx, x, y, tx) {
    ctx.fillStyle = 'rgba(160, 235, 230, 0.75)';
    ctx.fillRect(x + 2, y + 2, 12, WALL_H - 5);
    ctx.fillRect(x + 18, y + 2, 12, WALL_H - 5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillRect(x + 4, y + 3, 2, WALL_H - 8);
    ctx.fillRect(x + 20, y + 3, 2, WALL_H - 8);
    ctx.fillStyle = '#3d8a4a';
    const r = hash2(tx, 9);
    for (let i = 0; i < 3; i++) {
      const vx = x + 4 + ((r * 7 + i * 11) % 26);
      ctx.fillRect(vx, y, 3, 5 + ((r * 13 + i * 5) % 9));
    }
  },
  // Archive: floor-to-ceiling shelves of spines in leather colours, a brass rail.
  archive(ctx, x, y, tx) {
    ctx.fillStyle = '#3a2414';
    ctx.fillRect(x, y, TILE, WALL_H - 2);
    const spines = ['#9b2c2c', '#2e5e8a', '#c9a23a', '#5b3b7a', '#2f6b4f', '#b4652e'];
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 8; i++) {
        const r = hash2(tx * 8 + i, row);
        ctx.fillStyle = spines[Math.floor(r * spines.length)];
        ctx.fillRect(x + 1 + i * 4, y + 2 + row * 9 + (r > 0.8 ? 2 : 0), 3, 7 - (r > 0.8 ? 2 : 0));
      }
    }
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(x, y + 9, TILE, 1.5);
  },
  // Barracks: a crimson banner with a gold sun on every other bay, a rack of halberds between.
  residence(ctx, x, y, tx) {
    if (tx % 2 === 0) {
      ctx.fillStyle = '#9b2335';
      ctx.beginPath();
      ctx.moveTo(x + 8, y);
      ctx.lineTo(x + 24, y);
      ctx.lineTo(x + 24, y + WALL_H - 4);
      ctx.lineTo(x + 16, y + WALL_H - 8);
      ctx.lineTo(x + 8, y + WALL_H - 4);
      ctx.fill();
      ctx.fillStyle = '#f0c050';
      ctx.beginPath();
      ctx.arc(x + 16, y + 7, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#5a3a1e';
      ctx.fillRect(x + 4, y + 13, 24, 3);
      ctx.fillStyle = '#c8ccd4';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(x + 8 + i * 8, y + 2, 2, 14);
        ctx.fillRect(x + 6 + i * 8, y + 2, 6, 3);
      }
    }
  },
  // Terrace: white marble with a gold band and an arched window onto the sky every other bay.
  terrace(ctx, x, y, tx) {
    ctx.fillStyle = '#efe4cc';
    ctx.fillRect(x, y, TILE, WALL_H - 3);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(x, y + WALL_H - 6, TILE, 2);
    if (tx % 2 === 0) {
      ctx.fillStyle = '#6fb6e8';
      ctx.beginPath();
      ctx.moveTo(x + 10, y + WALL_H - 6);
      ctx.lineTo(x + 10, y + 7);
      ctx.arc(x + 16, y + 7, 6, Math.PI, 0);
      ctx.lineTo(x + 22, y + WALL_H - 6);
      ctx.fill();
      ctx.fillStyle = '#ffe7a8';
      ctx.fillRect(x + 15, y + 3, 2, WALL_H - 9);
    } else {
      ctx.fillStyle = '#c9b48c';
      ctx.fillRect(x + 13, y + 1, 6, WALL_H - 7);
    }
  },
  // Observatory: night-blue panels pricked with stars, brass frames.
  observatory(ctx, x, y, tx) {
    ctx.fillStyle = '#16133a';
    ctx.fillRect(x + 2, y + 2, TILE - 4, WALL_H - 6);
    ctx.fillStyle = '#c9a23a';
    ctx.fillRect(x, y + WALL_H - 4, TILE, 2);
    ctx.fillRect(x, y, 2, WALL_H - 3);
    ctx.fillStyle = '#e8e0ff';
    for (let i = 0; i < 4; i++) {
      const r = hash2(tx * 4 + i, 17);
      ctx.fillRect(x + 4 + r * 24, y + 4 + ((r * 31) % 10), 2, 2);
    }
  },
};
