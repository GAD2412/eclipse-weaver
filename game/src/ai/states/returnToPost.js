// RETURN: walk back to the post, or to the nearest waypoint of the round, then resume patrol.
import { followPath } from '../../entities/guard.js';
import { planPathTo } from './movement.js';

export function enterReturn(guard) {
  if (guard.post) {
    guard.returnTo = { x: guard.post.x, y: guard.post.y };
    return;
  }
  let best = 0;
  let bestD = Infinity;
  guard.route.forEach((wp, i) => {
    const d = Math.hypot(wp.x - guard.x, wp.y - guard.y);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  guard.routeIndex = best;
  guard.returnTo = guard.route[best] ? { x: guard.route[best].x, y: guard.route[best].y } : { x: guard.x, y: guard.y };
}

/** Returns true when back on the round. */
export function updateReturn(guard, ctx, dt) {
  const t = guard.returnTo;
  if (!planPathTo(guard, ctx.nav, t.x, t.y)) return true;
  return followPath(guard, guard.def.walkSpeed, dt);
}
