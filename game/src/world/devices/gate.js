// Palace security: bronze gates across a doorway, and what opens them. A gate answers to one key:
//   'pass'        a staff pass you carry (it opens as you walk up, and stays open),
//   'receiver:N'  a brass eye that opens the gate while a mirror's sunbeam rests on it,
//   'lever:N'     a wall lever thrown by hand,
//   'crown-present'  open until the crown leaves its plinth.
// A closed gate blocks feet, sight and light alike; it grinds while it moves (guards hear it), and it
// never closes on anyone standing in the doorway: it waits until the way is clear.
import { TILE } from '../tilemap.js';
import { distanceToBeam, BEAM } from './heliostat.js';
import { closestPointOnSegment } from '../../geometry/segments.js';

const SLIDE_SPEED = 0.8; // fraction of the doorway per second
export const GATE_LOUDNESS = 170;
const CLEARANCE = 20; // pixels: anyone this close to the gate line holds it open

export function createGate(def, index) {
  return {
    id: `gate-${index}`,
    ax: def.ax * TILE,
    ay: def.ay * TILE,
    bx: def.bx * TILE,
    by: def.by * TILE,
    opens: def.opens,
    open: def.opens === 'crown-present' ? 1 : 0,
    wantOpen: def.opens === 'crown-present',
    latched: false,
  };
}

export function createReceiver(def, index) {
  return { id: `receiver-${index}`, x: def.x * TILE, y: def.y * TILE, lit: false, everLit: false };
}

export function createLever(def, index) {
  return { id: `lever-${index}`, x: def.x * TILE, y: def.y * TILE, on: false, label: def.label ?? 'lever', reroute: def.reroute ?? null };
}

/** A receiver is lit while any mirror beam's core crosses its eye. */
export function updateReceivers(receivers, beams) {
  const changed = [];
  for (const r of receivers) {
    const lit = beams.some((b) => distanceToBeam(b, r.x, r.y) <= BEAM.halfWidth);
    if (lit !== r.lit) changed.push(r);
    r.lit = lit;
    if (lit) r.everLit = true;
  }
  return changed;
}

/** Whether the gate's key is turned right now. */
export function gateKeyed(gate, m) {
  const [kind, n] = gate.opens.split(':');
  if (kind === 'crown-present') return m.objectives.items.some(it => it.kind === 'crown' && !it.taken);
  if (kind === 'pass') return m.passes > 0 && Math.hypot(m.player.x - gateMid(gate).x, m.player.y - gateMid(gate).y) < 2.5 * TILE;
  if (kind === 'receiver') return !!m.receivers[+n]?.lit;
  if (kind === 'lever') return !!m.levers[+n]?.on;
  return false;
}

export function gateMid(gate) {
  return { x: (gate.ax + gate.bx) / 2, y: (gate.ay + gate.by) / 2 };
}

function doorwayOccupied(gate, bodies) {
  return bodies.some((b) => {
    const c = closestPointOnSegment(b.x, b.y, gate);
    return Math.hypot(b.x - c.x, b.y - c.y) < CLEARANCE;
  });
}

/**
 * Point the gate at its key and slide it. Returns 'started' when it begins to move (the grind
 * event), 'moved' while sliding, or null. A pass latches the gate open for good.
 */
export function updateGate(gate, keyed, bodies, dt) {
  if (keyed && gate.opens === 'pass') gate.latched = true;
  const want = keyed || gate.latched;
  let goal = want ? 1 : 0;
  if (!want && gate.open > 0 && doorwayOccupied(gate, bodies)) goal = gate.open; // never closes on anyone
  const started = want !== gate.wantOpen;
  gate.wantOpen = want;
  if (gate.open === goal) return started ? 'started' : null;
  const step = SLIDE_SPEED * dt;
  gate.open = Math.abs(goal - gate.open) <= step ? goal : gate.open + Math.sign(goal - gate.open) * step;
  return started ? 'started' : 'moved';
}

/** The closed part of the doorway (bars slide from b toward a as it opens), or null when open. */
export function gateSegment(gate) {
  if (gate.open >= 0.98) return null;
  const k = 1 - gate.open;
  return { ax: gate.ax, ay: gate.ay, bx: gate.ax + (gate.bx - gate.ax) * k, by: gate.ay + (gate.by - gate.ay) * k, kind: 'gate' };
}

/** Guards treat a gate that is mostly shut as a wall. */
export function gateBlocksPath(gate) {
  return gate.open < 0.7;
}
