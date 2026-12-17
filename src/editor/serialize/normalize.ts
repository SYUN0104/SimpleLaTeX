// Converts MathLive-only LaTeX into standard form (known to KaTeX and MathJax) (docs/spec.md §5 I).
// A pure function module that does not import the DOM or MathLive.
import { formatAlignedForExport, tidyAligned } from './aligned';

/** Commands that only need a rename (the scanner guarantees name boundaries: following Latin letters are read as part of one name) */
const SIMPLE_COMMANDS: Readonly<Record<string, string>> = {
  differentialD: '\\mathrm{d}',
  capitalDifferentialD: '\\mathrm{D}',
  exponentialE: '\\mathrm{e}',
  imaginaryI: '\\mathrm{i}',
  questeq: '\\overset{?}{=}',
  mleft: '\\left',
  mright: '\\right',
};

/**
 * Units whose inline shortcut gives \operatorname{X} (mathlive/shortcuts.ts §5 G; MathLive serializes them as
 * \operatorname{\mathrm{X}}). Exported as \mathrm{X}. MathLive 0.111.4 also re-serializes a function name such as
 * \operatorname{sech} as \operatorname{\mathrm{sech}} once the formula is edited further; that one keeps \operatorname (§5 I).
 */
const UNITS: ReadonlySet<string> = new Set(['mm', 'cm', 'km', 'kg']);

/** Delimiters `\middle` accepts (KaTeX's list, ASCII and command forms) */
const DELIMITERS: ReadonlySet<string> = new Set([
  '(', ')', '[', ']', '<', '>', '/', '|', '.',
  '\\{', '\\}', '\\|',
  ...[
    'lparen', 'rparen', 'lbrack', 'rbrack', 'lbrace', 'rbrace', 'lfloor', 'rfloor', 'lceil', 'rceil',
    'langle', 'rangle', 'lt', 'gt', 'lvert', 'rvert', 'lVert', 'rVert', 'lgroup', 'rgroup', 'lmoustache', 'rmoustache',
    'backslash', 'vert', 'Vert', 'uparrow', 'Uparrow', 'downarrow', 'Downarrow', 'updownarrow', 'Updownarrow',
  ].map((name) => `\\${name}`),
]);

const isLetter = (c: string | undefined): boolean => c !== undefined && /[A-Za-z]/.test(c);
const isSpace = (c: string | undefined): boolean => c !== undefined && /\s/.test(c);

function skipSpaces(s: string, i: number): number {
  while (i < s.length && isSpace(s[i])) i++;
  return i;
}

/** When s[i] is '{', returns the position after the matching '}'. -1 if unmatched. Escapes such as `\{` are skipped */
function groupEnd(s: string, i: number): number {
  if (s[i] !== '{') return -1;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') j++;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return j + 1;
  }
  return -1;
}

/** Whether out ends with a superscript (`^x`, `^\alpha`, `^{…}`) */
function endsWithSuperscript(out: string): boolean {
  const t = out.trimEnd();
  if (t.endsWith('}')) {
    let depth = 0;
    for (let j = t.length - 1; j >= 0; j--) {
      if (t[j] === '}' && t[j - 1] !== '\\') depth++;
      else if (t[j] === '{' && t[j - 1] !== '\\' && --depth === 0) return t[j - 1] === '^';
    }
    return false;
  }
  return /\^(\\[A-Za-z]+|[^\s{}\\^_])$/.test(t);
}

/** Whether out has just opened with `^` or `^{` (the first position inside a superscript) */
function inSuperscriptHead(out: string): 'bare' | 'braced' | null {
  const t = out.trimEnd();
  if (t.endsWith('^')) return 'bare';
  if (t.endsWith('^{')) return 'braced';
  return null;
}

