// Heliograph mirrors: a bronze mirror on a pivot catches the sun from a skylight and throws a beam
// across the floor. E tilts it to its next angle; the gears grind, softer than a sun-screen.
// The beam lights everything it crosses (so it can give you away too), it stops at walls and at
// sun-screens, and a guard caught in it is dazzled: blind for a few seconds, then shading his eyes.
import { TILE } from '../tilemap.js';
import { raySegmentDistance, closestPointOnSegment } from '../../geometry/segments.js';

export const BEAM = {
  range: 620, // pixels the sunlight carries before it fades out
  halfWidth: 14, // pixels either side of the beam's centre line that it lights
  dazzleTime: 4.5, // seconds a guard is blind
  shadeTime: 6, // seconds after that he shades his eyes and cannot be dazzled again
};
export const MIRROR_GRIND_LOUDNESS = 120;

/** Mirrors turn like sun-screens (same pivot fields), so the screen's turning code drives both. */
export function createHeliostat(def, index) {
  const angles = def.angles.map((d) => (d * Math.PI) / 180);
  const start = def.start ?? 0;
  return {
    id: `mirror-${index}`,
    type: 'heliostat',
    x: def.x * TILE,
    y: def.y * TILE,
    angles,
    index: start,
    angle: angles[start],
    target: angles[start],
    grindTimer: 0,
    turning: false,
  };
}

/** The beam as a segment from the mirror to the first wall or screen it meets. */
export function beamSegment(mirror, segments) {
  const dx = Math.cos(mirror.angle);
  const dy = Math.sin(mirror.angle);
  let reach = BEAM.range;
  for (const s of segments) {
    const t = raySegmentDistance(mirror.x, mirror.y, dx, dy, s);
    if (t > 4 && t < reach) reach = t;
  }
  return { ax: mirror.x, ay: mirror.y, bx: mirror.x + dx * reach, by: mirror.y + dy * reach };
}

export function distanceToBeam(beam, x, y) {
  const c = closestPointOnSegment(x, y, beam);
  return Math.hypot(x - c.x, y - c.y);
}

/** How much light a beam puts on a point: full along its core, fading over its edge. */
export function beamLight(beam, x, y) {
  const d = distanceToBeam(beam, x, y);
  if (d >= BEAM.halfWidth * 1.5) return 0;
  if (d <= BEAM.halfWidth) return 0.95;
  return 0.95 * (1 - (d - BEAM.halfWidth) / (BEAM.halfWidth * 0.5));
}

/**
 * Tick every guard's glare timers and dazzle the ones standing in a beam.
 * Calls onDazzle(guard) once per guard newly blinded.
 */
export function applyGlare(guards, beams, dt, onDazzle) {
  for (const g of guards) {
    if (g.shading > 0) g.shading -= dt;
    if (g.dazzle > 0 || g.shading > 0) continue;
    for (const b of beams) {
      if (distanceToBeam(b, g.x, g.y) > BEAM.halfWidth + 8) continue;
      g.dazzle = BEAM.dazzleTime;
      onDazzle(g);
      break;
    }
  }
}
