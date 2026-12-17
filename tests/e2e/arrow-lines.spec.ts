import { expect, test, type Page } from '@playwright/test';

// C-02 (test-review/convenience-plan.md §3, docs/spec.md §3.2): ↑ / ↓ inside inline math.
// - MathLive keeps moving inside the formula where it can (numerator ↔ denominator).
// - From a subscript or lower limit, ↑ goes to the superscript or upper limit of the same atom if it exists (↓ the other way);
//   a missing branch is never created.
// - Otherwise the caret leaves the math for the visual line above / below, at about the same horizontal position (as in Notepad);
//   wrapped lines of the same paragraph count. Block math there is entered (↓ at its start, ↑ at its end); inline math there is not
//   entered, the caret goes beside it. With no line above / below the math is left as before (↑ before it, ↓ after it).
// - Empty math is deleted on the way out. No page error in any of these.
//
// Details the plan leaves open, chosen here (Notepad-like, fewest keys) and named in the tests:
// - In the opposite script branch the caret lands at the position nearest to its x, as MathLive does between numerator and
//   denominator, without selecting the branch's content.
// - A line above that is shorter than the caret's x: the caret goes to its end. An empty paragraph above: the caret goes into it.
// - Inline math at the target position: the caret goes beside it, on the side nearer to its x.
//
// Horizontal position: X_TOLERANCE below. Caret positions are read from where a typed character lands (document JSON, math value).

// ---------- helpers (copied from math-mode.spec.ts / multiline.spec.ts, as each spec file keeps its own) ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

/** Real key presses, one at a time, 30 ms apart. '>' means ArrowRight and '<' ArrowLeft (to move inside the math). */
async function pressKeys(page: Page, keys: string): Promise<void> {
  for (const ch of keys) {
    await page.keyboard.press(ch === '>' ? 'ArrowRight' : ch === '<' ? 'ArrowLeft' : ch);
    await page.waitForTimeout(30);
  }
}

/** Presses the given keys (Playwright key names) 30 ms apart */
async function pressSeq(page: Page, keys: string[]): Promise<void> {
  for (const k of keys) {
    await page.keyboard.press(k);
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

/** Summarizes the document line by line: paragraph = text (inline math as $latex$), block math = $$latex$$ (spaces removed) */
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

const activeTag = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.tagName);

/** Value of the focused math field (whitespace removed) */
const focusedValue = async (page: Page): Promise<string> =>
  strip(await page.evaluate(() => (document.activeElement as unknown as { value?: string }).value ?? ''));

/** Whether the (first) block math field has the focus */
const blockMathFocused = (page: Page): Promise<boolean> =>
  page
    .locator('div.math-block math-field')
    .first()
    .evaluate((el) => el === document.activeElement);

const modeCell = (page: Page) => page.locator('[data-status="mode"]');

async function expectMathMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('수식 모드');
}

async function expectTextMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).not.toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('문장 모드');
}

/** Creates inline math at the caret and types keys into it (stays in the math) */
async function inlineMath(page: Page, keys: string): Promise<void> {
  await page.keyboard.press('Control+m');
  await expectMathMode(page);
  await pressKeys(page, keys);
}

// ---------- screen positions ----------

/**
 * X tolerance for "about the same horizontal position": 8 px. The target lines are made of `m` (13.1 px wide in the editor's
 * 15 px font at 100% zoom) and spaces, so the character boundary nearest to any x is at most 6.6 px away.
 */
const X_TOLERANCE = 8;
const M40 = 'm'.repeat(40);
const M20 = 'm'.repeat(20);
const M10 = 'm'.repeat(10);

/** Screen x of the caret in the focused math field (right edge of MathLive's caret element) */
async function mathCaretX(page: Page): Promise<number> {
  const read = () =>
    page.evaluate(() => {
      const caret = (document.activeElement as HTMLElement | null)?.shadowRoot?.querySelector('.ML__caret');
      return caret ? caret.getBoundingClientRect().right : null;
    });
  await expect.poll(read).not.toBeNull();
  return (await read())!;
}

