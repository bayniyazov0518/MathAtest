import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBuiltInTests, getStarterPracticeBank } from '../data/mathQuestionBank';
import { assembleTest } from './bank';
import { allTestsInOrder, applyEdits, builtInTests, editOf, isUsable, movedTo, starterQuestions, TEST_ORDER_ID, withEdit, type ContentEdits } from './contentEdits';
import { pickableQuestions, testInLanguage } from './testBank';

const bank = getStarterPracticeBank();
const [first, second] = bank.questions;
const edits: ContentEdits = {
  [first.id]: { hidden: false, question: { ...editOf(first), prompt: { kaa: 'A', uz: 'B', ru: 'C' } } },
  [second.id]: { hidden: true },
};

test('without changes nothing differs from the files', () => {
  assert.deepEqual(applyEdits([bank], {}), [bank]);
  assert.deepEqual(builtInTests('uz', {}), getBuiltInTests('uz'));
});

test('an edit shows everywhere in each language, and the answer stays right', () => {
  const before = getBuiltInTests('ru').flatMap((item) => item.questions).find((q) => q.id === first.id)!;
  const after = builtInTests('ru', edits).flatMap((item) => item.questions).find((q) => q.id === first.id)!;
  assert.equal(after.prompt, 'C');
  assert.deepEqual(after.options, before.options);
  assert.equal(after.correctIndex, before.correctIndex);
  assert.equal(starterQuestions('uz', edits).find((q) => q.id === first.id)!.prompt, 'B');
});

test('a deleted question is given to no one, and a deleted test is gone', () => {
  const banks = applyEdits([bank], edits);
  assert.ok(!assembleTest(banks).questions.some((q) => q.id === second.id));
  assert.ok(!pickableQuestions(banks, 'kaa').some(({ question }) => question.id === second.id));
  assert.ok(!builtInTests('kaa', edits).some((item) => item.questions.some((q) => q.id === second.id)));
  const [own] = getBuiltInTests('kaa');
  assert.ok(!builtInTests('kaa', { [own.id]: { hidden: true } }).some((item) => item.id === own.id));
});

test('incomplete or repeating texts are not accepted', () => {
  const change = (question: object) =>
    isUsable(withEdit(first, { hidden: false, question: { ...editOf(first), ...question } }));
  assert.equal(change({}), true);
  assert.equal(change({ prompt: { kaa: 'A', uz: '', ru: 'C' } }), false);
  assert.equal(change({ correct: 'x', wrong: ['x', 'y', 'z'] }), false);
});

test("a changed copy of the app's own test keeps its title in every language", () => {
  const own = getBuiltInTests('kaa')[1];
  const copy = { ...own, isBuiltIn: undefined, description: 'Óz tekstim' };
  const shown = testInLanguage(copy, new Map(), 'ru');
  assert.equal(shown.title, getBuiltInTests('ru')[1].title);
  assert.equal(shown.description, 'Óz tekstim');
});

test("the admins' order is kept, and tests not placed yet come first", () => {
  const own = getBuiltInTests('kaa');
  const ids = own.map((item) => item.id);
  const inOrder = (extra: string[], published = [] as typeof own) =>
    allTestsInOrder(published, 'kaa', {
      [TEST_ORDER_ID]: { hidden: false, question: { prompt: '', solution: '', extra } } as never,
    }).map((item) => item.id);
  assert.deepEqual(allTestsInOrder([], 'kaa', {}).map((item) => item.id), ids);
  assert.deepEqual(inOrder([...ids].reverse()), [...ids].reverse());
  const made = { ...own[0], id: 'made', isBuiltIn: undefined };
  assert.deepEqual(inOrder(['gone', ...ids], [made]), ['made', ...ids]);
  // A changed copy of the app's own test stays in its place.
  assert.deepEqual(inOrder(ids, [{ ...own[2], isBuiltIn: undefined }]), ids);
});

test('a test moves one step within its type, whatever stands between', () => {
  assert.deepEqual(movedTo(['d1', 'w1', 'd2', 'd3'], 'd2', 'd1'), ['d2', 'd1', 'w1', 'd3']);
  assert.deepEqual(movedTo(['d1', 'w1', 'd2', 'd3'], 'd1', 'd2'), ['w1', 'd2', 'd1', 'd3']);
});
