import type { AppLanguage } from '../i18n/types';
import { figureProblems, type Figure } from './figure';
import {
  LEVEL_IDS,
  SECTION_IDS,
  SPEC_2026,
  type CognitiveLevel,
  type SectionId,
} from './spec2026';

/** One string for all languages (formulas), or a text per language. */
export type Localized = string | Record<AppLanguage, string>;

/** The drawing that belongs to the statement; other drawings appear only in the solution. */
export const MAIN_FIGURE = 'main';

/** One step of a worked solution. */
export interface SolutionStep {
  /** What is done in this step. */
  title: Localized;
  /** Why it is allowed: the theorem or the rule. */
  reason?: Localized;
  /** The calculation. */
  calc?: Localized;
  /** Which drawing the step shows; the main one if left out. */
  figure?: string;
  /** Drawing elements that appear in this step and stay; a shaded area stays only while marked. */
  add?: string[];
  /** Drawing elements this step is about; they are highlighted. */
  mark?: string[];
}

interface QuestionBase {
  /** Unique across all banks. */
  id: string;
  section: SectionId;
  level: CognitiveLevel;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: Localized;
  /** The short solution. */
  solution: Localized;
  /** The same solution step by step, for the questions that have one. */
  solutionSteps?: SolutionStep[];
  /** A quicker way to the answer, from tips.json. */
  tip?: Localized;
  /** Deleted by an admin: no longer given to anyone, but a sitting that has it can go on. */
  hidden?: boolean;
  /** An admin's edit made the worked steps out of date, so they are not shown. */
  stepsHidden?: boolean;
  /** Drawings by name; `main` is shown with the statement. */
  figures?: Record<string, Figure>;
}

/** Y1: one correct answer. Options carry no order, so the screen must shuffle them. */
export interface SingleChoiceQuestion extends QuestionBase {
  type: 'Y1';
  correct: Localized;
  wrong: Localized[];
}

/** Y2: matching. `extra` holds right-hand options that match nothing. */
export interface MatchingQuestion extends QuestionBase {
  type: 'Y2';
  pairs: { left: Localized; right: Localized }[];
  extra: Localized[];
}

/** Y3: ordering. `steps` are stored in the correct order. */
export interface OrderingQuestion extends QuestionBase {
  type: 'Y3';
  steps: Localized[];
}

export type BankQuestion = SingleChoiceQuestion | MatchingQuestion | OrderingQuestion;

/** `tests`: ready questions the methodist picks from when making a test. */
export type BankUse = 'diagnostic' | 'practice' | 'tests';

export interface QuestionBank {
  id: string;
  spec: typeof SPEC_2026.id;
  title: Localized;
  /** Where the questions appear; a bank without it is a diagnostic one. */
  use?: BankUse;
  /** `draft` until the methodist has approved the questions. */
  status: 'draft' | 'approved';
  questions: BankQuestion[];
}

export function bankUse(bank: QuestionBank): BankUse {
  return bank.use ?? 'diagnostic';
}

/** Worked solutions kept apart from their questions, by question id. */
export type Solutions = Record<string, Pick<QuestionBase, 'solutionSteps' | 'figures'>>;

export function withSolutions(bank: QuestionBank, solutions: Solutions): QuestionBank {
  return { ...bank, questions: bank.questions.map((q) => ({ ...q, ...solutions[q.id] })) };
}

/** Quicker ways to the answer, by question id. */
export type Tips = Record<string, Localized>;

export function withTips(bank: QuestionBank, tips: Tips): QuestionBank {
  return { ...bank, questions: bank.questions.map((q) => (tips[q.id] ? { ...q, tip: tips[q.id] } : q)) };
}

const LANGS: AppLanguage[] = ['kaa', 'uz', 'ru'];

export function localize(text: Localized, lang: AppLanguage): string {
  return typeof text === 'string' ? text : text[lang];
}

/** The drawing of the statement without anything that only the solution adds. */
export function givenElements(q: BankQuestion): string[] {
  const added = new Set((q.solutionSteps ?? []).flatMap((step) => step.add ?? []));
  return (q.figures?.[MAIN_FIGURE]?.elements ?? []).map((el) => el.id).filter((id) => !added.has(id));
}