type Boundary = { x: number; top: number };

/**
 * Screen position of every character boundary of one text run of a top-level block (run = index among the block's text nodes,
 * which are the JSON text nodes as long as there are no marks). Boundary i is the left edge of character i, the last one the right
 * edge of the last character; top is the top of that character's line. A paragraph without text gives its own left edge.
 */
async function textBoundaries(page: Page, block: number, run = 0): Promise<Boundary[]> {
  return page.evaluate(
    ([b, r]) => {
      const el = document.querySelector('#editor .ProseMirror')!.children[b]!;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const runs: Text[] = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) runs.push(n as Text);
      const t = runs[r];
      if (!t) {
        const rect = el.getBoundingClientRect();
        return [{ x: rect.left, top: rect.top }];
      }
      const len = t.data.length;
      const out: Array<{ x: number; top: number }> = [];
      for (let i = 0; i <= len; i++) {
        const range = document.createRange();
        const at = Math.min(i, len - 1);
        range.setStart(t, at);
        range.setEnd(t, at + 1);
        const rect = range.getBoundingClientRect();
        out.push({ x: i < len ? rect.left : rect.right, top: rect.top });
      }
      return out;
    },
    [block, run] as const,
  );
}

/** Where the single 'Q' typed in the test landed: top-level block, text run (index among its text nodes) and offset in that run */
async function landing(page: Page): Promise<{ block: number; run: number; offset: number } | null> {
  const doc = await getDoc(page);
  const blocks = doc.content ?? [];
  for (let block = 0; block < blocks.length; block++) {
    const texts = (blocks[block].content ?? []).filter((c) => c.type === 'text');
    for (let run = 0; run < texts.length; run++) {
      const offset = (texts[run].text ?? '').indexOf('Q');
      if (offset >= 0) return { block, run, offset };
    }
  }
  return null;
}

/**
 * Types Q and checks it landed in the expected block and run, on the visual line whose top is lineTop (if given, ±2 px), within
 * X_TOLERANCE of x. The boundaries must have been measured before Q was typed.
 */
async function typeQAndExpectNear(
  page: Page,
  boundaries: Boundary[],
  where: { block: number; run?: number; lineTop?: number },
  x: number,
): Promise<void> {
  await page.keyboard.type('Q');
  await expect.poll(() => landing(page)).toMatchObject({ block: where.block, run: where.run ?? 0 });
  const { offset } = (await landing(page))!;
  const at = boundaries[offset]!;
  if (where.lineTop !== undefined) {
    expect(Math.abs(at.top - where.lineTop), `landed on the line at y=${at.top}, expected y=${where.lineTop}`).toBeLessThanOrEqual(2);
  }
  expect(Math.abs(at.x - x), `landed at x=${at.x}, the caret in the math was at x=${x}`).toBeLessThanOrEqual(X_TOLERANCE);
}

// ---------- page errors ----------

let pageErrors: string[] = [];

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  await page.goto('/');
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

test.afterEach(() => {
  expect(pageErrors).toEqual([]);
});

// ---------- moves that stay inside the formula ----------

