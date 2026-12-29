import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { hasMath, parseMath } from '../utils/mathNotation';

function render(tex: string): string | null {
  try {
    // KaTeX escapes its input, and `trust` stays off, so forum posts are safe to render.
    return katex.renderToString(tex, { throwOnError: true, strict: 'ignore', maxSize: 10 });
  } catch {
    return null;
  }
}

/** Text in which every formula is set as in a printed book. */
export function MathText({ children }: { children: string }) {
  const parts = useMemo(() => {
    const segments = parseMath(children).map((segment) => ({ ...segment }));
    return segments.map((segment, index) => {
      if (segment.type === 'text') return { text: segment.value };
      const next = segments[index + 1];
      const html = render(segment.tex);
      // "x = 3" stays on one line; a long chain may break after a sign.
      const short = segment.source.length <= 16;
      if (html === null) return { text: segment.source };
      // Punctuation goes inside the formula, or a line could start with a full stop.
      const punctuation = next?.type === 'text' ? (/^[.,;:!?)]+/.exec(next.value)?.[0] ?? '') : '';
      if (!punctuation || next.type !== 'text') return { html, short };
      next.value = next.value.slice(punctuation.length);
      return { html: render(`${segment.tex}\\text{${punctuation}}`) ?? html, short };
    });
  }, [children]);

  return (
    <>
      {parts.map((part, index) =>
        part.html ? (
          <span
            key={index}
            className={part.short ? 'whitespace-nowrap' : undefined}
            dangerouslySetInnerHTML={{ __html: part.html }}
          />
        ) : (
          <span key={index}>{part.text}</span>
        )
      )}
    </>
  );
}

/** Shows an author how the typed formulas will look; stays hidden while there are none. */
export function MathPreview({ label, text }: { label: string; text: string }) {
  if (!hasMath(text)) return null;
  return (
    <div className="mt-2 px-3.5 py-2.5 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap bg-slate-50 border border-slate-200 rounded-lg">
      <span className="block text-xs text-slate-500 mb-1">{label}</span>
      <MathText>{text}</MathText>
    </div>
  );
}
