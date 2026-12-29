import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createSession, finishSession, loadSession, storeSession } from '../attestation/diagnostic';
import { loadPasses, storePass, storePasses } from '../attestation/practice';
import { SECTION_IDS } from '../attestation/spec2026';
import { GUEST_UID } from './guest';
import { forgetResultsBefore, RESET_TEST_ID, resetTimeOf } from './resetResults';

// The guest's store lives in memory, so it stands in for the browser's.
const uid = GUEST_UID;
const pass = (stage: number, finishedAt: number) => ({
  section: SECTION_IDS[0], stage, correct: 4, total: 5, durationSec: 60, finishedAt,
});

afterEach(() => {
  storePasses(uid, []);
  storeSession(uid, null);
});

test('the last reset counts, and other attempts are not resets', () => {
  const at = (ms: number) => ({ toMillis: () => ms }) as never;
  assert.equal(resetTimeOf([]), 0);
  assert.equal(
    resetTimeOf([
      { testId: RESET_TEST_ID, createdAt: at(5) },
      { testId: RESET_TEST_ID, createdAt: at(9) },
      { testId: 'practice', createdAt: at(20) },
    ]),
    9
  );
});

test('only results from before the reset are forgotten', () => {
  storePass(uid, pass(11, 100));
  storePass(uid, pass(12, 300));
  storeSession(uid, finishSession(createSession([], 50), 100));

  assert.equal(forgetResultsBefore(uid, 200), true);
  assert.deepEqual(loadPasses(uid).map(({ stage }) => stage), [12]);
  assert.equal(loadSession(uid), null);
  assert.equal(forgetResultsBefore(uid, 200), false, 'nothing is left to forget');
});

test('a diagnostic that is still going on is kept', () => {
  storeSession(uid, createSession([], 50));
  assert.equal(forgetResultsBefore(uid, 200), false);
  assert.ok(loadSession(uid));
});