test.describe('C-02: ↑ / ↓ that stay inside the formula', () => {
  test('guard: between numerator and denominator MathLive still moves inside, even with lines above and below', async ({
    page,
  }) => {
    await page.keyboard.type(M20);
    await page.keyboard.press('Enter');
    await page.keyboard.type('mm');
    await page.keyboard.press('Enter');
    await page.keyboard.type(M20);
    await page.keyboard.press('ArrowUp'); // end of the shorter middle line
    await inlineMath(page, 'x/y');
    await page.keyboard.press('ArrowUp');
    await expectMathMode(page);
    await pressKeys(page, 'a');
    await expect.poll(() => focusedValue(page)).toBe('\\frac{xa}{y}');
    await page.keyboard.press('ArrowDown');
    await expectMathMode(page);
    await pressKeys(page, 'b');
    await expect.poll(() => focusedValue(page)).toBe('\\frac{xa}{yb}');
    expect((await docSummary(page))[0]).toBe(M20);
    expect((await docSummary(page))[2]).toBe(M20);
  });

  test('↑ from a subscript goes to the superscript of the same atom at the caret x, content kept (x_1^{aQbc})', async ({
    page,
  }) => {
    await page.keyboard.type(M20);
    await page.keyboard.press('Enter');
    await page.keyboard.type('mm');
    await inlineMath(page, 'x^abc>_1'); // x_1^{abc}, caret in the subscript after 1
    await expect.poll(() => focusedValue(page)).toBe('x_1^{abc}');
    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(100);
    await expectMathMode(page);
    await pressKeys(page, 'Q');
    // The caret was at the right edge of 1; the nearest position in abc is after a (not the end, and nothing selected)
    await expect.poll(() => focusedValue(page)).toBe('x_1^{aQbc}');
    expect((await docSummary(page))[0]).toBe(M20);
  });

  test('↓ from a superscript goes back to the subscript of the same atom (x_{1Q}^{abc})', async ({ page }) => {
    await page.keyboard.type('mm');
    await page.keyboard.press('Enter');
    await page.keyboard.type(M20);
    await page.keyboard.press('ArrowUp'); // end of the shorter first line
    await inlineMath(page, 'x_1>^abc'); // caret in the superscript after c
    await expect.poll(() => focusedValue(page)).toBe('x_1^{abc}');
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(100);
    await expectMathMode(page);
    await pressKeys(page, 'Q');
    await expect.poll(() => focusedValue(page)).toBe('x_{1Q}^{abc}');
    expect((await docSummary(page))[1]).toBe(M20);
  });

  test('↑ from the lower limit of \\sum goes to its upper limit (sum n=1 ↑ N → \\sum_{n=1}^{N})', async ({ page }) => {
    await page.keyboard.type(M20);
    await page.keyboard.press('Enter');
    await page.keyboard.type('mm');
    await inlineMath(page, 'sumn=1');
    await expect.poll(() => focusedValue(page)).toBe('\\sum_{n=1}^{\\placeholder{}}');
    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(100);
    await expectMathMode(page);
    await pressKeys(page, 'N');
    await expect.poll(() => focusedValue(page)).toBe('\\sum_{n=1}^{N}');
    expect((await docSummary(page))[0]).toBe(M20);
  });

  test('↓ from the upper limit of \\int goes to its lower limit (\\int_{0a}^1)', async ({ page }) => {
    await page.keyboard.type('mm');
    await page.keyboard.press('Enter');
    await page.keyboard.type(M20);
    await page.keyboard.press('ArrowUp');
    await inlineMath(page, 'int_0>^1'); // caret in the upper limit after 1
    await expect.poll(() => focusedValue(page)).toBe('\\int_0^1');
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(100);
    await expectMathMode(page);
    await pressKeys(page, 'a');
    await expect.poll(() => focusedValue(page)).toBe('\\int_{0a}^1');
    expect((await docSummary(page))[1]).toBe(M20);
  });

  test('guard: ↑ from a subscript with no superscript and no line above leaves before the math, creating no superscript', async ({
    page,
  }) => {
    await page.keyboard.type('mm');
    await inlineMath(page, 'x_1');
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual(['mmQ$x_1$']);
  });

  test('↑ from a subscript with no superscript leaves for the line above, creating no superscript', async ({ page }) => {
    await page.keyboard.type(M20);
    await page.keyboard.press('Enter');
    await page.keyboard.type('mm');
    await inlineMath(page, 'x_1');
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => landing(page)).toMatchObject({ block: 0 });
    expect((await docSummary(page))[1]).toBe('mm$x_1$');
  });

  test('↑ from the lower limit of \\lim (no upper limit) leaves for the line above, creating no upper limit', async ({ page }) => {
    await page.keyboard.type(M20);
    await page.keyboard.press('Enter');
    await page.keyboard.type('mm');
    await inlineMath(page, 'limx');
    await expect.poll(() => focusedValue(page)).toBe('\\lim_{x\\to\\placeholder{}}');
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => landing(page)).toMatchObject({ block: 0 });
    expect((await docSummary(page))[1]).toBe('mm$\\lim_{x\\to\\placeholder{}}$');
  });

  test('guard: ↓ from a superscript with no subscript and no line below leaves after the math, creating no subscript', async ({
    page,
  }) => {
    await page.keyboard.type('mm');
    await inlineMath(page, 'x^abc');
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual(['mm$x^{abc}$Q']);
  });
});

