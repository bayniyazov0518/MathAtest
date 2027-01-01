import type { BankQuestion, QuestionBank } from './bank';
import { SECTION_IDS, type SectionId } from './spec2026';
import { storageFor } from '../utils/guest';

/**
 * Adaptive practice: a right answer makes the next question one level harder, a wrong one a level
 * easier. It counts in no rating, since everyone gets different questions.
 */
export type Difficulty = BankQuestion['difficulty'];
export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
export const ADAPTIVE_COUNT = 10;
export const LEVEL_POINTS: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };

export interface AdaptiveAnswer {
  difficulty: Difficulty;
  correct: boolean;
}

export type AdaptivePools = Partial<Record<SectionId, BankQuestion[]>>;

/** The questions of each section that has enough of them for one sitting. */
export function adaptivePools(banks: QuestionBank[]): AdaptivePools {
  const questions = banks.flatMap((bank) => bank.questions).filter((q) => !q.hidden);
  const pools: AdaptivePools = {};
  for (const id of SECTION_IDS) {
    const pool = questions.filter((q) => q.section === id);
    if (pool.length >= ADAPTIVE_COUNT) pools[id] = pool;
  }
  return pools;
}

export function levelAfter({ difficulty, correct }: AdaptiveAnswer): Difficulty {
  const place = DIFFICULTIES.indexOf(difficulty) + (correct ? 1 : -1);
  return DIFFICULTIES[Math.min(DIFFICULTIES.length - 1, Math.max(0, place))];
}

/**
 * The next question of the wanted level, or of the nearest one that has any left. Questions not
 * met before come first, then those met longest ago. `seen` lists ids, the latest last.
 */
export function pickQuestion(
  pool: BankQuestion[],
  wanted: Difficulty,
  used: string[],
  seen: string[],
  random: () => number = Math.random
): BankQuestion | null {
  const left = pool.filter((q) => !used.includes(q.id));
  const place = DIFFICULTIES.indexOf(wanted);
  const levels = [...DIFFICULTIES].sort(
    (a, b) => Math.abs(DIFFICULTIES.indexOf(a) - place) - Math.abs(DIFFICULTIES.indexOf(b) - place)
  );
  for (const level of levels) {
    const same = left.filter((q) => q.difficulty === level);
    if (!same.length) continue;
    const fresh = same.filter((q) => !seen.includes(q.id));
    if (fresh.length) return fresh[Math.floor(random() * fresh.length)];
    return same.reduce((a, b) => (seen.lastIndexOf(b.id) < seen.lastIndexOf(a.id) ? b : a));
  }
  return null;
}

export function pointsOf(answers: AdaptiveAnswer[]): number {
  return answers.reduce((sum, item) => sum + (item.correct ? LEVEL_POINTS[item.difficulty] : 0), 0);
}

/** The points for answering everything right, which depends on how many hard questions there are. */
export function mostPoints(pool: BankQuestion[]): number {
  const answers: AdaptiveAnswer[] = [];
  const used: string[] = [];
  let wanted: Difficulty = 'easy';
  while (used.length < ADAPTIVE_COUNT) {
    const q = pickQuestion(pool, wanted, used, []);
    if (!q) break;
    const answer = { difficulty: q.difficulty, correct: true };
    used.push(q.id);
    answers.push(answer);
    wanted = levelAfter(answer);
  }
  return pointsOf(answers);
}

/** The hardest level with at least two right answers that are half of those given there. */
export function reachedLevel(answers: AdaptiveAnswer[]): Difficulty {
  const reached = DIFFICULTIES.filter((level) => {
    const here = answers.filter((item) => item.difficulty === level);
    const right = here.filter((item) => item.correct).length;
    return right >= 2 && right * 2 >= here.length;
  });
  return reached[reached.length - 1] ?? 'easy';
}

export interface AdaptiveBest {
  points: number;
  level: Difficulty;
  finishedAt: number;
}

export interface AdaptiveHistory {
  /** Ids of the questions met, the latest last. */
  seen: string[];
  best: Partial<Record<SectionId, AdaptiveBest>>;
}

const MAX_SEEN = 500;
const storageKey = (uid: string) => `kaaatest-maslasiwshi-${uid}`;

/** Kept only in this browser. */
export function loadHistory(uid: string): AdaptiveHistory {
  try {
    const saved = JSON.parse(storageFor(uid).getItem(storageKey(uid)) ?? 'null');
    return { seen: Array.isArray(saved?.seen) ? saved.seen : [], best: saved?.best ?? {} };
  } catch {
    return { seen: [], best: {} };
  }
}

export function storeHistory(uid: string, history: AdaptiveHistory): void {
  try {
    storageFor(uid).setItem(
      storageKey(uid),
      JSON.stringify({ ...history, seen: history.seen.slice(-MAX_SEEN) })
    );
  } catch {
    // Private mode or a full store: the practice still works, questions may only repeat sooner.
  }
}

export function markSeen(uid: string, id: string): void {
  const history = loadHistory(uid);
  storeHistory(uid, { ...history, seen: [...history.seen.filter((item) => item !== id), id] });
}

/** Keeps the result if it is the best one of the section. */
export function storeBest(uid: string, section: SectionId, result: AdaptiveBest): void {
  const history = loadHistory(uid);
  const before = history.best[section];
  if (before && before.points >= result.points) return;
  storeHistory(uid, { ...history, best: { ...history.best, [section]: result } });
}
