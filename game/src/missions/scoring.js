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

/** Star-relics hidden in a level's map. */
export function relicCount(level) {
  return level.map.join('').split('r').length - 1;
}

// Mastery seals sit beside the rank, never inside it: GHOST still means only "never spotted".
// Each seal asks for something the others make harder (relics cost time, speed costs care), so
// earning all three usually takes more than one run. Seals are kept across runs.
export const SEALS = ['unseen', 'relics', 'swift'];
export const SEAL_LABEL = { unseen: 'UNSEEN', relics: 'ALL RELICS', swift: 'UNDER PAR' };

/** Seals a finished, extracted run earns; `level.par` is the swift time in seconds. */
export function missionSeals(stats, level) {
  const earned = [];
  if (stats.spotted === 0) earned.push('unseen');
  if (stats.relics >= relicCount(level)) earned.push('relics');
  if (stats.time <= level.par) earned.push('swift');
  return earned;
}

/** "0:45" */
export function clock(seconds) {
  const t = Math.floor(seconds);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}

/** Better of two ranks (for the saved best). */
export function betterRank(a, b) {
  if (!a) return b;
  if (!b) return a;
  return RANKS.indexOf(a) <= RANKS.indexOf(b) ? a : b;
}
