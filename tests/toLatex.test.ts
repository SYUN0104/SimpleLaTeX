import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { collectMath, docToLatex, fragmentToLatex, type JSONNode } from '../src/editor/serialize/toLatex';

// ---------- fixtures ----------

const text = (t: string): JSONNode => ({ type: 'text', text: t });
const inline = (latex: string): JSONNode => ({ type: 'mathInline', attrs: { latex } });
const block = (latex: string): JSONNode => ({ type: 'mathBlock', attrs: { latex } });
const para = (...content: JSONNode[]): JSONNode =>
  content.length ? { type: 'paragraph', content } : { type: 'paragraph' };
const doc = (...content: JSONNode[]): JSONNode => ({ type: 'doc', content });

describe('docToLatex', () => {
  it('serializes the spec example (text, inline math, $ escape, block math)', () => {
    const d = doc(
      para(text('속도는 '), inline('v_0+at'), text(' 이다 (가격 $5)')),
      block('x=\\frac{1}{2}'),
    );
    expect(docToLatex(d)).toBe('속도는 $v_0+at$ 이다 (가격 \\$5)\n\n$$x=\\frac{1}{2}$$');
  });

  it('outputs a plain paragraph as one line', () => {
    expect(docToLatex(doc(para(text('hello world'))))).toBe('hello world');
  });

  it('separates blocks with one blank line', () => {
    expect(docToLatex(doc(para(text('a')), para(text('b')), para(text('c'))))).toBe('a\n\nb\n\nc');
  });

  it('separates a block math from neighbouring paragraphs with blank lines', () => {
    expect(docToLatex(doc(para(text('a')), block('x'), para(text('b'))))).toBe('a\n\n$$x$$\n\nb');
  });

  it('puts a block math alone on its line', () => {
    expect(docToLatex(doc(block('x^2')))).toBe('$$x^2$$');
  });

  it('skips empty paragraphs (no content key)', () => {
    expect(docToLatex(doc(para(text('a')), para(), para(text('b'))))).toBe('a\n\nb');
  });

  it('skips empty paragraphs (empty content array)', () => {
    expect(docToLatex(doc(para(text('a')), { type: 'paragraph', content: [] }, para(text('b'))))).toBe('a\n\nb');
  });

  it('skips a trailing empty paragraph after a block math', () => {
    expect(docToLatex(doc(para(text('a')), block('x'), para()))).toBe('a\n\n$$x$$');
  });

  it('returns an empty string for a doc with only empty paragraphs', () => {
    expect(docToLatex(doc(para(), para()))).toBe('');
  });

  it('returns an empty string for a doc without content', () => {
    expect(docToLatex({ type: 'doc' })).toBe('');
  });

  it('has no trailing newline', () => {
    const out = docToLatex(doc(para(text('a')), block('x'), para()));
    expect(out.endsWith('\n')).toBe(false);
  });

  it('has no leading newline when the first paragraph is empty', () => {
    expect(docToLatex(doc(para(), para(text('a'))))).toBe('a');
  });

  it('escapes every $ in text as \\$', () => {
    expect(docToLatex(doc(para(text('$5 and $6'))))).toBe('\\$5 and \\$6');
  });

  it('does not escape $ delimiters of math', () => {
    expect(docToLatex(doc(para(text('cost $1 '), inline('x'))))).toBe('cost \\$1 $x$');
  });

  it('keeps other text characters as they are', () => {
    expect(docToLatex(doc(para(text('a_b * c # d {e} \\ f % g'))))).toBe('a_b * c # d {e} \\ f % g');
  });

  it('puts inline math between text pieces on the same line', () => {
    expect(docToLatex(doc(para(text('a '), inline('x'), text(' b '), inline('y'), text(' c'))))).toBe(
      'a $x$ b $y$ c',
    );
  });

  it('outputs a paragraph that only holds an inline math as one $...$ line', () => {
    expect(docToLatex(doc(para(inline('x+y'))))).toBe('$x+y$');
  });

  it('omits inline math that is empty', () => {
    expect(docToLatex(doc(para(text('a '), inline(''), text('b'))))).toBe('a b');
  });

  it('omits inline math that holds only whitespace', () => {
    expect(docToLatex(doc(para(text('a'), inline('   '))))).toBe('a');
  });

  it('omits inline math that holds only a blank placeholder', () => {
    expect(docToLatex(doc(para(text('a'), inline('\\placeholder{}'))))).toBe('a');
  });

  it('omits a paragraph that only held an empty math', () => {
    expect(docToLatex(doc(para(text('a')), para(inline('')), para(text('b'))))).toBe('a\n\nb');
  });

  it('omits a block math that is empty without leaving extra blank lines', () => {
    expect(docToLatex(doc(para(text('a')), block(''), para(text('b'))))).toBe('a\n\nb');
  });

  it('omits a block math that only holds a blank placeholder', () => {
    expect(docToLatex(doc(para(text('a')), block('\\placeholder{}')))).toBe('a');
  });

  it('ignores unknown nodes', () => {
    const d = doc(para(text('a'), { type: 'hardBreak' }, text('b')), { type: 'horizontalRule' }, para(text('c')));
    expect(docToLatex(d)).toBe('ab\n\nc');
  });

  it('applies normalization to inline math', () => {
    expect(docToLatex(doc(para(text('d = '), inline('3\\operatorname{\\mathrm{mm}}'))))).toBe('d = $3\\mathrm{mm}$');
  });

  it('applies normalization to block math', () => {
    expect(docToLatex(doc(block('\\frac{a}{\\placeholder{}}')))).toBe('$$\\frac{a}{}$$');
  });

  it('removes placeholders and \\degree in the same output', () => {
    const out = docToLatex(doc(para(inline('30\\degree'), text(' '), inline('\\frac{\\placeholder{}}{2}'))));
    expect(out).not.toContain('placeholder');
    expect(out).not.toContain('\\degree');
    expect(out).toBe('$30^{\\circ}$ $\\frac{}{2}$');
  });

  it('trims whitespace around the math latex', () => {
    expect(docToLatex(doc(para(inline('  x+1  '))))).toBe('$x+1$');
  });

  it('keeps unknown commands as typed', () => {
    expect(docToLatex(doc(para(inline('\\thta+1'))))).toBe('$\\thta+1$');
  });

  it('produces math that KaTeX parses', () => {
    const out = docToLatex(
      doc(
        para(text('a '), inline('\\frac{\\placeholder{}}{2}'), text(' b '), inline('3\\operatorname{\\mathrm{mm}}')),
        block('x=\\frac{1}{2}'),
      ),
    );
    for (const m of out.match(/\$\$?[^$]+\$\$?/g) ?? []) {
      const latex = m.replace(/^\$+|\$+$/g, '');
      expect(() => katex.renderToString(latex, { throwOnError: true })).not.toThrow();
    }
  });
});

