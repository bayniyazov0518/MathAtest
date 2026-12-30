import { useSyncExternalStore } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import type { QuestionBank } from './bank';
import type { ContentEdits } from './contentEdits';
import { correctKaaUnits } from '../utils/terminology';

/**
 * The banks tests are made from. They are only in the database, where the rules open them to
 * admins alone: anything in the app's own files can be read by every visitor.
 */
export interface TestBanks {
  state: 'loading' | 'ready' | 'denied' | 'failed';
  /** As imported, without the admins' changes. */
  banks: QuestionBank[];
  edits: ContentEdits;
}

const EMPTY: TestBanks = { state: 'loading', banks: [], edits: {} };
let current = EMPTY;
let stop: (() => void) | undefined;
const listeners = new Set<() => void>();

function set(next: TestBanks) {
  current = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  stop ??= onSnapshot(
    collection(db, 'testBanks'),
    (snap) => {
      const docs = snap.docs.map((d) => d.data() as { json: string; edits?: ContentEdits });
      set({
        state: 'ready',
        banks: docs.map((d) => correctKaaUnits(JSON.parse(d.json) as QuestionBank)),
        edits: correctKaaUnits(Object.assign({}, ...docs.map((d) => d.edits ?? {})) as ContentEdits),
      });
    },
    (error) => {
      console.warn('Test banks were not loaded', error);
      set({ ...EMPTY, state: error.code === 'permission-denied' ? 'denied' : 'failed' });
    }
  );
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    // Nothing stays in memory once the admin leaves the page or signs out.
    stop?.();
    stop = undefined;
    current = EMPTY;
  };
}

/** For the admin pages only. */
export function useTestBanks(): TestBanks {
  return useSyncExternalStore(subscribe, () => current);
}
