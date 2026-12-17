// evaluateGhostRank: the mission grade, by transparent rules shown on the results screen.
//   GHOST       never spotted, no alarm raised
//   SHADOW      spotted at most once
//   INFILTRATOR spotted two or three times
//   SURVIVOR    anything worse, but you still got out

export const RANKS = ['GHOST', 'SHADOW', 'INFILTRATOR', 'SURVIVOR'];

export const RANK_RULES = {
  GHOST: 'Never spotted',
  SHADOW: 'Spotted once at most',
  INFILTRATOR: 'Spotted 2-3 times',
  SURVIVOR: 'Got out alive',
};

export function evaluateGhostRank(stats) {
  if (stats.spotted === 0) return 'GHOST';
  if (stats.spotted <= 1) return 'SHADOW';
  if (stats.spotted <= 3) return 'INFILTRATOR';
  return 'SURVIVOR';
}

/** Score for the results card: relics and near misses add, time and tools used subtract. */
export function missionScore(stats) {
  const rankBonus = { GHOST: 3000, SHADOW: 2000, INFILTRATOR: 1000, SURVIVOR: 400 }[evaluateGhostRank(stats)];
  const time = Math.max(0, 900 - Math.floor(stats.time) * 3);
  return rankBonus + stats.relics * 500 + stats.nearMisses * 50 + time - stats.toolsUsed * 25;
}

/** Better of two ranks (for the saved best). */
export function betterRank(a, b) {
  if (!a) return b;
  if (!b) return a;
  return RANKS.indexOf(a) <= RANKS.indexOf(b) ? a : b;
}