export interface StepView {
  figure: Figure;
  shown: string[];
  marked: string[];
}

/** What each solution step draws; null for a step without a drawing. */
export function stepViews(q: BankQuestion): (StepView | null)[] {
  const steps = q.solutionSteps ?? [];
  const added = new Set(steps.flatMap((step) => step.add ?? []));
  return steps.map((step, index) => {
    const name = step.figure ?? MAIN_FIGURE;
    const figure = q.figures?.[name];
    if (!figure) return null;
    const later = new Set(
      steps
        .slice(index + 1)
        .filter((item) => (item.figure ?? MAIN_FIGURE) === name)
        .flatMap((item) => item.add ?? [])
    );
    const marked = step.mark ?? [];
    // Shading left over from earlier steps would look like the area the problem asks about.
    const shaded = (el: Figure['elements'][number]) => 'area' in el || 'sector' in el || 'between' in el;
    const shown = figure.elements
      .filter((el) => !later.has(el.id) && !(shaded(el) && added.has(el.id) && !marked.includes(el.id)))
      .map((el) => el.id);
    return { figure, shown, marked };
  });
}

/** The statement for places that show text only, such as the forum. */
export function promptText(q: BankQuestion, lang: AppLanguage): string {
  const figure = q.figures?.[MAIN_FIGURE];
  return localize(q.prompt, lang) + (figure ? ` (${localize(figure.alt, lang)})` : '');
}

/** Returns readable problems; an empty list means the banks can be used together. */
export function validateBanks(banks: QuestionBank[]): string[] {
  const problems: string[] = [];
  const bankIds = new Set<string>();
  const questionIds = new Set<string>();

  for (const bank of banks) {
    if (bankIds.has(bank.id)) problems.push(`${bank.id}: duplicate bank id`);
    bankIds.add(bank.id);
    if (bank.spec !== SPEC_2026.id) problems.push(`${bank.id}: unknown spec ${bank.spec}`);
    if (!['draft', 'approved'].includes(bank.status)) problems.push(`${bank.id}: bad status`);

    if (!['diagnostic', 'practice', 'tests'].includes(bankUse(bank))) problems.push(`${bank.id}: bad use`);

    for (const q of bank.questions) {
      const report = (message: string) => problems.push(`${bank.id}/${q.id}: ${message}`);
      const checkTexts = (name: string, texts: Localized[]) => {
        for (const lang of LANGS) {
          const values = texts.map((text) => (text ? localize(text, lang)?.trim() : ''));
          if (values.some((value) => !value)) report(`${name} has an empty ${lang} text`);
          if (new Set(values).size !== values.length) report(`${name} repeats in ${lang}`);
        }
      };

      if (questionIds.has(q.id)) report('duplicate question id');
      questionIds.add(q.id);
      if (!SECTION_IDS.includes(q.section)) report(`unknown section ${q.section}`);
      if (!LEVEL_IDS.includes(q.level)) report(`unknown level ${q.level}`);
      if (!['easy', 'medium', 'hard'].includes(q.difficulty)) report('bad difficulty');
      checkTexts('prompt', [q.prompt]);
      checkTexts('solution', [q.solution]);

      for (const [name, figure] of Object.entries(q.figures ?? {})) {
        checkTexts(`drawing ${name}`, [figure.alt]);
        for (const el of figure.elements) {
          if ('label' in el && el.label) checkTexts(`drawing ${name} label`, [el.label]);
        }
        for (const problem of figureProblems(figure)) report(`drawing ${name}: ${problem}`);
      }
      if (q.solutionSteps?.length === 0) report('solutionSteps is empty');
      (q.solutionSteps ?? []).forEach((step, index) => {
        const at = `solution step ${index + 1}`;
        checkTexts(at, [step.title]);
        if (step.reason) checkTexts(at, [step.reason]);
        if (step.calc) checkTexts(at, [step.calc]);
        const figure = q.figures?.[step.figure ?? MAIN_FIGURE];
        if (step.figure && !figure) report(`${at}: unknown drawing ${step.figure}`);
        for (const id of [...(step.add ?? []), ...(step.mark ?? [])]) {
          if (!figure?.elements.some((el) => el.id === id)) report(`${at}: unknown element ${id}`);
        }
      });

      switch (q.type) {
        case 'Y1':
          if (q.wrong?.length !== 3) report('Y1 needs exactly 3 wrong options');
          checkTexts('options', [q.correct, ...(q.wrong ?? [])]);
          break;
        case 'Y2':
          if (!(q.pairs?.length >= 3)) report('Y2 needs at least 3 pairs');
          checkTexts('left side', (q.pairs ?? []).map((pair) => pair.left));
          checkTexts('right side', [...(q.pairs ?? []).map((pair) => pair.right), ...(q.extra ?? [])]);
          break;
        case 'Y3':
          if (!(q.steps?.length >= 3)) report('Y3 needs at least 3 steps');
          checkTexts('steps', q.steps ?? []);
          break;
        default:
          report(`unknown type ${(q as { type: string }).type}`);
      }
    }
  }
  return problems;
}