/** Turns the code value string of `\unicode{"1F600}` / `\unicode"1F600` into a character. null on failure */
function parseUnicode(code: string): string | null {
  const m = /^(?:"([0-9A-Fa-f]+)|'([0-7]+)|(\d+))$/.exec(code.trim());
  if (!m) return null;
  const n = m[1] ? parseInt(m[1], 16) : m[2] ? parseInt(m[2], 8) : parseInt(m[3], 10);
  if (!Number.isFinite(n) || n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) return null;
  try {
    const ch = String.fromCodePoint(n);
    // Values that produce LaTeX or Markdown special characters are not substituted
    return '${}\\%#&^_~'.includes(ch) ? null : ch;
  } catch {
    return null;
  }
}

/** Whether the string ends with a control word (`\sin`, etc.; a nameless control symbol such as `\\` does not count) */
function endsWithControlWord(out: string): boolean {
  return /(?:^|[^\\])(?:\\\\)*\\[A-Za-z]+$/.test(out);
}

/** Appends piece where something was removed or replaced. If a control word and a Latin letter would merge and change the name, inserts one space */
function splice(out: string, piece: string, next: string | undefined): string {
  if (piece !== '' && isLetter(piece[0]) && endsWithControlWord(out)) out += ' ';
  out += piece;
  if (isLetter(next) && endsWithControlWord(out)) out += ' ';
  return out;
}

/**
 * Trims leading and trailing spaces. A trailing control space `\ ` is removed together with its `\`
 * (cutting only the space would leave a `\` that escapes the following `$`)
 */
function trimLatex(s: string): string {
  let t = s.trim();
  // For a trailing control space `\ `, cutting only the space leaves `\`, which hides the closing `$` (`$a\$`); keeping it puts a space before
  // the closing `$`, so Pandoc and Obsidian do not read it as math (`$a\ $`). It is an invisible trailing space, so the `\` is removed too.
  let cut = t.length < s.trimStart().length; // Whether trailing spaces were cut
  while (cut && /\\*$/.exec(t)![0].length % 2 === 1) {
    const next = t.slice(0, -1).trimEnd();
    cut = next.length < t.length - 1;
    t = next;
  }
  return t;
}

function scan(s: string): string {
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c !== '\\') {
      out += c;
      i++;
      continue;
    }
    // Nameless control symbols (`\\`, `\{`, `\$`, etc.) pass through unchanged
    if (!isLetter(s[i + 1])) {
      out += s.slice(i, i + 2);
      i += 2;
      continue;
    }
    let j = i + 1;
    while (isLetter(s[j])) j++;
    const name = s.slice(i + 1, j);

    if (name === 'placeholder') {
      let k = skipSpaces(s, j);
      if (s[k] === '[') {
        const close = s.indexOf(']', k);
        if (close >= 0) k = skipSpaces(s, close + 1);
      }
      const end = groupEnd(s, k);
      if (end < 0) {
        // A `\placeholder` without an argument is simply removed
        i = j;
        continue;
      }
      const body = trimLatex(scan(s.slice(k + 1, end - 1)));
      const head = out.trimEnd();
      const needsGroup = head.endsWith('^') || head.endsWith('_');
      out = splice(out, needsGroup ? `{${body}}` : body, s[end]);
      i = end;
      continue;
    }

    if (name === 'operatorname') {
      // \operatorname{\mathrm{X}}: a unit → \mathrm{X}, anything else (a function name) → \operatorname{X}
      const k = skipSpaces(s, j);
      const end = groupEnd(s, k);
      if (end >= 0) {
        const inner = s.slice(k + 1, end - 1).trim();
        if (/^\\mathrm(?![A-Za-z])/.test(inner)) {
          const m = skipSpaces(inner, '\\mathrm'.length);
          if (groupEnd(inner, m) === inner.length) {
            const body = scan(inner.slice(m + 1, -1));
            out += UNITS.has(body.trim()) ? `\\mathrm{${body}}` : `\\operatorname{${body}}`;
            i = end;
            continue;
          }
        }
      }
      out += s.slice(i, j);
      i = j;
      continue;
    }

    if (name === 'error') {
      // \error{x} → x
      const k = skipSpaces(s, j);
      const end = groupEnd(s, k);
      if (end >= 0) {
        const body = scan(s.slice(k + 1, end - 1));
        out = splice(out, endsWithOpenScript(out) ? `{${body}}` : body, s[end]);
        i = end;
      } else {
        i = j;
      }
      continue;
    }

    if (name === 'unicode') {
      const k = skipSpaces(s, j);
      if (s[k] === '{') {
        const end = groupEnd(s, k);
        const ch = end >= 0 ? parseUnicode(s.slice(k + 1, end - 1)) : null;
        if (ch !== null) {
          out = splice(out, ch, s[end]);
          i = end;
          continue;
        }
      } else {
        const m = /^(?:"[0-9A-Fa-f]+|'[0-7]+|\d+)/.exec(s.slice(k));
        const ch = m ? parseUnicode(m[0]) : null;
        if (ch !== null && m) {
          i = k + m[0].length;
          out = splice(out, ch, s[i]);
          continue;
        }
      }
      out += s.slice(i, j);
      i = j;
      continue;
    }

    if (name === 'middle') {
      // \middle{|} → \middle| : MathLive 0.111.4 writes the delimiter of \middle as a group (the braket template),
      // which KaTeX rejects ("Invalid delimiter type 'ordgroup'"). A bare delimiter (\middle|) is left as it is.
      const k = skipSpaces(s, j);
      const end = groupEnd(s, k);
      const delim = end >= 0 ? s.slice(k + 1, end - 1).trim() : '';
      if (DELIMITERS.has(delim)) {
        out = splice(out + '\\middle', delim, s[end]);
        i = end;
        continue;
      }
      out += s.slice(i, j);
      i = j;
      continue;
    }

    if (name === 'degree') {
      const head = inSuperscriptHead(out);
      if (head) out += '\\circ';
      else out += endsWithSuperscript(out) ? '{}^{\\circ}' : '^{\\circ}';
      i = j;
      continue;
    }

    if (name === 'doubleprime') {
      const head = inSuperscriptHead(out);
      if (head === 'braced') out += '\\prime\\prime';
      else if (head === 'bare') out += '{\\prime\\prime}';
      else out += endsWithSuperscript(out) ? '{}^{\\prime\\prime}' : '^{\\prime\\prime}';
      i = j;
      continue;
    }

    const simple = SIMPLE_COMMANDS[name];
    if (simple !== undefined) {
      out += simple;
      i = j;
      continue;
    }

    // Any other command stays as is (a command the user typed directly)
    out += s.slice(i, j);
    i = j;
  }
  return out;
}

