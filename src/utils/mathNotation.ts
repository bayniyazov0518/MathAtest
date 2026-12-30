/**
 * Turns maths typed on one line — "√(x + 7)", "3^(2x − 1)", "(2a₁ + 9d)/2 · 10" — into LaTeX,
 * so questions, answers and forum posts can stay plain text and still look printed.
 *
 * Anything that is not clearly maths is left as text. Where one line can be read two ways
 * ("1/2x"), the slash is kept, so the reader sees exactly what the author typed.
 * An author can always write LaTeX directly between dollar signs: $C_7^3$.
 */

export type Segment = { type: 'text'; value: string } | { type: 'math'; tex: string; source: string };

const FUNCTIONS = [
  'arcsin', 'arccos', 'arcctg', 'arctg', 'sin', 'cos', 'ctg', 'cot', 'tan', 'tg', 'log', 'ln', 'lg',
];
const FUNCTION_START = new RegExp(`^(${FUNCTIONS.join('|')})(?=$|[xytα-ω]$)`);
const UNIT = /^( ?)(cm|sm|mm|km|kg|m|см|мм|км|кг|м)((?:\/(?:s|h|saat|soat|с|ч))?)([²³]?)(?![\p{Lu}\p{Ll}\p{Lo}\p{M}\d'’‘ʻʼ/^=])/u;

const GREEK: Record<string, string> = {
  α: '\\alpha', β: '\\beta', γ: '\\gamma', δ: '\\delta', ε: '\\varepsilon', θ: '\\theta',
  λ: '\\lambda', μ: '\\mu', ξ: '\\xi', π: '\\pi', ρ: '\\rho', σ: '\\sigma', τ: '\\tau',
  φ: '\\varphi', ω: '\\omega', Δ: '\\Delta', Σ: '\\Sigma', Ω: '\\Omega',
};
const RELATIONS: [string, string][] = [
  ['<=', '\\le'], ['>=', '\\ge'], ['!=', '\\ne'], ['=>', '\\Rightarrow'], ['->', '\\to'],
  ['=', '='], ['≠', '\\ne'], ['≈', '\\approx'], ['≤', '\\le'], ['≥', '\\ge'], ['<', '<'], ['>', '>'],
  ['⇒', '\\Rightarrow'], ['⇔', '\\Leftrightarrow'], ['→', '\\to'], ['∈', '\\in'], ['∉', '\\notin'],
  ['⊂', '\\subset'], ['∪', '\\cup'], ['∩', '\\cap'], ['⊥', '\\perp'], ['∥', '\\parallel'],
];
const PRODUCTS: Record<string, string> = { '·': '\\cdot', '×': '\\times', '*': '\\cdot', ':': ':', '÷': ':' };
const VULGAR: Record<string, [number, number]> = {
  '½': [1, 2], '⅓': [1, 3], '⅔': [2, 3], '¼': [1, 4], '¾': [3, 4],
};

const SUP_FROM = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿᵏˣᵐ';
const SUP_TO = '0123456789+-()nkxm';
const SUB_FROM = '₀₁₂₃₄₅₆₇₈₉₊₋₍₎ₙₖₓₘ';
const SUB_TO = '0123456789+-()nkxm';
const SUPERSCRIPT = new RegExp(`^[${SUP_FROM}]+`);
const SUBSCRIPT = new RegExp(`^[${SUB_FROM}]+(?:,[${SUB_FROM}]+)?`);
const translate = (text: string, from: string, to: string) =>
  [...text].map((ch) => (from.includes(ch) ? to[from.indexOf(ch)] : ch)).join('').replace(',', '{,}');

// Not \p{L}: that also covers script letters such as ₖ and ⁿ.
const LETTER = /[\p{Lu}\p{Ll}\p{Lo}\p{M}]/u;
const APOSTROPHE = /['’‘ʻʼ]/;

interface Node {
  tex: string;
  kind: 'number' | 'letters' | 'group' | 'fraction' | 'function' | 'other' | 'compound';
  /** For a round group: the content without its brackets. */
  inner?: string;
  /** For a function: the argument was written without brackets, as in "sin x". */
  bareArgument?: boolean;
}

/** True when the whole formula is one fraction: \dfrac{…}{…}. */
function isFraction(tex: string): boolean {
  const command = /^\\d?frac\{/.exec(tex);
  if (!command) return false;
  let depth = 0;
  let closed = 0;
  for (let i = command[0].length - 1; i < tex.length; i += 1) {
    if (tex[i] === '{') depth += 1;
    else if (tex[i] === '}' && --depth === 0 && ++closed === 2) return i === tex.length - 1;
  }
  return false;
}

/** What a parsed run contains; decides whether it is maths or an ordinary number or word. */
interface Evidence {
  /** Operators, roots, powers, fractions, functions, variables. */
  strong: boolean;
  /** Letter runs such as "ab" or "ay" are products only next to an operator. */
  wordLike: boolean;
  operator: boolean;
}

class Parser {
  pos: number;
  evidence: Evidence = { strong: false, wordLike: false, operator: false };
  private nesting = 0;

  constructor(private readonly text: string, start: number) {
    this.pos = start;
  }

  private rest(): string {
    return this.text.slice(this.pos);
  }

  private peek(offset = 0): string {
    return this.text[this.pos + offset] ?? '';
  }

  private spaces(): boolean {
    const start = this.pos;
    while (this.peek() === ' ' || this.peek() === '\u00a0') this.pos += 1;
    return this.pos > start;
  }

  private operator(): void {
    this.evidence.operator = true;
    this.evidence.strong = true;
  }

  /** Runs `parse`; when it finds nothing, puts everything back as it was. */
  private attempt<T>(parse: () => T | null): T | null {
    const { pos, nesting } = this;
    const evidence = { ...this.evidence };
    const result = parse();
    if (result === null) {
      this.pos = pos;
      this.nesting = nesting;
      this.evidence = evidence;
    }
    return result;
  }

  private nested<T>(parse: () => T): T {
    this.nesting += 1;
    const result = parse();
    this.nesting -= 1;
    return result;
  }

  private fraction(top: string, bottom: string): string {
    return `${this.nesting ? '\\frac' : '\\dfrac'}{${top}}{${bottom}}`;
  }

  /** a = b ⇒ c ≤ d */
  relation(): string | null {
    let tex = this.sum();
    if (tex === null) return null;
    for (;;) {
      const next = this.attempt(() => {
        this.spaces();
        const found = RELATIONS.find(([symbol]) => this.rest().startsWith(symbol));
        if (!found) return null;
        this.pos += found[0].length;
        this.spaces();
        const right = this.sum();
        if (right === null) return null;
        this.operator();
        return ` ${found[1]} ${right}`;
      });
      if (next === null) return tex;
      tex += next;
    }
  }

  private sign(): string {
    const found = /^[−\-+±]/.exec(this.rest());
    if (!found) return '';
    this.pos += 1;
    return found[0] === '±' ? '\\pm ' : found[0] === '+' ? '+' : '-';
  }

  private sum(): string | null {
    return this.attempt(() => {
      const sign = this.sign();
      const first = this.product();
      if (first === null) return null;
      let tex = sign + first;
      for (;;) {
        const next = this.attempt(() => {
          const spaced = this.spaces();
          const hyphen = this.peek() === '-';
          const digitBefore = /\d/.test(this.peek(-1));
          const sign = this.sign();
          if (!sign) return null;
          // "x −2" lists a signed number rather than subtracting it.
          if (this.spaces() !== spaced && spaced) return null;
          const digitAfter = /\d/.test(this.peek());
          const right = this.product();
          if (right === null) return null;
          // "2-3" in a sentence is a range, not a difference.
          if (!(hyphen && !spaced && digitBefore && digitAfter)) this.operator();
          return ` ${sign} ${right}`;
        });
        if (next === null) break;
        tex += next;
      }
      const unit = UNIT.exec(this.rest());
      if (unit && /[\d²³⁰-⁹)π]/.test(this.peek(-1))) {
        this.pos += unit[0].length;
        if (unit[3] || unit[4]) this.evidence.strong = true;
        const power = unit[4] && `^${translate(unit[4], SUP_FROM, SUP_TO)}`;
        tex += `\\,\\text{${unit[2]}${unit[3]}}${power}`;
      }
      return tex;
    });
  }

  private product(): string | null {
    let tex = this.quotient();
    if (tex === null) return null;
    for (;;) {
      const next = this.attempt(() => {
        const spaced = this.spaces();
        const symbol = this.peek();
        if (!(symbol in PRODUCTS) || (symbol === ':' && !spaced)) return null;
        this.pos += 1;
        this.spaces();
        const sign = this.sign();
        const right = this.quotient();
        if (right === null) return null;
        this.operator();
        return ` ${PRODUCTS[symbol]} ${sign}${right}`;
      });
      if (next === null) return tex;
      tex += next;
    }
  }

  private quotient(): string | null {
    const mixed = this.attempt(() => {
      const found = /^(\d+) (\d+)\/(\d+)(?![\d\p{Lu}\p{Ll}\p{Lo}/,.]\d*[\p{Lu}\p{Ll}\p{Lo}\d]?)/u.exec(this.rest());
      if (!found) return null;
      this.pos += found[0].length;
      this.operator();
      return `${found[1]}${this.fraction(found[2], found[3])}`;
    });
    if (mixed !== null) return mixed;

    const start = this.pos;
    const evidence = { ...this.evidence };
    const parts = this.implicitProduct();
    if (!parts) return null;
    const plain = () => parts.map((part) => part.tex).join(' ');

    const afterTop = this.pos;
    const result = this.attempt(() => {
      const spaced = this.spaces();
      if (this.peek() !== '/' || this.peek(1) === '/') return null;
      this.pos += 1;
      this.spaces();
      const bottom = this.nested(() => this.implicitProduct());
      if (!bottom) return null;
      const end = this.pos;
      this.spaces();
      const chained = this.peek() === '/';
      this.pos = end;
      const last = parts[parts.length - 1];
      const ambiguous =
        chained ||
        (!spaced && last.bareArgument) ||
        (bottom.length > 1 && bottom[0].kind === 'number' && !spaced);
      this.operator();
      const bottomTex = bottom.map((part) => part.tex).join(' ');
      if (ambiguous) return `${plain()} / ${bottomTex}`;
      const strip = (nodes: Node[], tex: string) =>
        nodes.length === 1 && nodes[0].inner !== undefined ? nodes[0].inner : tex;

      // Parse the top again as nested, so that a fraction inside it is set smaller.
      const { pos, evidence: seen } = this;
      this.pos = start;
      const top = this.nested(() => this.implicitProduct())!;
      this.pos = pos;
      this.evidence = seen;
      return this.fraction(
        strip(top, top.map((part) => part.tex).join(' ')),
        strip(bottom, bottomTex)
      );
    });
    if (result !== null) {
      // School years: 2025/2026.
      if (/^\d{4}\/\d{4}$/.test(this.text.slice(start, this.pos))) {
        this.evidence = evidence;
      }
      return result;
    }
    this.pos = afterTop;

    // "(4/3)πR³": print does not need the brackets around a leading fraction.
    if (parts[0].kind === 'group' && isFraction(parts[0].inner ?? '')) {
      parts[0].tex = parts[0].inner!;
    }
    return plain();
  }

  /** Factors written side by side: 2sin α cos α, 125√3π, (x − 1)(x + 2). */
  private implicitProduct(): Node[] | null {
    const first = this.factor(null);
    if (!first) return null;
    const parts = [first];
    for (;;) {
      const next = this.attempt(() => {
        const spaced = this.spaces();
        const node = this.factor(parts[parts.length - 1]);
        if (!node || (spaced && node.kind !== 'function')) return null;
        return node;
      });
      if (!next) return parts;
      parts.push(next);
    }
  }

  private factor(previous: Node | null): Node | null {
    return this.attempt(() => {
      const base = this.base(previous);
      if (!base || base.kind === 'function') return base;
      const scripts = this.scripts();
      if (!scripts) return base;
      return { tex: `${base.tex}${scripts}`, kind: base.kind === 'group' ? 'compound' : base.kind };
    });
  }

  private scripts(): string {
    let tex = '';
    for (;;) {
      const rest = this.rest();
      const sub = SUBSCRIPT.exec(rest);
      const sup = SUPERSCRIPT.exec(rest);
      if (sub) {
        this.pos += sub[0].length;
        tex += `_{${translate(sub[0], SUB_FROM, SUB_TO)}}`;
      } else if (sup) {
        this.pos += sup[0].length;
        tex += `^{${translate(sup[0], SUP_FROM, SUP_TO)}}`;
      } else if (/^[′'’](?![\p{Lu}\p{Ll}\p{Lo}])/u.test(rest) && LETTER.test(this.peek(-1))) {
        this.pos += 1;
        tex += "'";
      } else if (/^[\^_]/.test(rest)) {
        const script = this.attempt(() => {
          this.pos += 1;
          const sign = this.sign();
          const node = this.nested(() => this.base(null));
          return node && `${rest[0]}{${sign}${node.inner ?? node.tex}}`;
        });
        if (script === null) return tex;
        tex += script;
      } else if (rest[0] === '°') {
        this.pos += 1;
        tex += '^\\circ';
        continue;
      } else if (rest[0] === '%') {
        this.pos += 1;
        tex += '\\%';
        continue;
      } else if (/^!\s*[/·*)=+−]/.test(rest) && !rest.startsWith('!=')) {
        this.pos += 1;
        tex += '!';
      } else {
        return tex;
      }
      this.evidence.strong = true;
    }
  }

  private base(previous: Node | null): Node | null {
    const rest = this.rest();
    const ch = rest[0];
    if (!ch) return null;

    const number = /^(?:\d{1,3}(?:[ \u00a0]\d{3})+(?![\d/])|\d+(?:[.,]\d+)?)/.exec(rest);
    if (number) {
      if (previous) return null;
      this.pos += number[0].length;
      // "3ke" is a word with a digit, "3ab" is a product.
      if (LETTER.test(this.peek()) && !UNIT.test(this.rest())) {
        const { pos } = this;
        const evidence = { ...this.evidence };
        const product = this.call() ?? this.letters(true);
        this.pos = pos;
        this.evidence = evidence;
        if (!product) return null;
      }
      return { tex: number[0].replace(',', '{,}').replace(/[ \u00a0]/g, '\\,'), kind: 'number' };
    }
    if (ch in VULGAR) {
      this.pos += 1;
      this.evidence.strong = true;
      const [top, bottom] = VULGAR[ch];
      return { tex: this.fraction(String(top), String(bottom)), kind: 'fraction' };
    }
    if (ch === '∞') {
      this.pos += 1;
      this.evidence.strong = true;
      return { tex: '\\infty', kind: 'other' };
    }
    if (ch === '√' || ch === '∛' || /^sqrt\(/.test(rest)) return this.root();
    if (ch === '∫') return this.integral();
    if (ch === '∠' || ch === '△') {
      const name = /^[∠△]\s?(\p{Lu}{1,3})(?![\p{Lu}\p{Ll}\p{Lo}])/u.exec(rest);
      if (!name) return null;
      this.pos += name[0].length;
      this.evidence.strong = true;
      return { tex: `${ch === '∠' ? '\\angle' : '\\triangle'} ${name[1]}`, kind: 'other' };
    }
    if (ch === '(' || ch === '[') return this.group();
    if (ch === '|') return this.absolute();
    if (LETTER.test(ch)) {
      return this.limit() ?? this.call() ?? this.letters(previous !== null);
    }
    return null;
  }

  private root(): Node | null {
    const index = this.peek() === '∛' ? '[3]' : '';
    this.pos += this.peek() === 's' ? 4 : 1;
    const node = this.nested(() => this.base(null));
    if (!node) return null;
    this.evidence.strong = true;
    return { tex: `\\sqrt${index}{${node.inner ?? node.tex}}`, kind: 'other' };
  }

  private group(): Node | null {
    const open = this.peek();
    this.pos += 1;
    this.spaces();
    let tex = this.relation();
    if (tex === null) return null;
    let list = false;
    for (;;) {
      const separator = /^\s*([;,])\s+/.exec(this.rest());
      if (!separator) break;
      this.pos += separator[0].length;
      const item = this.relation();
      if (item === null) return null;
      list = true;
      this.evidence.strong = true;
      tex += `${separator[1]}\\ ${item}`;
    }
    this.spaces();
    const close = this.peek();
    if (close !== ')' && close !== ']') return null;
    this.pos += 1;
    const round = open === '(' && close === ')';
    if (!round && !list) return null;
    const tall = /\\d?frac|\\sqrt|\\int|\\lim/.test(tex);
    // The braces stop a line break inside the brackets; \mathopen{} keeps "f(x)" tight.
    return {
      tex: `\\mathopen{}{${tall ? `\\left${open}${tex}\\right${close}` : `${open}${tex}${close}`}}`,
      kind: 'group',
      inner: round && !list ? tex : undefined,
    };
  }

  private absolute(): Node | null {
    this.pos += 1;
    const tex = this.sum();
    if (tex === null || this.peek() !== '|') return null;
    this.pos += 1;
    this.evidence.strong = true;
    return { tex: `\\left|${tex}\\right|`, kind: 'other' };
  }

  private integral(): Node | null {
    this.pos += 1;
    const limits = this.scripts();
    this.spaces();
    const body = this.sum();
    if (body === null) return null;
    this.evidence.strong = true;
    const variable = /^\s*d([a-z])(?![\p{Lu}\p{Ll}\p{Lo}])/u.exec(this.rest());
    if (variable) this.pos += variable[0].length;
    return {
      tex: `{\\displaystyle\\int${limits}} ${body}${variable ? `\\,d${variable[1]}` : ''}`,
      kind: 'compound',
    };
  }

  /** lim(x→2) (x² − 4) / (x − 2) */
  private limit(): Node | null {
    return this.attempt(() => {
      if (!/^lim[\s_]*\(/.test(this.rest())) return null;
      this.pos = this.text.indexOf('(', this.pos);
      const under = this.nested(() => this.group());
      if (!under?.inner?.includes('\\to')) return null;
      this.spaces();
      const body = this.product();
      if (body === null) return null;
      return { tex: `\\lim\\limits_{${under.inner}} ${body}`, kind: 'compound' };
    });
  }

  private call(): Node | null {
    return this.attempt(() => {
      const run = /^[\p{Lu}\p{Ll}\p{Lo}]+/u.exec(this.rest())![0];
      const name = FUNCTION_START.exec(run)?.[1];
      if (!name) return null;
      this.pos += name.length;
      const scripts = this.scripts();
      const spaced = this.spaces();
      const bracketed = this.peek() === '(';
      if (bracketed && spaced && !scripts) return null;
      const argument = bracketed ? this.factor(null) : this.argument();
      if (!argument) return null;
      this.evidence.strong = true;
      return {
        tex: `\\operatorname{${name}}${scripts}${bracketed ? '' : ' '}${argument.tex}`,
        kind: 'function',
        bareArgument: !bracketed,
      };
    });
  }

  /** The argument of "sin 2α": side-by-side factors up to a space, a bracket or an operator. */
  private argument(): Node | null {
    const first = this.factor(null);
    if (!first) return null;
    let tex = first.tex;
    for (;;) {
      if (this.peek() === '(' || !this.peek().trim()) break;
      const next = this.attempt(() => {
        const node = this.factor(first);
        return node?.kind === 'function' ? null : node;
      });
      if (!next) break;
      tex += ` ${next.tex}`;
    }
    return { tex, kind: 'compound' };
  }

  /** Variables: x, α, a⃗ and products such as xy, πRl, AB. */
  private letters(attached: boolean): Node | null {
    // Names of figures and planes with numbered points: ABCDA₁B₁C₁D₁, A₁BD.
    const name = /^(?=[A-Z]*[₀-₉])(?:[A-Z][₀-₉]?){2,8}(?![\p{Lu}\p{Ll}\p{Lo}\p{M}\d₀-₉])/u.exec(this.rest())?.[0];
    if (name && !attached) {
      this.pos += name.length;
      this.evidence.strong = true;
      return { tex: name.replace(/[₀-₉]/g, (ch) => `_{${translate(ch, SUB_FROM, SUB_TO)}}`), kind: 'letters' };
    }
    const run = /^[\p{Lu}\p{Ll}\p{Lo}\p{M}\u20d7]+/u.exec(this.rest())?.[0];
    if (!run) return null;
    const next = this.text.slice(this.pos + run.length, this.pos + run.length + 2);
    if (/\d/.test(next[0] ?? '')) return null;
    if (APOSTROPHE.test(next[0] ?? '') && LETTER.test(next[1] ?? '')) return null;

    const vector = /^([a-zA-Z]+)\u20d7$/.exec(run);
    if (vector) {
      this.pos += run.length;
      this.evidence.strong = true;
      return { tex: `\\vec{${vector[1]}}`, kind: 'letters' };
    }
    if (!/^[a-zA-Zα-ωΔΣΩ]+$/.test(run)) return null;
    if (/^(cm|sm|mm|km|kg)$/.test(run)) return null;

    const greek = /[α-ωΔΣΩ]/.test(run);
    if (run.length > 1 && !greek) {
      const product =
        /^[A-Z]{2,3}$/.test(run) ||
        (run.length <= 3 && (/^[abcxyz]+$/.test(run) || /^[b-df-hj-np-tv-zA-Z]+$/.test(run)));
      if (!product || FUNCTIONS.includes(run)) return null;
      if (!attached) this.evidence.wordLike = true;
      else this.evidence.strong = true;
    } else if (greek && run.length > 4) {
      return null;
    } else if (/^[A-Diou]$/.test(run) && !attached) {
      // "A muǵallim", "92% i", Uzbek "u": a label or a word, unless an operator follows.
      this.evidence.wordLike = true;
    } else {
      this.evidence.strong = true;
    }
    this.pos += run.length;
    return { tex: [...run].map((letter) => GREEK[letter] ?? letter).join(' '), kind: 'letters' };
  }
}

/** Skips a word, a number with its ending, or one other character. */
function skipLength(rest: string): number {
  const word = /^(?:https?:\/\/\S+|\d+(?:\/\d+){2,}|[\p{Lu}\p{Ll}\p{Lo}\p{M}\d]+(?:['’‘ʻʼ/][\p{Lu}\p{Ll}\p{Lo}\p{M}]+)*(?:[.,]\d+)*)/u.exec(rest);
  return word ? word[0].length : [...rest][0].length;
}

type Piece = { from: number; to: number; tex?: string; certain?: boolean };

function parsePlain(text: string): Segment[] {
  const pieces: Piece[] = [];
  let pos = 0;
  while (pos < text.length) {
    const start = pos;
    if (!/[\s.,;:!?]/.test(text[pos]) && !/^(?:https?:|\d+(?:\/\d+){2})/.test(text.slice(pos))) {
      const parser = new Parser(text, pos);
      const tex = parser.relation();
      if (tex !== null && parser.pos > pos) {
        const { strong, wordLike, operator } = parser.evidence;
        // "1-soraw", "x3": the run is part of a longer word.
        const cut = /^-?[\p{Lu}\p{Ll}\p{Lo}\d]/u.test(text.slice(parser.pos)) && !operator && !strong;
        const maths = !cut && (operator || strong) && (operator || !wordLike);
        if (maths || !wordLike) {
          pos = parser.pos;
          pieces.push({ from: start, to: pos, tex: cut ? undefined : tex, certain: maths });
          continue;
        }
      }
    }
    pos += skipLength(text.slice(pos));
    pieces.push({ from: start, to: pos });
  }

  // A line with no words ("13 sm", "−2; 3") is all maths, so options in one question match.
  const onlyMaths = pieces.every((p) => p.tex !== undefined || !LETTER.test(text.slice(p.from, p.to)));
  const segments: Segment[] = [];
  const addText = (value: string) => {
    const last = segments[segments.length - 1];
    if (last?.type === 'text') last.value += value;
    else segments.push({ type: 'text', value });
  };
  pieces.forEach((piece) => {
    const source = text.slice(piece.from, piece.to);
    const last = segments[segments.length - 1];
    const before = segments[segments.length - 2];
    // "x = 0, 2": the second number continues the list.
    const continues =
      last?.type === 'text' && /^[,;]\s+$/.test(last.value) && before?.type === 'math';
    // "a) …", "1) …": list labels.
    const label = /^[a-z\d]$/.test(source) && text[piece.to] === ')';
    if (piece.tex !== undefined && !label && (piece.certain || onlyMaths || continues)) {
      segments.push({ type: 'math', tex: piece.tex, source });
    } else {
      addText(source);
    }
  });
  return segments;
}

/** Splits a text into ordinary words and formulas. */
export function parseMath(text: string): Segment[] {
  return text.split(/(\$(?=[^\s$])[^$\n]*[^\s$]\$|\$[^\s$]\$)/).flatMap((part, index): Segment[] => {
    if (index % 2 === 1) return [{ type: 'math', tex: part.slice(1, -1), source: part }];
    return part ? parsePlain(part) : [];
  });
}

export function hasMath(text: string): boolean {
  return parseMath(text).some((segment) => segment.type === 'math');
}
