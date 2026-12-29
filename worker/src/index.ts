import type { TutorErrorCode, TutorRequest, TutorResponse } from './api';
import { verifyIdToken } from './auth';
import { AiBusyError, askGemini } from './gemini';
import {
  EXPLANATION_SCHEMA,
  PROMPT_VERSION,
  readExplanation,
  readReply,
  REPLY_SCHEMA,
  systemPrompt,
  userPrompt,
} from './prompt';
import { MAX_BODY_BYTES, readRequest } from './request';
import { cacheKey, loadExplanation, saveExplanation, takeQuota, type Database } from './store';

export interface Env {
  DB: Database;
  /** A secret, entered in the Cloudflare dashboard. It must never be in this repository. */
  GEMINI_API_KEY?: string;
  GEMINI_MODELS: string;
  FIREBASE_PROJECT_ID: string;
  ALLOWED_ORIGINS: string;
  TEACHER_DAILY_LIMIT: string;
  SITE_DAILY_LIMIT: string;
}

const list = (value: string) => value.split(',').map((item) => item.trim()).filter(Boolean);

async function answer(request: TutorRequest, uid: string, env: Env): Promise<TutorResponse | 'limit'> {
  const { lang, question, ask } = request;
  const key = ask ? '' : await cacheKey(PROMPT_VERSION, lang, JSON.stringify(question));
  if (key) {
    const saved = await loadExplanation(env.DB, key);
    if (saved) return { explanation: saved };
  }

  const limits = { teacher: Number(env.TEACHER_DAILY_LIMIT), site: Number(env.SITE_DAILY_LIMIT) };
  if (!(await takeQuota(env.DB, uid, limits))) return 'limit';

  const common = {
    apiKey: env.GEMINI_API_KEY!,
    models: list(env.GEMINI_MODELS),
    system: systemPrompt(lang),
    user: userPrompt(request),
  };
  if (ask) return { reply: await askGemini({ ...common, schema: REPLY_SCHEMA, read: readReply }) };

  const explanation = await askGemini({ ...common, schema: EXPLANATION_SCHEMA, read: readExplanation });
  // One that disputes the bank is not kept: the doubt may be the AI's own slip.
  if (explanation.agrees) await saveExplanation(env.DB, key, explanation);
  return { explanation };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    const allowed = list(env.ALLOWED_ORIGINS).includes(origin);
    const headers: Record<string, string> = {
      Vary: 'Origin',
      'Cache-Control': 'no-store',
      ...(allowed && {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Max-Age': '86400',
      }),
    };
    const fail = (status: number, code: TutorErrorCode) =>
      Response.json({ error: code }, { status, headers });

    const { pathname } = new URL(request.url);
    if (request.method === 'GET' && pathname === '/health') {
      return Response.json({ ok: true, ready: Boolean(env.GEMINI_API_KEY) }, { headers });
    }
    if (pathname !== '/tutor') return fail(404, 'bad_request');
    if (request.method === 'OPTIONS') return new Response(null, { status: allowed ? 204 : 403, headers });
    if (request.method !== 'POST' || !allowed) return fail(403, 'bad_request');

    try {
      const token = /^Bearer (\S+)$/.exec(request.headers.get('Authorization') ?? '')?.[1];
      const uid = token && (await verifyIdToken(token, env.FIREBASE_PROJECT_ID));
      if (!uid) return fail(401, 'signin');
      if (!env.GEMINI_API_KEY) return fail(503, 'setup');

      const raw = await request.text();
      if (raw.length > MAX_BODY_BYTES) return fail(413, 'bad_request');
      let body: unknown;
      try {
        body = JSON.parse(raw);
      } catch {
        return fail(400, 'bad_request');
      }
      const parsed = readRequest(body);
      if (!parsed) return fail(400, 'bad_request');

      const result = await answer(parsed, uid, env);
      return result === 'limit' ? fail(429, 'limit') : Response.json(result, { headers });
    } catch (error) {
      if (!(error instanceof AiBusyError)) console.error(error);
      return fail(503, 'busy');
    }
  },
};
