// Detection and recovery on a small test arena, through the real simulation step: deep shade
// throws off a chase, standing in the light does not, close range stays deadly, and a near miss
// is only counted when the guard never raised the alarm.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMissionState, stepSimulation } from '../game/src/core/simulation.js';
import { TILE } from '../game/src/world/tilemap.js';

// A warden on a post at the east end facing west; one lamp lights the middle, the west is dark.
const arena = (kind = 'warden') => ({
  id: 'arena', name: 'Arena', palette: 'gate',
  map: [
    '##########################',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#P......................K#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#H.....................X.#',
    '##########################',
  ],
  lights: [{ kind: 'lamp', x: 17, y: 6.5, radius: 4.2, intensity: 1 }],
  guards: [{ name: 'Gale', kind, post: [20, 6, 180, 180, 6] }],
  tools: {},
  weave: 2,
});

function runner(kind) {
  const m = createMissionState(arena(kind), 5);
  const g = m.guards[0];
  const events = [];
  const step = (input) => {
    stepSimulation(m, { mx: 0, my: 0, sneak: false, sprint: false, ...input }, 1 / 60);
    for (const f of m.fx) events.push(f.type);
    m.fx = [];
  };
  /** Walk toward tile (tx, ty) until there, caught, or `stop()` holds. */
  const goto = (tx, ty, pace = {}, stop = () => false) => {
    for (let i = 0; i < 1200 && m.status === 'playing' && !stop(); i++) {
      const dx = tx * TILE - m.player.x;
      const dy = ty * TILE - m.player.y;
      if (Math.hypot(dx, dy) < 3) return;
      step({ mx: Math.abs(dx) > 2 ? Math.sign(dx) : 0, my: Math.abs(dy) > 2 ? Math.sign(dy) : 0, ...pace });
    }
  };
  const wait = (s) => { for (let i = 0; i < s * 60 && m.status === 'playing'; i++) step({}); };
  /** Stand still until `cond()` holds (at most `s` seconds). */
  const until = (cond, s) => { for (let i = 0; i < s * 60 && m.status === 'playing' && !cond(); i++) step({}); };
  return { m, g, events, goto, wait, until };
}

test('spotted in the light, then gone into deep shade: the warden loses you and goes back to his post', () => {
  const r = runner('warden');
  r.goto(17, 6.5, {}, () => r.g.state === 'alert');
  r.until(() => r.g.state === 'alert', 5);
  assert.equal(r.g.state, 'alert');
  r.goto(9, 6.5, { sprint: true });
  r.goto(9, 1.6, { sprint: true });
  r.goto(3, 1.6, { sprint: true });
  r.wait(30);
  assert.equal(r.m.status, 'playing');
  assert.ok(r.events.includes('lostSight'));
  assert.equal(r.g.state, 'patrol');
  assert.equal(r.m.stats.nearMisses, 0, 'shaking off a guard who spotted you is not a near miss');
});

test('standing in the light in front of him still ends in capture', () => {
  const r = runner('warden');
  r.goto(16.5, 6.5, { sneak: true });
  r.wait(15);
  assert.equal(r.m.status, 'caught');
});

test('backing off when the ? appears up close is a near miss, counted once', () => {
  const r = runner('warden');
  r.goto(13, 6.5);
  r.goto(18.9, 6.5, { sneak: true }, () => r.g.suspicion >= 0.35);
  r.goto(9, 6.5);
  r.goto(9, 1.6, { sneak: true });
  r.wait(20);
  assert.equal(r.m.status, 'playing');
  assert.equal(r.m.stats.spotted, 0);
  assert.equal(r.m.stats.nearMisses, 1);
});

test('suspicion built from glimpses in shade alone still gives the guard a place to investigate', () => {
  const r = runner('warden');
  r.m.lamps.length = 0; // a dark arena: every sighting at range is only a glimpse
  r.goto(16, 6.5, { sneak: true }, () => r.g.state === 'investigate');
  r.until(() => r.g.state === 'investigate', 20);
  assert.equal(r.g.state, 'investigate');
  r.wait(1);
  assert.ok(r.g.target, 'investigating toward where he glimpsed you');
});
