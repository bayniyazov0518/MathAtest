import type { Timestamp } from 'firebase/firestore';
import type { Figure } from './attestation/figure';
import type { SectionId } from './attestation/spec2026';
import type { AppLanguage } from './i18n/types';

export type MathTopic =
  | 'algebra'
  | 'analysis'
  | 'geometry'
  | 'stereometry'
  | 'trigonometry'
  | 'methodology';

export type TestTopicFilter = 'all' | MathTopic;
export type DiscussionTopic = MathTopic | 'general';
export type TestCadence = 'daily' | 'weekly' | 'monthly' | 'full';
export type UserRole = 'teacher' | 'methodist';

export interface TopicMetric {
  correct: number;
  total: number;
}

export type TopicStatsMap = Partial<Record<MathTopic, TopicMetric>>;

/**
 * In diagnostic and practice attempts, each topic also carries its sections of the
 * specification; a practice attempt adds the number of the passed stage.
 */
export type AttemptBreakdown = Partial<
  Record<MathTopic, TopicMetric & { sections?: Partial<Record<SectionId, TopicMetric>>; stage?: number }>
>;

export interface TeacherProfile {
  uid: string;
  displayName: string;
  school: string;
  role: UserRole;
  cohortGroup: 'math-25';
  avgScore: number;
  bestScore: number;
  testsCompleted: number;
  weeklyPoints: number;
  streakDays: number;
  weakestTopic: string;
  topicStats: TopicStatsMap;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface MathQuestion {
  id: string;
  topic: MathTopic;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  /** The drawing of the statement. Left out, never undefined: Firestore refuses undefined. */
  figure?: Figure;
  /** Set on a question of the test bank, so that a published test can be read in every language. */
  texts?: Record<AppLanguage, Pick<MathQuestion, 'prompt' | 'options' | 'explanation'>>;
}

export interface CustomTest {
  id: string;
  title: string;
  description: string;
  topic: TestTopicFilter;
  cadence: TestCadence;
  durationMin: number;
  /** Empty while a scheduled test is not started: its questions are kept apart until it opens. */
  questions: MathQuestion[];
  /** Set on a scheduled test, in place of its questions. */
  questionCount?: number;
  opensAt?: Timestamp;
  closesAt?: Timestamp;
  authorId: string;
  cohortGroup: 'math-25';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  isBuiltIn?: boolean;
}

export interface TestAttempt {
  id: string;
  uid: string;
  displayName: string;
  testId: string;
  testTitle: string;
  topic: TestTopicFilter;
  cadence: TestCadence;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  dayKey: string;
  weekKey: string;
  topicBreakdown: AttemptBreakdown;
  cohortGroup: 'math-25';
  createdAt?: Timestamp;
}

export interface DiscussionThread {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  title: string;
  body: string;
  topic: DiscussionTopic;
  replyCount: number;
  isPinned: boolean;
  isResolved: boolean;
  cohortGroup: 'math-25';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DiscussionReply {
  id: string;
  discussionId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  body: string;
  isVerifiedSolution: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type AppSection =
  | 'dashboard'
  | 'tests'
  | 'analytics'
  | 'leaderboard'
  | 'discussions'
  | 'methodist';
