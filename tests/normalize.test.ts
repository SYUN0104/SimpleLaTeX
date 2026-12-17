import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { CUSTOM_SHORTCUTS, type ShortcutValue } from '../src/editor/mathlive/shortcuts';
import { normalizeLatex } from '../src/editor/serialize/normalize';

const valueOf = (v: ShortcutValue): string => (typeof v === 'string' ? v : v.value);
const strip = (s: string): string => s.replace(/\s+/g, '');
/** Compares ignoring whitespace (passes even if the implementation leaves a space where it substitutes) */
const norm = (s: string): string => strip(normalizeLatex(s));
const parses = (latex: string): void => {
  expect(() => katex.renderToString(latex, { throwOnError: true })).not.toThrow();
};

describe('normalizeLatex: \\placeholder', () => {
  it('turns an empty placeholder argument into an empty group', () => {
    expect(norm('\\frac{\\placeholder{}}{2}')).toBe('\\frac{}{2}');
  });

  it('removes placeholders from both fraction slots', () => {
    expect(norm('\\frac{\\placeholder{}}{\\placeholder{}}')).toBe('\\frac{}{}');
  });

  it('keeps the body of a placeholder with content', () => {
    expect(norm('x+\\placeholder{y}')).toBe('x+y');
  });

  it('keeps the body of a placeholder with an optional [id] argument', () => {
    expect(norm('x+\\placeholder[id]{y}')).toBe('x+y');
  });

  it('removes an empty placeholder that has an [id] argument', () => {
    expect(norm('\\frac{\\placeholder[id]{}}{2}')).toBe('\\frac{}{2}');
  });

  it('handles nested placeholders', () => {
    expect(norm('\\frac{\\placeholder{\\frac{\\placeholder{}}{2}}}{3}')).toBe('\\frac{\\frac{}{2}}{3}');
  });

  it('handles braces inside a placeholder body', () => {
    expect(norm('\\placeholder{a^{2}+{b}}+c')).toBe('a^{2}+{b}+c');
  });

  it('leaves no "placeholder" text in the result', () => {
    expect(normalizeLatex('\\sqrt{\\placeholder{}}+\\int_{\\placeholder{}}^{\\placeholder{}}')).not.toContain(
      'placeholder',
    );
  });
});

describe('normalizeLatex: \\operatorname{\\mathrm{X}}', () => {
  it('unwraps a unit', () => {
    expect(norm('3\\operatorname{\\mathrm{mm}}')).toBe('3\\mathrm{mm}');
  });

  it('unwraps every occurrence', () => {
    expect(norm('3\\operatorname{\\mathrm{kg}}\\cdot2\\operatorname{\\mathrm{cm}}')).toBe(
      '3\\mathrm{kg}\\cdot2\\mathrm{cm}',
    );
  });

  it('leaves a plain \\operatorname alone', () => {
    expect(norm('\\operatorname{sech}x')).toBe('\\operatorname{sech}x');
  });

  // Once a formula is edited, MathLive 0.111.4 re-serializes \operatorname{sech} as \operatorname{\mathrm{sech}} (measured
  // 2026-12-17). Function names keep \operatorname on export (§5 I); only the units become \mathrm.
  it('keeps \\operatorname for a function name that MathLive wrote with \\mathrm inside', () => {
    expect(norm('\\operatorname{\\mathrm{sech}}x+3\\operatorname{\\mathrm{mm}}')).toBe('\\operatorname{sech}x+3\\mathrm{mm}');
  });

  it('keeps \\operatorname for every function name of §5 I', () => {
    const names = ['sech', 'csch', 'arcsec', 'arccsc', 'arccot', 'arsinh', 'arccosh', 'arcsinh', 'sgn', 'erf', 'erfc', 'lcm', 'tr', 'rank', 'Re', 'Im'];
    for (const name of names) {
      expect(norm(`\\operatorname{\\mathrm{${name}}}x`), name).toBe(`\\operatorname{${name}}x`);
    }
  });

  it('still writes the units as \\mathrm', () => {
    for (const unit of ['mm', 'cm', 'km', 'kg']) {
      expect(norm(`3\\operatorname{\\mathrm{${unit}}}`), unit).toBe(`3\\mathrm{${unit}}`);
    }
  });
});

