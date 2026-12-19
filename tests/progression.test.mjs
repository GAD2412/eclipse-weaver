// Ranks, scores and the saved campaign: ranks follow the spotted count, a better rank is kept,
// and a damaged or hand-edited save falls back to safe values instead of breaking the game.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateGhostRank, missionScore, betterRank, missionSeals } from '../game/src/missions/scoring.js';
import { validateSave, defaultSave, recordMissionResult, loadSave } from '../game/src/progression/saveStore.js';

const stats = (o) => ({ spotted: 0, nearMisses: 0, relics: 0, time: 60, toolsUsed: 0, ...o });

test('rank follows how often you were spotted', () => {
  assert.equal(evaluateGhostRank(stats({ spotted: 0 })), 'GHOST');
  assert.equal(evaluateGhostRank(stats({ spotted: 1 })), 'SHADOW');
  assert.equal(evaluateGhostRank(stats({ spotted: 3 })), 'INFILTRATOR');
  assert.equal(evaluateGhostRank(stats({ spotted: 4 })), 'SURVIVOR');
});

test('relics raise the score, being seen lowers it', () => {
  assert.ok(missionScore(stats({ relics: 2 })) > missionScore(stats({})));
  assert.ok(missionScore(stats({ spotted: 2 })) < missionScore(stats({})));
});

test('the better of two ranks is kept', () => {
  assert.equal(betterRank('SHADOW', 'GHOST'), 'GHOST');
  assert.equal(betterRank('GHOST', 'SURVIVOR'), 'GHOST');
  assert.equal(betterRank(undefined, 'SURVIVOR'), 'SURVIVOR');
});

test('finishing a mission unlocks the next and keeps the best result', () => {
  let s = defaultSave();
  s = recordMissionResult(s, 0, 'a', { rank: 'SHADOW', score: 2500, relics: 1 }, 6);
  assert.equal(s.unlocked, 2);
  s = recordMissionResult(s, 0, 'a', { rank: 'SURVIVOR', score: 900, relics: 0 }, 6);
  assert.deepEqual(s.best.a, { rank: 'SHADOW', score: 2500, relics: 1, seals: [] });
});

test('bad saves are cleaned, not trusted', () => {
  assert.deepEqual(validateSave(null, 6), defaultSave());
  const v = validateSave({ unlocked: 99, best: { a: { rank: 'GOD', score: 5 }, b: { rank: 'GHOST', score: 1e3 } }, settings: { volume: 7, reducedFx: 'yes' } }, 6);
  assert.equal(v.unlocked, 6);
  assert.equal(v.best.a, undefined);
  assert.equal(v.best.b.rank, 'GHOST');
  assert.equal(v.settings.volume, 1);
  assert.equal(v.settings.reducedFx, false);
  const broken = { getItem: () => '{not json' };
  assert.deepEqual(loadSave(broken, 6), defaultSave());
});

test('mastery seals stay apart from the rank and add up across runs', () => {
  const level = { par: 40, map: ['#r..r#'] };
  const run = (o) => ({ spotted: 0, relics: 0, time: 60, ...o });
  assert.deepEqual(missionSeals(run({}), level), ['unseen']);
  assert.deepEqual(missionSeals(run({ spotted: 1, relics: 2 }), level), ['relics']);
  assert.deepEqual(missionSeals(run({ spotted: 2, time: 38 }), level), ['swift']);
  assert.equal(evaluateGhostRank(run({ relics: 2, time: 30 })), 'GHOST');
  let s = defaultSave();
  s = recordMissionResult(s, 0, 'a', { rank: 'GHOST', score: 3000, relics: 0, seals: ['unseen'] }, 6);
  s = recordMissionResult(s, 0, 'a', { rank: 'SHADOW', score: 2000, relics: 2, seals: ['relics', 'swift'] }, 6);
  assert.deepEqual(s.best.a.seals, ['unseen', 'relics', 'swift']);
  assert.deepEqual(validateSave({ unlocked: 1, best: { a: { rank: 'GHOST', score: 1, seals: ['swift', 'bogus'] } } }, 6).best.a.seals, ['swift']);
});

test('an old observatory clear opens the epilogue, reaching the briefing alone does not', () => {
  const save = { unlocked: 7, best: {} };
  assert.equal(validateSave(save, 8).unlocked, 7);
  save.best['eclipse-observatory@midnight'] = { rank: 'GHOST', score: 4000 };
  assert.equal(validateSave(save, 8).unlocked, 8);
  assert.equal(validateSave(save, 7).unlocked, 7);
});
