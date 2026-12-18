// Every campaign level must be well formed and winnable on foot: rectangular map, one start, at
// least one core and exit, every core, relic and exit reachable from the start, every guard
// standing and patrolling on walkable floor, and every light, screen and label inside the map.
import { updateNavForScreens } from '../game/src/navigation/navGrid.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN } from '../game/src/missions/campaign.js';
import { createMissionState, allLights } from '../game/src/core/simulation.js';
import { computeLightExposure, LIT_THRESHOLD } from '../game/src/lighting/lightField.js';
import { findPath } from '../game/src/navigation/astar.js';
import { isWalkableTile } from '../game/src/navigation/navGrid.js';
import { GUARD_KINDS } from '../game/src/ai/guardKinds.js';
import { TILE } from '../game/src/world/tilemap.js';

test('campaign has seven missions with unique ids', () => {
  assert.equal(CAMPAIGN.length, 7);
  assert.equal(new Set(CAMPAIGN.map((l) => l.id)).size, CAMPAIGN.length);
});

for (const level of CAMPAIGN) {
  test(`${level.id}: map shape and markers`, () => {
    const w = level.map[0].length;
    level.map.forEach((row, i) => assert.equal(row.length, w, `row ${i} length`));
    assert.equal(level.map.length, 22);
    assert.equal(w, 32);
    const all = level.map.join('');
    assert.equal(all.split('P').length - 1, 1, 'exactly one start');
    assert.ok(all.includes('K') || level.items?.length, 'has a prize: a light-core or a chapter item');
    assert.ok(all.includes('X'), 'has an exit');
    for (const k of ['name', 'district', 'objective', 'teaches', 'brief', 'palette', 'par']) assert.ok(level[k], `has ${k}`);
  });

  test(`${level.id}: everything reachable from the start`, () => {
    const m = createMissionState(level, 1);
    const s = m.player;
    // Keys first: every pass, lever and sun-eye can be reached with all gates still shut.
    for (const k of [...m.objectives.items.filter((it) => it.kind === 'pass'), ...m.levers]) {
      assert.ok(findPath(m.nav, s.x, s.y, k.x, k.y)?.length, `key at (${k.x / TILE}, ${k.y / TILE}) reachable with gates shut`);
    }
    for (const g of m.gates) g.open = 1;
    updateNavForScreens(m.nav, m.screens, m.gates);
    const goals = [...m.objectives.cores, ...m.objectives.items, ...m.objectives.relics, ...m.objectives.exits, ...m.mirrors];
    for (const g of goals) {
      const path = findPath(m.nav, s.x, s.y, g.x, g.y);
      assert.ok(path && path.length, `path to (${g.x / TILE}, ${g.y / TILE})`);
    }
  });

  test(`${level.id}: guards stand and patrol on floor`, () => {
    const m = createMissionState(level, 1);
    assert.ok(m.guards.length >= 3, 'at least three guards');
    for (const g of m.guards) {
      assert.ok(GUARD_KINDS[g.kind], `${g.name} kind`);
      const pts = g.post ? [g.post] : g.route;
      assert.ok(pts.length, `${g.name} has a route or post`);
      for (const p of pts) assert.ok(isWalkableTile(m.nav, Math.floor(p.x / TILE), Math.floor(p.y / TILE)), `${g.name} point (${p.x / TILE}, ${p.y / TILE})`);
    }
  });

  test(`${level.id}: guards do not start in view of the weaver`, () => {
    const m = createMissionState(level, 1);
    for (const g of m.guards) assert.ok(Math.hypot(g.x - m.player.x, g.y - m.player.y) > 6 * TILE, `${g.name} too close to start`);
  });

  test(`${level.id}: the weaver starts in shade`, () => {
    const m = createMissionState(level, 1);
    assert.ok(computeLightExposure(m.player.x, m.player.y, allLights(m), m.occluders.all) < LIT_THRESHOLD);
  });

  test(`${level.id}: devices and labels inside the map`, () => {
    const inside = (x, y) => x >= 0 && y >= 0 && x <= 32 && y <= 22;
    for (const l of level.lights ?? []) assert.ok(inside(l.x, l.y), 'light inside');
    for (const sc of level.screens ?? []) assert.ok(inside(sc.x, sc.y), 'screen inside');
    for (const mi of level.mirrors ?? []) assert.ok(inside(mi.x, mi.y), 'mirror inside');
    for (const r of level.rooms ?? []) assert.ok(inside(r.x, r.y), 'room label inside');
  });
}

test('every mission has a headline, and the campaign facts strip counts what the levels hold', async () => {
  const { CAMPAIGN_FACTS } = await import('../game/src/ui/headline.js');
  for (const level of CAMPAIGN) assert.ok(level.hook && level.hook.length <= 80, level.id);
  const guards = CAMPAIGN.reduce((n, l) => n + l.guards.length, 0);
  assert.match(CAMPAIGN_FACTS, new RegExp(`^${CAMPAIGN.length} HEISTS · ${guards} GUARDS OF 4 KINDS`));
});
