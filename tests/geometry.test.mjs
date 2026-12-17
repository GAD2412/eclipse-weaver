// Segment math and visibility polygons: the base everything else stands on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { raySegmentDistance, hasLineOfSight, countCrossings, pointInPolygon, angleDelta } from '../game/src/geometry/segments.js';
import { computeVisibilityPolygon } from '../game/src/geometry/visibilityPolygon.js';

const wall = { ax: 50, ay: -100, bx: 50, by: 100 };
const box = [
  { ax: 0, ay: 0, bx: 200, by: 0 },
  { ax: 200, ay: 0, bx: 200, by: 200 },
  { ax: 200, ay: 200, bx: 0, by: 200 },
  { ax: 0, ay: 200, bx: 0, by: 0 },
];

test('ray hits a wall at the right distance and misses when pointed away', () => {
  assert.equal(raySegmentDistance(0, 0, 1, 0, wall), 50);
  assert.equal(raySegmentDistance(0, 0, -1, 0, wall), Infinity);
});

test('line of sight is blocked by a wall between two points, clear otherwise', () => {
  assert.equal(hasLineOfSight(0, 0, 100, 0, [wall]), false);
  assert.equal(hasLineOfSight(0, 0, 40, 0, [wall]), true);
  assert.equal(countCrossings(0, 0, 100, 0, [wall, { ax: 80, ay: -5, bx: 80, by: 5 }]), 2);
});

test('angleDelta wraps around the circle', () => {
  assert.ok(Math.abs(angleDelta(0.1, Math.PI * 2 - 0.1) + 0.2) < 1e-9);
});

test('visibility polygon stops at walls: a point behind a pillar is outside it', () => {
  const pillar = [
    { ax: 120, ay: 90, bx: 140, by: 90 },
    { ax: 140, ay: 90, bx: 140, by: 110 },
    { ax: 140, ay: 110, bx: 120, by: 110 },
    { ax: 120, ay: 110, bx: 120, by: 90 },
  ];
  const poly = computeVisibilityPolygon(40, 100, 500, box.concat(pillar));
  assert.ok(pointInPolygon(100, 100, poly), 'in front of the pillar is visible');
  assert.ok(!pointInPolygon(180, 100, poly), 'behind the pillar is hidden');
  assert.ok(pointInPolygon(180, 30, poly), 'off to the side is visible');
});

test('a narrow cone only covers its own arc', () => {
  const poly = computeVisibilityPolygon(100, 100, 300, box, 0, Math.PI / 8);
  assert.ok(pointInPolygon(180, 100, poly));
  assert.ok(!pointInPolygon(20, 100, poly));
  assert.ok(!pointInPolygon(100, 180, poly));
});
