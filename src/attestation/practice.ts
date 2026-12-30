import type { AttemptBreakdown, TestAttempt } from '../types';
import type { BankQuestion, QuestionBank } from './bank';
import { SECTION_TOPIC, studyOrder, type SectionResults } from './diagnostic';
import { SECTION_IDS, type SectionId } from './spec2026';
import stagePlans from './stages.json';
import { storageFor } from '../utils/guest';

/**
 * Practice tasks: each section is one line of tasks from easy to hard, and passing one opens the
 * next. Only passed tasks are saved, once each, as attempts with this test id.
 */
export const PRACTICE_TEST_ID = 'practice';

const PASS_SHARE = 0.7;

/** Question ids of the tasks of each section, in the order they open. */
export type StagePlans = Partial<Record<SectionId, string[][]>>;

export interface Stage {
  /** Place in the plan, counted from 1. Results are saved by it, so it never changes. */
  place: number;
  /** The number shown. It differs from the place once an admin has deleted an earlier task. */
  number: number;
  questions: BankQuestion[];
}

export type SectionStages = Partial<Record<SectionId, Stage[]>>;
/** How many tasks of each section are passed; they are always the first ones. */
export type PracticeProgress = Partial<Record<SectionId, number>>;

export interface PracticePass {
  section: SectionId;
  /** The saved number, see savedNumber. */
  stage: number;
  correct: number;
  total: number;
  durationSec: number;
  finishedAt: number;
}

/** Numbers up to this one were saved by the earlier tasks of about 4 questions on three levels. */
const LAST_OLD_NUMBER = 10;

/** The number saved for a passed task: kept apart from those of the earlier tasks. */
export function savedNumber(number: number): number {
  return LAST_OLD_NUMBER + number;
}

/** Correct answers needed to open the next task: about 70%, so 4 of 5. */
export function neededToPass(total: number): number {
  return Math.round(total * PASS_SHARE);
}

/** Fills the planned tasks with their questions; a task with none left is gone. */
export function buildStages(
  banks: QuestionBank[],
  plans: StagePlans = stagePlans
): SectionStages {
  const byId = new Map(banks.flatMap((bank) => bank.questions).map((q) => [q.id, q]));
  const result: SectionStages = {};
  for (const section of SECTION_IDS) {
    const stages = plans[section]
      ?.map((ids, i) => ({
        place: i + 1,
        questions: ids.flatMap((id) => byId.get(id) ?? []).filter((q) => !q.hidden),
      }))
      .filter(({ questions }) => questions.length > 0)
      .map((stage, i) => ({ ...stage, number: i + 1 }));
    if (stages?.length) result[section] = stages;
  }
  return result;
}

export function isPassed(progress: PracticeProgress, section: SectionId, stage: Stage): boolean {
  return stage.place <= (progress[section] ?? 0);
}

/** The task to do now; undefined when all are passed. */
export function nextStage(
  stages: Stage[],
  progress: PracticeProgress,
  section: SectionId
): Stage | undefined {
  return stages.find((stage) => !isPassed(progress, section, stage));
}

/** Passed tasks stay open; of the others only the first one is. */
export function isStageOpen(
  stages: Stage[],
  progress: PracticeProgress,
  section: SectionId,
  stage: Stage
): boolean {
  return isPassed(progress, section, stage) || nextStage(stages, progress, section) === stage;
}

/**
 * A task opens only after the one before it, so the furthest passed one counts for all of them.
 * An earlier task had about 4 questions and a task now has 5: four of five carry over, rounded.
 */
export function progressOf(passes: Pick<PracticePass, 'section' | 'stage'>[]): PracticeProgress {
  const progress: PracticeProgress = {};
  for (const section of SECTION_IDS) {
    const saved = new Set(passes.filter((pass) => pass.section === section).map(({ stage }) => stage));
    if (!saved.size) continue;
    const old = [...saved].filter((stage) => stage <= LAST_OLD_NUMBER).length;
    const furthest = Math.max(...saved) - LAST_OLD_NUMBER;
    progress[section] = Math.max(furthest, Math.min(5, Math.round((old * 4) / 5)));
  }
  return progress;
}

/** One star for every passed task. A star stays earned even if an admin later deletes the task. */
export function starsOf(passes: Pick<PracticePass, 'section' | 'stage'>[]): number {
  return Object.values(progressOf(passes)).reduce((sum, passed) => sum + passed, 0);
}

/** Sections in the order the diagnostic result suggests, or in exam order without one. */
export function practiceOrder(diagnostic: SectionResults | null): SectionId[] {
  const first = diagnostic ? studyOrder(diagnostic) : [];
  return [...first, ...SECTION_IDS.filter((id) => !first.includes(id))];
}

/** Same teacher and task, same id: a task cannot be saved twice. */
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

export function storePasses(uid: string, passes: PracticePass[]): void {
  try {
    storageFor(uid).setItem(storageKey(uid), JSON.stringify(passes));
  } catch {
    // Private mode or a full store: the pass still counts until the page is closed.
  }
}

export function storePass(uid: string, pass: PracticePass): void {
  const others = loadPasses(uid).filter(
    (item) => item.section !== pass.section || item.stage !== pass.stage
  );
  storePasses(uid, [...others, pass]);
}
