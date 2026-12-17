// Parsing, cleanup and output of multi-line block math (one top-level `aligned`) (docs/spec.md §3.3).
// A pure function module that does not import the DOM or MathLive.
//
// Canonical form inside the editor: `\begin{aligned}L1&R1\\L2&R2\end{aligned}` (2 cells per line, no spaces).
// MathLive serialization inserts spaces, as in `a & =b\\  & =c`, so cells are read with leading and trailing spaces trimmed.

/** Relation operator commands used as alignment points (the scanner guarantees name boundaries: following Latin letters are read as part of one name) */
const RELATION_COMMANDS = new Set([
  'lt', 'gt', 'le', 'leq', 'ge', 'geq', 'leqslant', 'geqslant', 'ne', 'neq', 'approx', 'equiv', 'sim',
  'simeq', 'cong', 'propto', 'll', 'gg', 'coloneq', 'coloneqq', 'doteq', 'to', 'rightarrow', 'Rightarrow',
  'Leftrightarrow', 'iff', 'implies', 'longrightarrow', 'Longrightarrow', 'mapsto', 'questeq',
]);
const RELATION_CHARS = '=<>';
/** Commands that take one delimiter after them (that delimiter is not treated as a relation operator) */
const DELIMITER_COMMANDS = /^(?:left|right|middle|mleft|mright|bigl?|bigr|bigm|Bigl?|Bigr|Bigm|biggl?|biggr|biggm|Biggl?|Biggr|Biggm)$/;

const isLetter = (c: string | undefined): boolean => c !== undefined && /[A-Za-z]/.test(c);

function skipSpaces(s: string, i: number): number {
  while (i < s.length && /\s/.test(s[i])) i++;
  return i;
}

/** Number of consecutive `\` at the end */
const trailingBackslashes = (s: string): number => /\\*$/.exec(s)![0].length;

/** Whether the string ends with a control word (`\alpha`, etc.) (appending a Latin letter would change the name) */
const endsWithControlWord = (s: string): boolean => /(?:^|[^\\])(?:\\\\)*\\[A-Za-z]+$/.test(s);

type Token = {
  start: number;
  end: number;
  /** 'cmd': `\name` (name holds the name), 'sym': a control symbol without a name (`\\`, `\&` …), 'char': any other single character */
  kind: 'cmd' | 'sym' | 'char';
  text: string;
  name: string;
  /** Depth of the token. An opener (`{`, `\left`, `\begin`) and its matching closer have the same depth */
  depth: number;
};

/**
 * Splits latex into tokens and tags each with its depth. `{}` groups, `\left…\right` and `\begin…\end` each raise the depth by one.
 * A command that takes a delimiter, such as `\left(`, is read as one token together with that delimiter.
 */
function tokenize(s: string): { tokens: Token[]; minDepth: number; finalDepth: number } {
  const tokens: Token[] = [];
  let depth = 0;
  let minDepth = 0;
  let i = 0;
  const push = (start: number, end: number, kind: Token['kind'], name: string, at: number) => {
    tokens.push({ start, end, kind, text: s.slice(start, end), name, depth: at });
  };
  while (i < s.length) {
    const start = i;
    const c = s[i];
    if (c === '{') {
      push(start, i + 1, 'char', c, depth++);
      i++;
    } else if (c === '}') {
      depth--;
      minDepth = Math.min(minDepth, depth);
      push(start, i + 1, 'char', c, depth);
      i++;
    } else if (c !== '\\') {
      push(start, i + 1, 'char', c, depth);
      i++;
    } else if (!isLetter(s[i + 1])) {
      // A control symbol without a name. A lone `\` at the end of the string is also one token
      i = Math.min(i + 2, s.length);
      push(start, i, 'sym', s.slice(start + 1, i), depth);
    } else {
      let j = i + 1;
      while (isLetter(s[j])) j++;
      const name = s.slice(i + 1, j);
      if (name === 'begin' || name === 'end') {
        // One token up to and including the environment name `{…}`
        const k = skipSpaces(s, j);
        const close = s[k] === '{' ? s.indexOf('}', k) : -1;
        if (close >= 0) j = close + 1;
        if (name === 'begin') {
          push(start, j, 'cmd', name, depth++);
        } else {
          depth--;
          minDepth = Math.min(minDepth, depth);
          push(start, j, 'cmd', name, depth);
        }
      } else if (DELIMITER_COMMANDS.test(name)) {
        // One token up to and including the following delimiter (`(`, `.`, `\{`, `\langle` …)
        let k = skipSpaces(s, j);
        if (s[k] === '\\') {
          k++;
          if (isLetter(s[k])) while (isLetter(s[k])) k++;
          else k++;
        } else if (k < s.length) {
          k++;
        }
        j = Math.min(k, s.length);
        const opens = name === 'left' || name === 'mleft';
        const closes = name === 'right' || name === 'mright';
        if (closes) {
          depth--;
          minDepth = Math.min(minDepth, depth);
        }
        push(start, j, 'cmd', name, opens ? depth++ : depth);
      } else {
        push(start, j, 'cmd', name, depth);
      }
      i = j;
    }
  }
  return { tokens, minDepth, finalDepth: depth };
}

