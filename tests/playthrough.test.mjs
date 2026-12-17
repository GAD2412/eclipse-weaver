// Every mission of the campaign can be finished without being spotted once (GHOST rank), played
// through the real simulation by the look-ahead test player. The finale needs its intended route:
// east star room, the telescope bridge while Lumen is below, the west star room, the west wing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN } from '../game/src/missions/campaign.js';
import { playMission } from './support/lookaheadPlayer.mjs';

const ROUTES = {
  'eclipse-observatory': [[27, 15], [27, 13], [29, 2], [24, 2], [16, 2], [7, 2], [2, 2], [4, 10], [4, 12], [3, 19]],
};

for (const level of CAMPAIGN) {
  test(`${level.id} can be finished as a GHOST`, () => {
    const m = playMission(level, ROUTES[level.id]);
    assert.equal(m.status, 'extracted', `ended ${m.status} at (${(m.player.x / 32).toFixed(1)}, ${(m.player.y / 32).toFixed(1)})${m.caughtBy ? ` caught by ${m.caughtBy}` : ''}`);
    assert.equal(m.rank, 'GHOST');
    assert.equal(m.stats.cores, m.objectives.cores.length);
  });
}