// ---------- leaving for the line above / below ----------

test.describe('C-02: ↑ / ↓ leave for the line above / below at about the same x', () => {
  test('↑ goes to the paragraph above, at about the caret x, in text mode', async ({ page }) => {
    await page.keyboard.type(M40);
    await page.keyboard.press('Enter');
    await page.keyboard.type(M10);
    await inlineMath(page, 'x+y');
    const x = await mathCaretX(page);
    const above = await textBoundaries(page, 0);
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await typeQAndExpectNear(page, above, { block: 0 }, x);
    expect((await docSummary(page))[1]).toBe(`${M10}$x+y$`);
  });

  test('↓ goes to the paragraph below, at about the caret x, in text mode', async ({ page }) => {
    await page.keyboard.type(M10);
    await page.keyboard.press('Enter');
    await page.keyboard.type(M40);
    await page.keyboard.press('ArrowUp'); // end of the shorter first line
    await inlineMath(page, 'x+y');
    const x = await mathCaretX(page);
    const below = await textBoundaries(page, 1);
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await typeQAndExpectNear(page, below, { block: 1 }, x);
    expect((await docSummary(page))[0]).toBe(`${M10}$x+y$`);
  });

  test('a key typed 30 ms after ↑ lands on the line above', async ({ page }) => {
    await page.keyboard.type(M40);
    await page.keyboard.press('Enter');
    await page.keyboard.type(M10);
    await inlineMath(page, 'x');
    await pressSeq(page, ['ArrowUp', 'Q']);
    await expect.poll(() => landing(page)).toMatchObject({ block: 0 });
    expect((await docSummary(page))[1]).toBe(`${M10}$x$`);
    await expectTextMode(page);
  });

  test('↑ to a line above that is shorter than the caret x goes to the end of that line', async ({ page }) => {
    await page.keyboard.type('mm');
    await page.keyboard.press('Enter');
    await page.keyboard.type(M10);
    await inlineMath(page, 'x');
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual(['mmQ', `${M10}$x$`]);
  });

  test('↑ to an empty paragraph above goes into it', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.keyboard.type('mm');
    await inlineMath(page, 'x');
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual(['Q', 'mm$x$']);
  });

  test('↑ from the numerator (MathLive cannot go further up) leaves for the line above at about the caret x', async ({ page }) => {
    await page.keyboard.type(M40);
    await page.keyboard.press('Enter');
    await page.keyboard.type(M10);
    await inlineMath(page, 'x/y');
    await page.keyboard.press('ArrowUp'); // denominator → numerator (MathLive)
    await expectMathMode(page);
    const x = await mathCaretX(page);
    const above = await textBoundaries(page, 0);
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await typeQAndExpectNear(page, above, { block: 0 }, x);
    expect((await docSummary(page))[1]).toBe(`${M10}$\\frac{x}{y}$`);
  });

  test('↓ from the denominator leaves for the line below at about the caret x', async ({ page }) => {
    await page.keyboard.type(M10);
    await page.keyboard.press('Enter');
    await page.keyboard.type(M40);
    await page.keyboard.press('ArrowUp');
    await inlineMath(page, 'x/y');
    const x = await mathCaretX(page);
    const below = await textBoundaries(page, 1);
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await typeQAndExpectNear(page, below, { block: 1 }, x);
    expect((await docSummary(page))[0]).toBe(`${M10}$\\frac{x}{y}$`);
  });

  test('wrapped lines count: ↑ from math on the second visual line goes to the first line of the same paragraph', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 600, height: 700 });
    await page.keyboard.insertText('mmmm '.repeat(14));
    await inlineMath(page, 'x');
    const x = await mathCaretX(page);
    const text = await textBoundaries(page, 0);
    const firstTop = text[0]!.top;
    const mathTop = await page.locator('span.math-inline').first().evaluate((e) => e.getBoundingClientRect().top);
    expect(mathTop, 'the math must sit on a later visual line than the start of the paragraph').toBeGreaterThan(firstTop + 10);
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await typeQAndExpectNear(page, text, { block: 0, lineTop: firstTop }, x);
    await expect.poll(async () => (await docSummary(page)).length).toBe(1);
  });

  test('wrapped lines count: ↓ from math on the first visual line goes to the second line of the same paragraph', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 600, height: 700 });
    await page.keyboard.insertText('mmmm '.repeat(3));
    await inlineMath(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.insertText('mmmm '.repeat(14));
    // Back into the math from the start of the paragraph: 15 characters, then ArrowRight enters it at its start
    await page.keyboard.press('Control+Home');
    for (let i = 0; i < 15; i++) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expectMathMode(page);
    const x = await mathCaretX(page);
    const after = await textBoundaries(page, 0, 1); // the text run after the math
    const mathTop = await page.locator('span.math-inline').first().evaluate((e) => e.getBoundingClientRect().top);
    const secondTop = after[after.length - 1]!.top;
    expect(secondTop, 'the paragraph must wrap below the math').toBeGreaterThan(mathTop + 10);
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await typeQAndExpectNear(page, after, { block: 0, run: 1, lineTop: secondTop }, x);
    await expect.poll(async () => (await docSummary(page)).length).toBe(1);
  });

  test('fresh empty math is deleted on the way out with ↑, and the caret goes to the line above at about its x', async ({
    page,
  }) => {
    await page.keyboard.type(M20);
    await page.keyboard.press('Enter');
    await page.keyboard.type('mmmm');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    const x = await mathCaretX(page);
    const above = await textBoundaries(page, 0);
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await expect(page.locator('span.math-inline')).toHaveCount(0);
    await typeQAndExpectNear(page, above, { block: 0 }, x);
    expect((await docSummary(page))[1]).toBe('mmmm');
  });

  test('math emptied with Backspace is deleted on the way out with ↓, and the caret goes to the line below at about its x', async ({
    page,
  }) => {
    await page.keyboard.type('mmmm');
    await page.keyboard.press('Enter');
    await page.keyboard.type(M20);
    await page.keyboard.press('ArrowUp');
    await inlineMath(page, 'x');
    await page.keyboard.press('Backspace');
    await expect.poll(() => focusedValue(page)).toBe('');
    const x = await mathCaretX(page);
    const below = await textBoundaries(page, 1);
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await expect(page.locator('span.math-inline')).toHaveCount(0);
    await typeQAndExpectNear(page, below, { block: 1 }, x);
    expect((await docSummary(page))[0]).toBe('mmmm');
  });
});

