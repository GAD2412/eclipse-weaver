// The stolen sun, through the real simulation step: a lifted core burns in the weaver's hands,
// its plinth lamps die, the vault bell rings at the plinth a moment later, wrapping the core dims
// it but slows you and stops the weave, and an unwrapped sun is seen from beyond a cone's reach.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMissionState, stepSimulation, exposureAt } from '../game/src/core/simulation.js';
import { evaluateGuardVision, viewCone } from '../game/src/perception/vision.js';
import { TILE } from '../game/src/world/tilemap.js';
import { updateSuspicion, SUSPICION } from '../game/src/perception/suspicion.js';

// A dark hall: the core sits under its own lamp at the east end; a warden near it faces west, away from the plinth.
const vault = () => ({
  id: 'vault', name: 'Vault', palette: 'gate',
  map: [
    '##########################',
    '#........................#',
    '#........................#',
    '#P......................K#',
    '#........................#',
    '#X.......................#',
    '##########################',
  ],
  lights: [{ kind: 'lamp', x: 24, y: 3.5, radius: 3, intensity: 1 }],
  guards: [{ name: 'Wren', kind: 'warden', post: [19, 1.5, 180, 180, 6] }],
  tools: {},
  weave: 2,
});

const at = (tx, ty) => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });

function liftCore() {
  const m = createMissionState(vault(), 3);
  Object.assign(m.player, at(23, 3));
  const fx = [];
  const step = (input = {}) => {
    stepSimulation(m, { mx: 0, my: 0, sneak: true, sprint: false, ...input }, 1 / 60);
    fx.push(...m.fx);
    m.fx = [];
  };
  for (let i = 0; i < 40 && !m.stats.cores; i++) step({ mx: 1 });
  return { m, fx, step };
}

test('the plinth lamp dies with the core and the weaver becomes the light', () => {
  const plain = createMissionState(vault(), 3);
  const dark = at(12, 3);
  assert.ok(exposureAt(plain, dark.x, dark.y) < 0.2, 'the middle of the hall is dark before the theft');
  const { m, fx, step } = liftCore();
  assert.equal(m.stats.cores, 1);
  assert.ok(fx.some((f) => f.type === 'lampsDie'));
  assert.ok(m.lamps[0].dead);
  step();
  Object.assign(m.player, dark);
  step();
  assert.ok(m.exposure > 0.8, `carrying the sun lights you (${m.exposure.toFixed(2)})`);
  step({ wrap: true });
  assert.ok(m.exposure < 0.3, `a wrapped core barely glows (${m.exposure.toFixed(2)})`);
});

test('a wrapped core forces a sneak and refuses the weave', () => {
  const { m, fx, step } = liftCore();
  const x0 = m.player.x;
  for (let i = 0; i < 30; i++) step({ mx: -1, sneak: false, sprint: true, wrap: true });
  assert.equal(m.player.pace, 'sneak');
  assert.ok(x0 - m.player.x < 60 * 0.5 + 2, 'wrapped, the weaver only creeps');
  step({ wrap: true, weave: true, weaveX: m.player.x - 120, weaveY: m.player.y });
  assert.equal(m.stats.weaves, 0);
  assert.ok(fx.some((f) => f.type === 'weaveFailed' && /Unwrap/.test(f.reason)));
});

test('the vault bell rings at the plinth after a delay and draws the guard there', () => {
  const { m, fx, step } = liftCore();
  const plinth = at(24, 3);
  assert.ok(!fx.some((f) => f.kind === 'bell'), 'not at once');
  for (let i = 0; i < 60 * 2.6; i++) step({ wrap: true });
  assert.ok(fx.some((f) => f.type === 'sound' && f.kind === 'bell'));
  const g = m.guards[0];
  assert.equal(g.state, 'investigate');
  assert.ok(Math.hypot(g.target.x - plinth.x, g.target.y - plinth.y) < TILE, 'the guard heads for the empty plinth');
});

test('an unwrapped sun is seen beyond the cone; wrapped, it is not', () => {
  const g = { x: 0, y: 0, dir: 0, state: 'patrol', dazzle: 0, def: { sightRange: 200, sightHalf: 0.6, sightGain: 1 } };
  const far = viewCone(g).range * 1.25;
  const player = { x: far, y: 0, pace: 'sneak', hidden: false, glowing: true };
  assert.equal(evaluateGuardVision(g, player, [], 1).visible, true);
  assert.equal(evaluateGuardVision(g, { ...player, glowing: false }, [], 1).visible, false);
});

test('a weave lands by the palace shade, not the light you carry, and you stay lit after it', () => {
  const { m, step } = liftCore();
  for (let i = 0; i < 60 * 3; i++) step({ mx: -1 });
  const threads = m.weave.threads;
  const from = m.player.x;
  step({ weave: true, weaveX: m.player.x - 120, weaveY: m.player.y });
  assert.equal(m.weave.threads, threads - 1, 'the dark hall is a legal landing even with the sun in hand');
  assert.ok(from - m.player.x > 60);
  step();
  assert.ok(m.exposure > 0.8, 'the sun still burns after the weave: guards see you by the usual rules');
});

test('threads re-spin while carrying only with the core wrapped in deep shade', () => {
  const { m, step } = liftCore();
  for (let i = 0; i < 60 * 3; i++) step({ mx: -1 });
  m.weave.threads = 0;
  for (let i = 0; i < 60 * 7; i++) step({ wrap: true });
  assert.equal(m.weave.threads, 1, 'wrapped in the dark hall, a thread re-spins');
  m.weave.threads = 0;
  m.weave.spin = 0;
  for (let i = 0; i < 60 * 7; i++) step();
  assert.equal(m.weave.threads, 0, 'an unwrapped sun is no place to rest');
});

test('a glow seen from afar draws a guard to look but never counts as a sighting', () => {
  const g = { x: 0, y: 0, dir: 0, state: 'patrol', suspicion: 0, def: { sightRange: 200, sightHalf: 0.6, sightGain: 1 } };
  const seen = evaluateGuardVision({ ...g, dazzle: 0 }, { x: 260, y: 0, pace: 'walk', hidden: false, glowing: true }, [], 1);
  assert.equal(seen.clear, false);
  for (let i = 0; i < 600; i++) updateSuspicion(g, seen, 1 / 60);
  assert.ok(g.suspicion < SUSPICION.spottedAt);
  assert.ok(g.suspicion >= SUSPICION.investigateAt);
});
