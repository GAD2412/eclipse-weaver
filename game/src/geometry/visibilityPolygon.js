// Visibility polygons by ray casting: the one routine behind lit areas and guard vision cones,
// so what the player sees drawn is exactly what the simulation tests.
import { raySegmentDistance, segmentsNear } from './segments.js';

const NUDGE = 0.0004;

/**
 * Polygon of points visible from (ox,oy) within `radius`, optionally limited to a cone
 * [dir - halfAngle, dir + halfAngle]. Returns an array of {x,y}; for a cone it starts at the origin.
 * `arcSamples` rays fill the circular rim so curved light edges stay smooth.
 */
export function computeVisibilityPolygon(ox, oy, radius, segments, dir = 0, halfAngle = Math.PI, arcSamples = 40) {
  const near = segmentsNear(segments, ox, oy, radius);
  const full = halfAngle >= Math.PI - 1e-6;
  const angles = [];
  const start = dir - halfAngle;
  const span = halfAngle * 2;

  for (let i = 0; i <= arcSamples; i++) angles.push(start + (span * i) / arcSamples);
  for (let i = 0; i < near.length; i++) {
    const s = near[i];
    addEndpoint(angles, ox, oy, s.ax, s.ay, radius, dir, halfAngle, full);
    addEndpoint(angles, ox, oy, s.bx, s.by, radius, dir, halfAngle, full);
  }

  const hits = [];
  for (let i = 0; i < angles.length; i++) {
    const a = angles[i];
    const rel = full ? normalize(a - start) : a - start;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    let best = radius;
    for (let k = 0; k < near.length; k++) {
      const d = raySegmentDistance(ox, oy, dx, dy, near[k]);
      if (d < best) best = d;
    }
    hits.push({ rel, x: ox + dx * best, y: oy + dy * best });
  }
  hits.sort((p, q) => p.rel - q.rel);

  const poly = full ? [] : [{ x: ox, y: oy }];
  for (let i = 0; i < hits.length; i++) poly.push({ x: hits[i].x, y: hits[i].y });
  return poly;
}

function addEndpoint(angles, ox, oy, px, py, radius, dir, halfAngle, full) {
  const dx = px - ox;
  const dy = py - oy;
  if (dx * dx + dy * dy > radius * radius * 1.2) return;
  const a = Math.atan2(dy, dx);
  if (full) {
    angles.push(a - NUDGE, a, a + NUDGE);
    return;
  }
  let rel = a - dir;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel <= -Math.PI) rel += Math.PI * 2;
  if (Math.abs(rel) > halfAngle) return;
  for (const n of [-NUDGE, 0, NUDGE]) {
    if (Math.abs(rel + n) <= halfAngle) angles.push(dir + rel + n);
  }
}

function normalize(a) {
  const t = Math.PI * 2;
  return ((a % t) + t) % t;
}
