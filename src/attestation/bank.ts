import type { AppLanguage } from '../i18n/types';
import {
  LEVEL_IDS,
  SECTION_IDS,
  SPEC_2026,
  type CognitiveLevel,
  type SectionId,
} from './spec2026';

/** One string for all languages (formulas), or a text per language. */
export type Localized = string | Record<AppLanguage, string>;

interface QuestionBase {
  /** Unique across all banks. */
  id: string;
  section: SectionId;
  level: CognitiveLevel;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: Localized;
  solution: Localized;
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

export interface QuestionBank {
  id: string;
  spec: typeof SPEC_2026.id;
  title: Localized;
  /** `draft` until the methodist has approved the questions. */
  status: 'draft' | 'approved';
  questions: BankQuestion[];
}

const LANGS: AppLanguage[] = ['kaa', 'uz', 'ru'];

export function localize(text: Localized, lang: AppLanguage): string {
  return typeof text === 'string' ? text : text[lang];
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

function countLevels(questions: BankQuestion[]): Record<CognitiveLevel, number> {
  const counts = { know: 0, apply: 0, reason: 0 };
  for (const q of questions) counts[q.level] += 1;
  return counts;
}

function levelDistance(questions: BankQuestion[]): number {
  const counts = countLevels(questions);
  return LEVEL_IDS.reduce((sum, l) => sum + Math.abs(counts[l] - SPEC_2026.levels[l]), 0);
}

export interface Assembly {
  /** In exam order: section by section, as in the specification. */
  questions: BankQuestion[];
  /** Sections the banks could not fill, with the number of missing questions. */
  missing: Partial<Record<SectionId, number>>;
  levels: Record<CognitiveLevel, number>;
}

/**
 * Builds one test from any number of banks. Section counts always follow the
 * specification; cognitive levels are brought as close to it as the banks allow.
 */
export function assembleTest(
  banks: QuestionBank[],
  options: { exclude?: ReadonlySet<string>; random?: () => number } = {}
): Assembly {
  const random = options.random ?? Math.random;
  const missing: Assembly['missing'] = {};
  const chosen: BankQuestion[] = [];
  const spare: BankQuestion[] = [];

  const pool = banks
    .flatMap((bank) => bank.questions)
    .filter((q) => !options.exclude?.has(q.id));
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  for (const section of SECTION_IDS) {
    const need = SPEC_2026.sections[section];
    const candidates = pool.filter((q) => q.section === section);
    chosen.push(...candidates.slice(0, need));
    spare.push(...candidates.slice(need));
    if (candidates.length < need) missing[section] = need - candidates.length;
  }

  // Swap within a section while that brings the cognitive levels closer.
  for (let improved = true; improved; ) {
    improved = false;
    for (let i = 0; i < chosen.length; i += 1) {
      for (let j = 0; j < spare.length; j += 1) {
        if (spare[j].section !== chosen[i].section || spare[j].level === chosen[i].level) continue;
        const before = levelDistance(chosen);
        [chosen[i], spare[j]] = [spare[j], chosen[i]];
        if (levelDistance(chosen) < before) improved = true;
        else [chosen[i], spare[j]] = [spare[j], chosen[i]];
      }
    }
  }

  return { questions: chosen, missing, levels: countLevels(chosen) };
}
