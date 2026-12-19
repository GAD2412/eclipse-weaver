// The weaver's own gift: slip through shadow. Hold Q to aim at the mouse, release to step along a
// thread of dusk to a spot within reach. The step is silent, but it only lands in shade, never
// through a wall or a screen, and spent threads re-spin only while you stand in deep shadow.
import { TILE, cellAt } from '../world/tilemap.js';
import { hasLineOfSight } from '../geometry/segments.js';
import { LIT_THRESHOLD } from '../lighting/lightField.js';
import { PLAYER_RADIUS } from '../entities/player.js';

export const WEAVE = {
  range: 150, // pixels: about four and a half tiles
  maxExposure: 0.3, // the landing spot must be at least this dark
  restShade: 0.2, // threads re-spin only below this exposure
  spinTime: 6, // seconds of rest in deep shade per thread
};

export function createWeave(threads = 2) {
  return { double: null, threads, max: threads, spin: 0 };
}

/**
 * Where a weave toward (aimX, aimY) would land and whether it can. `exposureAt(x, y)` is the same
 * light test the guards use. Returns { x, y, ok, reason }.
 */
export function planWeave(m, aimX, aimY, exposureAt) {
  const p = m.player;
  const dx = aimX - p.x;
  const dy = aimY - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 1) return null;
  const r = Math.min(d, WEAVE.range);
  const x = p.x + (dx / d) * r;
  const y = p.y + (dy / d) * r;
  let reason = null;
  if (m.weave.threads <= 0) reason = 'No threads left · rest in deep shade';
  else if (!clearFloor(m.map, x, y)) reason = 'No floor to land on';
  else if (!hasLineOfSight(p.x, p.y, x, y, m.occluders.all)) reason = 'Blocked: the thread needs a clear line';
  else if (exposureAt(x, y) > WEAVE.maxExposure) reason = 'Too bright: a weave only lands in shade';
  return { x, y, ok: !reason, reason, castsDouble: !reason && exposureAt(p.x, p.y) >= LIT_THRESHOLD };
}

/** Step through: move the weaver, spend a thread. Returns the fx event for the renderer. */
export function performWeave(m, plan) {
  const p = m.player;
  const fx = { type: 'weave', fromX: p.x, fromY: p.y, x: plan.x, y: plan.y };
  // Light leaves a silent afterimage at the takeoff point. Only one can burn at a time.
  if (plan.castsDouble) m.weave.double = { x: p.x, y: p.y, facing: p.facing, pace: 'still', life: 4, fooled: [] };
  p.x = plan.x;
  p.y = plan.y;
  p.vx = 0;
  p.vy = 0;
  p.hidden = false;
  m.weave.threads--;
  m.weave.spin = 0;
  return fx;
}

/** Re-spin threads while resting in deep shade. Returns true when a thread was restored. */
export function updateWeave(weave, exposure, dt) {
  if (weave.double && (weave.double.life -= dt) <= 0) weave.double = null;
  if (weave.threads >= weave.max || exposure >= WEAVE.restShade) return false;
  weave.spin += dt;
  if (weave.spin < WEAVE.spinTime) return false;
  weave.spin = 0;
  weave.threads++;
  return true;
}

function clearFloor(map, x, y) {
  const r = PLAYER_RADIUS - 1;
  for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
    const c = cellAt(map, Math.floor((x + ox) / TILE), Math.floor((y + oy) / TILE));
    if (!c || c.solid) return false;
  }
  return true;
}
