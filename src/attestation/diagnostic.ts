import type { AppLanguage } from '../i18n/types';
import type { AttemptBreakdown, MathTopic, TestAttempt, TopicMetric } from '../types';
import { localize, type BankQuestion, type Localized, type QuestionBank } from './bank';
import { SECTION_IDS, SPEC_2026, type SectionId } from './spec2026';
import { settle, type Timing } from './timing';
import { storageFor } from '../utils/guest';

export const DIAGNOSTIC_TEST_ID = 'diagnostika';
export const DIAGNOSTIC_DURATION_SEC = SPEC_2026.durationMin * 60;

export type SectionResults = Partial<Record<SectionId, TopicMetric>>;

/**
 * An answer lists positions in `choicesOf(question)`, where the right ones come first:
 * Y1 the picked option, Y2 the option for each left-hand item, Y3 the steps in the
 * teacher's order. So every type is correct when the answer reads 0, 1, 2, …
 */
export type Answer = number[];
export const BLANK = -1;

export function choicesOf(q: BankQuestion): Localized[] {
  switch (q.type) {
    case 'Y1':
      return [q.correct, ...q.wrong];
    case 'Y2':
      return [...q.pairs.map((pair) => pair.right), ...q.extra];
    case 'Y3':
      return q.steps;
  }
}

function answerLength(q: BankQuestion): number {
  return q.type === 'Y1' ? 1 : q.type === 'Y2' ? q.pairs.length : q.steps.length;
}

export function isAnswered(q: BankQuestion, answer?: Answer): boolean {
  return answer?.length === answerLength(q) && !answer.includes(BLANK);
}

export function isCorrect(q: BankQuestion, answer?: Answer): boolean {
  return isAnswered(q, answer) && answer!.every((choice, index) => choice === index);
}

/** Puts `choice` beside the left-hand item `left`; picking it again clears it. */
export function pickMatch(q: BankQuestion, answer: Answer | undefined, left: number, choice: number): Answer {
  const current = answer ?? Array<number>(answerLength(q)).fill(BLANK);
  // An option fits one item only, so it moves instead of repeating.
  return current.map((value, index) =>
    index === left ? (value === choice ? BLANK : choice) : value === choice ? BLANK : value
  );
}

/** Appends a step to the order, or takes it out if it is already there. */
export function pickStep(answer: Answer | undefined, step: number): Answer {
  const current = answer ?? [];
  return current.includes(step) ? current.filter((value) => value !== step) : [...current, step];
}

/** The correct answer as text, for the forum. */
export function correctText(q: BankQuestion, lang: AppLanguage): string {
  switch (q.type) {
    case 'Y1':
      return localize(q.correct, lang);
    case 'Y2':
      return q.pairs.map((p) => `${localize(p.left, lang)} — ${localize(p.right, lang)}`).join('; ');
    case 'Y3':
      return q.steps.map((step, index) => `${index + 1}) ${localize(step, lang)}`).join('; ');
  }
}

export function gradeSections(
  questions: BankQuestion[],
  answers: Record<string, Answer>
): SectionResults {
  const results: SectionResults = {};
  for (const q of questions) {
    const metric = (results[q.section] ??= { correct: 0, total: 0 });
    metric.total += 1;
    if (isCorrect(q, answers[q.id])) metric.correct += 1;
  }
  return results;
}

export function totals(sections: SectionResults): TopicMetric {
  return Object.values(sections).reduce(
    (sum, item) => ({ correct: sum.correct + item.correct, total: sum.total + item.total }),
    { correct: 0, total: 0 }
  );
}

/**
 * Sections in the order worth studying: first where the most points can still be gained,
 * then where the smaller share was correct, then exam order. Finished sections are left out.
 */
export function studyOrder(sections: SectionResults): SectionId[] {
  const open = SECTION_IDS.filter((id) => {
    const item = sections[id];
    return item && item.correct < item.total;
  });
  const missed = (id: SectionId) => sections[id]!.total - sections[id]!.correct;
  // With equally many points to gain, the smaller section has the smaller correct share.
  return open.sort((a, b) => missed(b) - missed(a) || sections[a]!.total - sections[b]!.total);
}

/** The app's broader topics, used by its analytics and practice tests. */
export const SECTION_TOPIC: Record<SectionId, MathTopic> = {
  numbers: 'algebra',
  expressions: 'algebra',
  progressions: 'algebra',
  equations: 'algebra',
  combinatorics: 'algebra',
  probability: 'algebra',
  binomial: 'algebra',
  analysis: 'analysis',
  planimetry: 'geometry',
  stereometry: 'stereometry',
  standards: 'methodology',
  pedagogy: 'methodology',
  method: 'methodology',
};

