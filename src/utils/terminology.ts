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

/** The centimetre is "cm" in Karakalpak; "sm" stays right in Uzbek. */
const correctUnits = (text: string) => text.replace(/(?<![\p{L}-])sm(?!\p{L})/gu, 'cm');

/** Corrects the unit in every Karakalpak text of a value that holds texts by language. */
export function correctKaaUnits<T>(value: T, isKaa = false): T {
  if (typeof value === 'string') return (isKaa ? correctUnits(value) : value) as T;
  if (Array.isArray(value)) return value.map((item) => correctKaaUnits(item, isKaa)) as T;
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, correctKaaUnits(item, isKaa || key === 'kaa')])
  ) as T;
}

/** Letters Uzbek does not have: a typed question does not say which language it is in. */
const KARAKALPAK = /[áǵıńóú]/iu;

/** Tests in Firestore keep a copy of each question as it was when the test was made. */
export function correctQuestionTerms(q: MathQuestion): MathQuestion {
  const isKaa = KARAKALPAK.test(`${q.prompt} ${q.explanation}`.normalize('NFC'));
  const correct = (text: string) => (isKaa ? correctUnits(correctTerms(text)) : correctTerms(text));
  return {
    ...correctKaaUnits(q),
    prompt: correct(q.prompt),
    options: q.options.map(correct) as MathQuestion['options'],
    explanation: correct(q.explanation),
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
