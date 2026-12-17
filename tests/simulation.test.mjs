// Whole-mission behaviour on real level data: turning a sun-screen really moves the shade (and
// blocks the nav grid), guards react to sound and sight through their states, pathfinding goes
// around walls, and the simulation is deterministic for a given seed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN } from '../game/src/missions/campaign.js';
import { createMissionState, stepSimulation, allLights } from '../game/src/core/simulation.js';
import { computeLightExposure } from '../game/src/lighting/lightField.js';
import { turnSunScreen } from '../game/src/world/devices/sunScreen.js';
import { findPath } from '../game/src/navigation/astar.js';
import { createSoundEvent } from '../game/src/perception/hearing.js';
import { onGuardHeard } from '../game/src/ai/guardBrain.js';
import { TILE } from '../game/src/world/tilemap.js';

const idle = { mx: 0, my: 0, sneak: false, sprint: false };
const run = (m, n, input = idle) => {
  for (let i = 0; i < n; i++) stepSimulation(m, input, 1 / 60);
};

test('turning the north sun-screen in the Lantern Gate shades the path to the gallery', () => {
  const m = createMissionState(CAMPAIGN[0], 1);
  const x = 16.5 * TILE;
  const y = 6.5 * TILE;
  const before = computeLightExposure(x, y, allLights(m), m.occluders.all);
  turnSunScreen(m.screens[0]);
  run(m, 90);
  const after = computeLightExposure(x, y, allLights(m), m.occluders.all);
  assert.ok(before > 0.5, `lit before (${before})`);
  assert.ok(after < 0.3, `shaded after (${after})`);
  assert.ok(m.nav.version > 0, 'nav grid updated for the new screen position');
});

test('a guard who hears a pebble walks to investigate, then returns to rounds', () => {
  const m = createMissionState(CAMPAIGN[0], 1);
  const g = m.guards[0];
  const ctx = { nav: m.nav, rng: m.rng, time: 0, emit: () => {} };
  onGuardHeard(g, createSoundEvent(g.x + 60, g.y, 165, 'pebble', 'tool'), 0.8, ctx);
  assert.equal(g.state, 'investigate');
  const seen = new Set();
  for (let i = 0; i < 60 * 40; i++) {
    stepSimulation(m, idle, 1 / 60);
    seen.add(g.state);
  }
  assert.ok(seen.has('search'), 'searched the spot');
  assert.ok(seen.has('return') || g.state === 'patrol', 'went back to rounds');
});

test('standing lit in front of a guard ends in capture; the guard spots before it catches', () => {
  const m = createMissionState(CAMPAIGN[0], 1);
  const g = m.guards[0];
  m.player.x = g.x + 90;
  m.player.y = g.y;
  g.dir = 0;
  g.route = [{ x: g.x, y: g.y, wait: 99, look: 0 }];
  run(m, 60 * 10);
  assert.ok(m.stats.spotted >= 1);
  assert.equal(m.status, 'caught');
});

test('A* routes around walls between rooms', () => {
  const m = createMissionState(CAMPAIGN[0], 1);
  const path = findPath(m.nav, 3.5 * TILE, 18.5 * TILE, 28.5 * TILE, 2.5 * TILE);
  assert.ok(path.length > 2);
  const last = path[path.length - 1];
  assert.ok(Math.hypot(last.x - 28.5 * TILE, last.y - 2.5 * TILE) < TILE);
});

test('same seed, same inputs, same night', () => {
  const play = () => {
    const m = createMissionState(CAMPAIGN[1], 7);
    const input = { mx: 1, my: -1, sneak: true, sprint: false };
    run(m, 600, input);
    return JSON.stringify([m.player.x, m.player.y, m.guards.map((g) => [g.x, g.y, g.state, g.suspicion])]);
  };
  assert.equal(play(), play());
});

test('every mission runs a minute of simulation without errors', () => {
  for (const level of CAMPAIGN) {
    const m = createMissionState(level, 3);
    run(m, 3600, { mx: 0, my: -1, sneak: true, sprint: false });
    assert.ok(['playing', 'caught', 'extracted'].includes(m.status), level.id);
  }
});
