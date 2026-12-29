/** What the site and the AI server send each other. The site imports only the types. */

export type TutorLang = 'kaa' | 'uz' | 'ru';

export interface TutorQuestion {
  /** The section's name, such as "Planimetriya". */
  section: string;
  prompt: string;
  /** The correct answer and the solution from the question bank. */
  answer: string;
  solution: string;
  /** The teacher's own answer, when it was wrong. */
  given?: string;
}

export interface TutorTurn {
  ask: string;
  reply: string;
}

export interface TutorRequest {
  lang: TutorLang;
  question: TutorQuestion;
  /** Without it the server explains the solution; with it, it answers this question. */
  ask?: string;
  /** The steps already shown and the earlier questions about them. */
  steps?: string[];
  history?: TutorTurn[];
}

export interface TutorStep {
  title: string;
  text: string;
}

export interface Explanation {
  steps: TutorStep[];
  /** Why the teacher's own answer is wrong. */
  mistake?: string;
  /** False when the AI's own working does not lead to the bank's answer. */
  agrees: boolean;
}

export type TutorResponse = { explanation: Explanation } | { reply: string };

export type TutorErrorCode = 'signin' | 'limit' | 'busy' | 'bad_request' | 'setup';
