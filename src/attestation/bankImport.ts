import { correctKaaUnits } from '../utils/terminology';
import { bankUse, validateBanks, type QuestionBank } from './bank';

/** Firestore refuses a list inside a list, and tests keep a copy of the drawing. */
function hasNestedList(value: unknown, inList = false): boolean {
  if (Array.isArray(value)) return inList || value.some((item) => hasNestedList(item, true));
  if (value && typeof value === 'object') return Object.values(value).some((item) => hasNestedList(item));
  return false;
}

/**
 * Reads a file with one test bank or a list of them. Throws if anything in it is not usable.
 * `others` are the banks already in use: the same id twice would mix up two questions.
 */
export function parseTestBanks(text: string, others: QuestionBank[]): QuestionBank[] {
  const parsed: unknown = correctKaaUnits(JSON.parse(text));
  const banks = (Array.isArray(parsed) ? parsed : [parsed]) as QuestionBank[];
  const replaced = new Set(banks.map((bank) => bank.id));
  const problems = validateBanks([...others.filter((bank) => !replaced.has(bank.id)), ...banks]);
  for (const bank of banks) {
    if (bankUse(bank) !== 'tests') problems.push(`${bank.id}: not a test bank`);
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(bank.id)) problems.push(`${bank.id}: bad bank id`);
    for (const q of bank.questions) {
      if (q.type !== 'Y1') problems.push(`${bank.id}/${q.id}: tests take only Y1`);
      if (hasNestedList(q.figures?.main)) problems.push(`${bank.id}/${q.id}: a list inside a list`);
    }
  }
  if (banks.length === 0) problems.push('no banks');
  if (problems.length) throw new Error(problems.slice(0, 20).join('\n'));
  return banks;
}
