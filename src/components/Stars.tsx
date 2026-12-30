import type { CSSProperties } from 'react';

export function Star({ earned = true, className = '', style }: { earned?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`mk-star ${earned ? 'is-earned' : ''} ${className}`}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M12 2.6l2.8 5.9 6.4.9-4.7 4.5 1.2 6.5L12 17.3l-5.7 3.1 1.2-6.5L2.8 9.4l6.4-.9z"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path className="mk-star-shine" d="M9.5 9.7l1.3-2.7" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** One star for each task of a section; the passed ones are golden. */
export function StarRow({ earned, total, label, big = false }: { earned: number; total: number; label: string; big?: boolean }) {
  return (
    <span role="img" aria-label={label} className="inline-flex gap-1">
      {Array.from({ length: total }, (_, i) => (
        <Star
          key={i}
          earned={i < earned}
          className={big ? 'w-9 h-9' : 'w-5 h-5'}
          style={{ animationDelay: `${i * (big ? 130 : 60)}ms` }}
        />
      ))}
    </span>
  );
}

const PIECES = ['+', '★', 'π', '÷', '√', '★', '×', '∞', '=', '★', '∑', '%', '★', 'x²', '−', '★'];
const COLORS = ['#2563EB', '#F59E0B', '#0D9488', '#8B5CF6'];

/** Stars and maths signs that fly out once behind a good result. The card around it must be `relative`. */
export function Celebration() {
  return (
    <span className="mk-burst" aria-hidden="true">
      {PIECES.map((piece, i) => {
        const angle = (i / PIECES.length) * 2 * Math.PI;
        const reach = i % 2 ? 1 : 0.65;
        return (
          <span
            key={i}
            style={
              {
                '--x': `${Math.round(Math.cos(angle) * reach * 190)}px`,
                '--y': `${Math.round(Math.sin(angle) * reach * 90)}px`,
                '--turn': `${i % 2 ? 160 : -160}deg`,
                color: piece === '★' ? '#F59E0B' : COLORS[i % COLORS.length],
                animationDelay: `${(i % 4) * 50}ms`,
              } as CSSProperties
            }
          >
            {piece}
          </span>
        );
      })}
    </span>
  );
}
