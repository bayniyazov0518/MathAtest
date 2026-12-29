import { useSyncExternalStore } from 'react';
import { collection, limit, onSnapshot, query } from 'firebase/firestore';
import { db } from '../firebase';
import type { ContentEdit, ContentEdits } from './contentEdits';

/** Admins' changes to the app's own questions and tests, for everyone, guests included. */
let edits: ContentEdits = {};
let arrived: Promise<void> | undefined;
const listeners = new Set<() => void>();

/** Listens once for as long as the page is open. */
function start(): Promise<void> {
  arrived ??= new Promise((resolve) => {
    onSnapshot(
      query(collection(db, 'contentEdits'), limit(1000)),
      (snap) => {
        edits = Object.fromEntries(snap.docs.map((d) => [d.id, d.data() as ContentEdit]));
        resolve();
        for (const listener of listeners) listener();
      },
      (error) => {
        // The questions still work, only as they are in the files.
        console.warn('Changes to the questions were not loaded', error);
        resolve();
      }
    );
  });
  return arrived;
}

/** Waits for the changes, but not long: without them the tests must open as well. */
export async function loadEdits(): Promise<ContentEdits> {
  await Promise.race([start(), new Promise((resolve) => setTimeout(resolve, 4000))]);
  return edits;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void start();
  return () => void listeners.delete(listener);
}

export function useContentEdits(): ContentEdits {
  return useSyncExternalStore(subscribe, () => edits);
}
