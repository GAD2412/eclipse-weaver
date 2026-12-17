// The stolen sun: a light-core keeps burning once the weaver lifts it. It is a real light in the
// same list the guards judge by, so it lights the weaver, the floor around them and any guard's
// view of that floor. Wrapping it (hold C) smothers it to a faint halo, but a wrapped core must be
// carried at a sneak, and a thread of dusk will not take you while you hold one in your arms.
import { TILE } from '../world/tilemap.js';

export const SUN = {
  radius: 2.6 * TILE,
  intensity: 0.9,
  wrappedRadius: 0.9 * TILE,
  wrappedIntensity: 0.12,
  bell: 200, // loudness of the vault bell that rings at the plinth after a core is lifted
  bellDelay: 2.5,
};

export function createCarriedSun() {
  return { id: 'stolen-sun', kind: 'lantern', x: 0, y: 0, radius: 0, intensity: 0, dir: 0, half: Math.PI, sweep: null, phase: 0, moved: true, cores: 0, wrapped: false };
}

/** Follow the weaver; burn bright, burn low when wrapped, or not at all before a core is taken. */
export function updateCarriedSun(sun, player, coresCarried, wrap) {
  sun.cores = coresCarried;
  sun.wrapped = coresCarried > 0 && wrap;
  sun.x = player.x;
  sun.y = player.y;
  if (!coresCarried) sun.radius = sun.intensity = 0;
  else if (sun.wrapped) Object.assign(sun, { radius: SUN.wrappedRadius, intensity: SUN.wrappedIntensity });
  else Object.assign(sun, { radius: SUN.radius, intensity: Math.min(1, SUN.intensity + 0.05 * (coresCarried - 1)) });
}

/**
 * The plinth lamps: every round lamp that shines on a core is fed by it, and dies the moment the
 * core is lifted. Returns, per core, the ids of the lamps it feeds.
 */
export function plinthLamps(cores, lamps, hasSight) {
  return cores.map((c) => lamps.filter((l) => l.kind === 'lamp' && Math.hypot(l.x - c.x, l.y - c.y) < l.radius && hasSight(l.x, l.y, c.x, c.y)).map((l) => l.id));
}

/** Movement while carrying: a wrapped core forces a sneak. */
export function carryMovement(sun, move) {
  return sun.wrapped ? { ...move, sneak: true, sprint: false } : move;
}
