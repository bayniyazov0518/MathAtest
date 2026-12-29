import { getStarterPracticeBank } from '../data/mathQuestionBank';
import { bankUse, withSolutions, type BankUse, type QuestionBank, type Solutions } from './bank';
import { applyEdits } from './contentEdits';
import { loadEdits } from './editsStore';

/**
 * Every JSON file in ./banks is a bank; adding a file is all it takes to add one. These are
 * public. The banks tests are made from are only in the database, see testBanksStore.
 */
const files = import.meta.glob<QuestionBank>('./banks/*.json', { import: 'default' });

/** Every bank of the files as it is there, for the page where admins change the questions. */
export async function loadOriginalBanks(): Promise<QuestionBank[]> {
  return Promise.all([originalStarterBank(), ...Object.values(files).map((load) => load())]);
}

/**
 * Loaded on demand, so the questions stay out of the first page load. Practice never gets
 * diagnostic questions: having practised them would make a repeated diagnostic misleading.
 * Questions an admin has deleted are marked as hidden.
 */
export async function loadBanks(use: BankUse): Promise<QuestionBank[]> {
  const [edits, ...banks] = await Promise.all([
    loadEdits(),
    ...Object.values(files).map((load) => load()),
  ]);
  return applyEdits(banks.filter((bank) => bankUse(bank) === use), edits);
}

/** The first 35 questions as a bank. Their worked solutions are a separate file, also loaded on demand. */
async function originalStarterBank(): Promise<QuestionBank> {
  const { default: solutions } = await import('../data/starterSolutions.json');
  return withSolutions(getStarterPracticeBank(), solutions as unknown as Solutions);
}

export async function loadStarterBank(): Promise<QuestionBank> {
  const [bank, edits] = await Promise.all([originalStarterBank(), loadEdits()]);
  return applyEdits([bank], edits)[0];
}
