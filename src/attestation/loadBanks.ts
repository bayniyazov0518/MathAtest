import type { QuestionBank } from './bank';

/** Every JSON file in ./banks is a bank; adding a file is all it takes to add one. */
const files = import.meta.glob<QuestionBank>('./banks/*.json', { import: 'default' });

/** Loaded on demand, so the questions stay out of the first page load. */
export function loadBanks(): Promise<QuestionBank[]> {
  return Promise.all(Object.values(files).map((load) => load()));
}