export interface Assembly {
  /** In exam order: section by section, as in the specification. */
  questions: BankQuestion[];
  /** Sections the banks could not fill, with the number of missing questions. */
  missing: Partial<Record<SectionId, number>>;
  levels: Record<CognitiveLevel, number>;
}

type LevelCounts = Record<CognitiveLevel, number>;

function shuffled<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Every way to take `need` questions given how many of each level are available. */
function levelMixes(available: LevelCounts, need: number): LevelCounts[] {
  const mixes: LevelCounts[] = [];
  for (let know = 0; know <= Math.min(available.know, need); know += 1) {
    for (let reason = 0; reason <= Math.min(available.reason, need - know); reason += 1) {
      const apply = need - know - reason;
      if (apply <= available.apply) mixes.push({ know, apply, reason });
    }
  }
  return mixes;
}

/**
 * Builds one test from any number of banks. Section counts always follow the
 * specification; cognitive levels are as close to it as the banks allow.
 */
export function assembleTest(
  banks: QuestionBank[],
  options: { exclude?: ReadonlySet<string>; random?: () => number } = {}
): Assembly {
  const random = options.random ?? Math.random;
  const missing: Assembly['missing'] = {};
  const pool = shuffled(
    banks.flatMap((bank) => bank.questions).filter((q) => !q.hidden && !options.exclude?.has(q.id)),
    random
  );

  // Section by section, keep one plan for each reachable total of cognitive levels.
  // Choosing greedily instead can get stuck short of the exact distribution.
  let plans = new Map<string, { totals: LevelCounts; mixes: LevelCounts[] }>([
    ['', { totals: { know: 0, apply: 0, reason: 0 }, mixes: [] }],
  ]);
  for (const section of SECTION_IDS) {
    const available: LevelCounts = { know: 0, apply: 0, reason: 0 };
    for (const q of pool) if (q.section === section) available[q.level] += 1;
    const total = available.know + available.apply + available.reason;
    const need = Math.min(SPEC_2026.sections[section], total);
    if (need < SPEC_2026.sections[section]) missing[section] = SPEC_2026.sections[section] - need;

    const mixes = levelMixes(available, need);
    const next: typeof plans = new Map();
    for (const plan of shuffled([...plans.values()], random)) {
      for (const mix of shuffled(mixes, random)) {
        const totals: LevelCounts = {
          know: plan.totals.know + mix.know,
          apply: plan.totals.apply + mix.apply,
          reason: plan.totals.reason + mix.reason,
        };
        const key = `${totals.know}/${totals.reason}`;
        if (!next.has(key)) next.set(key, { totals, mixes: [...plan.mixes, mix] });
      }
    }
    plans = next;
  }

  const distance = (counts: LevelCounts) =>
    LEVEL_IDS.reduce((sum, level) => sum + Math.abs(counts[level] - SPEC_2026.levels[level]), 0);
  const best = [...plans.values()].reduce((a, b) =>
    distance(b.totals) < distance(a.totals) ? b : a
  );

  const questions = SECTION_IDS.flatMap((section, index) => {
    const left = { ...best.mixes[index] };
    return pool.filter((q) => q.section === section && left[q.level]-- > 0);
  });
  return { questions, missing, levels: best.totals };
}
