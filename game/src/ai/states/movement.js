// Shared helpers the guard states use to plan a walk on the nav grid.
import { findPath } from '../../navigation/astar.js';

/** Plan a path for the guard to (x,y); keeps the old path if the goal has not moved. */
export function planPathTo(guard, nav, x, y) {
  if (guard.pathGoal && guard.pathGoal.x === x && guard.pathGoal.y === y && guard.pathNav === nav.version && guard.path) return true;
  const path = findPath(nav, guard.x, guard.y, x, y);
  guard.path = path;
  guard.pathIndex = path && path.length > 1 ? 1 : 0;
  guard.pathGoal = { x, y };
  guard.pathNav = nav.version;
  return !!path;
}

export function clearPath(guard) {
  guard.path = null;
  guard.pathGoal = null;
}