/** Whether out ends with `^`/`_` and is waiting for an argument */
function endsWithOpenScript(out: string): boolean {
  const t = out.trimEnd();
  return t.endsWith('^') || t.endsWith('_');
}

/**
 * Removes trailing line breaks `\\`. They are invisible, and if kept they hide the closing `$`, as in `$a\\$`.
 * (Line separators inside aligned come before `\end{aligned}`, so they are not touched)
 */
function dropTrailingLineBreaks(s: string): string {
  let t = s;
  for (;;) {
    const n = /\\*$/.exec(t)![0].length;
    if (n < 2 || n % 2 === 1) return t;
    t = trimLatex(t.slice(0, -n));
  }
}

/**
 * Converts latex from MathLive into standard LaTeX for copy and export, and trims surrounding spaces.
 * Multi-line math gets the docs/spec.md §3.3 cleanup, then the output format.
 */
export function normalizeLatex(latex: string): string {
  // Trailing line breaks are removed before cleanup (so `…\end{aligned}\\` is also read as aligned). A value reduced to one line has its surrounding spaces trimmed again
  const tidy = trimLatex(tidyAligned(dropTrailingLineBreaks(trimLatex(scan(latex)))));
  return dropTrailingLineBreaks(formatAlignedForExport(tidy));
}
