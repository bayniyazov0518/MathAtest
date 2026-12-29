import { useMemo } from 'react';
import type { AppLanguage } from '../i18n/types';
import type { CustomTest } from '../types';
import { starterQuestions } from './contentEdits';
import { useContentEdits } from './editsStore';
import { testInLanguage } from './testBank';

/** Published tests in the reader's language. */
export function useTestsInLanguage(tests: CustomTest[], lang: AppLanguage): CustomTest[] {
  const edits = useContentEdits();
  const starter = useMemo(
    () => new Map(starterQuestions(lang, edits).map((q) => [q.id, q])),
    [edits, lang]
  );
  return useMemo(() => tests.map((test) => testInLanguage(test, starter, lang)), [tests, starter, lang]);
}
