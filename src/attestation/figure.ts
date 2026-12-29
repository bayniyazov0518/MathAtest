import type { Localized } from './bank';

/**
 * Drawings are data in a bank file, not pictures. Points hold the problem's own numbers and
 * everything else is computed from them, so a drawing always agrees with its problem.
 */

/** A number, or an exact value such as "3√3" or "5/2". */
export type Coord = number | string;

export type PointDef =
  | Coord[]
  /** The middle of a segment. */
  | { mid: [string, string] }
  /** The foot of the perpendicular from the first point to the line through the other two. */
  | { foot: [string, string, string] }
  /** Where the line through the first two points meets the line through the other two. */
  | { meet: [string, string, string, string] };

export type FigureElement = { id: string } & (
  | {
      /** A segment, or a longer broken line. */
      line: string[];
      closed?: boolean;
      /** An edge hidden behind the solid, or a helper line. */
      dashed?: boolean;
      /** Equal segments carry the same number of ticks. */
      ticks?: number;
      label?: Localized;
    }
  | { area: string[] }
  | { circle: string; radius: Coord; sphere?: boolean }
  /** The vertex is the middle point. A right angle gets a square mark. */
  | { angle: [string, string, string]; label?: Localized }
  /** Dots with their names. */
  | { points: string[] }
);

export interface Figure {
  /** What the drawing shows, for screen readers and forum posts. */
  alt: Localized;
  /** Two coordinates each for a flat drawing, three (z upwards) for a solid. */
  points: Record<string, PointDef>;
  /** Solids only: the turn around the vertical axis and the height of the eye, in degrees. */
  view?: { turn: number; tilt: number };
  /** Direction of a point's name in degrees (0 right, 90 up), where the usual place is taken. */
  names?: Record<string, number>;
  elements: FigureElement[];
}

export type Vec = [number, number, number];
export type Flat = [number, number];

const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: Vec, b: Vec): Vec => add(a, b, -1);
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const size = (a: Vec) => Math.sqrt(dot(a, a));
const unit = (a: Vec): Vec => add([0, 0, 0], a, 1 / size(a));

/** Reads "12", "−3", "0,5", "3√3", "√3/2"; null when the text is not a plain number. */
export function exactValue(text: Coord): number | null {
  if (typeof text === 'number') return text;
  const m = /^([−-]?)(\d+(?:[.,]\d+)?)?(?:√(\d+))?(?:\/(\d+))?$/.exec(text.trim());
  if (!m || (!m[2] && !m[3])) return null;
  const value = (Number((m[2] ?? '1').replace(',', '.')) * Math.sqrt(Number(m[3] ?? 1))) / Number(m[4] ?? 1);
  return m[1] ? -value : value;
}

/** Throws a readable message when a point cannot be found. */
export function resolvePoints(figure: Figure): Record<string, Vec> {
  const done: Record<string, Vec> = {};
  const active = new Set<string>();
  const get = (name: string): Vec => {
    if (done[name]) return done[name];
    const def = figure.points[name];
    if (!def) throw new Error(`unknown point ${name}`);
    if (active.has(name)) throw new Error(`point ${name} depends on itself`);
    active.add(name);
    done[name] = compute(name, def);
    active.delete(name);
    return done[name];
  };
  const compute = (name: string, def: PointDef): Vec => {
    if (Array.isArray(def)) {
      const values = def.map(exactValue);
      if (values.length !== (figure.view ? 3 : 2) || values.some((v) => v === null)) {
        throw new Error(`bad coordinates of ${name}`);
      }
      return [values[0]!, values[1]!, values[2] ?? 0];
    }
    if ('mid' in def) {
      const [a, b] = def.mid.map(get);
      return add(a, sub(b, a), 0.5);
    }
    if ('foot' in def) {
      const [p, a, b] = def.foot.map(get);
      const ab = sub(b, a);
      return add(a, ab, dot(sub(p, a), ab) / dot(ab, ab));
    }
    const [a, b, c, d] = def.meet.map(get);
    const u = sub(b, a);
    const v = sub(d, c);
    const w = sub(a, c);
    const den = dot(u, u) * dot(v, v) - dot(u, v) ** 2;
    if (Math.abs(den) < 1e-9) throw new Error(`lines for ${name} are parallel`);
    const p = add(a, u, (dot(u, v) * dot(v, w) - dot(v, v) * dot(u, w)) / den);
    const q = add(c, v, (dot(u, u) * dot(v, w) - dot(u, v) * dot(u, w)) / den);
    if (size(sub(p, q)) > 1e-6) throw new Error(`lines for ${name} do not meet`);
    return p;
  };
  Object.keys(figure.points).forEach(get);
  return done;
}

