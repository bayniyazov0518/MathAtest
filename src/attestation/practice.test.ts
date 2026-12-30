import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { getStarterPracticeBank } from '../data/mathQuestionBank';
import { bankUse, validateBanks, type QuestionBank } from './bank';
import { DIAGNOSTIC_TEST_ID } from './diagnostic';
import {
  buildStages,
  isPassed,
  isStageOpen,
  neededToPass,
  nextStage,
  passAttemptId,
  passOf,
  practiceOrder,
  PRACTICE_TEST_ID,
  progressOf,
  savedNumber,
  starsOf,
  toPassBreakdown,
  type PracticePass,
  type StagePlans,
} from './practice';
import { SECTION_IDS } from './spec2026';
import stagePlans from './stages.json';

const dir = join(import.meta.dirname, 'banks');
const written = readdirSync(dir)
  .filter((name) => name.endsWith('.json'))
  .map((name): QuestionBank => JSON.parse(readFileSync(join(dir, name), 'utf8')))
  .filter((bank) => bankUse(bank) === 'practice');
const starter = getStarterPracticeBank();
const pass: PracticePass = {
  section: 'planimetry',
  stage: savedNumber(2),
  correct: 4,
  total: 5,
  durationSec: 90,
  finishedAt: 1_000_000,
};

const plans: StagePlans = stagePlans;

test('the starter practice bank is valid and keeps every question', () => {
  assert.deepEqual(validateBanks([starter]), []);
  assert.equal(starter.questions.length, 35);
});

test('every section has five tasks of five questions, each question in one task', () => {
  const banks = [starter, ...written];
  assert.deepEqual(validateBanks(banks), []);
  const sectionOf = new Map(banks.flatMap((bank) => bank.questions).map((q) => [q.id, q.section]));
  const planned = SECTION_IDS.flatMap((id) => plans[id]!.flat());
  assert.deepEqual([...planned].sort(), [...sectionOf.keys()].sort());
  const stages = buildStages(banks);
  for (const id of SECTION_IDS) {
    assert.deepEqual(stages[id]!.map(({ number }) => number), [1, 2, 3, 4, 5], id);
    for (const { questions } of stages[id]!) {
      assert.equal(questions.length, 5, id);
      for (const q of questions) assert.equal(q.section, id, q.id);
    }
  }
});

test('four of five open the next task', () => {
  assert.equal(neededToPass(5), 4);
});

test('a task opens only after the one before it', () => {
  const stages = buildStages([starter, ...written]).planimetry!;
  for (let done = 0; done <= 5; done += 1) {
    const passes = Array.from({ length: done }, (_, i) => ({ section: 'planimetry' as const, stage: savedNumber(i + 1) }));
    const progress = progressOf(passes);
    const open = stages.filter((stage) => isStageOpen(stages, progress, 'planimetry', stage));
    assert.equal(open.length, Math.min(done + 1, 5));
    assert.equal(stages.filter((stage) => isPassed(progress, 'planimetry', stage)).length, done);
    assert.equal(nextStage(stages, progress, 'planimetry')?.number, done < 5 ? done + 1 : undefined);
    assert.equal(isPassed(progress, 'numbers', stages[0]), false);
  }
});

test('a deleted task leaves no gap and does not block the next one', () => {
  const gone = new Set(plans.planimetry![1]);
  const banks = [starter, ...written].map((bank) => ({
    ...bank,
    questions: bank.questions.map((q) => (gone.has(q.id) ? { ...q, hidden: true } : q)),
  }));
  const stages = buildStages(banks).planimetry!;
  assert.deepEqual(stages.map(({ place, number }) => [place, number]), [[1, 1], [3, 2], [4, 3], [5, 4]]);
  const progress = progressOf([{ section: 'planimetry', stage: savedNumber(1) }]);
  assert.deepEqual(
    stages.map((stage) => isStageOpen(stages, progress, 'planimetry', stage)),
    [true, true, false, false]
  );
});

test('results of the earlier tasks carry over', () => {
  const after = (...stages: number[]) =>
    progressOf(stages.map((stage) => ({ section: 'numbers', stage }))).numbers;
  // Any passed task still counts, and all six of a section complete it.
  assert.deepEqual(
    [[1], [1, 2], [1, 2, 4], [1, 2, 3, 4], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6]].map((s) => after(...s)),
    [1, 2, 2, 3, 4, 5]
  );
  assert.equal(after(1, 1, 1), 1);
  // New results go on from there and are never lowered by old ones.
  assert.equal(after(1, 2, savedNumber(3)), 3);
  assert.equal(after(1, 2, 3, 4, 5, savedNumber(1)), 4);
  assert.equal(after(1, 2, 3, 4, 5, 6, 7, 8), 5);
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

test('every passed task is one star, and saving it twice does not add another', () => {
  const pass = (section: 'numbers' | 'method', stage: number) => ({ section, stage: savedNumber(stage) });
  assert.equal(starsOf([]), 0);
  assert.equal(starsOf([pass('numbers', 1), pass('numbers', 2), pass('numbers', 2), pass('method', 1)]), 3);
});