describe('fragmentToLatex', () => {
  it('serializes a top-level array of blocks like a doc', () => {
    expect(fragmentToLatex([para(text('a')), block('x'), para(text('b'))])).toBe('a\n\n$$x$$\n\nb');
  });

  it('serializes a single paragraph (partial selection) without a trailing newline', () => {
    expect(fragmentToLatex([para(text('llo '), inline('x+y'))])).toBe('llo $x+y$');
  });

  it('serializes a top-level array of inline nodes on one line', () => {
    expect(fragmentToLatex([text('ab '), inline('x'), text(' cd')])).toBe('ab $x$ cd');
  });

  it('serializes a single inline math node as one $...$ line', () => {
    expect(fragmentToLatex([inline('x+y')])).toBe('$x+y$');
  });

  it('serializes a single block math node as one $$...$$ line', () => {
    expect(fragmentToLatex([block('x=1')])).toBe('$$x=1$$');
  });

  it('escapes $ in a top-level text node', () => {
    expect(fragmentToLatex([text('cost $5')])).toBe('cost \\$5');
  });

  it('returns an empty string for an empty array', () => {
    expect(fragmentToLatex([])).toBe('');
  });

  it('returns an empty string for a single empty inline math', () => {
    expect(fragmentToLatex([inline('')])).toBe('');
  });

  it('skips empty paragraphs', () => {
    expect(fragmentToLatex([para(), para(text('a')), para()])).toBe('a');
  });

  it('applies normalization to a top-level inline math', () => {
    expect(fragmentToLatex([inline('30\\degree')])).toBe('$30^{\\circ}$');
  });

  it('ignores unknown top-level nodes', () => {
    expect(fragmentToLatex([text('a'), { type: 'hardBreak' }, text('b')])).toBe('ab');
  });
});

describe('collectMath', () => {
  it('lists the normalized latex of every math in order', () => {
    const d = doc(para(text('a '), inline('x'), text(' b '), inline('3\\operatorname{\\mathrm{mm}}')), block('y=1'));
    expect(collectMath(d.content!)).toEqual(['x', '3\\mathrm{mm}', 'y=1']);
  });

  it('skips empty math', () => {
    expect(collectMath([para(inline(''), inline('x'), inline('\\placeholder{}')), block('')])).toEqual(['x']);
  });

  it('works on a top-level array of inline nodes', () => {
    expect(collectMath([text('a'), inline('x'), inline('y')])).toEqual(['x', 'y']);
  });

  it('works on a single block math', () => {
    expect(collectMath([block('x=1')])).toEqual(['x=1']);
  });

  it('keeps unknown commands so the caller can warn about them', () => {
    expect(collectMath([para(inline('\\thta'))])).toEqual(['\\thta']);
  });

  it('returns an empty array when there is no math', () => {
    expect(collectMath([para(text('plain'))])).toEqual([]);
    expect(collectMath([])).toEqual([]);
  });
});

