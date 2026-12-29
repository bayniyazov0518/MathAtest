import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
  stage: 2,
  correct: 3,
  total: 4,
  durationSec: 90,
  finishedAt: 1_000_000,
};

const plans = stagePlans as StagePlans;

test('the starter practice bank is valid and keeps every question', () => {
  assert.deepEqual(validateBanks([starter]), []);
  assert.equal(starter.questions.length, 35);
});

test('every section has at least two stages to unlock', () => {
  assert.deepEqual(validateBanks([starter, ...written]), []);
  const stages = buildStages([starter, ...written]);
  for (const id of SECTION_IDS) assert.ok((stages[id]?.length ?? 0) >= 2, id);
});

test('the plan puts every practice question in one stage of its own section', () => {
  const questions = [starter, ...written].flatMap((bank) => bank.questions);
  const sectionOf = new Map(questions.map((q) => [q.id, q.section]));
  const planned = SECTION_IDS.flatMap((id) => plans[id]!.flatMap((stage) => stage.questions));
  assert.deepEqual([...planned].sort(), [...sectionOf.keys()].sort());
  for (const id of SECTION_IDS) {
    plans[id]!.forEach((stage, i) => {
      assert.ok(stage.questions.length >= 3 && stage.questions.length <= 5, `${id} ${i + 1}`);
      for (const q of stage.questions) assert.equal(sectionOf.get(q), id, q);
      // Every stage can be reached: it follows an earlier one, and only the first is open.
      if (i === 0) assert.equal(stage.after, undefined, id);
      else assert.ok(stage.after! >= 1 && stage.after! <= i, `${id} ${i + 1}`);
    });
  }
});

test('the stages published before the levels keep their numbers, questions and order', () => {
  const counts = [3, 3, 2, 3, 2, 2, 2, 3, 3, 3, 3, 3, 2];
  const published = SECTION_IDS.map((id, i) =>
    plans[id]!.slice(0, counts[i]).map(({ after, questions }) => [after ?? 0, questions])
  );
  const hash = createHash('sha256').update(JSON.stringify(published)).digest('hex');
  assert.equal(hash.slice(0, 16), '063bba1d9cc91b13', 'add new stages at the end of a list instead');
});

test('stages are shown level by level and numbered within the level', () => {
  const stages = buildStages([starter, ...written]).planimetry!;
  assert.deepEqual(
    stages.map(({ tier, number, stage }) => [tier, number, stage]),
    [['basic', 1, 1], ['basic', 2, 4], ['exam', 1, 2], ['exam', 2, 3], ['composite', 1, 5], ['composite', 2, 6]]
  );
  // Without its bank a stage is left out, and the others keep their numbers.
  const old = buildStages([starter, ...written.filter((bank) => bank.id !== 'planimetriya-2')]);
  assert.deepEqual(old.planimetry!.map(({ stage }) => stage), [1, 2, 3]);
});

test('about 70% opens the next stage', () => {
  assert.deepEqual([3, 4, 5].map(neededToPass), [2, 3, 4]);
});

test('a stage opens after the one it follows', () => {
  const stages = buildStages([starter, ...written]).planimetry!;
  const open = (...passed: number[]) => {
    const progress = progressOf(passed.map((stage) => ({ section: 'planimetry', stage })));
    return stages.filter((s) => isStageOpen(progress, 'planimetry', s)).map((s) => s.stage);
  };
  assert.deepEqual(open(), [1]);
  assert.deepEqual(open(1), [1, 4, 2]);
  assert.deepEqual(open(1, 4), [1, 4, 2]);
  assert.deepEqual(open(1, 2, 3), [1, 4, 2, 3, 5]);
});

test('results saved before the levels keep every passed and every open stage', () => {
  const counts = [3, 3, 2, 3, 2, 2, 2, 3, 3, 3, 3, 3, 2];
  SECTION_IDS.forEach((section, i) => {
    for (let highest = 0; highest <= counts[i]; highest += 1) {
      // Before, the highest passed stage counted for all those below it.
      const progress = progressOf(highest ? [{ section, stage: highest }] : []);
      for (let stage = 1; stage <= counts[i]; stage += 1) {
        assert.equal(isPassed(progress, section, stage), stage <= highest);
        const { after } = plans[section]![stage - 1];
        assert.equal(isStageOpen(progress, section, { stage, after }), stage <= highest + 1);
      }
    }
  });
});

test('the next stage goes on from the current one, then returns to those left out', () => {
  const stages = buildStages([starter, ...written]).planimetry!;
  const walked: number[] = [];
  for (;;) {
    const progress = progressOf(walked.map((stage) => ({ section: 'planimetry', stage })));
    const next = nextStage(stages, progress, 'planimetry', walked.at(-1));
    if (!next) break;
    walked.push(next.stage);
  }
  assert.deepEqual(walked, [1, 4, 2, 3, 5, 6]);
  const old = progressOf([3, 5].map((stage) => ({ section: 'planimetry', stage })));
  assert.equal(nextStage(stages, old, 'planimetry', 5)?.stage, 6);
  assert.equal(nextStage(stages, old, 'planimetry', 6)?.stage, 4);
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
