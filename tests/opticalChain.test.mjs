// The optical chain and palace gates, through the real simulation step: a mirror beam on a brass
// eye opens its gate (grinding, so guards hear it); a closed gate stops feet and guard paths alike;
// a gate never closes on someone in the doorway; a pass latches its gate; a lever re-routes a guard.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMissionState, stepSimulation, exposureAt } from '../game/src/core/simulation.js';
import { findPath } from '../game/src/navigation/astar.js';
import { TILE } from '../game/src/world/tilemap.js';

// West hall and east hall, joined only by a two-tile doorway at column 9 with a gate across it.
const MAP = [
  '####################',
  '#..................#',
  '#..................#',
  '#P.......#.........#',
  '#........#.........#',
  '#........#.......X.#',
  '####################',
];

const hall = (opens, extra = {}) => ({
  id: 'gatehall', name: 'Gate hall', palette: 'gate', map: MAP,
  lights: [],
  mirrors: [{ x: 2.5, y: 5.5, angles: [0, 315], start: 0 }],
  receivers: [{ x: 6.5, y: 1.5 }],
  levers: [{ x: 8.5, y: 3.5, label: 'gate lever' }],
  gates: [{ ax: 9.5, ay: 1, bx: 9.5, by: 3, opens }],
  guards: [],
  tools: {},
  ...extra,
});

const at = (tx, ty) => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });

function run(level) {
  const m = createMissionState(level, 2);
  const fx = [];
  const step = (input = {}, n = 1) => {
    for (let i = 0; i < n; i++) {
      stepSimulation(m, { mx: 0, my: 0, sneak: false, sprint: false, ...input }, 1 / 60);
      fx.push(...m.fx);
      m.fx = [];
    }
  };
  return { m, fx, step };
}

const pathAcross = (m) => findPath(m.nav, at(4, 2).x, at(4, 2).y, at(15, 2).x, at(15, 2).y);

test('a mirror beam on the brass eye opens the gate, grinding, and the way opens to feet and guards', () => {
  const { m, fx, step } = run(hall('receiver:0'));
  Object.assign(m.player, at(8, 1));
  step({ mx: 1 }, 90);
  assert.ok(m.player.x < 9.5 * TILE, 'a shut gate stops the weaver');
  assert.equal(pathAcross(m), null, 'and a guard cannot path through it');
  assert.ok(exposureAt(m, at(6, 1).x, at(6, 1).y) < 0.1, 'the eye sits in the dark');

  Object.assign(m.player, at(2, 4));
  step({ interact: true });
  step({}, 60 * 2.5);
  assert.equal(m.receivers[0].lit, true);
  assert.ok(exposureAt(m, at(6, 1).x, at(6, 1).y) > 0.5, 'the same beam that keys the eye lights the floor');
  assert.ok(fx.some((f) => f.type === 'receiverLit'));
  assert.ok(fx.some((f) => f.type === 'gateOpening'));
  assert.ok(fx.some((f) => f.type === 'sound' && f.kind === 'gate'), 'the gate grinds as it moves');
  assert.equal(m.gates[0].open, 1);
  assert.ok(pathAcross(m), 'guards can path through the open gate');

  Object.assign(m.player, at(8, 1));
  step({ mx: 1 }, 60);
  assert.ok(m.player.x > 10 * TILE, 'the weaver walks through');
});

test('turning the beam away shuts the gate again, but never on someone in the doorway', () => {
  const { m, step } = run(hall('lever:0'));
  Object.assign(m.player, at(8, 3));
  step({ interact: true });
  step({}, 60 * 1.5);
  assert.equal(m.gates[0].open, 1);
  Object.assign(m.player, { x: 9.5 * TILE, y: 2.6 * TILE }); // in the doorway, within reach of the lever
  step({ interact: true });
  step({}, 60 * 2);
  assert.equal(m.levers[0].on, false);
  assert.equal(m.gates[0].open, 1, 'held open while the weaver stands in it');
  Object.assign(m.player, at(4, 2));
  step({}, 60 * 2);
  assert.equal(m.gates[0].open, 0, 'shut once the doorway is clear');
});

test('a staff pass opens its gate as you walk up, and keeps it open', () => {
  const { m, fx, step } = run(hall('pass', { items: [{ x: 3, y: 2, kind: 'pass' }] }));
  Object.assign(m.player, at(8, 1));
  step({}, 60);
  assert.equal(m.gates[0].open, 0, 'no pass, no entry');
  Object.assign(m.player, at(3, 2));
  step();
  assert.ok(fx.some((f) => f.type === 'item' && f.kind === 'pass'));
  Object.assign(m.player, at(8, 1));
  step({}, 60 * 1.5);
  assert.equal(m.gates[0].open, 1);
  Object.assign(m.player, at(3, 5));
  step({}, 60 * 2);
  assert.equal(m.gates[0].open, 1, 'latched for good');
});

test('the watch lever sends its guard on a new round, and back again when reset', () => {
  const level = hall('lever:0', {
    guards: [{ name: 'Rook', kind: 'warden', route: [[15, 2, 1], [17, 2, 1]] }],
    levers: [{ x: 8.5, y: 3.5, label: 'watch lever', reroute: { guard: 'Rook', route: [[15, 5, 1], [17, 5, 1]] } }],
  });
  const { m, step } = run(level);
  const rook = m.guards[0];
  const first = rook.route[0];
  Object.assign(m.player, at(8, 3));
  step({ interact: true });
  assert.equal(rook.route[0].y, at(15, 5).y);
  step({}, 10);
  step({ interact: true });
  assert.equal(rook.route[0], first);
});

test('the crown seals the north crossing, a live beam opens the middle one', async () => {
  const { default: gardens } = await import('../game/src/missions/levels/08-hangingGardens.js');
  const { createMissionState, stepSimulation } = await import('../game/src/core/simulation.js');
  const m = createMissionState(gardens);
  const [sun, north] = m.gates;
  assert.equal(north.open, 1);
  assert.equal(sun.open, 0);
  const advance = () => stepSimulation(m, { mx: 0, my: 0 }, 1 / 60);
  const crown = m.objectives.items[0];
  Object.assign(m.player, { x: crown.x, y: crown.y });
  advance();
  assert.ok(crown.taken);
  Object.assign(m.player, { x: m.mirrors[0].x, y: m.mirrors[0].y });
  stepSimulation(m, { mx: 0, my: 0, interact: true }, 1 / 60);
  for (let i = 0; i < 140; i++) advance();
  assert.equal(north.open, 0);
  assert.equal(sun.open, 1);
  assert.equal(m.nav.blocked[5 * 32 + 22], 1);
  assert.equal(m.nav.blocked[10 * 32 + 22], 0);
});
