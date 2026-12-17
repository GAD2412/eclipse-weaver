// ALERT / PURSUE: the guard has spotted you and runs at where it last saw you. Break line of
// sight and it can only chase your last known position, then it must search.
import { followPath } from '../../entities/guard.js';
import { planPathTo } from './movement.js';

export function enterPursue(guard) {
  guard.lostSightTime = 0;
  guard.repathTimer = 0;
}

/**
 * Returns 'lost' when it reached the last known position without seeing you, else null.
 * `seesPlayer` is this step's vision result.
 */
export function updatePursue(guard, ctx, dt, seesPlayer) {
  guard.repathTimer -= dt;
  if (seesPlayer) guard.lostSightTime = 0;
  else guard.lostSightTime += dt;
  const goal = guard.lastSeen;
  if (!goal) return 'lost';
  if (guard.repathTimer <= 0) {
    guard.repathTimer = 0.35;
    guard.pathGoal = null;
    planPathTo(guard, ctx.nav, goal.x, goal.y);
  }
  const arrived = followPath(guard, guard.def.runSpeed, dt);
  if (arrived && !seesPlayer && guard.lostSightTime > 0.4) return 'lost';
  return null;
}
