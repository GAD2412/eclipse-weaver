// Segment math shared by lighting, vision, hearing and collision. Pure functions, no DOM.
// A segment is { ax, ay, bx, by }. A point is { x, y }.

const EPS = 1e-9;

/** Distance along a ray (origin ox,oy; unit-ish direction dx,dy) to a segment, or Infinity. */
export function raySegmentDistance(ox, oy, dx, dy, s) {
  const sx = s.bx - s.ax;
  const sy = s.by - s.ay;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < EPS) return Infinity;
  const qx = s.ax - ox;
  const qy = s.ay - oy;
  const t = (qx * sy - qy * sx) / denom; // along the ray
  const u = (qx * dy - qy * dx) / denom; // along the segment
  if (t < 0 || u < -EPS || u > 1 + EPS) return Infinity;
  return t;
}

/** True when the open segment p->q crosses segment s. */
export function segmentsIntersect(px, py, qx, qy, s) {
  const rx = qx - px;
  const ry = qy - py;
  const sx = s.bx - s.ax;
  const sy = s.by - s.ay;
  const denom = rx * sy - ry * sx;
  if (Math.abs(denom) < EPS) return false;
  const wx = s.ax - px;
  const wy = s.ay - py;
  const t = (wx * sy - wy * sx) / denom;
  const u = (wx * ry - wy * rx) / denom;
  return t > EPS && t < 1 - EPS && u >= -EPS && u <= 1 + EPS;
}

/** Line of sight between two points against a segment list (any crossing blocks). */
export function hasLineOfSight(ax, ay, bx, by, segments) {
  for (let i = 0; i < segments.length; i++) {
    if (segmentsIntersect(ax, ay, bx, by, segments[i])) return false;
  }
  return true;
}

/** Number of segments crossed between two points, used to muffle sound through walls. */
export function countCrossings(ax, ay, bx, by, segments, cap = 4) {
  let n = 0;
  for (let i = 0; i < segments.length && n < cap; i++) {
    if (segmentsIntersect(ax, ay, bx, by, segments[i])) n++;
  }
  return n;
}

/** Closest point on segment s to point (x,y). */
export function closestPointOnSegment(x, y, s) {
  const sx = s.bx - s.ax;
  const sy = s.by - s.ay;
  const len2 = sx * sx + sy * sy;
  let t = len2 > 0 ? ((x - s.ax) * sx + (y - s.ay) * sy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return { x: s.ax + sx * t, y: s.ay + sy * t };
}

/** Segments whose bounding box reaches within radius r of (x,y): the broad phase for every query. */
export function segmentsNear(segments, x, y, r) {
  const out = [];
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    const minX = Math.min(s.ax, s.bx) - r;
    const maxX = Math.max(s.ax, s.bx) + r;
    const minY = Math.min(s.ay, s.by) - r;
    const maxY = Math.max(s.ay, s.by) + r;
    if (x >= minX && x <= maxX && y >= minY && y <= maxY) out.push(s);
  }
  return out;
}

/** Point in polygon (flat array of {x,y}), even-odd rule. */
export function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Smallest signed difference between two angles, in (-PI, PI]. */
export function angleDelta(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d <= -Math.PI) d += Math.PI * 2;
  return d;
}
