// Sound as gameplay events: footsteps, grinding gears, pebbles and chimes each have a loudness
// (hearing radius in pixels). Walls muffle, and the hum of orrery machinery masks quiet sounds.
import { countCrossings, segmentsNear } from '../geometry/segments.js';

export const MASK_RADIUS = 130; // reach of one machine's hum
const MASKABLE = new Set(['footstep', 'grind', 'rattle']);

export function createSoundEvent(x, y, loudness, kind, source = 'player') {
  return { x, y, loudness, kind, source, age: 0 };
}

/** Is a point inside the hum of any machine? */
export function isMasked(x, y, machines) {
  for (const m of machines) if (Math.hypot(x - m.x, y - m.y) < MASK_RADIUS) return true;
  return false;
}

/** Effective radius of a sound after masking. */
export function maskedLoudness(event, machines) {
  return MASKABLE.has(event.kind) && isMasked(event.x, event.y, machines) ? event.loudness * 0.3 : event.loudness;
}

/**
 * propagateSoundEvent: which guards hear this sound, and how strongly (0..1).
 * Each wall between source and listener cuts the reach by 45%.
 */
export function propagateSoundEvent(event, guards, segments, machines) {
  const base = maskedLoudness(event, machines);
  const heard = [];
  for (const g of guards) {
    const d = Math.hypot(g.x - event.x, g.y - event.y);
    let reach = base * g.def.hearing;
    if (d > reach) continue;
    const near = segmentsNear(segments, (g.x + event.x) / 2, (g.y + event.y) / 2, d / 2 + 2);
    const walls = countCrossings(event.x, event.y, g.x, g.y, near, 3);
    reach *= Math.pow(0.55, walls);
    if (d > reach) continue;
    heard.push({ guard: g, strength: 1 - d / reach });
  }
  return heard;
}
