import type { MathTopic, TopicStatsMap } from '../types';
import { ALL_TOPICS } from '../data/mathQuestionBank';

export function getDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekKey(date: Date = new Date()): string {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((temp.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function formatShortDay(dayKey: string): string {
  const parts = dayKey.split('-');
  if (parts.length !== 3) return dayKey;
  return `${parts[2]}.${parts[1]}`;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatTimestamp(
  ts?: { toDate: () => Date } | null,
  nowLabel = 'Házir'
): string {
  if (!ts || typeof ts.toDate !== 'function') return nowLabel;
  const d = ts.toDate();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${d.getFullYear()} ${hours}:${mins}`;
}

export function computeWeakestTopic(topicStats: TopicStatsMap): string {
  let weakest: MathTopic | null = null;
  let lowestRate = 101;
  for (const topic of ALL_TOPICS) {
    const stat = topicStats[topic];
    if (stat && stat.total > 0) {
      const rate = (stat.correct / stat.total) * 100;
      if (rate < lowestRate) {
        lowestRate = rate;
        weakest = topic;
      }
    }
  }
  return weakest ?? 'algebra';
}

export function mergeTopicStats(
  base: TopicStatsMap,
  delta: TopicStatsMap
): TopicStatsMap {
  const merged: TopicStatsMap = {};
  for (const topic of ALL_TOPICS) {
    const prev = base[topic];
    const next = delta[topic];
    if (prev || next) {
      merged[topic] = {
        correct: (prev?.correct ?? 0) + (next?.correct ?? 0),
        total: (prev?.total ?? 0) + (next?.total ?? 0),
      };
    }
  }
  return merged;
}

export function getLastNDays(n: number): string[] {
  const res: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    res.push(getDayKey(d));
  }
  return res;
}

export function getLastNWeeks(n: number): string[] {
  const res: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i * 7);
    const wk = getWeekKey(d);
    if (!res.includes(wk)) res.push(wk);
  }
  return res;
}

export function getReadinessStatus(
  score: number,
  labels?: {
    readyFull: string;
    readyShort: string;
    midFull: string;
    midShort: string;
    lowFull: string;
    lowShort: string;
  }
): {
  label: string;
  shortLabel: string;
  tone: 'emerald' | 'amber' | 'crimson';
} {
  if (score >= 70) {
    return {
      label: labels?.readyFull ?? 'Atestaciyaǵa tayar (≥70%)',
      shortLabel: labels?.readyShort ?? 'Tayar',
      tone: 'emerald',
    };
  }
  if (score >= 50) {
    return {
      label: labels?.midFull ?? 'Ósiwde — bekkemlew kerek',
      shortLabel: labels?.midShort ?? 'Ósiwde',
      tone: 'amber',
    };
  }
  return {
    label: labels?.lowFull ?? 'Tómen — qosımsha tayarlıq kerek',
    shortLabel: labels?.lowShort ?? 'Kómek kerek',
    tone: 'crimson',
  };
}
