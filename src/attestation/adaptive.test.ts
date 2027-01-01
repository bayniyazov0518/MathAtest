import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { getStarterPracticeBank } from '../data/mathQuestionBank';
import { GUEST_UID } from '../utils/guest';
import { forgetResultsBefore } from '../utils/resetResults';
import {
  ADAPTIVE_COUNT,
  adaptivePools,
  levelAfter,
  loadHistory,
  markSeen,
  mostPoints,
  pickQuestion,
  pointsOf,
  reachedLevel,
  storeBest,
  type AdaptiveAnswer,
  type Difficulty,
} from './adaptive';
import { bankUse, type BankQuestion, type QuestionBank } from './bank';
import { SECTION_IDS } from './spec2026';

const dir = join(import.meta.dirname, 'banks');
const banks = [
  getStarterPracticeBank(),
  ...readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name): QuestionBank => JSON.parse(readFileSync(join(dir, name), 'utf8')))
    .filter((bank) => bankUse(bank) === 'practice'),
];
const q = (id: string, difficulty: Difficulty) => ({ id, difficulty }) as BankQuestion;
const given = (difficulty: Difficulty, ...correct: boolean[]): AdaptiveAnswer[] =>
  correct.map((item) => ({ difficulty, correct: item }));

test('a right answer is followed by a harder question, a wrong one by an easier', () => {
  const after = (difficulty: Difficulty, correct: boolean) => levelAfter({ difficulty, correct });
  assert.deepEqual([after('easy', true), after('medium', true), after('hard', true)], ['medium', 'hard', 'hard']);
  assert.deepEqual([after('easy', false), after('medium', false), after('hard', false)], ['easy', 'easy', 'medium']);
});

test('new questions come first, then those met longest ago, and none twice', () => {
  const pool = [q('a', 'easy'), q('b', 'easy'), q('c', 'hard')];
  assert.equal(pickQuestion(pool, 'easy', [], ['a'])?.id, 'b');
  assert.equal(pickQuestion(pool, 'easy', [], ['b', 'a'])?.id, 'b');
  assert.equal(pickQuestion(pool, 'easy', ['a', 'b'], [])?.id, 'c');
  assert.equal(pickQuestion(pool, 'easy', ['a', 'b', 'c'], []), null);
});

test('points follow the level, and the level needs two right answers', () => {
  const answers = [...given('easy', true, true), ...given('medium', true, false), ...given('hard', true)];
  assert.equal(pointsOf(answers), 1 + 1 + 2 + 3);
  assert.equal(reachedLevel(answers), 'easy');
  assert.equal(reachedLevel([...answers, ...given('hard', true, false)]), 'hard');
  assert.equal(reachedLevel(given('easy', false)), 'easy');
});

test('every section can give a full sitting, whatever the answers are', () => {
  const pools = adaptivePools(banks);
  for (const id of SECTION_IDS) {
    assert.ok(pools[id], id);
    for (const right of [() => true, () => false, (i: number) => i % 2 === 0]) {
      const used: string[] = [];
      let wanted: Difficulty = 'easy';
      for (let i = 0; i < ADAPTIVE_COUNT; i += 1) {
        const next = pickQuestion(pools[id]!, wanted, used, []);
        assert.ok(next, id);
        if (i === 0) assert.equal(next.difficulty, 'easy', id);
        used.push(next.id);
        wanted = levelAfter({ difficulty: next.difficulty, correct: right(i) });
      }
      assert.equal(new Set(used).size, ADAPTIVE_COUNT);
    }
    assert.ok(mostPoints(pools[id]!) <= 27 && mostPoints(pools[id]!) >= 20, id);
  }
});

test('the best result is kept until a reset, met questions stay known', () => {
  const uid = GUEST_UID;
  markSeen(uid, 'a');
  markSeen(uid, 'b');
  markSeen(uid, 'a');
  storeBest(uid, 'numbers', { points: 9, level: 'medium', finishedAt: 100 });
  storeBest(uid, 'numbers', { points: 5, level: 'easy', finishedAt: 200 });
  assert.equal(loadHistory(uid).best.numbers?.points, 9);
  assert.equal(forgetResultsBefore(uid, 150), true);
  assert.deepEqual(loadHistory(uid), { seen: ['b', 'a'], best: {} });
});
