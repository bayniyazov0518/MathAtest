import type { AppLanguage } from '../i18n/types';
import { getBuiltInTests } from '../data/mathQuestionBank';
import { TRANSLATIONS } from '../i18n/translations';
import type { CustomTest, MathQuestion } from '../types';
import { localize, MAIN_FIGURE, type QuestionBank } from './bank';
import { SECTION_TOPIC } from './diagnostic';
import { SECTION_IDS, type SectionId } from './spec2026';

/** A ready question the methodist can put into a test. */
export interface PickableQuestion {
  section: SectionId;
  question: MathQuestion;
}

/** Banks store no option order, so the answer's place comes from the id: varied, but stable. */
function answerPlace(id: string): number {
  return [...id].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 9973, 0) % 4;
}

/** The one-answer questions of the banks, in the order of the specification's sections. */
export function pickableQuestions(
  banks: QuestionBank[],
  lang: AppLanguage,
  withHidden = false
): PickableQuestion[] {
  const items = banks
    .flatMap((bank) => bank.questions)
    .flatMap((q): PickableQuestion[] => {
      if (q.type !== 'Y1' || (q.hidden && !withHidden)) return [];
      const correctIndex = answerPlace(q.id);
      const options = q.wrong.map((text) => localize(text, lang));
      options.splice(correctIndex, 0, localize(q.correct, lang));
      const figure = q.figures?.[MAIN_FIGURE];
      return [
        {
          section: q.section,
          question: {
            id: q.id,
            topic: SECTION_TOPIC[q.section],
            difficulty: q.difficulty,
            prompt: localize(q.prompt, lang),
            options: options as MathQuestion['options'],
            correctIndex,
            explanation: localize(q.solution, lang),
            ...(figure && { figure }),
          },
        },
      ];
    });
  return SECTION_IDS.flatMap((section) => items.filter((item) => item.section === section));
}

/**
 * The questions of the test bank by id, as a test is published with them: teachers cannot read
 * the bank, so each carries its texts in every language. Deleted ones are included: a test
 * published with them keeps them until the methodist takes them out.
 */
export function publishedQuestions(banks: QuestionBank[]): Map<string, MathQuestion> {
  const inLang = (lang: AppLanguage) =>
    new Map(pickableQuestions(banks, lang, true).map(({ question }) => [question.id, question]));
  const [kaa, uz, ru] = [inLang('kaa'), inLang('uz'), inLang('ru')];
  const texts = ({ prompt, options, explanation }: MathQuestion) => ({ prompt, options, explanation });
  return new Map(
    [...kaa].map(([id, q]) => [
      id,
      { ...q, texts: { kaa: texts(q), uz: texts(uz.get(id)!), ru: texts(ru.get(id)!) } },
    ])
  );
}

/**
 * A published test holds its questions in the language it was made in. Questions from the ready
 * bank are shown in the reader's language instead; those the methodist typed stay as they are.
 * `starter` are the app's own first questions, which are public and need no copies in the test.
 */
export function testInLanguage(
  test: CustomTest,
  starter: Map<string, MathQuestion>,
  lang: AppLanguage
): CustomTest {
  const isDefault = Object.values(TRANSLATIONS).some((t) => t.methodist.defaultDesc === test.description);
  // One of the app's own tests changed by an admin: a title or description left alone is still
  // known in every language.
  const own = test.id.startsWith('builtin-')
    ? (['kaa', 'uz', 'ru'] as const).flatMap(
        (code) => getBuiltInTests(code).find((item) => item.id === test.id) ?? []
      )
    : [];
  const now = own[['kaa', 'uz', 'ru'].indexOf(lang)];
  const untouched = (field: 'title' | 'description') =>
    own.some((item) => item[field] === test[field]) ? now[field] : test[field];
  return {
    ...test,
    title: untouched('title'),
    description: isDefault ? TRANSLATIONS[lang].methodist.defaultDesc : untouched('description'),
    questions: test.questions.map((q) => starter.get(q.id) ?? { ...q, ...q.texts?.[lang] }),
  };
}
