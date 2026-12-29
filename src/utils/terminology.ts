import type { MathQuestion, TeacherProfile } from '../types';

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
    .replaceAll('tik múyesh', 'tuwrı múyesh')
    .replaceAll('Tik múyesh', 'Tuwrı múyesh')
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

/** Workplace given to a methodist's new profile. */
export const METHODIST_SCHOOL = 'Metodikalıq oray';

/** Methodist profiles made earlier hold the old default; a school typed by a person is kept. */
export function correctProfile(profile: TeacherProfile): TeacherProfile {
  return profile.school === 'Respublikalıq metodikalıq oray'
    ? { ...profile, school: METHODIST_SCHOOL }
    : profile;
}