const pointNames = (el: FigureElement): string[] =>
  'line' in el ? el.line
  : 'area' in el ? el.area
  : 'angle' in el ? el.angle
  : 'points' in el ? el.points
  : [el.circle];

const degrees = (p: Record<string, Vec>, [a, v, b]: [string, string, string]) =>
  (Math.acos(Math.min(1, Math.max(-1, dot(unit(sub(p[a], p[v])), unit(sub(p[b], p[v])))))) * 180) / Math.PI;

/** Readable problems of one drawing, including lengths and angles that differ from their labels. */
export function figureProblems(figure: Figure): string[] {
  const problems: string[] = [];
  let points: Record<string, Vec>;
  try {
    points = resolvePoints(figure);
  } catch (error) {
    return [(error as Error).message];
  }
  const ids = new Set<string>();
  for (const el of figure.elements) {
    if (ids.has(el.id)) problems.push(`duplicate element ${el.id}`);
    ids.add(el.id);
    const unknown = pointNames(el).filter((name) => !points[name]);
    if (unknown.length) {
      problems.push(`${el.id}: unknown point ${unknown.join(', ')}`);
      continue;
    }
    if ('circle' in el && !((exactValue(el.radius) ?? 0) > 0)) problems.push(`${el.id}: bad radius`);
    if (!('label' in el) || !el.label) continue;
    const real =
      'line' in el ? size(sub(points[el.line[0]], points[el.line[el.line.length - 1]])) : degrees(points, el.angle);
    for (const label of typeof el.label === 'string' ? [el.label] : Object.values(el.label)) {
      const stated = exactValue(label.replace(/°$| (sm|см|m|м)$/, ''));
      if (stated !== null && Math.abs(stated - real) > 1e-6 * Math.max(1, real)) {
        problems.push(`${el.id}: label ${label}, but the drawing has ${real.toFixed(3)}`);
      }
    }
  }
  for (const name of Object.keys(figure.names ?? {})) {
    if (!points[name]) problems.push(`names: unknown point ${name}`);
  }
  return problems;
}

export type Shape = { id: string } & (
  | { kind: 'path'; d: string; dashed?: boolean; filled?: boolean; thin?: boolean }
  | { kind: 'dot'; at: Flat }
  | { kind: 'text'; at: Flat; text: Localized; name?: boolean }
);

export interface Layout {
  width: number;
  height: number;
  viewBox: string;
  /** Shapes of every element; the caller picks the ones to show, so nothing moves between steps. */
  shapes: Shape[];
}

const MARGIN = 8;
const MAX_WIDTH = 300;
const MAX_HEIGHT = 250;

/** Roughly half the width of a label in the size the drawings use. */
const halfWidth = (text: Localized) =>
  4.2 * Math.max(...(typeof text === 'string' ? [text] : Object.values(text)).map((t) => t.length));