/** Optional line spacing `[2pt]` after `\\` */
const ROW_GAP = /^\s*\[\s*-?[\d.]+\s*[A-Za-z]{2}\s*\]/;

/** Splits at top-level (depth 0) separators. '\\' is the line separator (`\\`), '&' the cell separator */
function splitTop(s: string, sep: '\\' | '&'): string[] {
  const parts: string[] = [];
  let from = 0;
  let skipTo = -1;
  for (const t of tokenize(s).tokens) {
    if (t.start < skipTo || t.depth !== 0) continue;
    const isSep = sep === '&' ? t.kind === 'char' && t.text === '&' : t.kind === 'sym' && t.text === '\\\\';
    if (!isSep) continue;
    parts.push(s.slice(from, t.start));
    from = t.end;
    if (sep === '\\') {
      const gap = ROW_GAP.exec(s.slice(from));
      if (gap) {
        from += gap[0].length;
        skipTo = from;
      }
    }
  }
  parts.push(s.slice(from));
  return parts;
}

/** Trims spaces around a cell. A trailing control space `\ ` keeps one space so that `\` is not left alone */
function trimCell(s: string): string {
  const t = s.trimStart();
  const e = t.trimEnd();
  return e.length < t.length && trailingBackslashes(e) % 2 === 1 ? `${e} ` : e;
}

/** Joins the contents of two cells. If a control word and a Latin letter would merge and change the name, inserts one space */
function joinCells(left: string, right: string): string {
  if (left === '') return right;
  if (right === '') return left;
  return endsWithControlWord(left) && isLetter(right[0]) ? `${left} ${right}` : left + right;
}

/** If the whole value is one top-level aligned, a list of lines → [left, right], else null. A line with 1 cell becomes ['', content]; with 3 or more, the rest is appended to the right */
export function parseAligned(latex: string): Array<[string, string]> | null {
  const begin = /^\s*\\begin\s*\{aligned\}/.exec(latex);
  if (!begin) return null;
  const end = /\\end\s*\{aligned\}\s*$/.exec(latex);
  if (!end || end.index < begin[0].length) return null;
  // In `\\end{aligned}`, `\end` is text after the line separator `\\`
  if (trailingBackslashes(latex.slice(0, end.index + 1)) % 2 === 0) return null;
  const body = latex.slice(begin[0].length, end.index);
  // The leading \begin and trailing \end pair up only if the body is balanced
  const { minDepth, finalDepth } = tokenize(body);
  if (minDepth < 0 || finalDepth !== 0) return null;
  return splitTop(body, '\\').map((row): [string, string] => {
    const cells = splitTop(row, '&').map(trimCell);
    if (cells.length === 1) return ['', cells[0]];
    return [cells[0], cells.slice(1).reduce(joinCells, '')];
  });
}

/** Whether a top-level token is a relation operator (forms such as `\overset{…}{=}` are checked separately) */
function isRelationToken(t: Token): boolean {
  return (t.kind === 'char' && RELATION_CHARS.includes(t.text)) || (t.kind === 'cmd' && RELATION_COMMANDS.has(t.name));
}

/** If s[i] is '{', [start of the inside, position after the closing `}`] of that group. null otherwise */
function groupAt(s: string, i: number): [number, number] | null {
  if (s[i] !== '{') return null;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') j++;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return [i + 1, j + 1];
  }
  return null;
}

/** Whether latex is a single relation operator (`=`, `\le` …) */
function isSingleRelation(latex: string): boolean {
  const tokens = tokenize(latex.trim()).tokens;
  return tokens.length === 1 && isRelationToken(tokens[0]);
}

/** Start position of the first top-level relation operator. -1 if none */
function firstRelation(row: string): number {
  const tokens = tokenize(row).tokens;
  for (let n = 0; n < tokens.length; n++) {
    const t = tokens[n];
    if (t.depth !== 0) continue;
    if (isRelationToken(t)) return t.start;
    if (t.kind !== 'cmd') continue;
    if (t.name === 'not') {
      // `\not=` and `\not\equiv` are split before `\not`
      const next = tokens.slice(n + 1).find((x) => !(x.kind === 'char' && /\s/.test(x.text)));
      if (next && next.depth === 0 && isRelationToken(next)) return t.start;
    } else if (t.name === 'overset' || t.name === 'stackrel') {
      // In `\overset{…}{X}`, X is the relation operator
      const first = groupAt(row, skipSpaces(row, t.end));
      const second = first && groupAt(row, skipSpaces(row, first[1]));
      if (second && isSingleRelation(row.slice(second[0], second[1] - 1))) return t.start;
    }
  }
  return -1;
}

