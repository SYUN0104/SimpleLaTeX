import { describe, expect, it } from 'vitest';
import katex from 'katex';
import {
  alignRow,
  buildAligned,
  formatAlignedForExport,
  isBlankCell,
  mergeRowUp,
  parseAligned,
  tidyAligned,
} from '../src/editor/serialize/aligned';

const strip = (s: string): string => s.replace(/\s+/g, '');
const stripRow = (r: [string, string] | undefined): [string, string] | undefined =>
  r ? [strip(r[0]), strip(r[1])] : r;
const stripRows = (rows: Array<[string, string]> | null): Array<[string, string]> | null =>
  rows ? rows.map((r) => [strip(r[0]), strip(r[1])]) : rows;
const parsesDisplay = (latex: string): void => {
  expect(() => katex.renderToString(latex, { throwOnError: true, displayMode: true })).not.toThrow();
};

const COMPACT = '\\begin{aligned}a&=b\\\\&=c\\end{aligned}';
const SPACED = '\\begin{aligned}a & =b\\\\  & =c\\\\  & \\end{aligned}';

// ---------- parseAligned ----------

describe('parseAligned', () => {
  it('splits a compact aligned into [left, right] rows', () => {
    expect(stripRows(parseAligned(COMPACT))).toEqual([
      ['a', '=b'],
      ['', '=c'],
    ]);
  });

  it('tolerates the spaces MathLive adds when re-serializing', () => {
    expect(stripRows(parseAligned(SPACED))).toEqual([
      ['a', '=b'],
      ['', '=c'],
      ['', ''],
    ]);
  });

  it('keeps an empty trailing row as two empty cells', () => {
    expect(stripRows(parseAligned('\\begin{aligned}a&=b\\\\&\\end{aligned}'))).toEqual([
      ['a', '=b'],
      ['', ''],
    ]);
  });

  it('returns null for a plain one-line value', () => {
    expect(parseAligned('x=1')).toBeNull();
  });

  it('returns null for an empty string', () => {
    expect(parseAligned('')).toBeNull();
  });

  it('returns null when text surrounds the aligned', () => {
    expect(parseAligned('x+\\begin{aligned}a&=b\\\\&=c\\end{aligned}')).toBeNull();
    expect(parseAligned('\\begin{aligned}a&=b\\\\&=c\\end{aligned}+x')).toBeNull();
  });

  it('returns null for another environment', () => {
    expect(parseAligned('\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}')).toBeNull();
  });

  it('treats a row with a single cell as [empty, content]', () => {
    expect(stripRows(parseAligned('\\begin{aligned}a\\\\b&c\\end{aligned}'))).toEqual([
      ['', 'a'],
      ['b', 'c'],
    ]);
  });

  it('appends the third and later cells to the right cell', () => {
    const rows = stripRows(parseAligned('\\begin{aligned}a&b&c\\end{aligned}'));
    expect(rows).toHaveLength(1);
    expect(rows![0]![0]).toBe('a');
    expect(rows![0]![1]).toBe('bc');
  });

  it('does not split on & or \\\\ inside a nested pmatrix', () => {
    const rows = parseAligned('\\begin{aligned}A&=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}\\\\&=B\\end{aligned}');
    expect(rows).toHaveLength(2);
    expect(strip(rows![0]![0])).toBe('A');
    expect(strip(rows![0]![1])).toBe('=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}');
    expect(stripRow(rows![1])).toEqual(['', '=B']);
  });

  it('does not split on \\\\ inside braces', () => {
    const rows = parseAligned('\\begin{aligned}a&={x\\\\y}\\\\&=c\\end{aligned}');
    expect(rows).toHaveLength(2);
    expect(strip(rows![0]![1])).toBe('={x\\\\y}');
  });

  it('keeps the right cell of a row whose right cell holds only a placeholder', () => {
    const rows = parseAligned('\\begin{aligned}a&\\placeholder{}\\\\b&=c\\end{aligned}');
    expect(rows).toHaveLength(2);
    expect(strip(rows![0]![0])).toBe('a');
  });
});

// ---------- alignRow ----------

