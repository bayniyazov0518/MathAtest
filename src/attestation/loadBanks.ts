import { bankUse, type BankUse, type QuestionBank } from './bank';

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
