// The on-map readout under each guard says what his brain is doing, with times taken from the
// suspicion meter: how long until he raises the alarm while he sees you, how long until he calms.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guardIntent } from '../game/src/render/actorMarks.js';
import { SUSPICION } from '../game/src/perception/suspicion.js';

test('a guard who sees you counts down to the alarm at his sight rate', () => {
  assert.equal(guardIntent({ state: 'suspicious', suspicion: 0.4, seesPlayer: true, sightRate: 0.5 }), 'SEES YOU · ALARM IN 1.2s');
});

test('out of sight, an unsure guard counts down to calm at the meter decay', () => {
  const s = 0.4;
  assert.equal(guardIntent({ state: 'suspicious', suspicion: s, seesPlayer: false, sightRate: 0 }), `UNSURE · CALM IN ${((s - 0.06) / SUSPICION.decay).toFixed(1)}s`);
});

test('searching, chasing, returning and quiet rounds read as such', () => {
  assert.equal(guardIntent({ state: 'search', suspicion: 0.5, searchLeft: 6.4 }), 'SEARCHING · 6s LEFT');
  assert.equal(guardIntent({ state: 'alert', seesPlayer: false }), 'LOST YOU · HUNTING');
  assert.equal(guardIntent({ state: 'return', suspicion: 0 }), 'BACK TO HIS ROUND');
  assert.equal(guardIntent({ state: 'patrol', suspicion: 0 }), null);
  assert.equal(guardIntent({ state: 'alert', dazzle: 2 }), null);
});