describe('docToLatex: delimiter safety', () => {
  it('separates two adjacent inline maths with a space', () => {
    expect(docToLatex(doc(para(inline('a'), inline('b'))))).toBe('$a$ $b$');
  });

  it('separates them the same way when an empty math sits between', () => {
    expect(docToLatex(doc(para(inline('a'), inline(''), inline('b'))))).toBe('$a$ $b$');
  });

  it('does not output $$ in a line with adjacent inline maths', () => {
    expect(docToLatex(doc(para(inline('a'), inline('b'), inline('c'))))).not.toContain('$$');
  });

  it('doubles a backslash that ends the text right before a math', () => {
    expect(docToLatex(doc(para(text('a\\'), inline('x'))))).toBe('a\\\\$x$');
  });

  it('turns text a\\$ into a\\\\\\$', () => {
    expect(docToLatex(doc(para(text('a\\$'))))).toBe('a\\\\\\$');
  });

  it('doubles a whole run of backslashes before a $', () => {
    expect(docToLatex(doc(para(text('a\\\\$'))))).toBe('a\\\\\\\\\\$');
  });

  it('leaves a backslash that has nothing to do with $ as it is', () => {
    expect(docToLatex(doc(para(text('a\\b'))))).toBe('a\\b');
  });

  it('leaves a backslash at the end of a paragraph without math as it is', () => {
    expect(docToLatex(doc(para(text('a\\'))))).toBe('a\\');
  });
});

// ---------- Phase 3: multi-line aligned output ----------

describe('docToLatex: multi-line aligned block', () => {
  const COMPACT_3 =
    '\\begin{aligned}v^2&=v_0^2+2as\\\\&=0+2\\left(9.8\\right)\\left(10\\right)\\\\&=196\\end{aligned}';
  const SPACED_3 =
    '\\begin{aligned}v^2 & =v_0^2+2as\\\\  & =0+2\\left(9.8\\right)\\left(10\\right)\\\\  & =196\\\\  & \\end{aligned}';
  const EXPECTED_3 =
    '$$\\begin{aligned} v^2 &=v_0^2+2as \\\\ &=0+2\\left(9.8\\right)\\left(10\\right) \\\\ &=196 \\end{aligned}$$';

  it('writes the three-line example as one $$...$$ line in the pinned format', () => {
    expect(docToLatex(doc(block(COMPACT_3)))).toBe(EXPECTED_3);
  });

  it('writes the same line from the spaced form, without an empty trailing row', () => {
    expect(docToLatex(doc(block(SPACED_3)))).toBe(EXPECTED_3);
  });

  it('keeps the aligned block on a single line (no newline inside)', () => {
    expect(docToLatex(doc(block(COMPACT_3)))).not.toMatch(/[\r\n]/);
  });

  it('does not end the math with a row separator before the closing $$', () => {
    const out = docToLatex(doc(block('\\begin{aligned}a&=b\\\\&\\end{aligned}\\\\')));
    expect(out).not.toMatch(/\\\\\s*\$\$$/);
  });

  it('unwraps a block that has only one real row into a plain $$a=b$$', () => {
    expect(docToLatex(doc(block('\\begin{aligned}a&=b\\\\&\\end{aligned}')))).toBe('$$a=b$$');
  });

  it('omits an aligned block whose rows are all empty', () => {
    expect(docToLatex(doc(para(text('a')), block('\\begin{aligned}&\\\\&\\end{aligned}'), para(text('b'))))).toBe(
      'a\n\nb',
    );
  });

  it('omits an aligned block that holds only placeholders', () => {
    expect(
      docToLatex(
        doc(para(text('a')), block('\\begin{aligned}\\placeholder{}&\\placeholder{}\\\\&\\placeholder{}\\end{aligned}')),
      ),
    ).toBe('a');
  });

  it('separates the aligned block from neighbouring paragraphs with blank lines', () => {
    expect(docToLatex(doc(para(text('a')), block(COMPACT_3), para(text('b'))))).toBe(`a\n\n${EXPECTED_3}\n\nb`);
  });

  it('fragmentToLatex writes a single aligned block node the same way', () => {
    expect(fragmentToLatex([block(COMPACT_3)])).toBe(EXPECTED_3);
  });

  it('collectMath lists the exported aligned string', () => {
    expect(collectMath([block(COMPACT_3)])).toEqual([EXPECTED_3.slice(2, -2)]);
  });

  it('the output parses in KaTeX display mode', () => {
    for (const s of [COMPACT_3, SPACED_3]) {
      const latex = docToLatex(doc(block(s))).replace(/^\$\$|\$\$$/g, '');
      expect(() => katex.renderToString(latex, { throwOnError: true, displayMode: true })).not.toThrow();
    }
  });
});
