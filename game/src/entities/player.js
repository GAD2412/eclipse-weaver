// The shadow-weaver: movement with three paces, collision against walls, crates and sun-screens,
// hiding in curtained alcoves, and footsteps whose loudness depends on pace and floor.
import { TILE, cellAt, surfaceAt } from '../world/tilemap.js';
import { surfaceNoise } from '../world/surfaces.js';
import { closestPointOnSegment } from '../geometry/segments.js';

export const PLAYER_RADIUS = 10;
const SPEED = { sneak: 58, walk: 108, sprint: 178 };
const STEP_LENGTH = { sneak: 22, walk: 28, sprint: 34 };
export const STEP_LOUDNESS = { sneak: 34, walk: 92, sprint: 178 };

export function createPlayer(start) {
  return { x: start.x, y: start.y, vx: 0, vy: 0, facing: 0, pace: 'still', hidden: false, stepAcc: 0, stepCount: 0 };
}

/**
 * Move one step from input {mx, my, sneak, sprint}. Calls onStep(x, y, loudness, surface)
 * every stride. Returns the distance moved.
 */
export function updatePlayer(p, input, map, screenSegs, dt, onStep) {
  const len = Math.hypot(input.mx, input.my);
  const wantPace = len < 0.01 ? 'still' : input.sneak ? 'sneak' : input.sprint ? 'sprint' : 'walk';
  if (wantPace !== 'still') p.hidden = false;
  const speed = wantPace === 'still' ? 0 : SPEED[wantPace];
  const tx = len > 0 ? (input.mx / len) * speed : 0;
  const ty = len > 0 ? (input.my / len) * speed : 0;
  const k = Math.min(1, dt * 14);
  p.vx += (tx - p.vx) * k;
  p.vy += (ty - p.vy) * k;
  if (len > 0) p.facing = Math.atan2(ty, tx);

  const ox = p.x;
  const oy = p.y;
  p.x += p.vx * dt;
  resolveTiles(p, map, 'x');
  p.y += p.vy * dt;
  resolveTiles(p, map, 'y');
  resolveSegments(p, screenSegs);

  const moved = Math.hypot(p.x - ox, p.y - oy);
  p.pace = moved < 0.05 ? 'still' : wantPace === 'still' ? 'walk' : wantPace;
  if (p.pace !== 'still') {
    p.stepAcc += moved;
    const stride = STEP_LENGTH[p.pace];
    if (p.stepAcc >= stride) {
      p.stepAcc -= stride;
      p.stepCount++;
      const surface = surfaceAt(map, p.x, p.y);
      onStep(p.x, p.y, STEP_LOUDNESS[p.pace] * surfaceNoise(surface), surface);
    }
  }
  return moved;
}

function resolveTiles(p, map, axis) {
  const r = PLAYER_RADIUS;
  const x0 = Math.floor((p.x - r) / TILE);
  const x1 = Math.floor((p.x + r) / TILE);
  const y0 = Math.floor((p.y - r) / TILE);
  const y1 = Math.floor((p.y + r) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const c = cellAt(map, tx, ty);
      if (c && !c.solid) continue;
      const left = tx * TILE;
      const top = ty * TILE;
      const nx = Math.max(left, Math.min(p.x, left + TILE));
      const ny = Math.max(top, Math.min(p.y, top + TILE));
      const dx = p.x - nx;
      const dy = p.y - ny;
      if (dx * dx + dy * dy >= r * r) continue;
      if (axis === 'x') p.x = p.vx > 0 ? left - r : p.vx < 0 ? left + TILE + r : p.x + Math.sign(dx || 1) * (r - Math.abs(dx));
      else p.y = p.vy > 0 ? top - r : p.vy < 0 ? top + TILE + r : p.y + Math.sign(dy || 1) * (r - Math.abs(dy));
    }
  }
}

function resolveSegments(p, segs) {
  for (const s of segs) {
    const c = closestPointOnSegment(p.x, p.y, s);
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const d = Math.hypot(dx, dy);
    const min = PLAYER_RADIUS + 3;
    if (d < min && d > 0.0001) {
      p.x = c.x + (dx / d) * min;
      p.y = c.y + (dy / d) * min;
    }
  }
}

/** Is the player standing in a curtained alcove they can hide in? */
export function canHide(p, map) {
  const c = cellAt(map, Math.floor(p.x / TILE), Math.floor(p.y / TILE));
  return !!c?.hide;
}
