import type { AppLanguage } from '../i18n/types';
import { getMathQuestionBank } from '../data/mathQuestionBank';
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
export function pickableQuestions(banks: QuestionBank[], lang: AppLanguage): PickableQuestion[] {
  const items = banks
    .flatMap((bank) => bank.questions)
    .flatMap((q): PickableQuestion[] => {
      if (q.type !== 'Y1') return [];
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

/** Every ready question by id, as the methodist's picker shows it in one language. */
export function readyQuestions(banks: QuestionBank[], lang: AppLanguage): Map<string, MathQuestion> {
  const questions = [
    ...getMathQuestionBank(lang),
    ...pickableQuestions(banks, lang).map((item) => item.question),
  ];
  return new Map(questions.map((q) => [q.id, q]));
}

/**
 * A published test holds its questions in the language it was made in. Questions from the ready
 * bank are shown in the reader's language instead; those the methodist typed stay as they are.
 */
export function testInLanguage(
  test: CustomTest,
  ready: Map<string, MathQuestion>,
  lang: AppLanguage
): CustomTest {
  const isDefault = Object.values(TRANSLATIONS).some((t) => t.methodist.defaultDesc === test.description);
  return {
    ...test,
    description: isDefault ? TRANSLATIONS[lang].methodist.defaultDesc : test.description,
    questions: test.questions.map((q) => ready.get(q.id) ?? q),
  };
}
