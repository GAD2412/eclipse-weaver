// A guard's body: position, facing, the path it is walking, and its speech bubble.
// Decisions live in ai/guardBrain.js; this file only moves and turns the body.
import { TILE } from '../world/tilemap.js';
import { GUARD_KINDS } from '../ai/guardKinds.js';

const TURN_RATE = 3.2; // radians per second

/** A round of [tileX, tileY, waitSeconds, lookDegrees] stops, in world pixels. */
export function guardRoute(stops) {
  return stops.map(([tx, ty, wait = 0, look = null]) => ({
    x: (tx + 0.5) * TILE,
    y: (ty + 0.5) * TILE,
    wait,
    look: look == null ? null : (look * Math.PI) / 180,
  }));
}

export function createGuard(def, index) {
  const kind = GUARD_KINDS[def.kind ?? 'warden'];
  const route = guardRoute(def.route ?? []);
  const post = def.post ? { x: (def.post[0] + 0.5) * TILE, y: (def.post[1] + 0.5) * TILE, from: (def.post[2] * Math.PI) / 180, to: (def.post[3] * Math.PI) / 180, period: def.post[4] ?? 6 } : null;
  const home = post ?? route[0];
  return {
    id: `guard-${index}`,
    name: def.name,
    kind: def.kind ?? 'warden',
    def: kind,
    x: home.x,
    y: home.y,
    dir: post ? post.from : (def.dir ?? 0) * (Math.PI / 180),
    route,
    routeIndex: 0,
    post,
    path: null,
    pathIndex: 0,
    pathGoal: null,
    state: 'patrol',
    stateTime: 0,
    waitTimer: 0,
    suspicion: 0,
    peak: 0,
    target: null,
    lastSeen: null,
    searchPoints: [],
    lookTimer: 0,
    bubble: null,
    stepTimer: 0,
    moving: false,
    repathTimer: 0,
    dazzle: 0, // seconds left blinded by a mirror beam
    everDazzled: false,
    shading: 0, // seconds left shading his eyes after a dazzle
  };
}

/** Turn toward an angle at the guard's turn rate. */
export function turnToward(guard, angle, dt) {
  let d = angle - guard.dir;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  const step = TURN_RATE * dt;
  guard.dir += Math.abs(d) <= step ? d : Math.sign(d) * step;
}

/** Walk along guard.path at `speed`; returns true once the last point is reached. */
export function followPath(guard, speed, dt) {
  if (!guard.path || guard.pathIndex >= guard.path.length) {
    guard.moving = false;
    return true;
  }
  const p = guard.path[guard.pathIndex];
  const dx = p.x - guard.x;
  const dy = p.y - guard.y;
  const d = Math.hypot(dx, dy);
  const step = speed * dt;
  turnToward(guard, Math.atan2(dy, dx), dt * 1.6);
  if (d <= step) {
    guard.x = p.x;
    guard.y = p.y;
    guard.pathIndex++;
  } else {
    guard.x += (dx / d) * step;
    guard.y += (dy / d) * step;
  }
  guard.moving = true;
  return guard.pathIndex >= guard.path.length;
}

export function say(guard, text, seconds = 2.4) {
  guard.bubble = { text, time: seconds };
}
