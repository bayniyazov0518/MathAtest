import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankOf } from './ranking';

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
