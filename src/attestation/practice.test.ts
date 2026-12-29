import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { getStarterPracticeBank } from '../data/mathQuestionBank';
import { validateBanks, type BankQuestion, type QuestionBank } from './bank';
import { DIAGNOSTIC_TEST_ID } from './diagnostic';
import {
  buildStages,
  isStageOpen,
  neededToPass,
  passAttemptId,
  passOf,
  practiceOrder,
  PRACTICE_TEST_ID,
  progressOf,
  toPassBreakdown,
  type PracticePass,
} from './practice';
import { SECTION_IDS } from './spec2026';

const bankFile = join(import.meta.dirname, 'banks/shinigiw-1.json');
const written: QuestionBank = JSON.parse(readFileSync(bankFile, 'utf8'));
const starter = getStarterPracticeBank();
const pass: PracticePass = {
  section: 'planimetry',
  stage: 2,
  correct: 3,
  total: 4,
  durationSec: 90,
  finishedAt: 1_000_000,
};

const bankOf = (count: number): QuestionBank => ({
  ...starter,
  questions: Array.from({ length: count }, (_, i): BankQuestion => ({
    ...starter.questions[0],
    id: `q-${i}`,
    section: 'numbers',
    difficulty: (['hard', 'easy', 'medium'] as const)[i % 3],
  })),
});

test('the starter practice bank is valid and keeps every question', () => {
  assert.deepEqual(validateBanks([starter]), []);
  assert.equal(starter.questions.length, 35);
});

test('every section has at least two stages to unlock', () => {
  assert.equal(written.use, 'practice');
  assert.deepEqual(validateBanks([starter, written]), []);
  const stages = buildStages([starter, written]);
  for (const id of SECTION_IDS) assert.ok((stages[id]?.length ?? 0) >= 2, id);
});

test('stages hold 3 to 5 questions, from easy to hard, and lose none', () => {
  assert.equal(buildStages([bankOf(2)]).numbers, undefined);
  const rank = { easy: 0, medium: 1, hard: 2 };
  let before = 0;
  for (let count = 3; count <= 60; count += 1) {
    const stages = buildStages([bankOf(count)]).numbers!;
    for (const stage of stages) assert.ok(stage.length >= 3 && stage.length <= 5, `${count}`);
    const flat = stages.flat();
    assert.equal(new Set(flat.map((q) => q.id)).size, count);
    flat.forEach((q, i) => {
      if (i) assert.ok(rank[q.difficulty] >= rank[flat[i - 1].difficulty]);
    });
    // More questions never take a stage away.
    assert.ok(stages.length >= before);
    before = stages.length;
  }
});

test('about 70% opens the next stage', () => {
  assert.deepEqual([3, 4, 5].map(neededToPass), [2, 3, 4]);
});

test('only the first stage is open until the one before is passed', () => {
  assert.equal(isStageOpen({}, 'numbers', 1), true);
  assert.equal(isStageOpen({}, 'numbers', 2), false);
  const progress = progressOf([{ ...pass, stage: 1 }, pass, { ...pass, stage: 1 }]);
  assert.deepEqual(progress, { planimetry: 2 });
  assert.equal(isStageOpen(progress, 'planimetry', 3), true);
  assert.equal(isStageOpen(progress, 'planimetry', 4), false);
  assert.equal(isStageOpen(progress, 'numbers', 2), false);
});

test('the diagnostic result sets the order, and without one it is exam order', () => {
  assert.deepEqual(practiceOrder(null), SECTION_IDS);
  const order = practiceOrder({
    numbers: { correct: 3, total: 3 },
    pedagogy: { correct: 2, total: 7 },
    planimetry: { correct: 6, total: 8 },
  });
  assert.deepEqual(order.slice(0, 3), ['pedagogy', 'planimetry', 'numbers']);
  assert.equal(new Set(order).size, SECTION_IDS.length);
});

test('a passed stage survives saving and has a valid id', () => {
  const topicBreakdown = JSON.parse(JSON.stringify(toPassBreakdown(pass)));
  const saved = { testId: PRACTICE_TEST_ID, topicBreakdown, durationSec: 90 };
  assert.deepEqual(passOf(saved), { ...pass, finishedAt: 0 });
  assert.equal(passOf({ ...saved, testId: DIAGNOSTIC_TEST_ID }), null);
  assert.match(passAttemptId('Abc123XyZ', pass), /^[a-zA-Z0-9_-]{1,128}$/);
});
