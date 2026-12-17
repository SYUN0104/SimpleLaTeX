import { expect, test, type Page } from '@playwright/test';
import katex from 'katex';

// ---------- helpers ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

/** Real key presses, one character at a time (keyboard.type / insertText bypass MathLive inline shortcuts) */
async function pressKeys(page: Page, keys: string): Promise<void> {
  // Spaces the keys out to roughly human typing speed. MathLive's selection-change and input events
  // arrive tens of ms late, so with machine input 1 ms apart the bf/rm placeholder style fix cannot keep up.
  for (const ch of keys) {
    await page.keyboard.press(ch);
    await page.waitForTimeout(30);
  }
}

const strip = (s: string): string => s.replace(/\s+/g, '');

async function getDoc(page: Page): Promise<PMNode> {
  return page.evaluate(
    () =>
      (
        window as unknown as { __simplelatex: { editor: { getJSON(): unknown } } }
      ).__simplelatex.editor.getJSON() as PMNode,
  );
}

/** Summarizes the document line by line: paragraph = text (inline math as $latex$), block math = $$latex$$ */
async function docSummary(page: Page): Promise<string[]> {
  const doc = await getDoc(page);
  return (doc.content ?? []).map((n) => {
    if (n.type === 'mathBlock') return `$$${strip(n.attrs?.latex ?? '')}$$`;
    return (n.content ?? [])
      .map((c) =>
        c.type === 'text' ? (c.text ?? '') : c.type === 'mathInline' ? `$${strip(c.attrs?.latex ?? '')}$` : '',
      )
      .join('');
  });
}

async function docTypes(page: Page): Promise<string[]> {
  return ((await getDoc(page)).content ?? []).map((n) => n.type);
}

const activeTag = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.tagName);

const mathValue = (page: Page, selector = 'math-field'): Promise<string> =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => (el as unknown as { value: string }).value);

const modeCell = (page: Page) => page.locator('[data-status="mode"]');

async function expectMathMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('수식 모드');
}

async function expectTextMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).not.toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('문장 모드');
}

/** Creates inline math, types the latex, then exits to just after the math with Esc */
async function makeInline(page: Page, keys: string): Promise<void> {
  await page.keyboard.press('Control+m');
  await expectMathMode(page);
  await pressKeys(page, keys);
  await page.keyboard.press('Escape');
  await expectTextMode(page);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

// ---------- docs/spec.md §3.1: text mode ----------

test.describe('3.1 sentence mode', () => {
  test('typing Korean and English text lands in the paragraph', async ({ page }) => {
    await page.keyboard.insertText('안녕하세요 ');
    await page.keyboard.type('hello');
    await expect.poll(() => docSummary(page)).toEqual(['안녕하세요 hello']);
  });

  test('Enter splits the text into separate paragraphs', async ({ page }) => {
    await page.keyboard.insertText('첫째');
    await page.keyboard.press('Enter');
    await page.keyboard.type('second');
    await expect.poll(() => docSummary(page)).toEqual(['첫째', 'second']);
    expect(await docTypes(page)).toEqual(['paragraph', 'paragraph']);
  });
});

// ---------- docs/spec.md §3.2: entering math ----------

test.describe('3.2 entering math with Ctrl+M', () => {
  test('creates an inline math node and focuses it immediately', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await expect(page.locator('span.math-inline math-field')).toHaveCount(1);
  });

  test('x/y becomes \\frac{x}{y}', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x/y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\frac{x}{y}');
    await expect.poll(() => docSummary(page)).toEqual(['$\\frac{x}{y}$']);
  });

  test('text typed after exiting lands after the math', async ({ page }) => {
    await page.keyboard.type('ab');
    await makeInline(page, 'x');
    await page.keyboard.type('c');
    await expect.poll(() => docSummary(page)).toEqual(['ab$x$c']);
  });

  test('Ctrl+M with text selected keeps the selected text and adds math after it', async ({ page }) => {
    await page.keyboard.type('abc');
    await page.keyboard.press('Shift+ArrowLeft');
    await page.keyboard.press('Shift+ArrowLeft');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await expect.poll(() => docSummary(page)).toEqual(['abc$x$']);
  });
});

// ---------- docs/spec.md §3.2: exiting math ----------

