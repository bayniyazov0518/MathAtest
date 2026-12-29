import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { getMathQuestionBank, getStarterPracticeBank, starterSection } from '../data/mathQuestionBank';
import { TRANSLATIONS } from '../i18n/translations';
import type { CustomTest } from '../types';
import { localize, type QuestionBank } from './bank';
import { parseTestBanks } from './bankImport';
import { pickableQuestions, publishedQuestions, testInLanguage } from './testBank';

const LANGS = ['kaa', 'uz', 'ru'] as const;
// The real banks are private, so a public one stands in for them.
const bank: QuestionBank = { ...getStarterPracticeBank(), id: 'private-1', use: 'tests' };
bank.questions = bank.questions.filter((q) => q.type === 'Y1').map((q) => ({ ...q, id: `private-${q.id}` }));

test('the picker gets every question with its answer in the right place', () => {
  for (const lang of LANGS) {
    const items = pickableQuestions([bank], lang);
    assert.equal(items.length, bank.questions.length);
    for (const { question, section } of items) {
      const q = bank.questions.find((item) => item.id === question.id)!;
      assert.ok(q.type === 'Y1' && q.section === section && question.options.length === 4);
      assert.equal(question.options[question.correctIndex], localize(q.correct, lang));
    }
  }
  for (const q of getMathQuestionBank('kaa')) assert.ok(starterSection(q.id));
});

test('a published test follows the reader without the bank', () => {
  const typed = { ...getMathQuestionBank('kaa')[0], id: 'custom_1', prompt: 'Óz sorawım' };
  const published: CustomTest = {
    id: 'x', title: 'Test', description: TRANSLATIONS.kaa.methodist.defaultDesc, topic: 'all', cadence: 'weekly',
    durationMin: 20, authorId: 'm', cohortGroup: 'math-25',
    questions: [...publishedQuestions([bank]).values(), typed],
  };
  for (const lang of LANGS) {
    const shown = testInLanguage(published, new Map(), lang);
    assert.equal(shown.description, TRANSLATIONS[lang].methodist.defaultDesc);
    assert.equal(shown.questions.at(-1)!.prompt, typed.prompt);
    const expected = new Map(pickableQuestions([bank], lang).map(({ question }) => [question.id, question]));
    for (const { texts, ...q } of shown.questions.slice(0, -1)) {
      assert.ok(texts);
      assert.deepEqual(q, expected.get(q.id));
    }
  }
});

test('only a usable test bank is imported', () => {
  const others = [getStarterPracticeBank()];
  const parse = (value: unknown) => parseTestBanks(JSON.stringify(value), others);
  assert.equal(parse(bank).length, 1);
  assert.equal(parse([bank]).length, 1);
  assert.throws(() => parse({ ...bank, use: 'practice' }), /not a test bank/);
  assert.throws(() => parse({ ...bank, questions: others[0].questions }), /duplicate question id/);
  assert.throws(() => parse([]), /no banks/);
  assert.throws(() => parse({}));
  // Importing a newer version of a bank replaces the old one.
  assert.equal(parseTestBanks(JSON.stringify(bank), [...others, bank]).length, 1);
});

test('no private bank is among the public files', () => {
  const dir = join(import.meta.dirname, 'banks');
  for (const name of readdirSync(dir).filter((item) => item.endsWith('.json'))) {
    assert.notEqual(JSON.parse(readFileSync(join(dir, name), 'utf8')).use, 'tests', name);
  }
});
