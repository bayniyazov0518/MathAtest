import type { MathQuestion } from '../types';

/**
 * Replaces retired Karakalpak terms. The app's own texts already use the new ones;
 * this is for texts saved in Firestore before the change. Suffixes stay as they are.
 */
export function correctTerms(text: string): string {
  return text
    .replaceAll('túbir', 'koren')
    .replaceAll('Túbir', 'Koren')
    .replaceAll('sınaq', 'sınaw')
    .replaceAll('Sınaq', 'Sınaw')
    .replace(/(anıqlanıw|mánisler) taraw/giu, '$1 oblast');
}

/** Tests in Firestore keep a copy of each question as it was when the test was made. */
export function correctQuestionTerms(q: MathQuestion): MathQuestion {
  return {
    ...q,
    prompt: correctTerms(q.prompt),
    options: q.options.map(correctTerms) as MathQuestion['options'],
    explanation: correctTerms(q.explanation),
  };
}