describe('normalizeLatex: \\degree', () => {
  it('becomes ^{\\circ}', () => {
    expect(norm('30\\degree')).toBe('30^{\\circ}');
  });

  it('after a single-token superscript becomes {}^{\\circ}', () => {
    expect(norm('x^2\\degree')).toBe('x^2{}^{\\circ}');
  });

  it('after a braced superscript becomes {}^{\\circ}', () => {
    expect(norm('x^{2}\\degree')).toBe('x^{2}{}^{\\circ}');
  });

  it('right after ^ becomes \\circ', () => {
    expect(norm('x^\\degree')).toBe('x^\\circ');
  });

  it('inside a ^{...} group becomes \\circ', () => {
    expect(norm('x^{\\degree}')).toBe('x^{\\circ}');
  });

  it('does not touch a longer command name (\\degreex)', () => {
    expect(normalizeLatex('30\\degreex')).toBe('30\\degreex');
  });

  it('does not touch a longer command name (\\degrees)', () => {
    expect(normalizeLatex('\\degrees')).toBe('\\degrees');
  });

  it('replaces \\degree before a non-letter such as a space or brace', () => {
    expect(norm('30\\degree C')).toBe('30^{\\circ}C');
    expect(norm('{30\\degree}')).toBe('{30^{\\circ}}');
  });
});

describe('normalizeLatex: MathLive-only commands', () => {
  const cases: Array<[input: string, expected: string]> = [
    ['\\differentialD x', '\\mathrm{d}x'],
    ['\\capitalDifferentialD x', '\\mathrm{D}x'],
    ['\\exponentialE^x', '\\mathrm{e}^x'],
    ['\\imaginaryI+1', '\\mathrm{i}+1'],
    ['f\\doubleprime', 'f^{\\prime\\prime}'],
    ['f^2\\doubleprime', 'f^2{}^{\\prime\\prime}'],
    ['a\\questeq b', 'a\\overset{?}{=}b'],
    ['\\mleft(x\\mright)', '\\left(x\\right)'],
    ['\\error{x}+1', 'x+1'],
    ['\\unicode{"1F600}', '\u{1F600}'],
    ['\\unicode"1F600', '\u{1F600}'],
  ];
  for (const [input, expected] of cases) {
    it(`${input} -> ${expected}`, () => {
      expect(norm(input)).toBe(strip(expected));
    });
  }

  it('does not touch longer names that start with a replaced command', () => {
    for (const s of ['\\differentialDx', '\\mleftx', '\\mrighty', '\\questeqq', '\\exponentialEx', '\\imaginaryIz']) {
      expect(normalizeLatex(s), s).toBe(s);
    }
  });
});

// MathLive 0.111.4 serializes the delimiter of \middle as a group when the braket template is inserted (\middle{|}),
// which KaTeX rejects ("Invalid delimiter type 'ordgroup'"). Export writes the bare delimiter.
describe('normalizeLatex: \\middle{X}', () => {
  it('unwraps the delimiter of a braket', () => {
    const out = normalizeLatex('\\left\\langle a\\middle{|}b\\right\\rangle');
    expect(strip(out)).toBe('\\left\\langlea\\middle|b\\right\\rangle');
    parses(out);
  });

  it('unwraps a command delimiter', () => {
    const out = normalizeLatex('\\left(a\\middle{\\|}b\\right)');
    expect(strip(out)).toBe(strip('\\left(a\\middle\\|b\\right)'));
    parses(out);
  });

  it('keeps a bare \\middle delimiter as it is', () => {
    expect(normalizeLatex('\\left\\langle a\\middle|b\\right\\rangle')).toBe('\\left\\langle a\\middle|b\\right\\rangle');
  });

  it('is stable when applied twice', () => {
    const once = normalizeLatex('\\left\\langle \\placeholder{}\\middle{|}\\placeholder{}\\right\\rangle');
    expect(normalizeLatex(once)).toBe(once);
    parses(once);
  });
});

