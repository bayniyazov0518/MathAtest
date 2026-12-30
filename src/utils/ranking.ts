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

export type TopPlace = 1 | 2 | 3;

/** The crown for one of the first three places; none for a place held without any points. */
export function crownOf(standing: Standing | null, own: Pick<Scores, 'weeklyPoints'>): TopPlace | null {
  return standing && standing.rank <= 3 && own.weeklyPoints > 0 ? (standing.rank as TopPlace) : null;
}

/**
 * The first three places of a list already in order. People level on both numbers share a place,
 * and nobody gets one with nothing.
 */
export function topPlaces<T>(sorted: T[], scoresOf: (item: T) => [number, number]): TopPlace[] {
  const places: TopPlace[] = [];
  for (const [i, item] of sorted.entries()) {
    const [main, second] = scoresOf(item);
    const before = i > 0 ? scoresOf(sorted[i - 1]) : null;
    const place = before && before[0] === main && before[1] === second ? places[i - 1] : i + 1;
    if (main <= 0 || place > 3) break;
    places.push(place as TopPlace);
  }
  return places;
}