test.describe('3.2 exiting math', () => {
  async function startInline(page: Page): Promise<void> {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
  }

  test('Esc exits to sentence mode after the math', async ({ page }) => {
    await startInline(page);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.type('z');
    await expect.poll(() => docSummary(page)).toEqual(['$x$z']);
  });

  test('Ctrl+M again exits after the math', async ({ page }) => {
    await startInline(page);
    await page.keyboard.press('Control+m');
    await expectTextMode(page);
    await page.keyboard.type('z');
    await expect.poll(() => docSummary(page)).toEqual(['$x$z']);
  });

  test('Enter in inline math exits after the math', async ({ page }) => {
    await startInline(page);
    await page.keyboard.press('Enter');
    await expectTextMode(page);
    await page.keyboard.type('z');
    await expect.poll(() => docSummary(page)).toEqual(['$x$z']);
  });

  test('ArrowRight at the end exits after the math', async ({ page }) => {
    await startInline(page);
    await page.keyboard.press('ArrowRight');
    await expectTextMode(page);
    await page.keyboard.type('z');
    await expect.poll(() => docSummary(page)).toEqual(['$x$z']);
  });

  test('ArrowLeft at the start exits before the math', async ({ page }) => {
    await startInline(page);
    await page.keyboard.press('ArrowLeft'); // end -> start
    await expectMathMode(page);
    await page.keyboard.press('ArrowLeft'); // exit
    await expectTextMode(page);
    await page.keyboard.type('z');
    await expect.poll(() => docSummary(page)).toEqual(['z$x$']);
  });

  test('mode cell switches between 수식 모드 and 문장 모드', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expect(modeCell(page)).toContainText('수식 모드');
    await page.keyboard.press('Escape');
    await expect(modeCell(page)).toContainText('문장 모드');
  });
});

// ---------- docs/spec.md §3.2: entering math from text ----------

test.describe('3.2 entering math from text', () => {
  test('ArrowLeft right after math enters at its end', async ({ page }) => {
    await makeInline(page, 'x');
    await page.keyboard.press('ArrowLeft');
    await expectMathMode(page);
    await pressKeys(page, 'y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('xy');
  });

  test('ArrowRight right before math enters at its start', async ({ page }) => {
    await makeInline(page, 'x');
    await page.keyboard.press('ArrowLeft'); // enter at end
    await page.keyboard.press('ArrowLeft'); // to start
    await page.keyboard.press('ArrowLeft'); // exit before
    await expectTextMode(page);
    await page.keyboard.press('ArrowRight');
    await expectMathMode(page);
    await pressKeys(page, 'y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('yx');
  });

  test('Backspace right after math enters it without deleting it', async ({ page }) => {
    await makeInline(page, 'x');
    await page.keyboard.press('Backspace');
    await expectMathMode(page);
    expect(strip(await mathValue(page))).toBe('x');
    await pressKeys(page, 'y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('xy');
    await expect.poll(() => docSummary(page)).toEqual(['$xy$']);
  });

  test('Delete right before math enters it without deleting it', async ({ page }) => {
    await makeInline(page, 'x');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft'); // now before math, in text
    await expectTextMode(page);
    await page.keyboard.press('Delete');
    await expectMathMode(page);
    expect(strip(await mathValue(page))).toBe('x');
    await pressKeys(page, 'y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('yx');
  });

  test('clicking a math node enters it', async ({ page }) => {
    await makeInline(page, 'x');
    await page.locator('span.math-inline').first().click();
    await expectMathMode(page);
  });
});

// ---------- Deleting empty math ----------

test.describe('3.2 empty math is removed', () => {
  test('on Esc', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect(page.locator('math-field')).toHaveCount(0);
    await expect.poll(() => docSummary(page)).toEqual(['']);
  });

  test('on Backspace', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.keyboard.press('Backspace');
    await expectTextMode(page);
    await expect(page.locator('math-field')).toHaveCount(0);
    await expect.poll(() => docSummary(page)).toEqual(['']);
  });

  test('when clicking elsewhere', async ({ page }) => {
    await page.keyboard.type('abc');
    await page.keyboard.press('Enter');
    await page.keyboard.type('def');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.locator('#editor .ProseMirror p').first().click();
    await expect(page.locator('math-field')).toHaveCount(0);
    await expect.poll(() => docSummary(page)).toEqual(['abc', 'def']);
  });
});

// ---------- Block math ----------

test.describe('3.2 block math (Ctrl+Shift+M)', () => {
  test('turns an empty paragraph into block math and focuses it', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await expect(page.locator('div.math-block math-field')).toHaveCount(1);
    await pressKeys(page, 'x/y');
    await expect.poll(async () => strip(await mathValue(page, 'div.math-block math-field'))).toBe('\\frac{x}{y}');
  });

  test('splits a paragraph when used in its middle', async ({ page }) => {
    await page.keyboard.type('abcd');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await expect.poll(() => docSummary(page)).toEqual(['ab', '$$x$$', 'cd']);
    expect(await docTypes(page)).toEqual(['paragraph', 'mathBlock', 'paragraph']);
  });

  test('always leaves a paragraph after the block', async ({ page }) => {
    await page.keyboard.type('abc');
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await expect.poll(() => docSummary(page)).toEqual(['abc', '$$x$$', '']);
    expect((await docTypes(page)).at(-1)).toBe('paragraph');
  });

  test('ArrowDown from the paragraph above enters the block', async ({ page }) => {
    await page.keyboard.type('above');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.locator('#editor .ProseMirror p').first().click();
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowDown');
    await expectMathMode(page);
    await expect(page.locator('div.math-block math-field')).toHaveCount(1);
  });

  test('ArrowDown at the end of the block exits to the paragraph after', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await page.keyboard.type('z');
    await expect.poll(() => docSummary(page)).toEqual(['$$x$$', 'z']);
  });

  test('ArrowUp from the paragraph below enters the block', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.press('ArrowUp');
    await expectMathMode(page);
    await expect(page.locator('div.math-block math-field')).toHaveCount(1);
  });

  // Phase 3: Enter in a block adds a line (full flow in multiline.spec.ts). This only checks that focus stays in the math
  test('Enter inside a block stays in the block and adds a row', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Enter');
    await expectMathMode(page);
    expect(strip(await mathValue(page, 'div.math-block math-field'))).toContain('\\begin{aligned}');
  });
});

