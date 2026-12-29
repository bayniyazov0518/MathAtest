import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';

interface IconTileProps {
  icon: LucideIcon;
  color: string;
  small?: boolean;
}

/** MathKAA's rounded icon tile, tinted with its own accent colour. */
export function IconTile({ icon: Icon, color, small = false }: IconTileProps) {
  return (
    <span
      className={`mk-tile-symbol ${small ? 'is-small' : ''}`}
      style={{ '--tile-accent': color } as CSSProperties}
      aria-hidden="true"
    >
      <Icon strokeWidth={1.8} />
    </span>
  );
}
