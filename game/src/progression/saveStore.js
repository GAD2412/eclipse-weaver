// Campaign save in localStorage: unlocked missions, best rank per mission, settings.
// Everything read back is validated, so a corrupted or hand-edited save falls back to defaults.
import { RANKS, SEALS, betterRank } from '../missions/scoring.js';

const KEY = 'eclipse-weaver-save-v1';

export function defaultSave() {
  return { unlocked: 1, best: {}, settings: { volume: 0.7, reducedFx: false, showRoutes: false } };
}

export function validateSave(raw, missionCount) {
  const d = defaultSave();
  if (!raw || typeof raw !== 'object') return d;
  let unlocked = Number.isInteger(raw.unlocked) ? Math.max(1, Math.min(missionCount, raw.unlocked)) : 1;
  const best = {};
  if (raw.best && typeof raw.best === 'object') {
    for (const [id, b] of Object.entries(raw.best)) {
      if (b && RANKS.includes(b.rank) && Number.isFinite(b.score)) best[id] = { rank: b.rank, score: Math.max(0, Math.floor(b.score)), relics: Math.max(0, Math.floor(b.relics ?? 0)), seals: SEALS.filter((k) => Array.isArray(b.seals) && b.seals.includes(k)) };
    }
  }
  // Saves from the seven-chapter campaign already cleared the old finale.
  if (unlocked === 7 && missionCount >= 8 && Object.keys(best).some(k => k.split('@')[0] === 'eclipse-observatory')) unlocked = 8;
  const s = raw.settings ?? {};
  const settings = {
    volume: Number.isFinite(s.volume) ? Math.max(0, Math.min(1, s.volume)) : d.settings.volume,
    reducedFx: typeof s.reducedFx === 'boolean' ? s.reducedFx : false,
    showRoutes: typeof s.showRoutes === 'boolean' ? s.showRoutes : false,
  };
  return { unlocked, best, settings };
}

export function loadSave(storage, missionCount) {
  try {
    return validateSave(JSON.parse(storage.getItem(KEY) ?? 'null'), missionCount);
  } catch {
    return defaultSave();
  }
}

export function writeSave(storage, save) {
  try {
    storage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private mode or full storage: the run continues, only progress is not kept.
  }
}

/** Record a finished mission; returns the updated save. */
export function recordMissionResult(save, index, id, result, missionCount) {
  const prev = save.best[id];
  const rank = betterRank(prev?.rank, result.rank);
  const had = prev?.seals ?? [];
  const seals = SEALS.filter((k) => had.includes(k) || (result.seals ?? []).includes(k));
  const best = { rank, score: Math.max(prev?.score ?? 0, result.score), relics: Math.max(prev?.relics ?? 0, result.relics), seals };
  return { ...save, unlocked: Math.min(missionCount, Math.max(save.unlocked, index + 2)), best: { ...save.best, [id]: best } };
}
