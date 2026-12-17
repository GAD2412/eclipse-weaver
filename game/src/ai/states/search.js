// SEARCH: sweep a few spots around the clue, pausing to look about at each. When the time runs
// out with nothing found, the guard gives up and returns to its round: your chance to recover.
import { followPath, turnToward } from '../../entities/guard.js';
import { planPathTo, clearPath } from './movement.js';
import { TILE } from '../../world/tilemap.js';
import { isWalkableTile } from '../../navigation/navGrid.js';

export function enterSearch(guard, ctx, duration = 9) {
  clearPath(guard);
  const c = guard.target ?? { x: guard.x, y: guard.y };
  const pts = [];
  for (let tries = 0; tries < 24 && pts.length < 3; tries++) {
    const a = ctx.rng() * Math.PI * 2;
    const r = TILE * (1.5 + ctx.rng() * 2.5);
    const x = c.x + Math.cos(a) * r;
    const y = c.y + Math.sin(a) * r;
    if (isWalkableTile(ctx.nav, Math.floor(x / TILE), Math.floor(y / TILE))) pts.push({ x, y });
  }
  guard.searchPoints = pts;
  guard.searchLeft = duration;
  guard.lookTimer = 0.9;
}

/** Returns true when the search is over. */
export function updateSearch(guard, ctx, dt) {
  guard.searchLeft -= dt;
  if (guard.searchLeft <= 0) return true;
  if (guard.lookTimer > 0) {
    guard.lookTimer -= dt;
    guard.moving = false;
    turnToward(guard, guard.dir + 2.2, dt * 0.8);
    return false;
  }
  const p = guard.searchPoints[0];
  if (!p) return true;
  if (!planPathTo(guard, ctx.nav, p.x, p.y)) {
    guard.searchPoints.shift();
    return false;
  }
  if (followPath(guard, guard.def.walkSpeed * 1.15, dt)) {
    guard.searchPoints.shift();
    guard.lookTimer = 1.1;
  }
  return false;
}
