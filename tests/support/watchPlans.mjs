// Tile waypoints for the GHOST proofs and browser replays.
const OBS = [[27, 15], [27, 13], [29, 2], [24, 2], [16, 2], [8, 2], [2, 2], [2, 6, 'W', 3], [4, 10], [4, 12], [3, 19]];
export const PLANS = {
  'hanging-gardens': { all: [[4, 16], [11, 16, 'T', 16, 11, 'chime'], [26, 16], [29, 9], [27, 5], [29, 11], [25, 16], [6, 16]] },
  'lantern-gate': { late: [[5, 10, 'W', 6]] },
  'brass-foundry': { midnight: [[5, 9], [6, 3, 'E'], [4, 8], [5, 12], [24, 9], [27, 8], [28, 2]] },
  'glass-conservatory': { all: [[29, 2], [30, 5, 'W', 6], [28, 12], [27, 19]] },
  'archive-of-suns': { relief: [[8, 1]], late: [[8, 1]] },
  'wardens-residence': { all: [[29, 2], [28, 5, 'T', 20, 10, 'chime'], [28, 14]] },
  'heliograph-terrace': { all: [[9, 17], [20, 17], [22, 16], [22, 14], [22, 12, 'E'], [24, 11], [25, 10]] },
  'eclipse-observatory': { dusk: OBS, midnight: OBS.map((w, i) => (i === 1 ? [27, 13, 'W', 8] : i === 7 ? [2, 6, 'W', 1] : w)) },
};
