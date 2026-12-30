import type { TeacherProfile } from '../types';

export interface Standing {
  rank: number;
  total: number;
}

type Scores = Pick<TeacherProfile, 'weeklyPoints' | 'avgScore'>;

/** Points of the week first, then the average; people level on both share a place. */
export function rankOf(list: Scores[], own: Scores): Standing {
  const ahead = list.filter(
    (p) =>
      p.weeklyPoints > own.weeklyPoints ||
      (p.weeklyPoints === own.weeklyPoints && p.avgScore > own.avgScore)
  );
  return { rank: ahead.length + 1, total: Math.max(list.length, 1) };
}