describe('alignRow', () => {
  it('splits right before the first = ', () => {
    expect(stripRow(alignRow('a=b'))).toEqual(['a', '=b']);
  });

  it('puts the whole content on the right when there is no relation', () => {
    expect(stripRow(alignRow('a+b'))).toEqual(['', 'a+b']);
  });

  it('puts a leading relation fully on the right', () => {
    expect(stripRow(alignRow('=0+2'))).toEqual(['', '=0+2']);
  });

  it('returns two empty cells for an empty row', () => {
    expect(stripRow(alignRow(''))).toEqual(['', '']);
  });

  it('splits only at the first relation', () => {
    expect(stripRow(alignRow('a=b=c'))).toEqual(['a', '=b=c']);
  });

  const symbols = ['=', '<', '>'];
  for (const s of symbols) {
    it(`splits before ${s}`, () => {
      expect(stripRow(alignRow(`a${s}b`))).toEqual(['a', `${s}b`]);
    });
  }

  const commands = [
    '\\lt', '\\gt', '\\le', '\\leq', '\\ge', '\\geq', '\\leqslant', '\\geqslant', '\\ne', '\\neq', '\\approx',
    '\\equiv', '\\sim', '\\simeq', '\\cong', '\\propto', '\\ll', '\\gg', '\\coloneq', '\\coloneqq', '\\doteq',
    '\\to', '\\rightarrow', '\\Rightarrow', '\\Leftrightarrow', '\\iff', '\\implies', '\\longrightarrow',
    '\\Longrightarrow', '\\mapsto', '\\questeq',
  ];
  for (const c of commands) {
    it(`splits before ${c}`, () => {
      expect(stripRow(alignRow(`a ${c} b`))).toEqual(['a', `${c}b`]);
    });
  }

  it('does not read \\left as \\le', () => {
    expect(stripRow(alignRow('\\left(a\\right)=b'))).toEqual(['\\left(a\\right)', '=b']);
  });

  it('does not read \\left( \\right) alone as a relation', () => {
    expect(stripRow(alignRow('\\left(a+b\\right)'))).toEqual(['', '\\left(a+b\\right)']);
  });

  it('does not read \\geqslant as \\ge followed by text (splits once, before the whole command)', () => {
    expect(stripRow(alignRow('a\\geqslant b'))).toEqual(['a', '\\geqslantb']);
  });

  it('does not read \\neg as \\ne', () => {
    expect(stripRow(alignRow('\\neg a=b'))).toEqual(['\\nega', '=b']);
  });

  it('does not read \\tau as \\to', () => {
    expect(stripRow(alignRow('\\tau=1'))).toEqual(['\\tau', '=1']);
  });

  it('does not read \\sinh or \\gamma as a relation', () => {
    expect(stripRow(alignRow('\\gamma+\\sinh x=1'))).toEqual(['\\gamma+\\sinhx', '=1']);
  });

  it('ignores a relation inside braces', () => {
    expect(stripRow(alignRow('{a=b}=c'))).toEqual(['{a=b}', '=c']);
  });

  it('ignores a relation inside a \\frac argument', () => {
    expect(stripRow(alignRow('\\frac{a=b}{c}=d'))).toEqual(['\\frac{a=b}{c}', '=d']);
  });

  it('gives no split when the only relation is inside braces', () => {
    expect(stripRow(alignRow('f({a=b})'))).toEqual(['', 'f({a=b})']);
  });

  it('ignores a relation inside \\left ... \\right', () => {
    expect(stripRow(alignRow('\\left(a=b\\right)+c'))).toEqual(['', '\\left(a=b\\right)+c']);
  });

  it('ignores a relation inside a nested pmatrix', () => {
    expect(stripRow(alignRow('\\begin{pmatrix}a=b\\end{pmatrix}+c'))).toEqual([
      '',
      '\\begin{pmatrix}a=b\\end{pmatrix}+c',
    ]);
  });

  it('finds a relation after a nested environment', () => {
    expect(stripRow(alignRow('\\begin{pmatrix}a&b\\end{pmatrix}=c'))).toEqual([
      '\\begin{pmatrix}a&b\\end{pmatrix}',
      '=c',
    ]);
  });

  it('counts \\overset{?}{=} as a relation', () => {
    expect(stripRow(alignRow('a\\overset{?}{=}b'))).toEqual(['a', '\\overset{?}{=}b']);
  });

  it('counts \\stackrel{!}{=} as a relation', () => {
    expect(stripRow(alignRow('a\\stackrel{!}{=}b'))).toEqual(['a', '\\stackrel{!}{=}b']);
  });

  it('does not count \\overset over a non-relation as a relation', () => {
    expect(stripRow(alignRow('\\overset{=}{x}+1'))).toEqual(['', '\\overset{=}{x}+1']);
  });

  it('does not count \\overset{?}{+} as a relation', () => {
    expect(stripRow(alignRow('a\\overset{?}{+}b'))).toEqual(['', 'a\\overset{?}{+}b']);
  });

  it('a relation after an \\overset non-relation is still found', () => {
    expect(stripRow(alignRow('a\\overset{?}{+}b=c'))).toEqual(['a\\overset{?}{+}b', '=c']);
  });
});

