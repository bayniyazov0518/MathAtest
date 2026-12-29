import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSession, loadSession, storeSession } from '../attestation/diagnostic';
import { loadPasses, storePass } from '../attestation/practice';
import { SECTION_IDS } from '../attestation/spec2026';
import {
  fetchPracticePasses,
  saveDiagnosticAttempt,
  savePracticePass,
  submitTestAttempt,
} from '../services/firestoreService';
import { getBuiltInTests } from '../data/mathQuestionBank';
import { GUEST_UID, guestProfile } from './guest';

const pass = { section: SECTION_IDS[0], stage: 1, correct: 3, total: 4, durationSec: 5, finishedAt: 1 };

test('a guest keeps work in memory only, never in the browser', () => {
  const written: string[] = [];
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null, setItem: (key: string) => written.push(key), removeItem: () => undefined },
  });
  storeSession(GUEST_UID, createSession([{ id: 'q', type: 'Y3', steps: [] } as never]));
  assert.deepEqual(loadSession(GUEST_UID)?.questionIds, ['q']);
  storePass(GUEST_UID, pass);
  assert.equal(loadPasses(GUEST_UID).length, 1);
  assert.deepEqual(written, []);

  storeSession('teacher', createSession([]));
  assert.equal(written.length, 1);
});

test('saving as a guest finishes without reaching the database', async () => {
  const profile = guestProfile('Miyman');
  await submitTestAttempt({
    profile,
    test: getBuiltInTests('kaa')[0],
    correctCount: 1,
    totalCount: 2,
    durationSec: 3,
    topicBreakdown: {},
  });
  await saveDiagnosticAttempt({ profile, attemptId: 'a', title: 't', sections: {}, durationSec: 1, finishedAt: 1 });
  await savePracticePass(profile, pass, 't');
  assert.deepEqual(await fetchPracticePasses(GUEST_UID), []);
});
