// Light sources: brass sun-lamps (round pools), orrery beams (cones that sweep on a clock)
// and the lanterns that lamplighters carry. Lighting reads them; it never draws them.
import { TILE } from '../tilemap.js';

export function createSunLamp(def, index) {
  const deg = (d) => (d * Math.PI) / 180;
  return {
    id: `lamp-${index}`,
    kind: def.kind ?? 'lamp', // 'lamp' | 'beam'
    x: def.x * TILE,
    y: def.y * TILE,
    radius: (def.radius ?? 5) * TILE,
    intensity: def.intensity ?? 1,
    dir: deg(def.dir ?? 0),
    half: def.half != null ? deg(def.half) : Math.PI,
    sweep: def.sweep ? { from: deg(def.sweep.from), to: deg(def.sweep.to), period: def.sweep.period } : null,
    phase: def.phase ?? 0,
    color: def.color ?? 'amber',
    moved: true,
  };
}

/** Lantern light that follows a lamplighter. */
export function createLantern(guard) {
  return { id: `lantern-${guard.id}`, kind: 'lantern', x: guard.x, y: guard.y, radius: 3.6 * TILE, intensity: 0.85, dir: 0, half: Math.PI, sweep: null, phase: 0, color: 'amber', moved: true, owner: guard.id };
}

/** Sweeping beams turn on a ping-pong clock; returns true when the light moved this step. */
export function updateSunLamp(lamp, time) {
  if (!lamp.sweep) return false;
  const { from, to, period } = lamp.sweep;
  const t = ((time / period + lamp.phase) % 1 + 1) % 1;
  const k = t < 0.5 ? t * 2 : 2 - t * 2;
  const eased = k * k * (3 - 2 * k);
  lamp.dir = from + (to - from) * eased;
  return true;
}
