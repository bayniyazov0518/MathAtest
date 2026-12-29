import { useMemo, useState } from 'react';
import { ArrowRight, ListOrdered } from 'lucide-react';
import {
  givenElements,
  localize,
  MAIN_FIGURE,
  stepViews,
  type BankQuestion,
} from '../attestation/bank';
import { correctText } from '../attestation/diagnostic';
import { layoutFigure, type Figure } from '../attestation/figure';
import { useLanguage } from '../i18n/LanguageContext';
import { MathText } from './MathText';

/** Drawn in the theme's colours; `marked` elements stand out from the rest. */
function FigureView({ figure, shown, marked = [] }: { figure: Figure; shown: string[]; marked?: string[] }) {
  const { lang } = useLanguage();
  const { width, viewBox, shapes } = useMemo(() => layoutFigure(figure), [figure]);
  const visible = shapes.filter((shape) => shown.includes(shape.id));
  const isMarked = (id: string) => marked.includes(id);
  const lines = visible.filter((shape) => shape.kind === 'path');
  // Shading lies under the lines, and highlighted lines over the plain ones.
  const layers = [
    ...lines.filter((shape) => shape.filled),
    ...lines.filter((shape) => !shape.filled && !isMarked(shape.id)),
    ...lines.filter((shape) => !shape.filled && isMarked(shape.id)),
  ];
  return (
    <svg
      viewBox={viewBox}
      style={{ maxWidth: width }}
      className="w-full h-auto"
      role="img"
      aria-label={localize(figure.alt, lang)}
    >
      {layers.map((shape, i) =>
        shape.filled ? (
          <path
            key={i}
            d={shape.d}
            className={isMarked(shape.id) ? 'fill-accent' : 'fill-muted'}
            opacity={isMarked(shape.id) ? 0.22 : 0.2}
          />
        ) : (
          <path
            key={i}
            d={shape.d}
            fill="none"
            className={isMarked(shape.id) ? 'stroke-accent-ink' : 'stroke-heading'}
            strokeWidth={(isMarked(shape.id) ? 2.6 : 1.5) * (shape.thin ? 0.6 : 1)}
            strokeDasharray={shape.dashed ? '5 4' : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )
      )}
      {visible.map(
        (shape, i) =>
          shape.kind === 'dot' && (
            <circle
              key={i}
              cx={shape.at[0]}
              cy={shape.at[1]}
              r={2.4}
              className={isMarked(shape.id) ? 'fill-accent-ink' : 'fill-heading'}
            />
          )
      )}
      {visible.map(
        (shape, i) =>
          shape.kind === 'text' && (
            <text
              key={i}
              x={shape.at[0]}
              y={shape.at[1]}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={14}
              fontStyle={shape.name ? 'italic' : undefined}
              fontWeight={shape.name ? 600 : 500}
              className={`stroke-surface ${isMarked(shape.id) ? 'fill-accent-ink' : 'fill-heading'}`}
              strokeWidth={4}
              paintOrder="stroke"
            >
              {localize(shape.text, lang)}
            </text>
          )
      )}
    </svg>
  );
}

/** The drawing of a question in a test: all of it is given, nothing belongs to the solution. */
export function TestFigure({ figure }: { figure?: Figure }) {
  if (!figure) return null;
  return (
    <div className="flex justify-center mb-5">
      <FigureView figure={figure} shown={figure.elements.map((el) => el.id)} />
    </div>
  );
}

/** The drawing given with a question; shows nothing that only the solution draws. */
export function StatementFigure({ question }: { question: BankQuestion }) {
  const figure = question.figures?.[MAIN_FIGURE];
  if (!figure) return null;
  return (
    <div className="flex justify-center mb-5">
      <FigureView figure={figure} shown={givenElements(question)} />
    </div>
  );
}

/** Opens one step at a time, so a teacher can try the next one before seeing it. */
export function SolutionSteps({ question }: { question: BankQuestion }) {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(0);
  const views = useMemo(() => stepViews(question), [question]);
  const steps = question.solutionSteps;
  if (!steps || question.stepsHidden) return null;

  if (open === 0) {
    return (
      <button type="button" onClick={() => setOpen(1)} className="btn btn-sm btn-outline mt-3">
        <ListOrdered className="w-4 h-4" />
        {t.tests.stepsBtn}
      </button>
    );
  }
  return (
    <div className="mt-4">
      <ol className="space-y-3" aria-live="polite">
        {steps.slice(0, open).map((step, i) => {
          const view = views[i];
          return (
            <li
              key={i}
              className="border border-line rounded-lg p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4"
            >
              <div className="flex-1 min-w-0 space-y-2 text-sm leading-relaxed">
                <p className="text-xs font-semibold text-accent-ink">
                  {t.tests.stepLabel(i + 1, steps.length)}
                </p>
                <p className="font-semibold text-heading">
                  <MathText>{localize(step.title, lang)}</MathText>
                </p>
                {step.reason && (
                  <p className="text-secondary">
                    <MathText>{localize(step.reason, lang)}</MathText>
                  </p>
                )}
                {step.calc && (
                  <p className="text-heading bg-page rounded-lg px-3.5 py-2.5 overflow-x-auto">
                    <MathText>{localize(step.calc, lang)}</MathText>
                  </p>
                )}
              </div>
              {view && (
                <div className="flex justify-center md:w-[45%] shrink-0">
                  <FigureView {...view} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {open < steps.length ? (
        <div className="flex flex-wrap gap-2 mt-3">
          <button type="button" onClick={() => setOpen(open + 1)} className="btn btn-sm btn-primary">
            {t.tests.nextStepBtn}
            <ArrowRight className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => setOpen(steps.length)} className="btn btn-sm btn-outline">
            {t.tests.allStepsBtn}
          </button>
        </div>
      ) : (
        question.type === 'Y1' && (
          <p className="mt-3 px-4 py-3 text-sm font-semibold rounded-lg border border-ok-line bg-ok-soft text-ok">
            {t.tests.answerPrefix} <MathText>{correctText(question, lang)}</MathText>
          </p>
        )
      )}
    </div>
  );
}
