// INVESTIGATE: walk to where something was seen or heard. The guard does not know where you are,
// only where the clue came from; on arrival it starts a search there.
import { followPath, turnToward } from '../../entities/guard.js';
import { planPathTo, clearPath } from './movement.js';

export function enterInvestigate(guard, x, y) {
  clearPath(guard);
  guard.target = { x, y };
}

/** Returns true when the guard has reached the clue. */
export function updateInvestigate(guard, ctx, dt) {
  const t = guard.target;
  if (!t) return true;
  if (guard.stateTime < 0.6) {
    // A beat to turn toward the clue before moving: the "Hm?" moment you can use to slip away.
    turnToward(guard, Math.atan2(t.y - guard.y, t.x - guard.x), dt);
    guard.moving = false;
    return false;
  }
  if (!planPathTo(guard, ctx.nav, t.x, t.y)) return true;
  const speed = (guard.def.walkSpeed + guard.def.runSpeed) / 2;
  return followPath(guard, speed, dt);
}