/** Places a drawing on the page: x to the right and y down, in pixels. */
export function layoutFigure(figure: Figure): Layout {
  const points = resolvePoints(figure);
  const turn = ((figure.view?.turn ?? 0) * Math.PI) / 180;
  const tilt = ((figure.view?.tilt ?? 90) * Math.PI) / 180;
  // Seen from far away, so a sphere stays a circle with its true radius.
  const project = ([x, y, z]: Vec): Flat => {
    const right = x * Math.cos(turn) + y * Math.sin(turn);
    const depth = -x * Math.sin(turn) + y * Math.cos(turn);
    return [right, -(z * Math.cos(tilt) + depth * Math.sin(tilt))];
  };

  const bounds = Object.values(points).map(project);
  for (const el of figure.elements) {
    if (!('circle' in el)) continue;
    const [x, y] = project(points[el.circle]);
    const r = exactValue(el.radius)!;
    bounds.push([x - r, y - r], [x + r, y + r]);
  }
  const xs = bounds.map((b) => b[0]);
  const ys = bounds.map((b) => b[1]);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const [spanX, spanY] = [Math.max(...xs) - left, Math.max(...ys) - top];
  const scale = Math.min(MAX_WIDTH / (spanX || 1), MAX_HEIGHT / (spanY || 1));
  const toPage = ([x, y]: Flat): Flat => [(x - left) * scale, (y - top) * scale];
  const place = (v: Vec) => toPage(project(v));
  const at = (name: string) => place(points[name]);
  const middle: Flat = [(spanX * scale) / 2, (spanY * scale) / 2];

  const n = (value: number) => Number(value.toFixed(2));
  const path = (list: Flat[], closed = false) =>
    `M${list.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}${closed ? 'Z' : ''}`;

  const shapes: Shape[] = [];
  for (const el of figure.elements) {
    const { id } = el;
    if ('area' in el) {
      shapes.push({ id, kind: 'path', d: path(el.area.map(at), true), filled: true });
    } else if ('line' in el) {
      const list = el.line.map(at);
      shapes.push({ id, kind: 'path', d: path(list, el.closed), dashed: el.dashed });
      const [a, b] = [list[0], list[list.length - 1]];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const along: Flat = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
      const centre: Flat = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      for (let i = 0; i < (el.ticks ?? 0); i += 1) {
        const shift = (i - (el.ticks! - 1) / 2) * 5;
        const [x, y] = [centre[0] + along[0] * shift, centre[1] + along[1] * shift];
        shapes.push({
          id,
          kind: 'path',
          d: path([[x - along[1] * 6, y + along[0] * 6], [x + along[1] * 6, y - along[0] * 6]]),
        });
      }
      if (el.label) {
        const outward: Flat = [-along[1], along[0]];
        const away = outward[0] * (centre[0] - middle[0]) + outward[1] * (centre[1] - middle[1]) < 0 ? -1 : 1;
        // A wide label needs more room beside a steep line than above a level one.
        const gap = (6 + 9 * Math.abs(outward[1]) + halfWidth(el.label) * Math.abs(outward[0])) * away;
        shapes.push({
          id,
          kind: 'text',
          at: [centre[0] + outward[0] * gap, centre[1] + outward[1] * gap],
          text: el.label,
        });
      }
    } else if ('circle' in el) {
      const [x, y] = at(el.circle);
      const r = exactValue(el.radius)! * scale;
      const arc = (ry: number, side: 0 | 1) =>
        `M${n(x - r)} ${n(y)}A${n(r)} ${n(ry)} 0 0 ${side} ${n(x + r)} ${n(y)}`;
      shapes.push({ id, kind: 'path', d: arc(r, 0) + arc(r, 1) });
      if (el.sphere) {
        const flat = r * Math.sin(tilt);
        shapes.push({ id, kind: 'path', d: arc(flat, 0), thin: true });
        shapes.push({ id, kind: 'path', d: arc(flat, 1), dashed: true, thin: true });
      }
    } else if ('angle' in el) {
      const [a, v, b] = el.angle.map((name) => points[name]);
      const [u, w] = [unit(sub(a, v)), unit(sub(b, v))];
      const angle = degrees(points, el.angle);
      const r = (Math.abs(angle - 90) < 1e-6 ? 11 : 24) / scale;
      if (Math.abs(angle - 90) < 1e-6) {
        const corner = add(add(v, u, r), w, r);
        shapes.push({ id, kind: 'path', d: path([place(add(v, u, r)), place(corner), place(add(v, w, r))]) });
      } else {
        const across = unit(sub(w, add([0, 0, 0], u, dot(u, w))));
        const on = (part: number, radius: number): Vec => {
          const t = (angle * part * Math.PI) / 180;
          return add(add(v, u, radius * Math.cos(t)), across, radius * Math.sin(t));
        };
        shapes.push({ id, kind: 'path', d: path(Array.from({ length: 17 }, (_, i) => place(on(i / 16, r)))) });
        if (el.label) shapes.push({ id, kind: 'text', at: place(on(0.5, Math.max(r + 17 / scale, 11 / scale / Math.sin((angle * Math.PI) / 360)))), text: el.label });
      }
    } else {
      for (const name of el.points) {
        const [x, y] = at(name);
        const chosen = figure.names?.[name];
        const direction =
          chosen === undefined ? Math.atan2(y - middle[1], x - middle[0]) : (-chosen * Math.PI) / 180;
        shapes.push({ id, kind: 'dot', at: [x, y] });
        shapes.push({
          id,
          kind: 'text',
          at: [x + 15 * Math.cos(direction), y + 15 * Math.sin(direction)],
          text: name,
          name: true,
        });
      }
    }
  }

  // Leave room for the labels, which may stand outside the lines.
  const box = [0, 0, spanX * scale, spanY * scale];
  for (const shape of shapes) {
    if (shape.kind !== 'text') continue;
    const [x, y] = shape.at;
    const half = halfWidth(shape.text);
    box[0] = Math.min(box[0], x - half);
    box[1] = Math.min(box[1], y - 9);
    box[2] = Math.max(box[2], x + half);
    box[3] = Math.max(box[3], y + 9);
  }
  const width = n(box[2] - box[0] + 2 * MARGIN);
  const height = n(box[3] - box[1] + 2 * MARGIN);
  return { width, height, viewBox: `${n(box[0] - MARGIN)} ${n(box[1] - MARGIN)} ${width} ${height}`, shapes };
}
