import type { AttemptBreakdown, TestAttempt } from '../types';
import type { BankQuestion, QuestionBank } from './bank';
import { SECTION_TOPIC, studyOrder, type SectionResults } from './diagnostic';
import { SECTION_IDS, type SectionId } from './spec2026';
import stagePlans from './stages.json';
import { storageFor } from '../utils/guest';

/**
 * Practice tasks: each section has stages on three levels, and passing one opens the next.
 * Only passed stages are saved, once each, as attempts with this test id.
 */
export const PRACTICE_TEST_ID = 'practice';

const PASS_SHARE = 0.7;

export const TIER_IDS = ['basic', 'exam', 'composite'] as const;
export type Tier = (typeof TIER_IDS)[number];

/**
 * One line of stages.json. Its place in the section's list, counted from 1, is the stage number
 * saved with a teacher's result. So the file only grows at the end of each list: changing or
 * moving a published stage would change what teachers have already passed.
 */
export interface StagePlan {
  tier: Tier;
  /** The stage that opens this one. Without it the stage is open from the start. */
  after?: number;
  /** Question ids. */
  questions: string[];
}
export type StagePlans = Partial<Record<SectionId, StagePlan[]>>;

export interface Stage {
  /** The permanent number that is saved. */
  stage: number;
  tier: Tier;
  /** Place within the level, counted from 1; this is the number people see. */
  number: number;
  after?: number;
  questions: BankQuestion[];
}

/** In the order they are shown: level by level. */
export type SectionStages = Partial<Record<SectionId, Stage[]>>;
/** The permanent numbers of the passed stages in each section. */
export type PracticeProgress = Partial<Record<SectionId, ReadonlySet<number>>>;

export interface PracticePass {
  section: SectionId;
  /** The permanent number, see StagePlan. */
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

/** Fills the planned stages with their questions. A stage with a missing question is left out. */
export function buildStages(
  banks: QuestionBank[],
  plans: StagePlans = stagePlans as StagePlans
): SectionStages {
  const byId = new Map(banks.flatMap((bank) => bank.questions).map((q) => [q.id, q]));
  const result: SectionStages = {};
  for (const section of SECTION_IDS) {
    const planned = (plans[section] ?? []).map((plan, i) => ({ ...plan, stage: i + 1 }));
    const stages = TIER_IDS.flatMap((tier) =>
      planned
        .filter((plan) => plan.tier === tier)
        .map((plan, i): Stage => ({
          ...plan,
          number: i + 1,
          questions: plan.questions.flatMap((id) => byId.get(id) ?? []),
        }))
        .filter(({ stage, questions }) => questions.length === planned[stage - 1].questions.length)
    );
    if (stages.length) result[section] = stages;
  }
  return result;
}

export function isPassed(progress: PracticeProgress, section: SectionId, stage: number): boolean {
  return progress[section]?.has(stage) ?? false;
}

export function isStageOpen(
  progress: PracticeProgress,
  section: SectionId,
  { stage, after }: Pick<Stage, 'stage' | 'after'>
): boolean {
  return after === undefined || isPassed(progress, section, after) || isPassed(progress, section, stage);
}

/** The next open stage not passed yet, in the order shown; after the last one it starts over. */
export function nextStage(
  stages: Stage[],
  progress: PracticeProgress,
  section: SectionId,
  current?: number
): Stage | undefined {
  const from = stages.findIndex(({ stage }) => stage === current) + 1;
  return [...stages.slice(from), ...stages.slice(0, from)].find(
    (item) => isStageOpen(progress, section, item) && !isPassed(progress, section, item.stage)
  );
}

/** A stage opens only after another one, so passing it counts for all those before it too. */
export function progressOf(
  passes: Pick<PracticePass, 'section' | 'stage'>[],
  plans: StagePlans = stagePlans as StagePlans
): PracticeProgress {
  const progress: Partial<Record<SectionId, Set<number>>> = {};
  for (const { section, stage } of passes) {
    const passed = (progress[section] ??= new Set());
    for (let n: number | undefined = stage; n && !passed.has(n); n = plans[section]?.[n - 1]?.after) {
      passed.add(n);
    }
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