/** Content of one line (the two cells joined) → [left, right] split before the first top-level relation operator. ['', content] if none */
export function alignRow(row: string): [string, string] {
  const at = firstRelation(row);
  if (at < 0) return ['', trimCell(row)];
  return [trimCell(row.slice(0, at)), trimCell(row.slice(at))];
}

/** List of lines → the editor's canonical form `\begin{aligned}L&R\\L&R\end{aligned}` */
export function buildAligned(rows: Array<[string, string]>): string {
  return `\\begin{aligned}${rows.map(([left, right]) => `${left}&${right}`).join('\\\\')}\\end{aligned}`;
}

/** Whether a cell is blank (blank if it holds only spaces, `{}`, `\placeholder{}` and the like, or empty font groups such as `\mathbf{}` and `\mathbf{\placeholder{}}`) */
export function isBlankCell(cell: string): boolean {
  let t = cell;
  let prev: string;
  do {
    prev = t;
    t = t
      .replace(/\\placeholder(?![A-Za-z])\s*(?:\[[^\]]*\])?\s*(?:\{\s*\})?/g, '')
      .replace(/\\(?:mathbf|bm|boldsymbol|mathrm)\s*\{\s*\}/g, '')
      .replace(/\{\s*\}/g, '');
  } while (t !== prev);
  return t.trim() === '';
}

/** Content of one line: its two cells joined, a cell holding only a placeholder box counting as empty */
function lineContent([left, right]: [string, string]): string {
  return joinCells(isBlankCell(left) ? '' : left, isBlankCell(right) ? '' : right);
}

/** Realigns one line (a cell holding only a placeholder box becomes an empty cell) */
export function realignRow(row: [string, string]): [string, string] {
  return alignRow(lineContent(row));
}

/** Where the caret goes after mergeRowUp: the line, the cell, and that cell's content before the caret */
export interface RowJoint {
  row: number;
  col: 0 | 1;
  before: string;
}

/**
 * Backspace at the start of a line's content (docs/spec.md §3.3): appends line `row` to the line above it and removes it. The merged line
 * is realigned at its first top-level relation operator; the other lines are left as they are. The joint (where the line above ended) is
 * where the caret goes: a prefix of the left cell if it falls before the split, of the right cell otherwise (a joint right at the split
 * stays at the end of a non-empty left cell). null for the first line or a line that does not exist.
 */
export function mergeRowUp(
  rows: ReadonlyArray<[string, string]>,
  row: number,
): { rows: Array<[string, string]>; joint: RowJoint } | null {
  if (!Number.isInteger(row) || row < 1 || row >= rows.length) return null;
  const above = lineContent(rows[row - 1]);
  const merged = joinCells(above, lineContent(rows[row]));
  const [left, right] = alignRow(merged);
  // In merged, the line above is the first `above.length` characters (joinCells may add a space after it, never before)
  const end = above.length;
  const at = firstRelation(merged);
  let joint: RowJoint;
  if (at >= 0 && end <= at && left !== '') joint = { row: row - 1, col: 0, before: trimCell(merged.slice(0, end)) };
  else if (at >= 0 && end > at) joint = { row: row - 1, col: 1, before: trimCell(merged.slice(at, end)) };
  else joint = { row: row - 1, col: 1, before: at >= 0 ? '' : trimCell(merged.slice(0, end)) };
  const next = rows.map((r): [string, string] => [r[0], r[1]]);
  next.splice(row - 1, 2, [left, right]);
  return { rows: next, joint };
}

/** Cleanup per docs/spec.md §3.3: realign every line, delete empty lines. Unchanged if not aligned. One line left: single-line form; none: '' */
export function tidyAligned(latex: string): string {
  const rows = parseAligned(latex);
  if (!rows) return latex;
  const kept = rows.filter(([l, r]) => !(isBlankCell(l) && isBlankCell(r))).map(realignRow);
  if (kept.length === 0) return '';
  if (kept.length === 1) return joinCells(...kept[0]);
  return buildAligned(kept);
}

/** Output format `\begin{aligned} L1 &R1 \\ &R2 \end{aligned}`. Unchanged if not aligned */
export function formatAlignedForExport(latex: string): string {
  const rows = parseAligned(latex);
  if (!rows) return latex;
  const body = rows.map(([left, right]) => (left === '' ? `&${right}` : `${left} &${right}`)).join(' \\\\ ');
  return `\\begin{aligned} ${body} \\end{aligned}`;
}
