// Shared flight for anything the weaver throws: a short arc from hand to target over a wall-safe
// line (it stops early at the first wall or screen it would cross).
import { raySegmentDistance } from '../geometry/segments.js';

export const THROW_RANGE = 240;
const FLIGHT_TIME = 0.45;

export function launch(fromX, fromY, toX, toY, segments) {
  let dx = toX - fromX;
  let dy = toY - fromY;
  let d = Math.hypot(dx, dy);
  if (d < 1) d = 1;
  const reach = Math.min(d, THROW_RANGE);
  const ux = dx / d;
  const uy = dy / d;
  let stop = reach;
  for (const s of segments) {
    const hit = raySegmentDistance(fromX, fromY, ux, uy, s);
    if (hit < stop) stop = Math.max(0, hit - 8);
  }
  return { x0: fromX, y0: fromY, x1: fromX + ux * stop, y1: fromY + uy * stop, t: 0, landed: false };
}

/** Advance the flight; returns true on the step it lands. */
export function fly(obj, dt) {
  if (obj.landed) return false;
  obj.t = Math.min(1, obj.t + dt / FLIGHT_TIME);
  if (obj.t >= 1) {
    obj.landed = true;
    return true;
  }
  return false;
}

export function flightPosition(obj) {
  const t = obj.t;
  return { x: obj.x0 + (obj.x1 - obj.x0) * t, y: obj.y0 + (obj.y1 - obj.y0) * t, lift: Math.sin(t * Math.PI) * 18 };
}
