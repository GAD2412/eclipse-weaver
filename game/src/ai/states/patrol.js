// PATROL: walk the round waypoint by waypoint, pausing and looking where the level says.
// Sentinels instead hold their post and sweep their gaze on a slow clock you can learn.
import { followPath, turnToward } from '../../entities/guard.js';
import { planPathTo, clearPath } from './movement.js';

export function enterPatrol(guard) {
  clearPath(guard);
  guard.waitTimer = 0;
}

export function updatePatrol(guard, ctx, dt) {
  if (guard.post) return holdPost(guard, ctx, dt);
  if (guard.route.length === 0) return;
  if (guard.waitTimer > 0) {
    guard.waitTimer -= dt;
    if (guard.waitLook != null) turnToward(guard, guard.waitLook, dt);
    guard.moving = false;
    return;
  }
  const wp = guard.route[guard.routeIndex];
  planPathTo(guard, ctx.nav, wp.x, wp.y);
  if (followPath(guard, guard.def.walkSpeed, dt)) {
    guard.waitTimer = wp.wait;
    guard.waitLook = wp.look;
    guard.routeIndex = (guard.routeIndex + 1) % guard.route.length;
    clearPath(guard);
  }
}

function holdPost(guard, ctx, dt) {
  const p = guard.post;
  if (Math.hypot(guard.x - p.x, guard.y - p.y) > 3) {
    planPathTo(guard, ctx.nav, p.x, p.y);
    followPath(guard, guard.def.walkSpeed, dt);
    return;
  }
  guard.moving = false;
  const t = (ctx.time / p.period) % 1;
  const k = t < 0.5 ? t * 2 : 2 - t * 2;
  const eased = k * k * (3 - 2 * k);
  turnToward(guard, p.from + (p.to - p.from) * eased, dt);
}
