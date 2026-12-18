// Shadow Forecast runs the world ahead on a copy: the live mission is untouched, patrolling guards
// leave trails, and a weave into a guard's face is forecast as seen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN } from '../game/src/missions/campaign.js';
import { createMissionState } from '../game/src/core/simulation.js';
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
