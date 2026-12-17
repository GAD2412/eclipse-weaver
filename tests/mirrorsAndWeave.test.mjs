// The two shadow-weaver tricks added with the Heliograph Terrace, on its real level data:
// a tilted mirror throws its beam down the terrace, lights the floor and dazzles Gnomon (blind,
// then shading his eyes), and the shadow weave lands only in reachable shade and re-spins in it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN } from '../game/src/missions/campaign.js';
import { createMissionState, stepSimulation, exposureAt } from '../game/src/core/simulation.js';
import { evaluateGuardVision, viewCone } from '../game/src/perception/vision.js';
import { turnSunScreen } from '../game/src/world/devices/sunScreen.js';
import { BEAM } from '../game/src/world/devices/heliostat.js';
import { planWeave, WEAVE } from '../game/src/abilities/shadowWeave.js';
import { TILE } from '../game/src/world/tilemap.js';

const terrace = CAMPAIGN.find((l) => l.id === 'heliograph-terrace');
const idle = { mx: 0, my: 0, sneak: true, sprint: false };
const run = (m, n, input = idle) => {
  for (let i = 0; i < n; i++) stepSimulation(m, input, 1 / 60);
};
const at = (tx, ty) => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });

test('the terrace mirror, tilted, throws its beam onto Gnomon and lights the floor it crosses', () => {
  const m = createMissionState(terrace, 1);
  const mirror = m.mirrors[1];
  const lane = at(24, 12);
  const before = Math.hypot(m.beams[1].bx - m.beams[1].ax, m.beams[1].by - m.beams[1].ay);
  const litBefore = exposureAt(m, lane.x - 60, lane.y);
  turnSunScreen(mirror);
  run(m, 60);
  const beam = m.beams[1];
  const after = Math.hypot(beam.bx - beam.ax, beam.by - beam.ay);
  assert.ok(before < 2 * TILE, `beam starts short, into the wall (${before})`);
  assert.ok(after > 7 * TILE, `beam reaches down the terrace (${after})`);
  assert.ok(beam.bx <= 31 * TILE, 'beam stops at the east wall');
  assert.ok(exposureAt(m, lane.x - 60, lane.y) > litBefore + 0.5, 'floor in the beam is lit');
});

test('a dazzled guard is blind, then shades his eyes and cannot be dazzled again at once', () => {
  const m = createMissionState(terrace, 1);
  const gnomon = m.guards.find((g) => g.name === 'Gnomon');
  turnSunScreen(m.mirrors[1]);
  let dazzled = false;
  for (let i = 0; i < 120 && !dazzled; i++) {
    run(m, 1);
    dazzled = gnomon.dazzle > 0;
  }
  assert.ok(dazzled, 'Gnomon dazzled once the beam reaches his post');
  assert.ok(m.stats.dazzles >= 1);
  const player = { x: gnomon.x - 3 * TILE, y: gnomon.y, pace: 'walk', hidden: false };
  assert.equal(evaluateGuardVision(gnomon, player, m.occluders.all, 1).visible, false, 'sees nothing while dazzled');
  assert.ok(viewCone(gnomon).range < gnomon.def.sightRange * 0.2, 'his cone shrinks');
  run(m, Math.ceil(BEAM.dazzleTime * 60) + 2);
  assert.equal(gnomon.dazzle <= 0, true, 'the glare wears off');
  assert.ok(gnomon.shading > 0, 'then he shades his eyes');
  run(m, 60);
  assert.ok(gnomon.dazzle <= 0, 'not dazzled again while shading');
  assert.equal(evaluateGuardVision(gnomon, player, m.occluders.all, 1).visible, true, 'and he can see again');
});

test('the shadow weave lands in reachable shade and spends a thread', () => {
  const m = createMissionState(terrace, 1);
  const from = { x: m.player.x, y: m.player.y };
  const target = at(7, 18);
  stepSimulation(m, { ...idle, weave: true, weaveX: target.x, weaveY: target.y }, 1 / 60);
  assert.ok(Math.hypot(m.player.x - target.x, m.player.y - target.y) < 2, 'weaver is at the target');
  assert.ok(Math.hypot(m.player.x - from.x, m.player.y - from.y) > 3 * TILE);
  assert.equal(m.weave.threads, m.weave.max - 1);
  assert.equal(m.stats.weaves, 1);
});

test('the weave refuses light, walls, and an empty spool', () => {
  const m = createMissionState(terrace, 1);
  const exp = (x, y) => exposureAt(m, x, y);
  m.player.x = at(11, 17).x;
  m.player.y = at(11, 17).y;
  const lit = planWeave(m, at(14, 17).x, at(14, 17).y, exp);
  assert.equal(lit.ok, false);
  assert.match(lit.reason, /bright/i);
  m.player.x = at(5, 17).x;
  m.player.y = at(5, 17).y;
  const wall = planWeave(m, at(5, 12).x, at(5, 12).y, exp);
  assert.equal(wall.ok, false);
  assert.match(wall.reason, /blocked/i);
  assert.ok(Math.hypot(wall.x - m.player.x, wall.y - m.player.y) <= WEAVE.range + 0.01, 'reach is capped');
  m.weave.threads = 0;
  assert.match(planWeave(m, at(7, 18).x, at(7, 18).y, exp).reason, /no threads/i);
});

test('spent threads re-spin only while resting in deep shade', () => {
  const m = createMissionState(terrace, 1);
  m.weave.threads = 0;
  run(m, Math.ceil(WEAVE.spinTime * 60) + 5);
  assert.equal(m.weave.threads, 1, 'one thread back after resting in the undercroft');
  const lit = createMissionState(terrace, 1);
  lit.weave.threads = 0;
  lit.player.x = at(15, 17).x;
  lit.player.y = at(13, 17).y;
  run(lit, Math.ceil(WEAVE.spinTime * 60) + 5);
  assert.equal(lit.weave.threads, 0, 'none while standing in lamplight');
});
