// Window shutters: slatted bronze blinds across a gap in a wall. Closing one slides an occluder
// across the gap, cutting a sun-lamp's beam (and any sight line) through it. Rattles when moved.
import { TILE } from '../tilemap.js';

const SLIDE_SPEED = 1.8; // fraction of the gap per second
export const RATTLE_LOUDNESS = 120;

export function createShutter(def, index) {
  return {
    id: `shutter-${index}`,
    type: 'shutter',
    ax: def.ax * TILE,
    ay: def.ay * TILE,
    bx: def.bx * TILE,
    by: def.by * TILE,
    closed: def.closed ? 1 : 0,
    wantClosed: !!def.closed,
  };
}

export function toggleShutter(shutter) {
  shutter.wantClosed = !shutter.wantClosed;
  return shutter.wantClosed;
}

/** Slide toward the wanted state; returns true when the occluder changed. */
export function updateShutter(shutter, dt) {
  const goal = shutter.wantClosed ? 1 : 0;
  if (shutter.closed === goal) return false;
  const step = SLIDE_SPEED * dt;
  shutter.closed = Math.abs(goal - shutter.closed) <= step ? goal : shutter.closed + Math.sign(goal - shutter.closed) * step;
  return true;
}

/** The covered part of the gap, or null while fully open. */
export function shutterSegment(shutter) {
  if (shutter.closed <= 0.02) return null;
  return {
    ax: shutter.ax,
    ay: shutter.ay,
    bx: shutter.ax + (shutter.bx - shutter.ax) * shutter.closed,
    by: shutter.ay + (shutter.by - shutter.ay) * shutter.closed,
    kind: 'shutter',
  };
}

export function shutterHandle(shutter) {
  return { x: (shutter.ax + shutter.bx) / 2, y: (shutter.ay + shutter.by) / 2 };
}