// ---------- Blocking Korean input ----------

test.describe('Hangul is blocked inside math', () => {
  test('inserting Hangul leaves the value unchanged and shows a notice', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.insertText('한');
    await expect(modeCell(page)).toContainText('영문으로 전환하세요');
    expect(strip(await mathValue(page))).toBe('x');
  });
});

// ---------- Inline shortcuts ----------

const SHORTCUT_CASES: Array<[keys: string, expected: string | RegExp]> = [
  ['theta', '\\theta'],
  ['sinh', '\\sinh'],
  ['sech', '\\operatorname{sech}'],
  ['csch', '\\operatorname{csch}'],
  ['arccot', '\\operatorname{arccot}'],
  ['log', '\\log'],
  ['int', '\\int'],
  ['oint', '\\oint'],
  ['iint', '\\iint'],
  ['sup', '\\sup'],
  ['inf', '\\inf'],
  ['infty', '\\infty'],
  ['oo', '\\infty'],
  ['dim', '\\dim'],
  ['ker', '\\ker'],
  ['rank', '\\operatorname{rank}'],
  ['sgn', '\\operatorname{sgn}'],
  ['tr', '\\operatorname{tr}'],
  ['partial', '\\partial'],
  ['vecF', '\\vec{F}'],
  ['hatx', '\\hat{x}'],
  ['bfF', '\\mathbf{F}'],
  ['cross', '\\times'],
  ['-+', '\\mp'],
  ['approx', '\\approx'],
  ['sim', '\\sim'],
  ['>>', '\\gg'],
  ['<<', '\\ll'],
  ['perp', '\\perp'],
  ['hbar', '\\hbar'],
  ['ell', '\\ell'],
  ['therefore', '\\therefore'],
  // Disabled entries: the letters must stay as typed
  ['ii', 'ii'],
  ['xx', 'xx'],
  ['dx', 'dx'],
  ['Tii', 'Tii'],
  ['with', 'with'],
  // AFTER_NOT_LETTER conflict prevention
  // (pin → π n and mint → min t are correct, since the pi and min shortcuts match first; other words are used instead)
  ['ain', 'ain'],
  ['aint', 'aint'],
  ['abfr', 'a\\mathbf{r}'],
  ['=int', '=\\int'],
  ['x=in', 'x=\\in'],
  // Entries whose exact serialization is uncertain: check only the key command
  ['v_rmout', /\\mathrm\{out\}/],
  // A non-letter key at the end inside an accent exits the accent (the letters stay inside)
  ['veca=vecF/m', '\\vec{a}=\\frac{\\vec{F}}{m}'],
  ['dottheta^2', '\\dot{\\theta}^2'],
  ['ddotx+dotx=0', '\\ddot{x}+\\dot{x}=0'],
  ['vecomega*vecr', '\\vec{\\omega}\\cdot\\vec{r}'],
  // Operator shortcuts typed as letters also go outside the accent
  ['vecFtimesvecB', '\\vec{F}\\times\\vec{B}'],
  ['vecFcrossB', '\\vec{F}\\timesB'], // Compared with spaces removed from the received value (real value: \vec{F}\times B)
  ['vecv_0', '\\vec{v}_0'],
  // Unit rad: upright only after a number (grad stays ∇)
  ['2rad', '2\\mathrm{rad}'],
  ['grad', '\\nabla'],
  // Upright style does not spread from one letter to the next (the x after dv's \mathrm{d} is italic)
  ['dvx', /\\frac\{\\mathrm\{d\}x\}\{\\mathrm\{d\}/],
  ['abs', /\|/],
  ['pdv', /\\frac\{\\partial.*\}\{\\partial.*\}/],
  ['dv', /\\frac\{\\mathrm\{d\}.*\}\{\\mathrm\{d\}.*\}/],
  ['rm', /\\mathrm\{/],
  ['ket', /rangle|\\ket/],
  ['dag', /\\dagger/],
];

test.describe('shortcut table (real key presses in inline math)', () => {
  for (const [keys, expected] of SHORTCUT_CASES) {
    test(`"${keys}" -> ${expected}`, async ({ page }) => {
      await page.keyboard.press('Control+m');
      await expectMathMode(page);
      await pressKeys(page, keys);
      const check = expect.poll(async () => strip(await mathValue(page)).replaceAll('\\placeholder{}', ''));
      if (typeof expected === 'string') await check.toBe(expected);
      else await check.toMatch(expected);
    });
  }
});

test('every entry of the live merged shortcut table renders in KaTeX', async ({ page }) => {
  await page.keyboard.press('Control+m');
  await expectMathMode(page);
  const entries = await page
    .locator('math-field')
    .first()
    .evaluate((el) => {
      const table = (el as unknown as { inlineShortcuts: Record<string, string | { value: string }> })
        .inlineShortcuts;
      return Object.entries(table).map(([k, v]) => [k, typeof v === 'string' ? v : v.value] as [string, string]);
    });
  expect(entries.length).toBeGreaterThan(50);

  const failures: string[] = [];
  for (const [key, raw] of entries) {
    const latex = raw.replace(/\\placeholder(\[[^\]]*\])?\{[^}]*\}/g, '{x}').replaceAll('#?', '{x}');
    try {
      katex.renderToString(latex, { throwOnError: true });
    } catch (e) {
      failures.push(`${key} -> ${raw} (${(e as Error).message.split('\n')[0]})`);
    }
  }
  expect(failures, `KaTeX failed for:\n${failures.join('\n')}`).toEqual([]);
});