// ---------- buildAligned ----------

describe('buildAligned', () => {
  it('builds the compact editor form', () => {
    expect(
      buildAligned([
        ['a', '=b'],
        ['', '=c'],
      ]),
    ).toBe('\\begin{aligned}a&=b\\\\&=c\\end{aligned}');
  });

  it('builds a single row as an aligned', () => {
    expect(buildAligned([['a', '=b']])).toBe('\\begin{aligned}a&=b\\end{aligned}');
  });

  it('keeps empty rows', () => {
    expect(
      buildAligned([
        ['a', '=b'],
        ['', ''],
      ]),
    ).toBe('\\begin{aligned}a&=b\\\\&\\end{aligned}');
  });

  it('round-trips with parseAligned', () => {
    const rows: Array<[string, string]> = [
      ['x', '=1'],
      ['', '=2'],
      ['', '=3'],
    ];
    expect(parseAligned(buildAligned(rows))).toEqual(rows);
  });
});

// ---------- isBlankCell ----------

describe('isBlankCell', () => {
  const blank = ['', ' ', '   ', '{}', ' { } ', '\\placeholder{}', '\\placeholder[id]{}', ' \\placeholder{} '];
  for (const c of blank) {
    it(`treats ${JSON.stringify(c)} as blank`, () => {
      expect(isBlankCell(c)).toBe(true);
    });
  }

  const filled = ['a', '=', '0', '\\frac{}{}', '\\alpha', '{a}'];
  for (const c of filled) {
    it(`treats ${JSON.stringify(c)} as not blank`, () => {
      expect(isBlankCell(c)).toBe(false);
    });
  }
});

// ---------- tidyAligned ----------

describe('tidyAligned', () => {
  it('returns a non-aligned value unchanged', () => {
    expect(tidyAligned('x=1')).toBe('x=1');
    expect(tidyAligned('')).toBe('');
  });

  it('keeps a well-formed multi-row aligned (compact or spaced input)', () => {
    expect(strip(tidyAligned(COMPACT))).toBe(strip(COMPACT));
  });

  it('removes an empty trailing row', () => {
    expect(strip(tidyAligned(SPACED))).toBe(strip(COMPACT));
  });

  it('removes an empty row in the middle', () => {
    expect(strip(tidyAligned('\\begin{aligned}a&=b\\\\&\\\\&=c\\end{aligned}'))).toBe(strip(COMPACT));
  });

  it('removes an empty leading row', () => {
    expect(strip(tidyAligned('\\begin{aligned}&\\\\a&=b\\\\&=c\\end{aligned}'))).toBe(strip(COMPACT));
  });

  it('treats a row made only of placeholders as empty', () => {
    expect(
      strip(tidyAligned('\\begin{aligned}a&=b\\\\\\placeholder{}&\\placeholder{}\\\\&=c\\end{aligned}')),
    ).toBe(strip(COMPACT));
  });

  it('treats a row made only of {} as empty', () => {
    expect(strip(tidyAligned('\\begin{aligned}a&=b\\\\{}&{}\\\\&=c\\end{aligned}'))).toBe(strip(COMPACT));
  });

  it('unwraps to a plain one-line value (no &) when a single row is left', () => {
    const out = tidyAligned('\\begin{aligned}a&=b\\\\&\\end{aligned}');
    expect(strip(out)).toBe('a=b');
    expect(out).not.toContain('&');
    expect(out).not.toContain('aligned');
  });

  it('unwraps a single-row aligned', () => {
    expect(strip(tidyAligned('\\begin{aligned}a&=b\\end{aligned}'))).toBe('a=b');
  });

  it('unwraps a single row without a relation', () => {
    const out = tidyAligned('\\begin{aligned}&x+1\\\\&\\end{aligned}');
    expect(strip(out)).toBe('x+1');
    expect(out).not.toContain('&');
  });

  it('returns an empty string when every row is empty', () => {
    expect(tidyAligned('\\begin{aligned}&\\\\&\\end{aligned}')).toBe('');
    expect(tidyAligned('\\begin{aligned}\\placeholder{}&\\placeholder{}\\\\&\\end{aligned}')).toBe('');
  });

  it('realigns every row to the first relation', () => {
    expect(strip(tidyAligned('\\begin{aligned}a=b&\\\\c&=d\\end{aligned}'))).toBe('\\begin{aligned}a&=b\\\\c&=d\\end{aligned}');
  });

  it('moves a relation typed in the left cell to the right cell (x= | 1 -> x | =1)', () => {
    expect(strip(tidyAligned('\\begin{aligned}a&=b\\\\x=&1\\end{aligned}'))).toBe(
      '\\begin{aligned}a&=b\\\\x&=1\\end{aligned}',
    );
  });

  it('puts a row without a relation entirely in the right cell', () => {
    expect(strip(tidyAligned('\\begin{aligned}a&=b\\\\c&+d\\end{aligned}'))).toBe(
      '\\begin{aligned}a&=b\\\\&c+d\\end{aligned}',
    );
  });

  it('does not realign on a relation inside a nested pmatrix', () => {
    const out = strip(tidyAligned('\\begin{aligned}a&=b\\\\\\begin{pmatrix}x=y\\end{pmatrix}&+c\\end{aligned}'));
    expect(out).toBe('\\begin{aligned}a&=b\\\\&\\begin{pmatrix}x=y\\end{pmatrix}+c\\end{aligned}');
  });

  it('is idempotent', () => {
    for (const input of [COMPACT, SPACED, 'x=1', '\\begin{aligned}a&=b\\\\&\\end{aligned}', '\\begin{aligned}&\\\\&\\end{aligned}']) {
      const once = tidyAligned(input);
      expect(tidyAligned(once)).toBe(once);
    }
  });
});

