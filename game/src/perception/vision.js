// evaluateGuardVision: can this guard see the player right now, and how fast does suspicion build?
// The rendered vision cone is the visibility polygon of the same range and angle, so the drawing and
// this test always agree. Shade slows detection; up close nothing hides you.
import { hasLineOfSight, segmentsNear, angleDelta } from '../geometry/segments.js';

export const VISION = {
  baseRate: 1.35, // suspicion per second at point-blank in full light, walking
  closeRange: 50, // inside this, light no longer matters
  peripheral: 30, // inside this, any facing sees you
  clearLight: 0.4, // below this a distant figure is only a glimpse: it raises suspicion but gives no fix on you
  glowReach: 1.4, // an unwrapped stolen sun is seen this much further than the cone reaches
};

const MOVEMENT = { still: 0.5, sneak: 0.68, walk: 1.0, sprint: 1.5 };
const ALERTNESS = { patrol: 1, suspicious: 1.25, investigate: 1.4, search: 1.6, alert: 2.4, return: 1.1 };

export function viewCone(guard) {
  const range = guard.def.sightRange * (guard.state === 'alert' ? 1.15 : 1) * (guard.dazzle > 0 ? 0.15 : 1);
  return { x: guard.x, y: guard.y, dir: guard.dir, half: guard.def.sightHalf, range };
}

/**
 * Returns { visible, clear, rate, close, dist } for the player as seen by `guard`. `clear` means the
 * guard can tell where you are (close, or you stand in enough light); a glimpse in shade is not clear.
 * `exposure` is the player's light exposure (0..1) from computeLightExposure.
 */
export function evaluateGuardVision(guard, player, segments, exposure) {
  const none = { visible: false, clear: false, rate: 0, close: false, dist: Infinity };
  if (guard.dazzle > 0) return none;
  const cone = viewCone(guard);
  const dx = player.x - cone.x;
  const dy = player.y - cone.y;
  const dist = Math.hypot(dx, dy);
  const reach = player.glowing ? cone.range * VISION.glowReach : cone.range;
  if (dist > reach) return none;
  if (player.hidden && !(dist < 26 && (guard.state === 'search' || guard.state === 'alert'))) return none;
  const off = Math.abs(angleDelta(cone.dir, Math.atan2(dy, dx)));
  if (off > cone.half && dist > VISION.peripheral) return none;
  const near = segmentsNear(segments, (player.x + cone.x) / 2, (player.y + cone.y) / 2, dist / 2 + 2);
  if (!hasLineOfSight(cone.x, cone.y, player.x, player.y, near)) return none;

  const close = dist < VISION.closeRange;
  let light;
  if (close) light = 1;
  else if (guard.def.needsLight) light = exposure < 0.3 ? 0 : exposure;
  else light = 0.1 + 0.9 * exposure;
  if (light <= 0) return { visible: false, clear: false, rate: 0, close, dist };

  const distance = 1 - 0.6 * Math.min(1, dist / reach);
  const movement = MOVEMENT[player.pace] ?? 1;
  const alert = ALERTNESS[guard.state] ?? 1;
  const rate = VISION.baseRate * guard.def.sightGain * distance * light * movement * alert;
  // Past the cone's own reach only the carried sun is seen: a light, not a face, so it is a glimpse.
  const glow = dist > cone.range;
  return { visible: true, clear: !glow && (close || light >= VISION.clearLight), rate, close, dist, glow };
}
