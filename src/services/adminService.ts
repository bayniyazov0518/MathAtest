import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { COHORT_GROUP, db, handleFirestoreError, OperationType } from '../firebase';
import type { TeacherProfile, TestAttempt } from '../types';
import { getDayKey, getWeekKey } from '../utils/dateUtils';
import { RESET_TEST_ID, resetTimeOf } from '../utils/resetResults';

/** Firestore takes at most 500 writes in one batch. */
const DELETE_AT_ONCE = 400;

/** The Google address a person signed in with; null if they never signed in. */
export async function fetchEmail(uid: string): Promise<string | null> {
  try {
    const snap = await getDoc(doc(db, 'userPrivate', uid));
    return snap.exists() ? (snap.data().email as string) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `userPrivate/${uid}`);
  }
}

/** The /admins record gives the rights, the role shows the panel: both change together. */
export async function setAdmin(uid: string, admin: boolean): Promise<void> {
  const batch = writeBatch(db);
  const record = doc(db, 'admins', uid);
  if (admin) batch.set(record, { uid, createdAt: serverTimestamp() });
  else batch.delete(record);
  batch.update(doc(db, 'profiles', uid), {
    role: admin ? 'methodist' : 'teacher',
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${uid}`);
  }
}

/**
 * Deletes every saved result of a person and sets their statistics to zero. Cannot be undone.
 * The statistics go last, so after a failure half way the same button finishes the work.
 */
export async function resetResults(person: TeacherProfile): Promise<void> {
  const { uid } = person;
  const saved = query(
    collection(db, 'attempts'),
    where('uid', '==', uid),
    where('cohortGroup', '==', COHORT_GROUP),
    limit(DELETE_AT_ONCE)
  );
  try {
    for (;;) {
      const snap = await getDocs(saved);
      const batch = writeBatch(db);
      for (const item of snap.docs) batch.delete(item.ref);
      const isLast = snap.size < DELETE_AT_ONCE;
      if (isLast) {
        // Tells the person's own browser to forget the results it keeps, see resetResults.ts.
        batch.set(doc(db, 'attempts', `${RESET_TEST_ID}_${Date.now()}_${uid}`.slice(0, 128)), {
          uid,
          displayName: person.displayName.slice(0, 80),
          testId: RESET_TEST_ID,
          testTitle: 'Reset',
          topic: 'all',
          cadence: 'daily',
          scorePercent: 0,
          correctCount: 0,
          totalCount: 1,
          durationSec: 0,
          dayKey: getDayKey(),
          weekKey: getWeekKey(),
          topicBreakdown: {},
          cohortGroup: COHORT_GROUP,
          createdAt: serverTimestamp(),
        });
        batch.update(doc(db, 'profiles', uid), {
          avgScore: 0,
          bestScore: 0,
          testsCompleted: 0,
          weeklyPoints: 0,
          streakDays: 0,
          weakestTopic: 'algebra',
          topicStats: {},
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      if (isLast) return;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `attempts of ${uid}`);
  }
}

/**
 * Deletes a person's profile, address and results. Cannot be undone. Their discussion posts stay,
 * and signing in again starts an empty account. Admins must first be made teachers.
 */
export async function deletePerson(person: TeacherProfile): Promise<void> {
  const { uid } = person;
  // Before the profile, so after a failure half way the person is still listed to try again. It
  // also leaves the marker that makes the person's own browser forget its copy of the results.
  await resetResults(person);
  const batch = writeBatch(db);
  batch.delete(doc(db, 'profiles', uid));
  batch.delete(doc(db, 'userPrivate', uid));
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `profiles/${uid}`);
  }
}

/** Calls back with the time of the person's last reset, now and whenever a new one happens. */
export function watchReset(uid: string, onReset: (at: number) => void): () => void {
  return onSnapshot(
    query(collection(db, 'attempts'), where('uid', '==', uid), where('testId', '==', RESET_TEST_ID)),
    (snap) => {
      const at = resetTimeOf(snap.docs.map((d) => d.data() as TestAttempt));
      if (at) onReset(at);
    },
    (error) => console.warn('Reset marker was not read', error)
  );
}
