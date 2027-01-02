import type { AppLanguage } from '../i18n/types';
import type { CustomTest, MathQuestion } from '../types';
import { getBuiltInTests, getMathQuestionBank } from '../data/mathQuestionBank';
import { localize, validateBanks, type BankQuestion, type Localized, type QuestionBank } from './bank';
import { SPEC_2026 } from './spec2026';

/** The texts of a question an admin can change. Its type, section and drawings stay. */
export interface QuestionEdit {
  prompt: Localized;
  solution: Localized;
  correct?: Localized;
  wrong?: Localized[];
  pairs?: { left: Localized; right: Localized }[];
  extra?: Localized[];
  steps?: Localized[];
  stepsHidden?: boolean;
}

/**
 * A change to a question or a test that is part of the app's own files. The files stay as they
 * are; the change is kept in the database under the same id, so it can always be undone.
 */
export interface ContentEdit {
  /** Deleted by an admin. */
  hidden: boolean;
  question?: QuestionEdit;
}

export type ContentEdits = Readonly<Record<string, ContentEdit>>;

/** What the editor starts from. */
export function editOf(q: BankQuestion): QuestionEdit {
  const common = { prompt: q.prompt, solution: q.solution, ...(q.stepsHidden && { stepsHidden: true }) };
  switch (q.type) {
    case 'Y1':
      return { ...common, correct: q.correct, wrong: q.wrong };
    case 'Y2':
      return { ...common, pairs: q.pairs, extra: q.extra };
    case 'Y3':
      return { ...common, steps: q.steps };
  }
}

export function withEdit(q: BankQuestion, edit?: ContentEdit): BankQuestion {
  if (!edit) return q;
  // A tip is about the numbers and options as they were written.
  const { tip, ...rest } = q;
  return { ...(edit.question ? rest : q), ...edit.question, ...(edit.hidden && { hidden: true }) } as BankQuestion;
}

export function applyEdits(banks: QuestionBank[], edits: ContentEdits): QuestionBank[] {
  return banks.map((bank) => ({
    ...bank,
    questions: bank.questions.map((q) => withEdit(q, edits[q.id])),
  }));
}

/** False if a text is empty or two options read the same in some language. */
export function isUsable(q: BankQuestion): boolean {
  const bank: QuestionBank = {
    id: 'edit', spec: SPEC_2026.id, title: 'edit', status: 'draft', questions: [q],
  };
  return validateBanks([bank]).length === 0;
}

function editedQuestion(q: MathQuestion, edit: QuestionEdit | undefined, lang: AppLanguage): MathQuestion {
  if (!edit?.correct || !edit.wrong) return q;
  const options = edit.wrong.map((text) => localize(text, lang));
  options.splice(q.correctIndex, 0, localize(edit.correct, lang));
  return {
    ...q,
    prompt: localize(edit.prompt, lang),
    options: options as MathQuestion['options'],
    explanation: localize(edit.solution, lang),
  };
}

/** The first 35 questions with the admins' changes, deleted ones included. */
export function starterQuestions(lang: AppLanguage, edits: ContentEdits): MathQuestion[] {
  return getMathQuestionBank(lang).map((q) => editedQuestion(q, edits[q.id]?.question, lang));
}

/** The app's own tests with the admins' changes, without what they deleted. */
export function builtInTests(lang: AppLanguage, edits: ContentEdits): CustomTest[] {
  return getBuiltInTests(lang)
    .filter((test) => !edits[test.id]?.hidden)
    .map((test) => ({
      ...test,
      questions: test.questions
        .filter((q) => !edits[q.id]?.hidden)
        .map((q) => editedQuestion(q, edits[q.id]?.question, lang)),
    }))
    // Titles name the number of questions, "(12 soraw)".
    .map((test) => ({ ...test, title: test.title.replace(/\(\d+/, `(${test.questions.length}`) }))
    .filter((test) => test.questions.length > 0);
}

/**
 * The order the admins gave the tests is kept beside the other changes, as a list of ids in the
 * one field of the published rules that takes a list, so the rules need no change.
 */
export const TEST_ORDER_ID = 'test-order';

export function testOrderOf(edits: ContentEdits): string[] {
  const ids: unknown = edits[TEST_ORDER_ID]?.question?.extra;
  return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
}

/** Every test there is, in the admins' order. Tests they have not placed yet, the new ones, come first. */
export function allTestsInOrder(published: CustomTest[], lang: AppLanguage, edits: ContentEdits): CustomTest[] {
  const changed = new Set(published.map((test) => test.id));
  const tests = [...published, ...builtInTests(lang, edits).filter((test) => !changed.has(test.id))];
  const place = new Map(testOrderOf(edits).map((id, index) => [id, index]));
  return tests.sort((a, b) => (place.get(a.id) ?? -1) - (place.get(b.id) ?? -1));
}

/** The ids with `id` moved to where `target`, its neighbour on the page, stands. */
export function movedTo(ids: string[], id: string, target: string): string[] {
  const to = ids.indexOf(target);
  const rest = ids.filter((item) => item !== id);
  rest.splice(to, 0, id);
  return rest;
}
