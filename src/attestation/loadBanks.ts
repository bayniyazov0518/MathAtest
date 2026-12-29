import { getStarterPracticeBank } from '../data/mathQuestionBank';
import { bankUse, withSolutions, type BankUse, type QuestionBank, type Solutions } from './bank';

/** Every JSON file in ./banks is a bank; adding a file is all it takes to add one. */
const files = import.meta.glob<QuestionBank>('./banks/*.json', { import: 'default' });

/**
 * Loaded on demand, so the questions stay out of the first page load. Practice never gets
 * diagnostic questions: having practised them would make a repeated diagnostic misleading.
 */
export async function loadBanks(use: BankUse): Promise<QuestionBank[]> {
  const banks = await Promise.all(Object.values(files).map((load) => load()));
  return banks.filter((bank) => bankUse(bank) === use);
}

const testFiles = import.meta.glob<QuestionBank>('./banks/test-bazasi-*.json', { import: 'default' });

/** The banks of the methodist's picker, without loading the others: every teacher needs them. */
export function loadTestBanks(): Promise<QuestionBank[]> {
  return Promise.all(Object.values(testFiles).map((load) => load()));
}

/** The first 35 questions as a bank. Their worked solutions are a separate file, also loaded on demand. */
export async function loadStarterBank(): Promise<QuestionBank> {
  const { default: solutions } = await import('../data/starterSolutions.json');
  return withSolutions(getStarterPracticeBank(), solutions as unknown as Solutions);
}
