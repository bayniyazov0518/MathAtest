import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crownOf, rankOf, topPlaces } from './ranking';

const p = (weeklyPoints: number, avgScore: number) => ({ weeklyPoints, avgScore });
const list = [p(50, 80), p(90, 60), p(50, 95), p(0, 0), p(50, 80)];

test('points of the week decide, then the average', () => {
  assert.deepEqual(rankOf(list, p(90, 60)), { rank: 1, total: 5 });
  assert.deepEqual(rankOf(list, p(50, 95)), { rank: 2, total: 5 });
  assert.deepEqual(rankOf(list, p(0, 0)), { rank: 5, total: 5 });
});

test('people level on both share a place', () => {
  assert.deepEqual(rankOf(list, p(50, 80)).rank, 3);
});

test('alone in the list', () => {
  assert.deepEqual(rankOf([], p(0, 0)), { rank: 1, total: 1 });
});

test('a crown goes to the first three places, but not without points', () => {
  assert.equal(crownOf({ rank: 3, total: 9 }, p(10, 50)), 3);
  assert.equal(crownOf({ rank: 4, total: 9 }, p(10, 50)), null);
  assert.equal(crownOf({ rank: 1, total: 9 }, p(0, 0)), null);
  assert.equal(crownOf(null, p(10, 50)), null);
});

test('people level on both share a crown, and it agrees with the place shown elsewhere', () => {
  const places = (...rows: [number, number][]) => topPlaces(rows, (row) => row);
  assert.deepEqual(places([9, 1], [8, 1], [7, 1], [6, 1]), [1, 2, 3]);
  assert.deepEqual(places([9, 1], [9, 1], [8, 1], [7, 1]), [1, 1, 3]);
  assert.deepEqual(places([9, 1], [8, 2], [8, 2], [8, 2]), [1, 2, 2, 2]);
  assert.deepEqual(places([9, 1], [0, 0]), [1]);
  assert.deepEqual(places(), []);
});
