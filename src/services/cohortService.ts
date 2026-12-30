import {
  collection,
  endBefore,
  getCountFromServer,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
  type QuerySnapshot,
} from 'firebase/firestore';
import { COHORT_GROUP, db } from '../firebase';
import type { TeacherProfile } from '../types';
import { rankOf, type Standing } from '../utils/ranking';
import { correctProfile } from '../utils/terminology';

/** How long a teacher's copy of the list is shown again before it is read anew. */
const LIST_KEPT_MS = 10 * 60_000;

const cohort = () => query(collection(db, 'profiles'), where('cohortGroup', '==', COHORT_GROUP));
const listQuery = () => query(cohort(), limit(250));
const toProfiles = (snap: QuerySnapshot) =>
  snap.docs.map((d) => correctProfile(d.data() as TeacherProfile));

let kept: { uid: string; at: number; list: Promise<TeacherProfile[]> } | undefined;

/**
 * Everybody's profile, read once: every person in the list is one of the day's free reads,
 * so it is asked for only by the pages that show all of them.
 */
export function fetchCohort(uid: string): Promise<TeacherProfile[]> {
  if (kept?.uid === uid && Date.now() - kept.at < LIST_KEPT_MS) return kept.list;
  const entry = { uid, at: Date.now(), list: getDocs(listQuery()).then(toProfiles) };
  kept = entry;
  entry.list.catch(() => {
    if (kept === entry) kept = undefined;
  });
  return entry.list;
}

/** For admins, who watch the list while others work. */
export function watchCohort(
  onList: (list: TeacherProfile[]) => void,
  onError: (error: Error) => void
): () => void {
  return onSnapshot(listQuery(), (snap) => onList(toProfiles(snap)), onError);
}

/**
 * The person's place, counted by the server: a read or two instead of one for every person.
 * Needs the index profiles: cohortGroup up, weeklyPoints down, avgScore down.
 */
export async function fetchStanding(
  profile: Pick<TeacherProfile, 'uid' | 'weeklyPoints' | 'avgScore'>
): Promise<Standing> {
  try {
    const ahead = query(
      cohort(),
      orderBy('weeklyPoints', 'desc'),
      orderBy('avgScore', 'desc'),
      endBefore(profile.weeklyPoints, profile.avgScore)
    );
    const [before, all] = await Promise.all([getCountFromServer(ahead), getCountFromServer(cohort())]);
    return { rank: before.data().count + 1, total: all.data().count };
  } catch (error) {
    if ((error as { code?: string }).code !== 'failed-precondition') throw error;
    console.warn('The index for the place is missing, the whole list is read instead', error);
    return rankOf(await fetchCohort(profile.uid), profile);
  }
}
