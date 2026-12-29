const API = 'https://generativelanguage.googleapis.com/v1beta/models';
const TIMEOUT_MS = 25_000;

/** Every model is busy, out of quota or gave no usable answer. */
export class AiBusyError extends Error {}

interface GeminiAnswer {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
}

/** Asks the models in turn until one gives an answer that `read` accepts. */
export async function askGemini<T>(options: {
  apiKey: string;
  models: string[];
  system: string;
  user: string;
  schema: object;
  read: (value: unknown) => T | null;
}): Promise<T> {
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: options.system }] },
    contents: [{ role: 'user', parts: [{ text: options.user }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: options.schema,
      thinkingConfig: { thinkingLevel: 'low' },
    },
  });
  for (const model of options.models) {
    try {
      const response = await fetch(`${API}/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': options.apiKey },
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) {
        // The status is enough to tell a bad key (400, 403) from a used-up quota (429).
        console.warn(`${model}: HTTP ${response.status}`);
        await response.body?.cancel();
        continue;
      }
      const answer = (await response.json()) as GeminiAnswer;
      const text = (answer.candidates?.[0]?.content?.parts ?? [])
        .filter((part) => !part.thought)
        .map((part) => part.text ?? '')
        .join('');
      const result = options.read(JSON.parse(text));
      if (result !== null) return result;
      console.warn(`${model}: unusable answer`);
    } catch (error) {
      console.warn(`${model}: ${error instanceof Error ? error.name : 'failed'}`);
    }
  }
  throw new AiBusyError('No model answered');
}