// ---------- block math and inline math as the neighbour ----------

test.describe('C-02: block math or inline math on the line above / below', () => {
  test('↓ into block math below enters it at its start', async ({ page }) => {
    await page.keyboard.type('mm');
    await inlineMath(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.press('Control+Shift+m'); // block after the paragraph
    await expectMathMode(page);
    await pressKeys(page, 'c=d');
    await page.keyboard.press('ArrowUp'); // exits to the end of the paragraph above
    await expectTextMode(page);
    await page.keyboard.press('ArrowLeft'); // into the inline math, at its end
    await expectMathMode(page);
    await page.keyboard.press('ArrowDown');
    await expectMathMode(page);
    await expect.poll(() => blockMathFocused(page)).toBe(true);
    await pressKeys(page, 'Q');
    await expect.poll(() => docSummary(page)).toEqual(['mm$x$', '$$Qc=d$$', '']);
  });

  test('↑ into block math above enters it at its end', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('ArrowDown'); // exits to the paragraph after
    await expectTextMode(page);
    await page.keyboard.type('mm');
    await inlineMath(page, 'x');
    await page.keyboard.press('ArrowUp');
    await expectMathMode(page);
    await expect.poll(() => blockMathFocused(page)).toBe(true);
    await pressKeys(page, 'Q');
    await expect.poll(() => docSummary(page)).toEqual(['$$a=bQ$$', 'mm$x$']);
  });

  test('↑ into multi-line block math above enters it at the end of its last line', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=c');
    await page.keyboard.press('ArrowDown'); // exits after the last line
    await expectTextMode(page);
    await page.keyboard.type('mm');
    await inlineMath(page, 'x');
    await page.keyboard.press('ArrowUp');
    await expectMathMode(page);
    await expect.poll(() => blockMathFocused(page)).toBe(true);
    await pressKeys(page, 'Q');
    await expect
      .poll(() => docSummary(page))
      .toEqual(['$$\\begin{aligned}a&=b\\\\&=cQ\\end{aligned}$$', 'mm$x$']);
  });

  /** Line 1: mmm $12345678$ mmm, line 2: mmm $12345678$ (both formulas start at the same x); the caret stays in the second formula */
  async function twoFormulasAbove(page: Page): Promise<void> {
    await page.keyboard.type('mmm');
    await inlineMath(page, '12345678');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.type('mmm');
    await page.keyboard.press('Enter');
    await page.keyboard.type('mmm');
    await inlineMath(page, '12345678');
  }

  test('↑ onto inline math above puts the caret beside it, on the nearer side (before), without entering it', async ({
    page,
  }) => {
    await twoFormulasAbove(page);
    await pressSeq(page, ['Home', 'ArrowRight', 'ArrowRight']); // after 2: a quarter into the formula above
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual(['mmmQ$12345678$mmm', 'mmm$12345678$']);
  });

  test('↑ onto inline math above puts the caret beside it, on the nearer side (after), without entering it', async ({
    page,
  }) => {
    await twoFormulasAbove(page);
    await pressSeq(page, ['End', 'ArrowLeft']); // after 7: seven eighths into the formula above
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual(['mmm$12345678$Qmmm', 'mmm$12345678$']);
  });
});

