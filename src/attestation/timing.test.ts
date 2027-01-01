import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSession, finishSession } from './diagnostic';
import { AWAY_MS, comeBack, NO_TIMING, secondsOn, SECONDS_PER_QUESTION, settle, showQuestion, slowest } from './timing';

test('coming back to a question adds to its time', () => {
  let timing = showQuestion(NO_TIMING, 'a', 0);
  timing = showQuestion(timing, 'b', 10_000);
  timing = showQuestion(timing, 'a', 15_000);
  timing = showQuestion(timing, null, 18_000);
  assert.deepEqual(timing, { spent: { a: 13_000, b: 5_000 } });
  assert.equal(secondsOn(timing, 'a'), 13);
  assert.equal(secondsOn(timing, 'c'), 0);
});

test('a locked phone goes on counting, a page left for long does not', () => {
  const hidden = settle(showQuestion(NO_TIMING, 'a', 0), 1_000);
  assert.equal(settle(comeBack(hidden, 61_000), 62_000).spent.a, 62_000);
  const late = 1_000 + AWAY_MS + 1;
  assert.equal(settle(comeBack(hidden, late), late + 2_000).spent.a, 3_000);
});

test('the sitting ends the time of its last question', () => {
  const session = { ...createSession([], 0), timing: showQuestion(NO_TIMING, 'a', 1_000) };
  assert.deepEqual(finishSession(session, 5_000).timing, { spent: { a: 4_000 } });
  assert.equal('timing' in finishSession(createSession([], 0), 5_000), false);
});

test('the slowest questions are those above the average of the attestation', () => {
  assert.equal(SECONDS_PER_QUESTION, 144);
  assert.deepEqual(slowest([10, 300, 145, 144, 200, 400]), [5, 1, 4]);
  assert.deepEqual(slowest([10, 150, 0]), [1]);
  assert.deepEqual(slowest([10, 30, 20]), [1]);
  assert.deepEqual(slowest([0, 0]), []);
});