describe('normalizeLatex: pass-through', () => {
  const standard = [
    '\\frac{1}{2}+\\sqrt{x}',
    'x^2+y_1=\\alpha',
    '3\\mathrm{mm}',
    '\\left(a+b\\right)^2',
    '\\vec{F}=m\\vec{a}',
    '\\int_0^1 x\\,dx',
    '\\operatorname{sech}x',
  ];
  for (const s of standard) {
    it(`leaves already standard input unchanged: ${s}`, () => {
      expect(normalizeLatex(s)).toBe(s);
    });
  }

  it('does not touch unknown commands typed by the user', () => {
    expect(normalizeLatex('x+\\thta')).toBe('x+\\thta');
  });

  it('is idempotent', () => {
    const once = normalizeLatex('\\frac{\\placeholder{}}{2}+30\\degree+3\\operatorname{\\mathrm{mm}}');
    expect(normalizeLatex(once)).toBe(once);
  });

  it('returns an empty string for an empty string', () => {
    expect(normalizeLatex('')).toBe('');
  });
});

describe('normalizeLatex: whitespace', () => {
  it('trims leading and trailing spaces', () => {
    expect(normalizeLatex('  x+1  ')).toBe('x+1');
  });

  it('trims newlines and tabs at the ends', () => {
    expect(normalizeLatex('\n\tx+1\n')).toBe('x+1');
  });

  it('returns an empty string for whitespace only', () => {
    expect(normalizeLatex('   ')).toBe('');
  });
});

describe('normalizeLatex: output parses in KaTeX', () => {
  const inputs = [
    '\\frac{\\placeholder{}}{2}',
    '\\frac{\\placeholder{}}{\\placeholder{}}',
    '\\frac{a}{\\placeholder{}}',
    'x+\\placeholder[id]{y}',
    '\\frac{\\placeholder{\\frac{\\placeholder{}}{2}}}{3}',
    '3\\operatorname{\\mathrm{mm}}',
    '30\\degree',
    'x^2\\degree',
    'x^{2}\\degree',
    'x^\\degree',
    'x^{\\degree}',
    '\\differentialD x',
    '\\capitalDifferentialD x',
    '\\exponentialE^x+\\imaginaryI',
    'f\\doubleprime',
    'f^2\\doubleprime',
    'a\\questeq b',
    '\\mleft(x\\mright)',
    '\\error{x}',
    '\\unicode{"3B1}',
    '  \\frac{1}{2}  ',
  ];
  for (const input of inputs) {
    it(`parses: ${input}`, () => {
      parses(normalizeLatex(input));
    });
  }
});

describe('normalizeLatex over the whole shortcut table', () => {
  const entries = Object.entries(CUSTOM_SHORTCUTS);
  it('has entries to check', () => {
    expect(entries.length).toBeGreaterThan(0);
  });

  for (const [key, raw] of entries) {
    it(`"${key}" output still parses (blanks as {x})`, () => {
      const latex = valueOf(raw).replaceAll('#?', '{x}');
      parses(normalizeLatex(latex));
    });

    it(`"${key}" output still parses (blanks as \\placeholder{})`, () => {
      const latex = valueOf(raw).replaceAll('#?', '\\placeholder{}');
      const out = normalizeLatex(latex);
      expect(out).not.toContain('placeholder');
      parses(out);
    });
  }
});