// ---------- Review regressions ----------

type Found = { latex: string; inline: boolean };

/** All math nodes in the document (recursive) */
async function collectMath(page: Page): Promise<Found[]> {
  const doc = await getDoc(page);
  const out: Found[] = [];
  const walk = (n: PMNode): void => {
    if (n.type === 'mathInline' || n.type === 'mathBlock') {
      out.push({ latex: n.attrs?.latex ?? '', inline: n.type === 'mathInline' });
    }
    (n.content ?? []).forEach(walk);
  };
  walk(doc);
  return out;
}

const isEmptyLatex = (s: string): boolean =>
  s.replace(/\\placeholder(\[[^\]]*\])?\{[^}]*\}/g, '').replace(/\\[a-zA-Z]+|[{}\s]/g, '') === '';

const emptyMaths = async (page: Page): Promise<Found[]> =>
  (await collectMath(page)).filter((m) => isEmptyLatex(m.latex));

const inlineLatexes = async (page: Page): Promise<string[]> =>
  (await collectMath(page)).filter((m) => m.inline).map((m) => strip(m.latex));

/** When focus is outside math, the document must have no empty math node */
async function expectNoEmptyMathWhenUnfocused(page: Page): Promise<void> {
  if ((await activeTag(page)) === 'MATH-FIELD') return;
  expect(await emptyMaths(page)).toEqual([]);
}

