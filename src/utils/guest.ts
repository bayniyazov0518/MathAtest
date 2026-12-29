import type { TeacherProfile } from '../types';

/** A visitor looking around without signing in. Never a real uid, and never written to the database. */
export const GUEST_UID = 'guest';

export const isGuest = (uid: string) => uid === GUEST_UID;

export const guestProfile = (displayName: string): TeacherProfile => ({
  uid: GUEST_UID,
  displayName,
  school: '',
  role: 'teacher',
  cohortGroup: 'math-25',
  avgScore: 0,
  bestScore: 0,
  testsCompleted: 0,
  weeklyPoints: 0,
  streakDays: 0,
  weakestTopic: 'algebra',
  topicStats: {},
});

const guestMemory = new Map<string, string>();
const guestStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = {
  getItem: (key) => guestMemory.get(key) ?? null,
  setItem: (key, value) => void guestMemory.set(key, value),
  removeItem: (key) => void guestMemory.delete(key),
};

/** Where unfinished work is kept: the browser for a teacher, only the open page for a guest. */
export const storageFor = (uid: string) => (isGuest(uid) ? guestStorage : localStorage);
