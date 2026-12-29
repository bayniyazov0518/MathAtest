import type { TutorQuestion, TutorRequest, TutorTurn } from './api';

export const MAX_BODY_BYTES = 24 * 1024;
export const MAX_ASK = 500;
const MAX_TURNS = 4;
const MAX_STEPS = 12;

type Fields = Record<string, unknown>;

function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= max ? trimmed : null;
}

const isFields = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function readQuestion(value: unknown): TutorQuestion | null {
  if (!isFields(value)) return null;
  const section = text(value.section, 100);
  const prompt = text(value.prompt, 1500);
  const answer = text(value.answer, 2000);
  const solution = text(value.solution, 2500);
  if (!section || !prompt || !answer || !solution) return null;
  const given = value.given === undefined ? undefined : text(value.given, 600);
  if (given === null) return null;
  return { section, prompt, answer, solution, ...(given && { given }) };
}

/** Keeps only known fields of the right type and size; null when something is off. */
export function readRequest(value: unknown): TutorRequest | null {
  if (!isFields(value)) return null;
  const { lang } = value;
  if (lang !== 'kaa' && lang !== 'uz' && lang !== 'ru') return null;
  const question = readQuestion(value.question);
  if (!question) return null;
  if (value.ask === undefined) return { lang, question };

  const ask = text(value.ask, MAX_ASK);
  if (!ask) return null;
  const steps: string[] = [];
  if (value.steps !== undefined) {
    if (!Array.isArray(value.steps) || value.steps.length > MAX_STEPS) return null;
    for (const item of value.steps) {
      const step = text(item, 1500);
      if (!step) return null;
      steps.push(step);
    }
  }
  const history: TutorTurn[] = [];
  if (value.history !== undefined) {
    if (!Array.isArray(value.history)) return null;
    for (const item of value.history.slice(-MAX_TURNS)) {
      const turn = isFields(item) ? { ask: text(item.ask, MAX_ASK), reply: text(item.reply, 3000) } : null;
      if (!turn?.ask || !turn.reply) return null;
      history.push({ ask: turn.ask, reply: turn.reply });
    }
  }
  return { lang, question, ask, steps, history };
}