describe('normalizeLatex: trailing control space', () => {
  // Keeping the trailing `\ ` leaves a space before the closing `$`, so Pandoc and Obsidian do not read it as math (`$a\ $`);
  // trimming only the space lets `\` escape the closing `$` (`$a\$`). Being invisible, the whole `\ ` is dropped (Phase 2 re-review)
  it('drops a trailing control space (a\\ ) so the closing $ stays valid', () => {
    expect(normalizeLatex('a\\ ')).toBe('a');
    expect(normalizeLatex('a\\ \\ ')).toBe('a');
    expect(normalizeLatex('a\\ ').endsWith('\\')).toBe(false);
  });

  it('keeps a trailing lone backslash that had no space after it', () => {
    expect(normalizeLatex('a\\')).toBe('a\\');
  });

  // Phase 3: a line break `\\` at the end of the top level is invisible, so drop it together with its space (avoids $a\\$)
  it('drops a trailing double backslash with its space (a\\\\ )', () => {
    expect(normalizeLatex('a\\\\ ')).toBe('a');
  });

  it('drops a trailing control space inside a placeholder body too', () => {
    expect(normalizeLatex('\\frac{\\placeholder[a]{b\\ }}{2}')).toBe('\\frac{b}{2}');
  });

  it('keeps a control space in the middle', () => {
    expect(normalizeLatex('a\\ b')).toBe('a\\ b');
  });
});

describe('normalizeLatex: removed spans do not glue names together', () => {
  it('keeps a separator between a command and the text after a removed placeholder', () => {
    expect(normalizeLatex('\\sin\\placeholder{}x')).toBe('\\sin x');
  });

  it('keeps a separator between a command and a unicode character', () => {
    expect(normalizeLatex('\\alpha\\unicode{"41}')).toBe('\\alpha A');
  });

  it('the results above parse in KaTeX', () => {
    parses(normalizeLatex('\\sin\\placeholder{}x'));
    parses(normalizeLatex('\\alpha\\unicode{"41}'));
  });
});

describe('normalizeLatex: unicode that would make a special character', () => {
  const specials: Array<[name: string, hex: string]> = [
    ['$', '24'],
    ['{', '7B'],
    ['}', '7D'],
    ['backslash', '5C'],
    ['%', '25'],
    ['#', '23'],
    ['&', '26'],
    ['^', '5E'],
    ['_', '5F'],
    ['~', '7E'],
  ];
  for (const [name, hex] of specials) {
    it(`leaves unicode "${hex}" (${name}) as typed`, () => {
      const s = `\\unicode{"${hex}}`;
      expect(normalizeLatex(s)).toBe(s);
    });
  }

  for (const hex of ['D800', 'DBFF', 'DC00', 'DFFF']) {
    it(`leaves the surrogate unicode "${hex}" as typed`, () => {
      const s = `\\unicode{"${hex}}`;
      expect(normalizeLatex(s)).toBe(s);
    });
  }
});

// ---------- Phase 3: multi-line aligned ----------

