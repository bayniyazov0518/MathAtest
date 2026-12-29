import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { assembleTest, type BankQuestion, type QuestionBank } from './bank';
import {
  choicesOf,
  createSession,
  DIAGNOSTIC_DURATION_SEC,
  DIAGNOSTIC_TEST_ID,
  durationSec,
  finishSession,
  gradeSections,
  isAnswered,
  isCorrect,
  pickMatch,
  pickStep,
  secondsLeft,
  sectionResultsOf,
  sessionQuestions,
  studyOrder,
  totals,
  toTopicBreakdown,
  type Answer,
} from './diagnostic';
import { SECTION_IDS, SPEC_2026 } from './spec2026';

const bank: QuestionBank = JSON.parse(
  readFileSync(join(import.meta.dirname, 'banks/diagnostika-1.json'), 'utf8')
);
const { questions } = assembleTest([bank]);
const ofType = (type: BankQuestion['type']) => questions.find((q) => q.type === type)!;

const rightAnswer = (q: BankQuestion): Answer =>
  q.type === 'Y1' ? [0] : (q.type === 'Y2' ? q.pairs : q.steps).map((_, index) => index);

test('all correct answers give 100 points, no answers give 0', () => {
  const all = Object.fromEntries(questions.map((q) => [q.id, rightAnswer(q)]));
  assert.equal(totals(gradeSections(questions, all)).correct * SPEC_2026.pointsPerQuestion, 100);
  assert.deepEqual(studyOrder(gradeSections(questions, all)), []);
  const none = gradeSections(questions, {});
  assert.deepEqual(totals(none), { correct: 0, total: 50 });
  for (const id of SECTION_IDS) assert.equal(none[id]!.total, SPEC_2026.sections[id]);
});

test('matching: an option moves between rows, and only a full right match counts', () => {
  const q = ofType('Y2');
  let answer = pickMatch(q, undefined, 0, 1);
  answer = pickMatch(q, answer, 1, 1);
  assert.deepEqual(answer, [-1, 1, -1]);
  assert.equal(isAnswered(q, answer), false);
  answer = pickMatch(q, pickMatch(q, answer, 0, 0), 2, 3);
  assert.equal(isAnswered(q, answer), true);
  assert.equal(isCorrect(q, answer), false);
  assert.equal(isCorrect(q, pickMatch(q, answer, 2, 2)), true);
  assert.deepEqual(pickMatch(q, [0, 1, 2], 1, 1), [0, -1, 2]);
});

test('ordering: steps can be taken out, and a partial order is not an answer', () => {
  const q = ofType('Y3');
  const right = rightAnswer(q);
  const partial = right.slice(0, -1).reduce<Answer>((acc, step) => pickStep(acc, step), []);
  assert.equal(isAnswered(q, partial), false);
  assert.equal(isCorrect(q, partial), false);
  assert.equal(isCorrect(q, pickStep(partial, right.at(-1)!)), true);
  assert.equal(isCorrect(q, [...right].reverse()), false);
  assert.deepEqual(pickStep([2, 0, 1], 0), [2, 1]);
});

test('study order starts where the most points can be gained', () => {
  assert.deepEqual(
    studyOrder({
      numbers: { correct: 1, total: 3 },
      progressions: { correct: 0, total: 1 },
      planimetry: { correct: 6, total: 8 },
      pedagogy: { correct: 3, total: 7 },
      method: { correct: 3, total: 3 },
    }),
    ['pedagogy', 'numbers', 'planimetry', 'progressions']
  );
});

test('section results survive saving, and topic totals add up', () => {
  const answers = Object.fromEntries(questions.slice(0, 30).map((q) => [q.id, rightAnswer(q)]));
  const sections = gradeSections(questions, answers);
  const topicBreakdown = JSON.parse(JSON.stringify(toTopicBreakdown(sections)));
  assert.deepEqual(sectionResultsOf({ testId: DIAGNOSTIC_TEST_ID, topicBreakdown }), sections);
  assert.equal(sectionResultsOf({ testId: 'builtin-daily-5', topicBreakdown }), null);
  const topicTotal = Object.values(toTopicBreakdown(sections)).reduce((n, item) => n + item.total, 0);
  assert.equal(topicTotal, 50);
});

test('time runs by the clock and a late finish counts as the limit', () => {
  const session = createSession(questions, 1_000_000);
  assert.equal(secondsLeft(session, 1_000_000), 7200);
  assert.equal(secondsLeft(session, 1_000_000 + 7_199_500), 1);
  assert.equal(secondsLeft(session, 1_000_000 + 9_000_000), 0);
  assert.equal(durationSec(finishSession(session, 1_000_000 + 9_000_000)), DIAGNOSTIC_DURATION_SEC);
  assert.equal(durationSec(finishSession(session, 1_000_000 + 60_000)), 60);
  assert.match(session.attemptId, /^[a-zA-Z0-9_-]{1,128}$/);
});

test('a session shows every choice once and is dropped if its questions are gone', () => {
  const session = createSession(questions);
  for (const q of questions) {
    assert.deepEqual([...session.orders[q.id]].sort(), choicesOf(q).map((_, index) => index));
  }
  assert.deepEqual(sessionQuestions(session, [bank]), questions);
  assert.equal(sessionQuestions(session, [{ ...bank, questions: bank.questions.slice(1) }]), null);
});