test.describe('review regressions', () => {
  test('Backspace on an empty block after another block removes it without deleting the first block', async ({
    page,
  }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await expect(page.locator('div.math-block math-field')).toHaveCount(2);

    await page.keyboard.press('Backspace');
    await expect(page.locator('div.math-block math-field')).toHaveCount(1);

    await page.keyboard.press('Backspace');
    await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
    await expect.poll(async () => strip(await mathValue(page))).toBe('x');
    const blocks = (await collectMath(page)).filter((m) => !m.inline);
    expect(blocks.map((b) => strip(b.latex))).toEqual(['x']);
  });

  test('undo after Ctrl+M with text before leaves no empty inline math', async ({ page }) => {
    await page.keyboard.type('a');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.waitForTimeout(700);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.press('Control+z');
    await page.waitForTimeout(100);
    expect(await emptyMaths(page)).toEqual([]);
  });

  test('undo after Ctrl+Shift+M with text before leaves no empty block math', async ({ page }) => {
    await page.keyboard.type('a');
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await page.waitForTimeout(700);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.press('Control+z');
    await page.waitForTimeout(100);
    expect(await emptyMaths(page)).toEqual([]);
  });

  test('repeated undo never leaves an unfocused empty math node', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.waitForTimeout(700);
    await pressKeys(page, 'x');
    await page.waitForTimeout(700);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Control+z');
      await page.waitForTimeout(150);
      await expectNoEmptyMathWhenUnfocused(page);
    }
  });

  test('undo inside math does not revert to a state the document already undid', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.waitForTimeout(700);
    await pressKeys(page, 'y');
    await page.waitForTimeout(700);
    await page.keyboard.press('Escape');
    await expectTextMode(page);

    await page.keyboard.press('Control+z');
    await expect.poll(() => inlineLatexes(page)).toEqual(['x']);

    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
    await page.keyboard.press('Control+z');
    await page.waitForTimeout(200);
    // Inserting the math and the first input form one undo step, so the math may vanish. Either way it must not return as xy
    const afterUndo = await inlineLatexes(page);
    expect(afterUndo).not.toContain('xy');
    if (afterUndo.length > 0) expect(strip(await mathValue(page))).toBe(afterUndo[0]);

    await page.keyboard.press('Control+y');
    await page.waitForTimeout(200);
    const afterRedo = await inlineLatexes(page);
    if (afterRedo.length > 0 && (await activeTag(page)) === 'MATH-FIELD') {
      expect(strip(await mathValue(page))).toBe(afterRedo[0]);
    }

    await page.keyboard.press('Control+Shift+z');
    await page.waitForTimeout(200);
    const afterRedo2 = await inlineLatexes(page);
    if (afterRedo2.length > 0 && (await activeTag(page)) === 'MATH-FIELD') {
      expect(strip(await mathValue(page))).toBe(afterRedo2[0]);
    }
  });

  test('bf placeholder does not bold letters typed elsewhere after moving the caret', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+bf');
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(30);
    await pressKeys(page, 'ab');
    await page.waitForTimeout(150);
    const v = strip(await mathValue(page));
    expect(v).not.toContain('\\mathbf{b}');
    expect(v).not.toContain('\\mathbf{a}');
    expect(v).toContain('xa');
  });

  test('bf placeholder still bolds the next letter (positive case)', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'bfF=mabfr');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\mathbf{F}=ma\\mathbf{r}');
  });

  test('math holding only a bf placeholder is removed on Esc', async ({ page }) => {
    await page.keyboard.type('hi');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'bf');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect(page.locator('math-field')).toHaveCount(0);
    expect(await collectMath(page)).toEqual([]);
    await expect.poll(() => docSummary(page)).toEqual(['hi']);
  });

  // Case reproduced in the re-review (second round)
  test('undo that removes a bf placeholder does not bold the next letter', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.waitForTimeout(700);
    await pressKeys(page, 'bf');
    await page.waitForTimeout(700);
    await page.keyboard.press('Control+z');
    await expect.poll(async () => strip(await mathValue(page))).toBe('x');
    await pressKeys(page, 'y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('xy');
  });

  // Case reported in the user check (Phase 1): deleting while typing a LaTeX command with `\` deleted the whole math
  test('Backspace while typing a \\command keeps the math', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, '\\alph');
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Backspace');
      await page.waitForTimeout(30);
    }
    await page.waitForTimeout(150);
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await expect(page.locator('math-field')).toHaveCount(1);
  });

  test('Enter and Esc confirm a \\command instead of leaving the math', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+\\alpha');
    await page.keyboard.press('Enter');
    await expect.poll(async () => strip(await mathValue(page))).toBe('x+\\alpha');
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await pressKeys(page, '\\beta');
    await page.keyboard.press('Escape');
    await expect.poll(async () => strip(await mathValue(page))).toBe('x+\\alpha\\beta');
    expect(await activeTag(page)).toBe('MATH-FIELD');
  });

  // User check (Phase 1): Backspace after an inline-shortcut symbol deletes only the last letter (option A, Desmos-style).
  // MathLive's default deleted the whole symbol yet kept the earlier letters in its input history; the next letter revived it.
  const renderedMath = (page: Page) =>
    page.evaluate(
      () => (document.activeElement as HTMLElement).shadowRoot!.querySelector('[part=content]')!.textContent ?? '',
    );
  const docLatex = async (page: Page) => strip((await inlineLatexes(page))[0] ?? '');

  for (const [typed, afterBackspace, hidden, next, final] of [
    ['3km', '3k', 'km', 'g', '3\\operatorname{\\mathrm{kg}}'],
    ['x+alpha', 'x+alph', 'α', 'a', 'x+\\alpha'],
    ['sinh', '\\sin', 'sinh', 'h', '\\sinh'],
    ['a->', 'a-', '→', '>', 'a\\to'],
  ] as const) {
    test(`Backspace after shortcut "${typed}" removes only the last letter`, async ({ page }) => {
      await page.keyboard.press('Control+m');
      await expectMathMode(page);
      await pressKeys(page, typed);
      await page.keyboard.press('Backspace');
      await expect.poll(async () => strip(await mathValue(page))).toBe(afterBackspace);
      // Must reach the document, and the rendered math must equal the value (the old symbol used to remain, not re-rendered)
      await expect.poll(() => docLatex(page)).toBe(afterBackspace);
      await expect.poll(() => renderedMath(page)).not.toContain(hidden);
      await pressKeys(page, next);
      await expect.poll(async () => strip(await mathValue(page))).toBe(final);
    });
  }

  // Re-review: typing one more letter after an inline shortcut, deleting it, then Backspace still does not restore the symbol
  for (const [typed, afterBackspaces, next, final] of [
    ['x+alphab', 'x+alph', 'a', 'x+\\alpha'],
    ['3kmx', '3k', 'g', '3\\operatorname{\\mathrm{kg}}'],
  ] as const) {
    test(`Backspace twice after "${typed}" goes back one letter at a time`, async ({ page }) => {
      await page.keyboard.press('Control+m');
      await expectMathMode(page);
      // Types fast with no gaps (an implementation that relied on late input events failed here)
      for (const ch of typed) await page.keyboard.press(ch);
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Backspace');
      await expect.poll(async () => strip(await mathValue(page))).toBe(afterBackspaces);
      await pressKeys(page, next);
      await expect.poll(async () => strip(await mathValue(page))).toBe(final);
    });
  }

  for (const [typed, backspaces, expected] of [
    ['x+alpha', 2, 'x+alp'],
    ['sinh', 2, 'si'],
  ] as const) {
    test(`repeated Backspace after "${typed}" keeps removing one letter`, async ({ page }) => {
      await page.keyboard.press('Control+m');
      await expectMathMode(page);
      await pressKeys(page, typed);
      for (let i = 0; i < backspaces; i++) {
        await page.keyboard.press('Backspace');
        await page.waitForTimeout(30);
      }
      await expect.poll(async () => strip(await mathValue(page))).toBe(expected);
    });
  }

  // Independent review: the shortcut input history survived an undo that changed the field value, so Backspace restored deleted content
  test('Backspace after undo does not bring back undone shortcut', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.waitForTimeout(700);
    await pressKeys(page, '+alpha');
    await expect.poll(async () => strip(await mathValue(page))).toBe('x+\\alpha');
    await page.keyboard.press('Control+z');
    await expect.poll(async () => strip(await mathValue(page))).toBe('x');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(100);
    expect(strip(await mathValue(page))).not.toContain('alph');
    expect(await docLatex(page)).not.toContain('alph');
  });

  // Independent review: non-shortcut conversions (scientific notation 2e3 → 2×10³, auto-closing brackets) keep MathLive's default Backspace
  test('Backspace after scientific notation formatting is not treated as a shortcut', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, '2e3');
    await expect.poll(async () => strip(await mathValue(page)), { timeout: 3000 }).toContain('\\times');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(100);
    const value = strip(await mathValue(page));
    expect(value).toContain('\\times');
    expect(value).not.toBe('2e');
  });

  test('Backspace after closing a smart fence uses the default behavior', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, '(a+b)');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(100);
    const value = strip(await mathValue(page));
    expect(value).toContain('a+b');
    expect(value).not.toBe('(a+b)');
    expect(value).not.toBe('\\left(a+b\\right)');
  });

  test('Backspace on a bare bf box removes the box, not the whole math', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'bf');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(150);
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await expect(page.locator('math-field')).toHaveCount(1);
  });
});