describe('normalizeLatex: aligned export', () => {
  const COMPACT_3 = '\\begin{aligned}v^2&=v_0^2+2as\\\\&=0+2(9.8)(10)\\\\&=196\\end{aligned}';
  const SPACED_3 = '\\begin{aligned}v^2 & =v_0^2+2as\\\\  & =0+2(9.8)(10)\\\\  & =196\\\\  & \\end{aligned}';
  const EXPECTED_3 = '\\begin{aligned} v^2 &=v_0^2+2as \\\\ &=0+2(9.8)(10) \\\\ &=196 \\end{aligned}';

  it('exports the three-line example in the pinned format (compact input)', () => {
    expect(normalizeLatex(COMPACT_3)).toBe(EXPECTED_3);
  });

  it('exports the same result from the spaced form MathLive produces, dropping the empty trailing row', () => {
    expect(normalizeLatex(SPACED_3)).toBe(EXPECTED_3);
  });

  it('removes an empty trailing row', () => {
    expect(normalizeLatex('\\begin{aligned}a&=b\\\\&=c\\\\&\\end{aligned}')).toBe(
      '\\begin{aligned} a &=b \\\\ &=c \\end{aligned}',
    );
  });

  it('removes a row that holds only a placeholder in each cell', () => {
    expect(normalizeLatex('\\begin{aligned}a&=b\\\\\\placeholder{}&\\placeholder{}\\\\&=c\\end{aligned}')).toBe(
      '\\begin{aligned} a &=b \\\\ &=c \\end{aligned}',
    );
  });

  it('removes placeholders inside the cells of a kept row', () => {
    const out = normalizeLatex('\\begin{aligned}a&=\\frac{\\placeholder{}}{2}\\\\&=c\\end{aligned}');
    expect(out).not.toContain('placeholder');
    expect(strip(out)).toBe('\\begin{aligned}a&=\\frac{}{2}\\\\&=c\\end{aligned}');
  });

  it('still applies the usual normalization inside cells (units)', () => {
    const out = normalizeLatex('\\begin{aligned}d&=3\\operatorname{\\mathrm{mm}}\\\\&=c\\end{aligned}');
    expect(out).not.toContain('operatorname');
    expect(out).toContain('\\mathrm{mm}');
  });

  it('unwraps a single row to a plain one-line value without &', () => {
    expect(normalizeLatex('\\begin{aligned}a&=b\\\\&\\end{aligned}')).toBe('a=b');
  });

  it('unwraps a single-row aligned', () => {
    expect(normalizeLatex('\\begin{aligned}a&=b\\end{aligned}')).toBe('a=b');
  });

  it('returns an empty string when every row is empty', () => {
    expect(normalizeLatex('\\begin{aligned}&\\\\&\\end{aligned}')).toBe('');
  });

  it('realigns a relation typed in the left cell (x= | 1)', () => {
    expect(normalizeLatex('\\begin{aligned}a&=b\\\\x=&1\\end{aligned}')).toBe(
      '\\begin{aligned} a &=b \\\\ x &=1 \\end{aligned}',
    );
  });

  it('does not wrap or change a one-line value', () => {
    expect(normalizeLatex('x=1')).toBe('x=1');
  });

  it('drops a trailing \\\\ right after the aligned environment', () => {
    // The instruction doc does not fix the order (drop before or after cleanup), so formatting whitespace is not compared
    const out = normalizeLatex('\\begin{aligned}a&=b\\\\&=c\\end{aligned}\\\\');
    expect(out.trimEnd().endsWith('\\end{aligned}')).toBe(true);
    expect(strip(out)).toBe('\\begin{aligned}a&=b\\\\&=c\\end{aligned}');
  });

  // Instruction doc: normalization drops a `\\` at the end of the top level outside aligned (avoids $a\\$).
  it('drops a trailing top-level \\\\ (and its space) outside any aligned', () => {
    expect(normalizeLatex('x=1\\\\')).toBe('x=1');
    expect(normalizeLatex('x=1\\\\ ')).toBe('x=1');
  });

  it('is idempotent on aligned values', () => {
    for (const s of [COMPACT_3, SPACED_3, '\\begin{aligned}a&=b\\\\&\\end{aligned}']) {
      const once = normalizeLatex(s);
      expect(normalizeLatex(once)).toBe(once);
    }
  });

  it('the exported aligned parses in KaTeX display mode', () => {
    for (const s of [COMPACT_3, SPACED_3]) {
      expect(() => katex.renderToString(normalizeLatex(s), { throwOnError: true, displayMode: true })).not.toThrow();
    }
  });
});

describe('normalizeLatex: aligned review regressions', () => {
  it('drops a trailing control space left after unwrapping a single row (and stays idempotent)', () => {
    const once = normalizeLatex(String.raw`\begin{aligned}&a\ \\&\end{aligned}`);
    expect(once).toBe('a');
    expect(normalizeLatex(once)).toBe(once);
  });

  it('is idempotent when a row separator follows the aligned', () => {
    const once = normalizeLatex(String.raw`\begin{aligned}a&=b\\&=c\end{aligned}\\`);
    expect(once).toBe(String.raw`\begin{aligned} a &=b \\ &=c \end{aligned}`);
    expect(normalizeLatex(once)).toBe(once);
  });
});
