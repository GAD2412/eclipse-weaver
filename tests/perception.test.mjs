// Vision, light and hearing rules that make stealth readable: shade slows detection, sentinels
// need light, close range always sees, walls muffle sound and machines mask footsteps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateGuardVision } from '../game/src/perception/vision.js';
import { computeLightExposure, LIT_THRESHOLD } from '../game/src/lighting/lightField.js';
import { createSoundEvent, propagateSoundEvent } from '../game/src/perception/hearing.js';
import { updateSuspicion } from '../game/src/perception/suspicion.js';
import { createGuard } from '../game/src/entities/guard.js';
import { createSunLamp } from '../game/src/world/devices/sunLamp.js';

const guardAt = (kind, x, y, dir = 0) => Object.assign(createGuard({ name: 'T', kind, route: [[0, 0]] }, 0), { x, y, dir });
const player = (x, y, pace = 'walk') => ({ x, y, pace, hidden: false });

test('a lit weaver is noticed much faster than one in shade', () => {
  const g = guardAt('warden', 0, 0);
  const lit = evaluateGuardVision(g, player(150, 0), [], 1);
  const dark = evaluateGuardVision(g, player(150, 0), [], 0.05);
  assert.ok(lit.visible && dark.visible);
  assert.ok(lit.rate > dark.rate * 4, `${lit.rate} vs ${dark.rate}`);
});

test('outside the cone, or behind a wall, the weaver is not seen', () => {
  const g = guardAt('warden', 0, 0);
  assert.equal(evaluateGuardVision(g, player(-150, 0), [], 1).visible, false);
  const wall = { ax: 75, ay: -50, bx: 75, by: 50 };
  assert.equal(evaluateGuardVision(g, player(150, 0), [wall], 1).visible, false);
});

test('a sentinel sees nothing in shade, but anything lit within its long gaze', () => {
  const s = guardAt('sentinel', 0, 0);
  assert.equal(evaluateGuardVision(s, player(250, 0), [], 0.1).visible, false);
  assert.equal(evaluateGuardVision(s, player(250, 0), [], 0.9).visible, true);
});

test('up close, shade does not save you', () => {
  const s = guardAt('sentinel', 0, 0);
  assert.equal(evaluateGuardVision(s, player(40, 0), [], 0).visible, true);
});

test('a hidden weaver is invisible to a guard on rounds', () => {
  const g = guardAt('warden', 0, 0);
  assert.equal(evaluateGuardVision(g, { ...player(60, 0), hidden: true }, [], 1).visible, false);
});

test('light exposure: full under a lamp, ambient behind a wall from it', () => {
  const lamp = createSunLamp({ x: 2, y: 2, radius: 5 }, 0);
  const wall = { ax: 100, ay: 0, bx: 100, by: 200 };
  assert.ok(computeLightExposure(64, 64, [lamp], [wall]) >= LIT_THRESHOLD);
  assert.ok(computeLightExposure(140, 64, [lamp], [wall]) < LIT_THRESHOLD);
});

test('walls muffle sound, and machine hum masks footsteps but not a pebble', () => {
  const g = guardAt('warden', 100, 0);
  const step = createSoundEvent(0, 0, 120, 'footstep');
  assert.equal(propagateSoundEvent(step, [g], [], []).length, 1);
  const wall = { ax: 50, ay: -50, bx: 50, by: 50 };
  assert.equal(propagateSoundEvent(step, [g], [wall], []).length, 0, 'muffled by a wall');
  const machine = [{ x: 10, y: 0 }];
  assert.equal(propagateSoundEvent(step, [g], [], machine).length, 0, 'masked by the hum');
  const pebble = createSoundEvent(0, 0, 120, 'pebble');
  assert.equal(propagateSoundEvent(pebble, [g], [], machine).length, 1, 'a pebble still carries');
});

test('a Bell-Listener hears twice as far as a warden', () => {
  const w = guardAt('warden', 200, 0);
  const l = guardAt('listener', 200, 0);
  const step = createSoundEvent(0, 0, 150, 'footstep');
  const heard = propagateSoundEvent(step, [w, l], [], []);
  assert.deepEqual(heard.map((h) => h.guard), [l]);
});

test('suspicion fills while seen, reports spotted once, and a drained peak counts as a near miss', () => {
  const g = guardAt('warden', 0, 0);
  let spotted = 0;
  for (let i = 0; i < 120; i++) if (updateSuspicion(g, { visible: true, rate: 1 }, 1 / 60) === 'spotted') spotted++;
  assert.equal(spotted, 1);

  const h = guardAt('warden', 0, 0);
  for (let i = 0; i < 40; i++) updateSuspicion(h, { visible: true, rate: 1 }, 1 / 60);
  assert.ok(h.suspicion > 0.6);
  let nearMiss = false;
  for (let i = 0; i < 60 * 6; i++) if (updateSuspicion(h, { visible: false }, 1 / 60) === 'nearMiss') nearMiss = true;
  assert.ok(nearMiss);
  assert.equal(h.suspicion, 0);
});
