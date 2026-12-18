// Shadow Forecast runs the world ahead on a copy: the live mission is untouched, patrolling guards
// leave trails, and a weave into a guard's face is forecast as seen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN } from '../game/src/missions/campaign.js';
import { createMissionState, stepSimulation } from '../game/src/core/simulation.js';
import { forecastWeave } from '../game/src/abilities/shadowForecast.js';

test('the forecast leaves the live mission alone and traces each patrol', () => {
  const m = createMissionState(CAMPAIGN[0], 1);
  const before = JSON.stringify(m.guards.map((g) => [g.x, g.y, g.suspicion]));
  const f = forecastWeave(m, m.player.x + 64, m.player.y);
  assert.equal(m.time, 0);
  assert.equal(JSON.stringify(m.guards.map((g) => [g.x, g.y, g.suspicion])), before);
  assert.equal(f.trails.length, m.guards.length);
  assert.ok(f.trails.some((t) => Math.hypot(t.at(-1).x - t[0].x, t.at(-1).y - t[0].y) > 32));
});

test('standing in front of a guard is forecast as seen', () => {
  const m = createMissionState(CAMPAIGN[0], 1);
  const g = m.guards[0];
  Object.assign(m.player, { x: g.x + Math.cos(g.dir) * 40, y: g.y + Math.sin(g.dir) * 40 });
  const f = forecastWeave(m, m.player.x, m.player.y);
  assert.ok(f.seenIn !== null && f.seenIn < 3);
});

test('the forecast matches what then happens when the weaver does as forecast', () => {
  const m = createMissionState(CAMPAIGN[0], 1);
  const x = m.player.x + 64;
  const y = m.player.y;
  const f = forecastWeave(m, x, y);
  const still = { mx: 0, my: 0, sneak: true, sprint: false, wrap: false, interact: false, selectTool: null, useTool: false, aimX: 0, aimY: 0, weave: false, weaveX: 0, weaveY: 0 };
  stepSimulation(m, { ...still, weave: true, weaveX: x, weaveY: y }, 1 / 60);
  for (let i = 1; i <= 180; i++) stepSimulation(m, still, 1 / 60);
  m.guards.forEach((g, k) => {
    const end = f.trails[k].at(-1);
    assert.ok(Math.hypot(g.x - end.x, g.y - end.y) < 1, `${g.name} ends where forecast`);
  });
});

test('the forecast names the guard that would notice', () => {
  const m = createMissionState(CAMPAIGN[0], 1);
  const g = m.guards[0];
  Object.assign(m.player, { x: g.x + Math.cos(g.dir) * 40, y: g.y + Math.sin(g.dir) * 40 });
  assert.equal(forecastWeave(m, m.player.x, m.player.y).by, 0);
});