// ---------- undo: leaving with ↑ / ↓ is not an edit ----------
//
// Leaving inline math with ↑ / ↓ adds no undo step: with content, one Ctrl+Z undoes the last edit in the math (not an invisible exit
// step); fresh empty math leaves no trace (D-06), so the next Ctrl+Z undoes the edit before the insert. Each edit is made its own
// undo group by a pause (prosemirror-history starts a new group after 500 ms), and the exit comes after a pause too, so that a step
// it added would be a group of its own and the first Ctrl+Z would change nothing visible.

const GROUP_PAUSE = 700;

test.describe('C-02: leaving with ↑ / ↓ adds no undo step', () => {
  test('↑ out of a formula with content to the line above: one Ctrl+Z undoes the last edit in the math (x+y → x)', async ({
    page,
  }) => {
    await page.keyboard.type(M20);
    await page.keyboard.press('Enter');
    await page.keyboard.type('mm');
    await page.waitForTimeout(GROUP_PAUSE);
    await inlineMath(page, 'x');
    await page.waitForTimeout(GROUP_PAUSE);
    await pressKeys(page, '+y'); // the last edit, in its own undo group
    await expect.poll(() => focusedValue(page)).toBe('x+y');
    await page.waitForTimeout(GROUP_PAUSE);
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual([M20, 'mm$x+y$']);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual([M20, 'mm$x$']);
  });

  test('↓ out of a formula with content to the line below: one Ctrl+Z undoes the last edit in the math (x+y → x)', async ({
    page,
  }) => {
    await page.keyboard.type(M10);
    await page.keyboard.press('Enter');
    await page.keyboard.type(M40);
    await page.keyboard.press('ArrowUp'); // end of the shorter first line
    await page.waitForTimeout(GROUP_PAUSE);
    await inlineMath(page, 'x');
    await page.waitForTimeout(GROUP_PAUSE);
    await pressKeys(page, '+y');
    await expect.poll(() => focusedValue(page)).toBe('x+y');
    await page.waitForTimeout(GROUP_PAUSE);
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual([`${M10}$x+y$`, M40]);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual([`${M10}$x$`, M40]);
  });

  test('↑ out of a formula with content into block math above: one Ctrl+Z undoes the last edit in the inline math', async ({
    page,
  }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('ArrowDown'); // exits to the paragraph after
    await expectTextMode(page);
    await page.keyboard.type('mm');
    await page.waitForTimeout(GROUP_PAUSE);
    await inlineMath(page, 'x');
    await page.waitForTimeout(GROUP_PAUSE);
    await pressKeys(page, '+y');
    await expect.poll(() => focusedValue(page)).toBe('x+y');
    await page.waitForTimeout(GROUP_PAUSE);
    await page.keyboard.press('ArrowUp');
    await expectMathMode(page);
    await expect.poll(() => blockMathFocused(page)).toBe(true);
    await expect.poll(() => docSummary(page)).toEqual(['$$a=b$$', 'mm$x+y$']);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['$$a=b$$', 'mm$x$']);
  });

  test('fresh empty math left with ↑ for the line above leaves no undo step: the next Ctrl+Z undoes the typing before the insert (D-06)', async ({
    page,
  }) => {
    await page.keyboard.type(M20);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(GROUP_PAUSE);
    await page.keyboard.type('mmmm'); // the edit before the insert, in its own undo group
    await page.waitForTimeout(GROUP_PAUSE);
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await expect(page.locator('span.math-inline')).toHaveCount(0);
    await expect.poll(() => docSummary(page)).toEqual([M20, 'mmmm']);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual([M20, '']);
    await expect(page.locator('span.math-inline')).toHaveCount(0);
  });

  test('fresh empty math left with ↓ for the line below leaves no undo step: the next Ctrl+Z undoes the typing before the insert (D-06)', async ({
    page,
  }) => {
    await page.keyboard.type('mmmm');
    await page.waitForTimeout(GROUP_PAUSE);
    await page.keyboard.press('Enter');
    await page.keyboard.type(M20); // with the Enter, the edit before the insert, in its own undo group
    await page.waitForTimeout(GROUP_PAUSE);
    await page.keyboard.press('ArrowUp'); // end of the shorter first line
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await expect(page.locator('span.math-inline')).toHaveCount(0);
    await expect.poll(() => docSummary(page)).toEqual(['mmmm', M20]);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['mmmm']);
    await expect(page.locator('span.math-inline')).toHaveCount(0);
  });
});