// ---------- Fix loop wave 1, track C: math node lifecycle ----------

/** Presses each key, then waits `gap` ms (about a person's typing speed; F-07 depends on short gaps) */
async function pressSeq(page: Page, keys: string[], gap = 35): Promise<void> {
  for (const key of keys) {
    await page.keyboard.press(key);
    await page.waitForTimeout(gap);
  }
}

const selectionFrom = (page: Page): Promise<number> =>
  page.evaluate(
    () =>
      (window as unknown as { __simplelatex: { editor: { state: { selection: { from: number } } } } }).__simplelatex
        .editor.state.selection.from,
  );

const positionCell = (page: Page) => page.locator('[data-status="position"]');

// F-07: Home / Ctrl+Home pressed right after leaving inline math was ignored for about 200 ms, so the next letter
// landed after the math. The keys go 35 ms apart with no waiting after Esc (the review saw 5/5 failures this way).
test.describe('F-07: Home / Ctrl+Home right after leaving inline math', () => {
  /** Ctrl+M, x, Esc, 35 ms apart; returns right after Esc without waiting for text mode */
  async function inlineXThenEsc(page: Page): Promise<void> {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressSeq(page, ['x', 'Escape']);
  }

  test('Esc then Home at once: the next letter lands at the line start (V-0035, V-0231)', async ({ page }) => {
    await page.keyboard.type('ab');
    await inlineXThenEsc(page);
    await pressSeq(page, ['Home', 'Z']);
    await expect.poll(() => docSummary(page)).toEqual(['Zab$x$']);
    await expectTextMode(page);
  });

  test('Esc then Ctrl+Home at once: the next letter lands at the document start (V-0446)', async ({ page }) => {
    await page.keyboard.type('top');
    await page.keyboard.press('Enter');
    await page.keyboard.type('ab');
    await inlineXThenEsc(page);
    await pressSeq(page, ['Control+Home', 'Z']);
    await expect.poll(() => docSummary(page)).toEqual(['Ztop', 'ab$x$']);
    await expectTextMode(page);
  });

  test('Esc, cd, then Home at once: the next letter lands at the line start (V-0938)', async ({ page }) => {
    await page.keyboard.type('ab');
    await inlineXThenEsc(page);
    await pressSeq(page, ['c', 'd', 'Home', 'Z']);
    await expect.poll(() => docSummary(page)).toEqual(['Zab$x$cd']);
    await expectTextMode(page);
  });

  test('guard: Home 500 ms after Esc moves to the line start (unchanged behaviour)', async ({ page }) => {
    await page.keyboard.type('ab');
    await inlineXThenEsc(page);
    await page.waitForTimeout(500);
    await pressSeq(page, ['Home', 'Z']);
    await expect.poll(() => docSummary(page)).toEqual(['Zab$x$']);
  });
});