/** Topic totals for the analytics, each carrying its specification sections. */
export function toTopicBreakdown(sections: SectionResults): AttemptBreakdown {
  const map: AttemptBreakdown = {};
  for (const id of SECTION_IDS) {
    const item = sections[id];
    if (!item) continue;
    const topic = (map[SECTION_TOPIC[id]] ??= { correct: 0, total: 0, sections: {} });
    topic.correct += item.correct;
    topic.total += item.total;
    topic.sections![id] = { ...item };
  }
  return map;
}

/** Reads section results back from a saved attempt; null if it is not a diagnostic one. */
export function sectionResultsOf(
  attempt: Pick<TestAttempt, 'testId' | 'topicBreakdown'>
): SectionResults | null {
  if (attempt.testId !== DIAGNOSTIC_TEST_ID) return null;
  const results: SectionResults = {};
  for (const topic of Object.values(attempt.topicBreakdown)) Object.assign(results, topic?.sections);
  return Object.keys(results).length > 0 ? results : null;
}

/** One sitting. It is kept in the browser, so a reload does not lose two hours of work. */
export interface DiagnosticSession {
  /** Also the id of the saved attempt, so saving again cannot create a second one. */
  attemptId: string;
  startedAt: number;
  finishedAt?: number;
  /** The result has reached the database. */
  saved?: boolean;
  questionIds: string[];
  /** For each question, the order in which its choices are shown. */
  orders: Record<string, number[]>;
  answers: Record<string, Answer>;
  flagged: string[];
  /** Time on each question; missing in a sitting begun before it was counted. */
  timing?: Timing;
}

export function createSession(
  questions: BankQuestion[],
  now = Date.now(),
  random: () => number = Math.random
): DiagnosticSession {
  const orders: DiagnosticSession['orders'] = {};
  for (const q of questions) {
    const order = choicesOf(q).map((_, index) => index);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    orders[q.id] = order;
  }
  return {
    attemptId: `diag_${now}_${random().toString(36).slice(2, 10)}`,
    startedAt: now,
    questionIds: questions.map((q) => q.id),
    orders,
    answers: {},
    flagged: [],
  };
}

export function secondsLeft(session: DiagnosticSession, now = Date.now()): number {
  const end = session.startedAt + DIAGNOSTIC_DURATION_SEC * 1000;
  return Math.max(0, Math.ceil((end - now) / 1000));
}

/** Ends the sitting; one left open past the limit counts as ended at the limit. */
export function finishSession(session: DiagnosticSession, now = Date.now()): DiagnosticSession {
  if (session.finishedAt) return session;
  const end = session.startedAt + DIAGNOSTIC_DURATION_SEC * 1000;
  const finishedAt = Math.min(now, end);
  const timing = session.timing && { spent: settle(session.timing, finishedAt).spent };
  return { ...session, finishedAt, ...(timing && { timing }) };
}

export function durationSec(session: DiagnosticSession): number {
  return Math.max(1, Math.round(((session.finishedAt ?? Date.now()) - session.startedAt) / 1000));
}

/** The session's questions, or null when the banks have changed too much to continue it. */
export function sessionQuestions(
  session: DiagnosticSession,
  banks: QuestionBank[]
): BankQuestion[] | null {
  const byId = new Map(banks.flatMap((bank) => bank.questions).map((q) => [q.id, q]));
  const questions: BankQuestion[] = [];
  for (const id of session.questionIds) {
    const q = byId.get(id);
    if (!q || session.orders[id]?.length !== choicesOf(q).length) return null;
    questions.push(q);
  }
  return questions;
}

const storageKey = (uid: string) => `kaaatest-diagnostika-${uid}`;

export function loadSession(uid: string): DiagnosticSession | null {
  try {
    const saved = JSON.parse(storageFor(uid).getItem(storageKey(uid)) ?? 'null');
    if (!saved?.attemptId || !saved.startedAt || !Array.isArray(saved.questionIds)) return null;
    // The page was closed on this question; the time away from it is not time spent on it.
    if (saved.timing) delete saved.timing.current;
    return saved;
  } catch {
    return null;
  }
}

export function storeSession(uid: string, session: DiagnosticSession | null): void {
  try {
    if (session) storageFor(uid).setItem(storageKey(uid), JSON.stringify(session));
    else storageFor(uid).removeItem(storageKey(uid));
  } catch {
    // Private mode or a full store: the test still works, it just cannot survive a reload.
  }
}