// ---------- no line above / below: unchanged ----------

test.describe('C-02 guards: with no line above / below, ↑ leaves before the math and ↓ after it (unchanged)', () => {
  /** One paragraph mm $x$ mm, the caret in the math (at its end) */
  async function onlyLine(page: Page): Promise<void> {
    await page.keyboard.type('mm');
    await inlineMath(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.type('mm');
    await pressSeq(page, ['ArrowLeft', 'ArrowLeft', 'ArrowLeft']);
    await expectMathMode(page);
  }

  test('↑ in the only line leaves before the math', async ({ page }) => {
    await onlyLine(page);
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual(['mmQ$x$mm']);
  });

  test('↓ in the only line leaves after the math', async ({ page }) => {
    await onlyLine(page);
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual(['mm$x$Qmm']);
  });

  test('↑ in the first line (a line below exists) leaves before the math', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.keyboard.type(M20);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.type('mm');
    await inlineMath(page, 'x');
    await page.keyboard.press('ArrowUp');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual(['mmQ$x$', M20]);
  });

  test('↓ in the last line (a line above exists) leaves after the math', async ({ page }) => {
    await page.keyboard.type(M20);
    await page.keyboard.press('Enter');
    await page.keyboard.type('mm');
    await inlineMath(page, 'x');
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await page.keyboard.type('Q');
    await expect.poll(() => docSummary(page)).toEqual([M20, 'mm$x$Q']);
  });
});