// F-08: ArrowUp out of a block math that is the first block threw an uncaught TypeError inside MathLive
// (`_Model.announce` on a field the app had already replaced), although the result was right.
test.describe('F-08: ArrowUp out of a block math that is the first block', () => {
  test('makes an empty paragraph above, moves the caret there in text mode, no page error (V-1164)', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'y');
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['', '$$y$$', '']);
    expect(await docTypes(page)).toEqual(['paragraph', 'mathBlock', 'paragraph']);
    await expect.poll(() => selectionFrom(page)).toBe(1);
    await expect(positionCell(page)).toHaveText('줄 1, 열 1');
    await page.waitForTimeout(300); // an error thrown late by MathLive would arrive by now
    expect(errors).toEqual([]);
  });

  test('a key typed 35 ms after ArrowUp lands in the new paragraph above', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'y');
    await pressSeq(page, ['ArrowUp', 'q']);
    await expect.poll(() => docSummary(page)).toEqual(['q', '$$y$$', '']);
    await expectTextMode(page);
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  });

  test('guard: with a paragraph above, ArrowUp goes to its end and the next key lands there (unchanged behaviour)', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.keyboard.type('top');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'y');
    await pressSeq(page, ['ArrowUp', 'q']);
    await expect.poll(() => docSummary(page)).toEqual(['topq', '$$y$$', '']);
    await expectTextMode(page);
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  });
});

// D-06 (decision: leave no history entry for a no-op): inserting empty math and leaving it, or Enter in single-line
// block math tidied back unchanged on exit, must not cost an undo step that changes nothing visible.
test.describe('D-06: a no-op math edit leaves no undo step', () => {
  test('empty inline math inserted and left with Esc: the first Ctrl+Z removes ab (V-0542, V-0589)', async ({
    page,
  }) => {
    await page.keyboard.type('ab');
    await page.waitForTimeout(700);
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['ab']);
    await page.waitForTimeout(100);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['']);
    expect(await collectMath(page)).toEqual([]);
    // Redo brings the text back, without any empty math
    await page.keyboard.press('Control+y');
    await expect.poll(() => docSummary(page)).toEqual(['ab']);
    expect(await collectMath(page)).toEqual([]);
  });

  test('guard: ab, pause, cd, then Ctrl+M and Esc: the first Ctrl+Z removes cd (unchanged behaviour)', async ({
    page,
  }) => {
    await page.keyboard.type('ab');
    await page.waitForTimeout(600); // prosemirror-history starts a new group after 500 ms
    await page.keyboard.type('cd');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['abcd']);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['ab']);
    expect(await collectMath(page)).toEqual([]);
  });

  test('single-line block math, Enter then Esc (tidied back): Ctrl+Z removes the block typed last (V-0312)', async ({
    page,
  }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'a=b');
    await page.waitForTimeout(700);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.waitForTimeout(100);
    await expect.poll(() => docSummary(page)).toEqual(['$$a=b$$', '']);
    await page.keyboard.press('Control+z');
    // Inserting the block and typing a=b were the last real edits (one undo group)
    await expect.poll(() => docSummary(page)).toEqual(['']);
    expect(await collectMath(page)).toEqual([]);
  });

  test('block math left, entered again, Enter then Esc (tidied back): one Ctrl+Z undoes the last real edit', async ({
    page,
  }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x=1');
    await page.waitForTimeout(600);
    await pressKeys(page, '+2'); // the last real edit, in its own undo group
    await page.waitForTimeout(600);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.press('ArrowUp'); // back into the block
    await expectMathMode(page);
    await page.keyboard.press('Enter');
    await expect.poll(async () => strip(await mathValue(page))).toContain('\\begin{aligned}');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['$$x=1+2$$', '']);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['$$x=1$$', '']);
  });

  // Wave 1 review: focus moving straight from the fresh empty math into another formula left an undo step
  test('empty inline math left by clicking another formula: the first Ctrl+Z removes cd', async ({ page }) => {
    await page.keyboard.type('ab');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.waitForTimeout(600); // prosemirror-history starts a new group after 500 ms
    await page.keyboard.type('cd');
    await page.waitForTimeout(600);
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.waitForTimeout(300);
    await page.locator('span.math-inline').first().click();
    await page.waitForTimeout(400);
    await expectMathMode(page);
    await expect.poll(async () => strip(await mathValue(page))).toBe('x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['ab$x$cd']);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['ab$x$']);
  });

  test('empty block math left by clicking an inline formula: the first Ctrl+Z removes cd', async ({ page }) => {
    await page.keyboard.type('ab');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.waitForTimeout(600);
    await page.keyboard.type('cd');
    await page.waitForTimeout(600);
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await page.waitForTimeout(300);
    await page.locator('span.math-inline').first().click();
    await page.waitForTimeout(400);
    await expectMathMode(page);
    await expect.poll(async () => strip(await mathValue(page))).toBe('x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['ab$x$cd']);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['ab$x$']);
  });
});

