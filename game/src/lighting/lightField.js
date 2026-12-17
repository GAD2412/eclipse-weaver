// How brightly lit a point is: the number every detection check multiplies by.
// Exposure is 0 (deep shade) to 1 (full sun-lamp). Light only reaches a point it has a clear line to,
// so a turned sun-screen really does put the floor behind it in shadow.
import { hasLineOfSight, segmentsNear, angleDelta } from '../geometry/segments.js';
import { beamLight } from '../world/devices/heliostat.js';

export const AMBIENT = 0.06;
export const LIT_THRESHOLD = 0.42;

/** Falloff of one light at distance d: full in the inner half, fading to 0 at the rim. */
export function lightFalloff(d, radius) {
  if (d >= radius) return 0;
  const inner = radius * 0.5;
  if (d <= inner) return 1;
  const t = (d - inner) / (radius - inner);
  return 1 - t * t * (3 - 2 * t);
}

/** Contribution of one light to point (x,y) given the occluder segments. */
export function lightContribution(light, x, y, segments) {
  const dx = x - light.x;
  const dy = y - light.y;
  const d = Math.hypot(dx, dy);
  if (d >= light.radius) return 0;
  if (light.half < Math.PI) {
    const off = Math.abs(angleDelta(light.dir, Math.atan2(dy, dx)));
    if (off > light.half) return 0;
  }
  const near = segmentsNear(segments, (x + light.x) / 2, (y + light.y) / 2, d / 2 + 2);
  if (!hasLineOfSight(light.x, light.y, x, y, near)) return 0;
  return light.intensity * lightFalloff(d, light.radius);
}

/**
 * computeLightExposure: total light at a point from every light and mirror beam, dimmed inside
 * shade veils. `veils` are {x, y, radius} portable shadows the player dropped; `beams` are the
 * segments heliograph mirrors throw.
 */
export function computeLightExposure(x, y, lights, segments, veils = [], beams = []) {
  let e = AMBIENT;
  for (let i = 0; i < lights.length; i++) e += lightContribution(lights[i], x, y, segments);
  for (const b of beams) e += beamLight(b, x, y);
  for (const v of veils) {
    if (Math.hypot(x - v.x, y - v.y) < v.radius) e *= 0.12;
  }
  return Math.min(1, e);
}

export function exposureLabel(e) {
  if (e >= 0.75) return 'BLAZING LIGHT';
  if (e >= LIT_THRESHOLD) return 'LIT';
  if (e >= 0.2) return 'HALF-SHADE';
  return 'IN SHADOW';
}
