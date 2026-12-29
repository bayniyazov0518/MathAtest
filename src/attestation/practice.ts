import type { AttemptBreakdown, TestAttempt } from '../types';
import type { BankQuestion, QuestionBank } from './bank';
import { SECTION_TOPIC, studyOrder, type SectionResults } from './diagnostic';
import { SECTION_IDS, type SectionId } from './spec2026';
import { storageFor } from '../utils/guest';

/**
 * Practice tasks: each section is a row of stages, and passing one opens the next.
 * Only passed stages are saved, once each, as attempts with this test id.
 */
export const PRACTICE_TEST_ID = 'practice';

const PASS_SHARE = 0.7;
/** With fewer questions than this a section has no stages yet. */
export const MIN_STAGE_QUESTIONS = 3;
const TARGET_STAGE_QUESTIONS = 4;

export type SectionStages = Partial<Record<SectionId, BankQuestion[][]>>;
/** How many stages, counted from the first, are passed in each section. */
export type PracticeProgress = Partial<Record<SectionId, number>>;

export interface PracticePass {
  section: SectionId;
  /** Counted from 1. */
  stage: number;
  correct: number;
  total: number;
  durationSec: number;
  finishedAt: number;
}

/** Correct answers needed to open the next stage: about 70% (2 of 3, 3 of 4, 4 of 5). */
export function neededToPass(total: number): number {
  return Math.round(total * PASS_SHARE);
}

/**
 * Splits every section into stages of 3 to 5 questions, from easy to hard. New questions
 * only ever add stages, so nothing a teacher has already opened closes again.
 */
export function buildStages(banks: QuestionBank[]): SectionStages {
  const difficulty = ['easy', 'medium', 'hard'];
  const all = banks.flatMap((bank) => bank.questions);
  const result: SectionStages = {};
  for (const section of SECTION_IDS) {
    const questions = all
      .filter((q) => q.section === section)
      .sort((a, b) => difficulty.indexOf(a.difficulty) - difficulty.indexOf(b.difficulty));
    if (questions.length < MIN_STAGE_QUESTIONS) continue;
    const count = Math.max(1, Math.round(questions.length / TARGET_STAGE_QUESTIONS));
    const at = (i: number) => Math.round((i * questions.length) / count);
    result[section] = Array.from({ length: count }, (_, i) => questions.slice(at(i), at(i + 1)));
  }
  return result;
}

export function isStageOpen(progress: PracticeProgress, section: SectionId, stage: number): boolean {
  return stage <= (progress[section] ?? 0) + 1;
}

/** A stage opens only after the one before it, so the highest passed stage says it all. */
export function progressOf(passes: PracticePass[]): PracticeProgress {
  const progress: PracticeProgress = {};
  for (const { section, stage } of passes) {
    progress[section] = Math.max(progress[section] ?? 0, stage);
  }
  return progress;
}

/** Sections in the order the diagnostic result suggests, or in exam order without one. */
export function practiceOrder(diagnostic: SectionResults | null): SectionId[] {
  const first = diagnostic ? studyOrder(diagnostic) : [];
  return [...first, ...SECTION_IDS.filter((id) => !first.includes(id))];
}

/** Same teacher and stage, same id: a stage cannot be saved twice. */
export function passAttemptId(uid: string, pass: PracticePass): string {
  return `practice_${uid}_${pass.section}_${pass.stage}`;
}

export function toPassBreakdown({ section, stage, correct, total }: PracticePass): AttemptBreakdown {
  return {
    [SECTION_TOPIC[section]]: { correct, total, stage, sections: { [section]: { correct, total } } },
  };
}

/** Reads a passed stage back from a saved attempt; null if it is not a practice one. */
export function passOf(
  attempt: Pick<TestAttempt, 'testId' | 'topicBreakdown' | 'durationSec'>
): PracticePass | null {
  if (attempt.testId !== PRACTICE_TEST_ID) return null;
  const topic = Object.values(attempt.topicBreakdown)[0];
  const section = SECTION_IDS.find((id) => topic?.sections?.[id]);
  if (!topic?.stage || !section) return null;
  const { correct, total, stage } = topic;
  return { section, stage, correct, total, durationSec: attempt.durationSec, finishedAt: 0 };
}

const storageKey = (uid: string) => `kaaatest-tapsirmalar-${uid}`;

/** Passed stages are also kept in the browser, so a failed save does not close them. */
export function loadPasses(uid: string): PracticePass[] {
  try {
    const saved = JSON.parse(storageFor(uid).getItem(storageKey(uid)) ?? '[]');
    return Array.isArray(saved)
      ? saved.filter((item) => SECTION_IDS.includes(item?.section) && item.stage >= 1)
      : [];
  } catch {
    return [];
  }
}

export function storePass(uid: string, pass: PracticePass): void {
  const others = loadPasses(uid).filter(
    (item) => item.section !== pass.section || item.stage !== pass.stage
  );
  try {
    storageFor(uid).setItem(storageKey(uid), JSON.stringify([...others, pass]));
  } catch {
    // Private mode or a full store: the pass still counts until the page is closed.
  }
}
