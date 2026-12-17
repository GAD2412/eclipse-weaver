// The walkable grid guards path over: the tilemap's floor minus tiles a sun-screen currently cuts.
// Rebuilt whenever a screen turns, so guards walk around the new barrier instead of through it.
import { TILE } from '../world/tilemap.js';
import { sunScreenSegment } from '../world/devices/sunScreen.js';
import { gateBlocksPath } from '../world/devices/gate.js';
import { closestPointOnSegment } from '../geometry/segments.js';

export function createNavGrid(map) {
  const blocked = new Uint8Array(map.width * map.height);
  for (let i = 0; i < map.cells.length; i++) blocked[i] = map.cells[i].solid ? 1 : 0;
  return { width: map.width, height: map.height, base: blocked.slice(), blocked, version: 0 };
}

/** Mark tiles whose centre lies within reach of a screen panel as blocked. */
export function updateNavForScreens(nav, screens, gates = []) {
  nav.blocked.set(nav.base);
  const segs = screens.map(sunScreenSegment).concat(gates.filter(gateBlocksPath));
  for (const seg of segs) {
    const minX = Math.floor(Math.min(seg.ax, seg.bx) / TILE) - 1;
    const maxX = Math.floor(Math.max(seg.ax, seg.bx) / TILE) + 1;
    const minY = Math.floor(Math.min(seg.ay, seg.by) / TILE) - 1;
    const maxY = Math.floor(Math.max(seg.ay, seg.by) / TILE) + 1;
    for (let ty = minY; ty <= maxY; ty++) {
      for (let tx = minX; tx <= maxX; tx++) {
        if (tx < 0 || ty < 0 || tx >= nav.width || ty >= nav.height) continue;
        const c = closestPointOnSegment((tx + 0.5) * TILE, (ty + 0.5) * TILE, seg);
        if (Math.hypot(c.x - (tx + 0.5) * TILE, c.y - (ty + 0.5) * TILE) < TILE * 0.45) nav.blocked[ty * nav.width + tx] = 1;
      }
    }
  }
  nav.version++;
}

export function isWalkableTile(nav, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= nav.width || ty >= nav.height) return false;
  return nav.blocked[ty * nav.width + tx] === 0;
}

/** Nearest walkable tile to a world point (spiral search), for targets that land on blocked tiles. */
export function nearestWalkableTile(nav, wx, wy) {
  const tx0 = Math.floor(wx / TILE);
  const ty0 = Math.floor(wy / TILE);
  for (let r = 0; r < 6; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (isWalkableTile(nav, tx0 + dx, ty0 + dy)) return { tx: tx0 + dx, ty: ty0 + dy };
      }
    }
  }
  return null;
}