// ---------- formatAlignedForExport ----------

describe('formatAlignedForExport', () => {
  it('returns a non-aligned value unchanged', () => {
    expect(formatAlignedForExport('x=1')).toBe('x=1');
    expect(formatAlignedForExport('\\frac{a}{b}')).toBe('\\frac{a}{b}');
    expect(formatAlignedForExport('')).toBe('');
  });

  it('formats rows as "L &R" joined by " \\\\ ", inside "\\begin{aligned} ... \\end{aligned}"', () => {
    expect(formatAlignedForExport(COMPACT)).toBe('\\begin{aligned} a &=b \\\\ &=c \\end{aligned}');
  });

  it('formats the three-line example', () => {
    const input = '\\begin{aligned}v^2&=v_0^2+2as\\\\&=0+2(9.8)(10)\\\\&=196\\end{aligned}';
    expect(formatAlignedForExport(input)).toBe(
      '\\begin{aligned} v^2 &=v_0^2+2as \\\\ &=0+2(9.8)(10) \\\\ &=196 \\end{aligned}',
    );
  });

  it('formats the same way from the spaced form MathLive produces', () => {
    const input = '\\begin{aligned}v^2 & =v_0^2+2as\\\\  & =196\\end{aligned}';
    expect(formatAlignedForExport(input)).toBe('\\begin{aligned} v^2 &=v_0^2+2as \\\\ &=196 \\end{aligned}');
  });

  it('writes a row without a left cell as "&R"', () => {
    const out = formatAlignedForExport(COMPACT);
    expect(out).toContain(' \\\\ &=c ');
  });

  it('has no line break characters', () => {
    expect(formatAlignedForExport(COMPACT)).not.toMatch(/[\r\n]/);
  });

  it('does not end with a row separator', () => {
    expect(formatAlignedForExport(COMPACT).endsWith('\\\\ \\end{aligned}')).toBe(false);
  });

  it('keeps a nested pmatrix intact inside a cell', () => {
    const out = formatAlignedForExport('\\begin{aligned}A&=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}\\\\&=B\\end{aligned}');
    expect(out.startsWith('\\begin{aligned} A &=')).toBe(true);
    expect(out).toContain('\\begin{pmatrix}');
    expect(out.endsWith(' \\\\ &=B \\end{aligned}')).toBe(true);
  });
});

// ---------- The output parses in KaTeX display mode ----------

describe('aligned output parses in KaTeX (display mode)', () => {
  const inputs = [
    COMPACT,
    SPACED,
    '\\begin{aligned}v^2&=v_0^2+2as\\\\&=0+2\\left(9.8\\right)\\left(10\\right)\\\\&=196\\end{aligned}',
    '\\begin{aligned}a&=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}\\\\&=B\\end{aligned}',
    '\\begin{aligned}a&\\overset{?}{=}b\\\\&\\leqslant c\\end{aligned}',
  ];
  for (const input of inputs) {
    it(`parses: ${input}`, () => {
      parsesDisplay(formatAlignedForExport(tidyAligned(input)));
    });
  }
});

