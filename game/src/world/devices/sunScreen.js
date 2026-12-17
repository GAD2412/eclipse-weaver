// Bronze sun-screens: tall panels on a pivot. Turning one swings its occluder segment, so the shadow
// it casts moves across the floor and guards lose (or gain) sight lines. The gears grind while it turns.
import { TILE } from '../tilemap.js';

const TURN_SPEED = 2.4; // radians per second
const GRIND_INTERVAL = 0.22; // seconds between grind sound pulses while turning
export const GRIND_LOUDNESS = 175; // hearing radius in pixels of one grind pulse

export function createSunScreen(def, index) {
  const angles = def.angles.map((d) => (d * Math.PI) / 180);
  const start = def.start ?? 0;
  return {
    id: `screen-${index}`,
    type: 'sunScreen',
    x: def.x * TILE,
    y: def.y * TILE,
    length: (def.length ?? 3) * TILE,
    angles,
    index: start,
    angle: angles[start],
    target: angles[start],
    grindTimer: 0,
    turning: false,
  };
}

/** Start turning to the next preset angle; returns false while it is already moving. */
export function turnSunScreen(screen) {
  if (screen.turning) return false;
  screen.index = (screen.index + 1) % screen.angles.length;
  screen.target = screen.angles[screen.index];
  screen.turning = true;
  screen.grindTimer = 0;
  return true;
}

/** Advance the turn; calls emitGrind(x, y) for each grind pulse. Returns true when the segment moved. */
export function updateSunScreen(screen, dt, emitGrind) {
  if (!screen.turning) return false;
  let d = screen.target - screen.angle;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  const step = TURN_SPEED * dt;
  if (Math.abs(d) <= step) {
    screen.angle = screen.target;
    screen.turning = false;
  } else {
    screen.angle += Math.sign(d) * step;
  }
  screen.grindTimer -= dt;
  if (screen.grindTimer <= 0) {
    screen.grindTimer = GRIND_INTERVAL;
    emitGrind(screen.x, screen.y);
  }
  return true;
}

export function sunScreenSegment(screen) {
  return {
    ax: screen.x,
    ay: screen.y,
    bx: screen.x + Math.cos(screen.angle) * screen.length,
    by: screen.y + Math.sin(screen.angle) * screen.length,
    kind: 'screen',
  };
}

/** Where the player must stand to work the gears: the pivot hub. */
export function sunScreenHandle(screen) {
  return { x: screen.x, y: screen.y };
}
