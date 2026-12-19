// Every mission of the campaign can be finished without being spotted once (GHOST rank), played
// through the real simulation by the look-ahead test player. Two missions need their intended route:
// the terrace goes round by the reflecting pool and tilts the terrace mirror onto Gnomon's post;
// the finale takes the east star room, the bridge while Lumen is below, the west star room, the west wing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN } from '../game/src/missions/campaign.js';
import { playMission } from './support/lookaheadPlayer.mjs';
import { relicCount } from '../game/src/missions/scoring.js';

const ROUTES = {
  'hanging-gardens': [[8, 10, 'E'], [9, 10, 'Q', 13, 11], [22, 11], [27, 5], [25, 11], [22, 11], [12, 11]],
  'heliograph-terrace': [[9, 17], [20, 17], [22, 16], [22, 14], [22, 12, 'E'], [24, 11], [25, 10]],
  // Carrying a stolen sun out: the residence needs the chime to draw Sable off the study door, and in
  // the observatory the weaver waits, core wrapped, in the darkened star room until Hesper turns.
  'wardens-residence': [[29, 2], [28, 5, 'T', 20, 10, 'chime'], [28, 14]],
  // The conservatory's vault bell draws Fennel and Coil to the plinth: wait, core wrapped, in the vault alcove.
  'glass-conservatory': [[29, 2], [30, 5, 'W', 6], [28, 12], [27, 19]],
  'eclipse-observatory': [[27, 15], [27, 13], [29, 2], [24, 2], [16, 2], [8, 2], [2, 2], [2, 6, 'W', 3], [4, 10], [4, 12], [3, 19]],
};

for (const level of CAMPAIGN) {
  test(`${level.id} can be finished as a GHOST`, () => {
    const m = playMission(level, ROUTES[level.id]);
    assert.equal(m.status, 'extracted', `ended ${m.status} at (${(m.player.x / 32).toFixed(1)}, ${(m.player.y / 32).toFixed(1)})${m.caughtBy ? ` caught by ${m.caughtBy}` : ''}`);
    assert.equal(m.rank, 'GHOST');
    assert.equal(m.stats.cores, m.objectives.cores.length);
    // Dazzle events repeat on every lap through a beam; the guards blinded are counted once each.
    assert.ok(m.stats.guardsDazzled <= Math.min(m.stats.dazzles, m.guards.length));
    if (level.id === 'hanging-gardens') {
      assert.ok(m.stats.diversions && m.stats.mirrorsTurned);
      assert.equal(m.gates[0].open, 1);
      assert.equal(m.gates[1].open, 0);
    }
    if (level.id === 'heliograph-terrace') assert.ok(m.stats.guardsDazzled >= 1 && m.stats.dazzles > m.stats.guardsDazzled);
    // The straight route to the core and out never sweeps every relic: those are detours with a price.
    assert.ok(m.stats.relics < relicCount(level), `${m.stats.relics} relics on the direct route`);
  });
}

test('relics off the direct route can be fetched unseen: the conservatory island and the archive stacks', () => {
  const byId = Object.fromEntries(CAMPAIGN.map((l) => [l.id, l]));
  // The island between the palm-house crates: walk it between beam sweeps, or weave in from the west door.
  const walk = playMission(byId['glass-conservatory'], [[15, 6]]);
  const weave = playMission(byId['glass-conservatory'], [[7, 6], [10, 6, 'Q', 14, 6], [15, 6]]);
  for (const m of [walk, weave]) assert.deepEqual([m.status, m.stats.spotted, m.stats.relics], ['extracted', 0, 1]);
  assert.equal(weave.stats.weaves, 1);
  const stacks = playMission(byId['archive-of-suns'], [[8, 1]]);
  assert.deepEqual([stacks.status, stacks.stats.spotted, stacks.stats.relics], ['extracted', 0, 1]);
});

test('chapters offer different ways through: levers, a sun-eye chain, or a decoy', () => {
  const byId = Object.fromEntries(CAMPAIGN.map((l) => [l.id, l]));
  // Foundry: throw the damper lever and take the service gate instead of the furnace hall.
  const damper = playMission(byId['brass-foundry'], [[5, 9], [6, 3, 'E'], [4, 8], [5, 12], [24, 9], [27, 8], [28, 2]]);
  assert.deepEqual([damper.status, damper.stats.spotted, damper.gates[0].open], ['extracted', 0, 1]);
  // Warden's Command: the watch lever posts Sable to the far hall, so no chime is spent.
  const watch = playMission(byId['wardens-residence'], [[3, 13], [2, 2, 'E'], [2, 9], [8, 9], [16, 9], [24, 11], [27, 8], [29, 2], [27, 8], [28, 14]]);
  assert.deepEqual([watch.status, watch.stats.spotted, watch.stats.toolsUsed], ['extracted', 0, 0]);
  // Heliograph: one tilt of the terrace mirror blinds Gnomon, lights the sun-eye and opens the tower gate.
  const chain = playMission(byId['heliograph-terrace'], ROUTES['heliograph-terrace']);
  assert.equal(chain.receivers[0].everLit, true);
  assert.equal(chain.gates[0].open, 1);
  assert.ok(chain.guards.find((g) => g.name === 'Gnomon').everDazzled);
});
