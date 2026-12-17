// What the E key does where you stand: turn the nearest sun-screen, tilt a heliograph mirror, work
// a shutter, or slip behind an alcove curtain. The HUD prompt comes from the same lookup, so it never lies.
import { turnSunScreen, sunScreenHandle } from './devices/sunScreen.js';
import { toggleShutter, shutterHandle } from './devices/shutter.js';
import { canHide } from '../entities/player.js';

const REACH = 46;

export function findInteraction(m) {
  const p = m.player;
  let best = null;
  let bestD = REACH;
  for (const s of m.screens) {
    const h = sunScreenHandle(s);
    const d = Math.hypot(h.x - p.x, h.y - p.y);
    if (d < bestD) {
      bestD = d;
      best = { kind: 'screen', device: s, text: s.turning ? 'Sun-screen turning...' : 'E · Turn sun-screen (gears grind: loud)' };
    }
  }
  for (const s of m.mirrors ?? []) {
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d < bestD) {
      bestD = d;
      best = { kind: 'mirror', device: s, text: s.turning ? 'Mirror tilting...' : 'E · Tilt the mirror: swing its sunbeam (gears grind)' };
    }
  }
  for (const s of m.shutters) {
    const h = shutterHandle(s);
    const d = Math.hypot(h.x - p.x, h.y - p.y);
    if (d < bestD) {
      bestD = d;
      best = { kind: 'shutter', device: s, text: s.wantClosed ? 'E · Open shutter (rattles)' : 'E · Close shutter: cut the light (rattles)' };
    }
  }
  for (const l of m.levers ?? []) {
    const d = Math.hypot(l.x - p.x, l.y - p.y);
    if (d < bestD) {
      bestD = d;
      best = { kind: 'lever', device: l, text: `E · ${l.on ? 'Reset' : 'Throw'} the ${l.label} (clanks)` };
    }
  }
  if (!best && canHide(p, m.map)) best = { kind: 'hide', text: p.hidden ? 'E · Step out of the alcove' : 'E · Hide behind the curtain' };
  return best;
}

/** Perform the interaction; returns a short event name for feedback, or null. */
export function performInteraction(m, action) {
  if (!action) return null;
  if (action.kind === 'screen') return turnSunScreen(action.device) ? 'screenTurned' : null;
  if (action.kind === 'mirror') return turnSunScreen(action.device) ? 'mirrorTurned' : null;
  if (action.kind === 'shutter') {
    toggleShutter(action.device);
    return 'shutterMoved';
  }
  if (action.kind === 'lever') {
    action.device.on = !action.device.on;
    return 'leverThrown';
  }
  if (action.kind === 'hide') {
    m.player.hidden = !m.player.hidden;
    m.player.vx = 0;
    m.player.vy = 0;
    return m.player.hidden ? 'hid' : 'unhid';
  }
  return null;
}