describe('review regressions (Phase 3)', () => {
  it('isBlankCell: an empty style box left by bf/rm counts as blank', () => {
    expect(isBlankCell(String.raw`\mathbf{\placeholder{}}`)).toBe(true);
    expect(isBlankCell(String.raw`\mathbf{}`)).toBe(true);
    expect(isBlankCell(String.raw`\bm{ }`)).toBe(true);
    expect(isBlankCell(String.raw`\mathrm{\placeholder{}}`)).toBe(true);
    expect(isBlankCell(String.raw`\mathbf{v}`)).toBe(false);
  });

  it('tidyAligned drops a row whose only content is an empty style box', () => {
    expect(tidyAligned(String.raw`\begin{aligned}a&=b\\\mathbf{\placeholder{}}&\end{aligned}`)).toBe('a=b');
  });
});

// ---------- mergeRowUp (C-04: Backspace at the start of a line's content, docs/spec.md §3.3) ----------

describe('mergeRowUp', () => {
  const merge = (rows: Array<[string, string]>, row: number) => {
    const r = mergeRowUp(rows, row);
    return r ? { rows: stripRows(r.rows), joint: { ...r.joint, before: strip(r.joint.before) } } : r;
  };

  it('spec example: a&=b + &+c -> a&=b+c, caret after =b in the right cell', () => {
    expect(merge([['a', '=b'], ['', '+c']], 1)).toEqual({
      rows: [['a', '=b+c']],
      joint: { row: 0, col: 1, before: '=b' },
    });
  });

  it('spec example: &a+b + &=c -> a+b&=c, caret at the end of the left cell', () => {
    expect(merge([['', 'a+b'], ['', '=c']], 1)).toEqual({
      rows: [['a+b', '=c']],
      joint: { row: 0, col: 0, before: 'a+b' },
    });
  });

  it('spec example: a&=b + y&=2 -> a&=by=2 (split at the first relation only)', () => {
    expect(merge([['a', '=b'], ['y', '=2']], 1)).toEqual({
      rows: [['a', '=by=2']],
      joint: { row: 0, col: 1, before: '=b' },
    });
  });

  it('a command stays apart from a following letter: \\alpha + b', () => {
    const r = mergeRowUp([['', String.raw`\alpha`], ['', 'b']], 1);
    expect(r).not.toBeNull();
    expect(r!.rows).toHaveLength(1);
    expect(r!.rows[0][0]).toBe('');
    expect(r!.rows[0][1].replace(/\s+/g, ' ').trim()).toBe(String.raw`\alpha b`);
    expect(r!.joint).toMatchObject({ row: 0, col: 1 });
    expect(strip(r!.joint.before)).toBe(String.raw`\alpha`);
  });

  it('no relation on either line: the contents are joined in the right cell', () => {
    expect(merge([['', 'a'], ['', '+b']], 1)).toEqual({
      rows: [['', 'a+b']],
      joint: { row: 0, col: 1, before: 'a' },
    });
  });

  it('only the merged line changes; lines before and after are kept as they are', () => {
    expect(merge([['x', '=1'], ['a', '=b'], ['', '+c'], ['', '=d']], 2)).toEqual({
      rows: [['x', '=1'], ['a', '=b+c'], ['', '=d']],
      joint: { row: 1, col: 1, before: '=b' },
    });
  });

  it('an empty line above takes the line, caret at its start', () => {
    expect(merge([['a', '=b'], ['', ''], ['', '=c']], 2)).toEqual({
      rows: [['a', '=b'], ['', '=c']],
      joint: { row: 1, col: 1, before: '' },
    });
  });

  it('a cell holding only a placeholder box counts as empty', () => {
    expect(merge([['a', '=b'], [String.raw`\placeholder{}`, '+c']], 1)).toEqual({
      rows: [['a', '=b+c']],
      joint: { row: 0, col: 1, before: '=b' },
    });
  });

  it('the first line and a line that does not exist give null', () => {
    const rows: Array<[string, string]> = [['a', '=b'], ['', '=c']];
    expect(mergeRowUp(rows, 0)).toBeNull();
    expect(mergeRowUp(rows, 2)).toBeNull();
    expect(mergeRowUp(rows, -1)).toBeNull();
    expect(mergeRowUp(rows, 0.5)).toBeNull();
  });

  it('does not change the rows it was given', () => {
    const rows: Array<[string, string]> = [['a', '=b'], ['', '+c']];
    mergeRowUp(rows, 1);
    expect(rows).toEqual([['a', '=b'], ['', '+c']]);
  });

  it('the merged result parses in KaTeX', () => {
    const r = mergeRowUp([['a', '=b'], ['y', '=2'], ['', '=3']], 1);
    parsesDisplay(buildAligned(r!.rows));
  });
});
