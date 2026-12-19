// Every watch a heist offers is finished unseen by the look-ahead test player with a plan, and
// differs from Dusk by more than a step: guards stand tiles away from where they stood at Dusk,
// or the light lies differently, so the windows you learned at Dusk no longer hold.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN } from '../game/src/missions/campaign.js';
import { SHIFTS, levelOnShift, watchesFor, watchKey, watchCount } from '../game/src/missions/watchShifts.js';
import { createMissionState, stepSimulation, exposureAt } from '../game/src/core/simulation.js';
import { playMission } from './support/lookaheadPlayer.mjs';

const OBS = [[27, 15], [27, 13], [29, 2], [24, 2], [16, 2], [8, 2], [2, 2], [2, 6, 'W', 3], [4, 10], [4, 12], [3, 19]];
const PLANS = {
  'hanging-gardens': { all: [[4, 16], [11, 16, 'T', 16, 11, 'chime'], [26, 16], [29, 9], [27, 5], [29, 11], [25, 16], [6, 16]] },
  'lantern-gate': { late: [[5, 10, 'W', 6]] },
  'brass-foundry': { midnight: [[5, 9], [6, 3, 'E'], [4, 8], [5, 12], [24, 9], [27, 8], [28, 2]] },
  'glass-conservatory': { all: [[29, 2], [30, 5, 'W', 6], [28, 12], [27, 19]] },
  'archive-of-suns': { relief: [[8, 1]], late: [[8, 1]] },
  'wardens-residence': { all: [[29, 2], [28, 5, 'T', 20, 10, 'chime'], [28, 14]] },
  'heliograph-terrace': { all: [[9, 17], [20, 17], [22, 16], [22, 14], [22, 12, 'E'], [24, 11], [25, 10]] },
  'eclipse-observatory': { dusk: OBS, midnight: OBS.map((w, i) => (i === 1 ? [27, 13, 'W', 8] : i === 7 ? [2, 6, 'W', 1] : w)) },
};

for (const [index, level] of CAMPAIGN.entries()) {
  for (const w of watchesFor(level)) {
    const id = SHIFTS[w].id;
    test(`${level.id} on the ${SHIFTS[w].name} can be finished as a GHOST`, () => {
      const plan = PLANS[level.id]?.[id] ?? PLANS[level.id]?.all ?? [];
      // The game seeds each mission with 1000 + its index (ui/screens/play.js); the proof uses the same seed.
      const m = playMission(levelOnShift(level, w), plan, 300, null, null, 1000 + index);
      assert.equal(m.status, 'extracted', `${m.status}${m.caughtBy ? ` by ${m.caughtBy}` : ''} at ${m.time.toFixed(1)} s`);
      assert.equal(m.stats.spotted, 0);
      assert.equal(m.rank, 'GHOST');
    });
  }
}

const idle = { mx: 0, my: 0, sneak: true, sprint: false, interact: false, selectTool: null, useTool: false, aimX: 0, aimY: 0, weave: false, weaveX: 0, weaveY: 0 };
function watchTrace(level) {
  const m = createMissionState(level, 7);
  const frames = [];
  for (let f = 1; f <= 60 * 40; f++) {
    stepSimulation(m, idle, 1 / 60);
    if (f % 120) continue;
    const lit = [];
    for (let y = 1; y < m.map.height; y += 2) for (let x = 1; x < m.map.width; x += 2) lit.push(exposureAt(m, x * 32 + 16, y * 32 + 16) > 0.42);
    frames.push({ at: m.guards.map((g) => [g.x / 32, g.y / 32]), lit });
  }
  return frames;
}

test('every watch offered differs from Dusk: guards over 1.4 tiles away on average, or over 5% of the floor lit differently', () => {
  for (const level of CAMPAIGN) {
    const dusk = watchTrace(level);
    for (const w of watchesFor(level).filter((x) => x > 0)) {
      const t = watchTrace(levelOnShift(level, w));
      let move = 0, n = 0, lit = 0, ln = 0;
      t.forEach((fr, i) => {
        fr.at.forEach(([x, y], k) => { move += Math.hypot(x - dusk[i].at[k][0], y - dusk[i].at[k][1]); n++; });
        fr.lit.forEach((v, k) => { lit += v !== dusk[i].lit[k]; ln++; });
      });
      assert.ok(move / n > 1.4 || lit / ln > 0.05, `${level.id} ${SHIFTS[w].id}: ${(move / n).toFixed(2)} tiles, ${((100 * lit) / ln).toFixed(1)}% lit`);
    }
  }
});

test('watches keep the map and goal, change the watch, and save apart from Dusk', () => {
  const level = CAMPAIGN[5];
  const night = levelOnShift(level, 1);
  assert.equal(night.map, level.map);
  assert.deepEqual(night.guards.map((g) => g.name), level.guards.map((g) => g.name));
  assert.equal(levelOnShift(level, 0), level);
  assert.equal(watchKey(level, 0), level.id);
  assert.equal(watchKey(level, 3), `${level.id}@late`);
  const relief = levelOnShift(CAMPAIGN[0], 2);
  assert.ok(relief.guards.some((g, i) => g.kind !== CAMPAIGN[0].guards[i].kind));
  assert.deepEqual(levelOnShift(level, 3).tools, Object.fromEntries(Object.entries(level.tools).map(([k, v]) => [k, Math.max(0, v - 1)])));
  assert.equal(watchCount(CAMPAIGN), 26);
});
