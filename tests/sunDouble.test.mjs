import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMissionState, stepSimulation } from '../game/src/core/simulation.js';
import { forecastWeave } from '../game/src/abilities/shadowForecast.js';

const still = { mx: 0, my: 0, sneak: true };
const jump = { ...still, weave: true, weaveX: 144, weaveY: 176 };
const tick = (m, input = still) => stepSimulation(m, input, 1 / 60);
function courtyard(kind = 'warden', barrier = '.') {
  return createMissionState({
    map: ['##########', '#........#', '#...P.' + barrier + '..#', '#........#', '#........#', '#........#', '##########'],
    lights: [{ kind: 'lamp', x: 4.5, y: 2.5, radius: 2, intensity: 1 }],
    guards: [{ kind, name: 'A', post: [7, 2, 180, 180, 5] }],
  });
}

test('weave from a lamp draws the guard to the origin once, then the double burns out', () => {
  const m = courtyard();
  tick(m, jump);
  const g = m.guards[0];
  assert.equal(g.state, 'investigate');
  assert.deepEqual(g.target, { x: 144, y: 80, double: true });
  assert.equal(m.player.y, 176);
  for (let i = 0; i < 241; i++) tick(m);
  assert.equal(m.weave.double, null);
  assert.equal(m.stats.diversions, 1);
  assert.equal(g.state, 'search');
});

test('a wall, blindness and a listener each defeat the silent lure', () => {
  const blind = courtyard();
  blind.guards[0].dazzle = 2;
  for (const m of [courtyard('listener'), courtyard('warden', '#'), blind]) {
    tick(m, jump);
    assert.ok(m.weave.double);
    assert.equal(m.stats.diversions, 0);
  }
});

test('shade and failed jumps leave no double, and a clear sighting beats a fake', () => {
  const shade = courtyard();
  shade.lamps.length = 0;
  tick(shade, jump);
  assert.equal(shade.weave.double, null);
  const failed = courtyard();
  tick(failed, { ...jump, weaveY: 86 });
  assert.equal(failed.weave.double, null);
  const close = courtyard();
  tick(close, { ...jump, weaveX: 218, weaveY: 80 });
  assert.ok(close.weave.double);
  assert.equal(close.stats.diversions, 0);
  assert.ok(close.guards[0].seesPlayer);
});

test('forecast copies search randomness and predicts the diversion and position through search', () => {
  const m = courtyard();
  m.rng();
  const f = forecastWeave(m, jump.weaveX, jump.weaveY);
  assert.deepEqual(f.lured, ['guard-0']);
  assert.equal(m.weave.double, null);
  tick(m, jump);
  for (let i = 0; i < 180; i++) tick(m);
  const end = f.trails[0].at(-1);
  assert.equal(m.guards[0].x, end.x);
  assert.equal(m.guards[0].y, end.y);
  assert.deepEqual(m.weave.double.fooled, f.lured);
});

test('stand and weave risks match separate live runs, with no cost to preview', () => {
  const m = courtyard('sentinel');
  const f = forecastWeave(m, jump.weaveX, jump.weaveY);
  assert.equal(m.weave.threads, 2);
  assert.equal(m.time, 0);
  for (const [action, expected] of [[still, f.stayPeak], [jump, f.peak]]) {
    const run = courtyard('sentinel');
    tick(run, action);
    let peak = run.guards[0].suspicion;
    for (let i = 0; i < 180; i++) {
      tick(run);
      peak = Math.max(peak, run.guards[0].suspicion);
    }
    assert.equal(peak, expected);
  }
  assert.ok(f.stayPeak > f.peak);
});
