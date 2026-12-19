import { test } from 'node:test';
import assert from 'node:assert/strict';
import { patrolPath } from '../game/src/render/patrolRoutes.js';
import { parseTilemap } from '../game/src/world/tilemap.js';
import { createNavGrid, updateNavForScreens } from '../game/src/navigation/navGrid.js';
import { createMissionState } from '../game/src/core/simulation.js';
import { previewThrow, useTool, TOOLS } from '../game/src/tools/toolbelt.js';

test('drawn patrol routes detour around a closed gate and shorten when it opens', () => {
  const nav = createNavGrid(parseTilemap(['#######', '#.....#', '#.....#', '#.....#', '#######']));
  const g = { route: [{ x: 48, y: 80 }, { x: 176, y: 80 }] };
  updateNavForScreens(nav, [], [{ ax: 112, ay: 64, bx: 112, by: 96, open: 0 }]);
  const closed = patrolPath(g, nav);
  assert.ok(closed[0].length > 2);
  assert.equal(patrolPath(g, nav), closed);
  updateNavForScreens(nav, []);
  assert.deepEqual(patrolPath(g, nav)[0], g.route);
});

test('throw preview uses the real wall stop, hearing and available stock', () => {
  const m = createMissionState({
    map: ['############', '#P..#......#', '############'],
    guards: [{ name: 'Ear', kind: 'listener', route: [[2, 1]] }, { name: 'Far', kind: 'warden', route: [[9, 1]] }],
    tools: { pebble: 1, veil: 1 },
  });
  const aim = previewThrow(m, 270, 48);
  assert.deepEqual(aim.earshot, ['Ear']);
  assert.ok(aim.x < 128);
  useTool(m.tools, m.player, 270, 48, m.occluders.all);
  assert.equal(aim.x, m.tools.inFlight[0].flight.x1);
  assert.equal(previewThrow(m, 270, 48), null);
  m.tools.selected = 'veil';
  assert.equal(previewThrow(m, 270, 48).radius, TOOLS.veil.radius);
});
