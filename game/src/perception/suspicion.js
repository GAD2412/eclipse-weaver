// updateSuspicion: each guard's 0..1 meter. Seeing the player fills it; losing sight lets it drain,
// which is how a near miss is survived. Crossing 1 means spotted.

export const SUSPICION = {
  suspiciousAt: 0.25,
  investigateAt: 0.6,
  spottedAt: 1,
  decay: 0.17, // per second while unseen
  searchDecay: 0.07, // slower while actively searching
};

/**
 * Applies one step of vision to the meter. Returns 'spotted' when it crosses 1 this step,
 * 'nearMiss' when a high meter (>= 0.55) drains back below 0.15 without the guard having spotted
 * you in between (shaking off a guard who already raised the alarm is an escape, not a near miss),
 * else null.
 */
export function updateSuspicion(guard, seen, dt) {
  const before = guard.suspicion;
  if (seen.visible) {
    // A far-off glow alone is a reason to go and look, never proof: it stops short of a sighting.
    const cap = seen.glow ? Math.max(guard.suspicion, SUSPICION.spottedAt - 0.05) : 1;
    guard.suspicion = Math.min(cap, guard.suspicion + seen.rate * dt);
    guard.peak = Math.max(guard.peak ?? 0, guard.suspicion);
  } else if (guard.state !== 'alert') {
    const d = guard.state === 'search' || guard.state === 'investigate' ? SUSPICION.searchDecay : SUSPICION.decay;
    guard.suspicion = Math.max(0, guard.suspicion - d * dt);
  }
  if (before < SUSPICION.spottedAt && guard.suspicion >= SUSPICION.spottedAt) {
    guard.peak = 0;
    guard.spottedEpisode = true;
    return 'spotted';
  }
  if (guard.suspicion < 0.15 && guard.state !== 'alert') {
    const near = (guard.peak ?? 0) >= 0.55 && !guard.spottedEpisode;
    guard.peak = 0;
    guard.spottedEpisode = false;
    if (near) return 'nearMiss';
  }
  return null;
}

/** Bump from a heard sound (never spots on its own). */
export function addHeardSuspicion(guard, amount) {
  guard.suspicion = Math.min(0.9, guard.suspicion + amount);
  guard.peak = Math.max(guard.peak ?? 0, guard.suspicion);
}
