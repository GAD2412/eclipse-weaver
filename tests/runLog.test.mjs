// The results map's record of a run: sampled path, and each key moment marked once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRunLog, logRunStep } from '../game/src/missions/runLog.js';

test('run log samples the path and marks key moments, a repeat dazzle only once', () => {
  const log = createRunLog();
  const m = { time: 0, player: { x: 10, y: 20 } };
  for (let i = 0; i < 60; i++) {
    m.time = i / 60;
    m.player.x = 10 + i;
    const fx = i === 5 ? [{ type: 'dazzle', name: 'Gnomon', x: 1, y: 2 }, { type: 'step', x: 0, y: 0 }]
      : i === 30 ? [{ type: 'dazzle', name: 'Gnomon', x: 3, y: 4 }, { type: 'weave', fromX: 1, fromY: 1, x: 9, y: 9 }]
        : [];
    logRunStep(log, m, fx);
  }
  assert.equal(log.path.length, 4); // one sample every quarter second over one second
  assert.deepEqual(log.path[0], [10, 20]);
  assert.deepEqual(log.marks.map((k) => k.type), ['dazzle', 'weave']);
  assert.equal(log.marks[1].fromX, 1);
});