// D-07 (decision: restore the document as it was): Esc in an empty block math inserted mid-paragraph used to leave the
// paragraph split, and at the end of the last paragraph an extra empty paragraph; the start of a paragraph was already right.
test.describe('D-07: Esc in an empty block math restores the document as it was', () => {
  /** Types text, waits so that the typing is its own undo group, optionally moves the caret, then Ctrl+Shift+M and Esc */
  async function emptyBlockThenEsc(page: Page, text: string, moveKeys: string[]): Promise<void> {
    await page.keyboard.type(text);
    await page.waitForTimeout(600);
    await pressSeq(page, moveKeys);
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await expect(page.locator('div.math-block math-field')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
  }

  test('mid-paragraph: one paragraph abcdef, caret between c and d (V-0445)', async ({ page }) => {
    await emptyBlockThenEsc(page, 'abcdef', ['ArrowLeft', 'ArrowLeft', 'ArrowLeft']);
    await expect.poll(() => docSummary(page)).toEqual(['abcdef']);
    expect(await docTypes(page)).toEqual(['paragraph']);
    await expect(page.locator('div.math-block')).toHaveCount(0);
    await expect.poll(() => selectionFrom(page)).toBe(4);
    await expect(positionCell(page)).toHaveText('줄 1, 열 4');
    await page.keyboard.type('Z');
    await expect.poll(() => docSummary(page)).toEqual(['abcZdef']);
  });

  test('mid-paragraph: the next Ctrl+Z undoes the earlier typing (no invisible step)', async ({ page }) => {
    await emptyBlockThenEsc(page, 'abcdef', ['ArrowLeft', 'ArrowLeft', 'ArrowLeft']);
    await expect.poll(async () => (await docSummary(page)).join('')).toBe('abcdef');
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['']);
    expect(await collectMath(page)).toEqual([]);
  });

  test('end of the last paragraph: exactly one paragraph abc, caret at its end (V-0799)', async ({ page }) => {
    await emptyBlockThenEsc(page, 'abc', []);
    await expect.poll(() => docSummary(page)).toEqual(['abc']);
    expect(await docTypes(page)).toEqual(['paragraph']);
    await expect(page.locator('div.math-block')).toHaveCount(0);
    await expect.poll(() => selectionFrom(page)).toBe(4);
    await expect(positionCell(page)).toHaveText('줄 1, 열 4');
    await page.keyboard.type('Z');
    await expect.poll(() => docSummary(page)).toEqual(['abcZ']);
  });

  test('end of the last paragraph: the next Ctrl+Z undoes the earlier typing (no invisible step)', async ({ page }) => {
    await emptyBlockThenEsc(page, 'abc', []);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['']);
    expect(await collectMath(page)).toEqual([]);
  });

  test('guard: start of a paragraph: one paragraph abc, caret at its start (V-0343)', async ({ page }) => {
    await emptyBlockThenEsc(page, 'abc', ['Home']);
    await expect.poll(() => docSummary(page)).toEqual(['abc']);
    expect(await docTypes(page)).toEqual(['paragraph']);
    await expect.poll(() => selectionFrom(page)).toBe(1);
    await expect(positionCell(page)).toHaveText('줄 1, 열 1');
    await page.keyboard.type('Z');
    await expect.poll(() => docSummary(page)).toEqual(['Zabc']);
  });

  test('start of a paragraph: the next Ctrl+Z undoes the earlier typing (no invisible step)', async ({ page }) => {
    await emptyBlockThenEsc(page, 'abc', ['Home']);
    await expect.poll(() => docSummary(page)).toEqual(['abc']);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['']);
    expect(await collectMath(page)).toEqual([]);
  });
});
