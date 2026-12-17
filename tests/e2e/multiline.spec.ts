import { expect, test, type Page } from '@playwright/test';
import katex from 'katex';

// Phase 3: multi-line block math (aligned). Follows the e2e list in the instruction doc .omc/plans/phase-3.md.

// ---------- helpers (only the ones needed, copied from math-mode.spec.ts / copy.spec.ts) ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

/**
 * Real key presses, one character at a time. '>' means ArrowRight (to leave a superscript or subscript, or to move between cells)
 * and '<' ArrowLeft. Since C-01, `^` at the end of a subscript leaves it by itself (`v_0^2`); tests written before that still
 * spell the exit as `v_0>^2`, which gives the same result.
 */
async function pressKeys(page: Page, keys: string): Promise<void> {
  for (const ch of keys) {
    await page.keyboard.press(ch === '>' ? 'ArrowRight' : ch === '<' ? 'ArrowLeft' : ch);
    await page.waitForTimeout(30);
  }
}

const strip = (s: string): string => s.replace(/\s+/g, '');
/** Turns the \left( \right) that smartFence creates back into plain parentheses for comparison */
const unfence = (s: string): string => s.replaceAll('\\left(', '(').replaceAll('\\right)', ')');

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

/** docSummary with \left( \right) turned back into plain parentheses */
const docSummaryPlain = async (page: Page): Promise<string[]> => (await docSummary(page)).map(unfence);

const activeTag = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.tagName);

const BLOCK = 'div.math-block math-field';

const mathValue = (page: Page, selector = BLOCK): Promise<string> =>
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

// ---------- clipboard (same approach as copy.spec.ts) ----------

const CRLF = String.fromCharCode(13, 10);
type ClipWindow = { __written: string[] };

async function installClipboardMock(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as ClipWindow;
    w.__written = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (text: string): Promise<void> => {
          w.__written.push(text);
          return Promise.resolve();
        },
        readText: (): Promise<string> => Promise.resolve(w.__written.at(-1) ?? ''),
      },
    });
  });
}

const readClipboard = async (page: Page): Promise<string> =>
  (await page.evaluate(() => (window as unknown as ClipWindow).__written.at(-1) ?? '')).replaceAll(CRLF, '\n');

/** Dispatches a synthetic copy event and returns the DataTransfer's text/plain */
async function fireCopy(page: Page): Promise<string> {
  await page.waitForTimeout(150);
  const text = await page.evaluate(() => {
    let el: Element | null = document.activeElement;
    if (el && el.tagName === 'MATH-FIELD' && (el as HTMLElement).shadowRoot?.activeElement) {
      el = (el as HTMLElement).shadowRoot!.activeElement;
    }
    const dt = new DataTransfer();
    el?.dispatchEvent(new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true, composed: true }));
    return dt.getData('text/plain');
  });
  return text.replaceAll(CRLF, '\n');
}

// ---------- Render checks (the math-field's shadow DOM) ----------

/** Left x coordinates of the leaf elements in block math whose only text is `=` (DOM order = line order) */
const equalsXs = (page: Page): Promise<number[]> =>
  page
    .locator(BLOCK)
    .first()
    .evaluate((el) => {
      const root = (el as HTMLElement).shadowRoot!;
      const xs: number[] = [];
      root.querySelectorAll('[part=content] *').forEach((n) => {
        if (n.children.length === 0 && n.textContent === '=') xs.push(n.getBoundingClientRect().left);
      });
      return xs;
    });

/**
 * Left x coordinates of MathLive's placeholder box (□) elements.
 * 0.111.4 renders `\placeholder{}` as `<span class="ML__cmr">▢</span>` (U+25A2) (`.ML__placeholder` is a different kind of box).
 * Finds both.
 */
const placeholderXs = (page: Page): Promise<number[]> =>
  page
    .locator(BLOCK)
    .first()
    .evaluate((el) => {
      const root = (el as HTMLElement).shadowRoot!;
      const found = new Set<Element>();
      root.querySelectorAll('.ML__placeholder').forEach((n) => found.add(n));
      root.querySelectorAll('[part=content] *').forEach((n) => {
        if (n.children.length === 0 && (n.textContent ?? '').includes('▢')) found.add(n);
      });
      return [...found].map((n) => n.getBoundingClientRect().left);
    });

async function expectAligned(page: Page, count: number): Promise<void> {
  await expect.poll(async () => (await equalsXs(page)).length).toBe(count);
  const xs = await equalsXs(page);
  for (const x of xs) expect(Math.abs(x - xs[0]!)).toBeLessThanOrEqual(1);
}

// ---------- Shared scenario steps ----------

const ROW1 = 'v^2=v_0>^2+2as';
const ROW2 = '=0+2(9.8)(10)';
const ROW3 = '=196';
const EXPORT_3 = '\\begin{aligned} v^2 &=v_0^2+2as \\\\ &=0+2(9.8)(10) \\\\ &=196 \\end{aligned}';
const DOC_3 = '\\begin{aligned}v^2&=v_0^2+2as\\\\&=0+2(9.8)(10)\\\\&=196\\end{aligned}';

async function startBlock(page: Page): Promise<void> {
  await page.keyboard.press('Control+Shift+m');
  await expectMathMode(page);
}

/** Types the 3-line example with keys (does not press Esc) */
async function typeExample(page: Page): Promise<void> {
  await startBlock(page);
  await pressKeys(page, ROW1);
  await page.keyboard.press('Enter');
  await pressKeys(page, ROW2);
  await page.keyboard.press('Enter');
  await pressKeys(page, ROW3);
}

test.beforeEach(async ({ page }) => {
  await installClipboardMock(page);
  await page.goto('/');
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

// ---------- 3-line example ----------

test.describe('three-line example (Ctrl+Shift+M, Enter, Enter, Esc)', () => {
  test('the document holds a 3-row aligned with & right before each =', async ({ page }) => {
    await typeExample(page);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummaryPlain(page))[0]).toBe(`$$${DOC_3}$$`);
  });

  test('the = signs line up on screen while editing', async ({ page }) => {
    await typeExample(page);
    await expectAligned(page, 3);
  });

  test('the = signs line up on screen after leaving the math', async ({ page }) => {
    await typeExample(page);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expectAligned(page, 3);
  });

  test('Enter keeps focus in the math field', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    await expectMathMode(page);
    expect(strip(await mathValue(page))).toContain('\\begin{aligned}');
  });
});

// ---------- Left cell of a new line ----------

test.describe('blank cell display', () => {
  test('a new row shows no □ in its empty left cell', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    await expectAligned(page, 1);
    const alignX = (await equalsXs(page))[0]!;
    // Any placeholder box is only in the right cell (from the left edge of = onward), never in the left cell (left of =).
    for (const x of await placeholderXs(page)) expect(x).toBeGreaterThanOrEqual(alignX - 1);
  });

  test('after typing in the right cell no □ is left anywhere', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=c');
    await expectAligned(page, 2);
    expect(await placeholderXs(page)).toEqual([]);
  });

  test('other blanks (fraction slots) still show the placeholder', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=');
    await pressKeys(page, '/');
    await page.waitForTimeout(150);
    expect((await placeholderXs(page)).length).toBeGreaterThan(0);
  });
});

// ---------- Enter behavior ----------

test.describe('Enter in block math', () => {
  test('does nothing on an empty block', async ({ page }) => {
    await startBlock(page);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    await expectMathMode(page);
    expect(strip(await mathValue(page))).toBe('');
  });

  test('Ctrl+Z right after Enter restores the value before Enter', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.waitForTimeout(700);
    await page.keyboard.press('Enter');
    await expect.poll(async () => strip(await mathValue(page))).toContain('\\begin{aligned}');
    await page.keyboard.press('Control+z');
    await expect.poll(async () => strip(await mathValue(page))).toBe('a=b');
    await expectMathMode(page);
  });

  test('does not split the row when the caret is mid-row; the new row goes after it', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=bc');
    await page.keyboard.press('ArrowLeft'); // between b and c
    await page.keyboard.press('Enter');
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect
      .poll(async () => (await docSummaryPlain(page))[0])
      .toBe('$$\\begin{aligned}a&=bc\\\\&x\\end{aligned}$$');
  });

  test('in a middle row inserts the new row after that row', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=c');
    await page.keyboard.press('ArrowUp'); // row 1
    await page.keyboard.press('Enter');
    await pressKeys(page, '=d');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect
      .poll(async () => (await docSummaryPlain(page))[0])
      .toBe('$$\\begin{aligned}a&=b\\\\&=d\\\\&=c\\end{aligned}$$');
  });

  test('Enter then Esc returns to a one-line value (empty row cleaned up)', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummaryPlain(page))[0]).toBe('$$a=b$$');
  });
});

// ---------- Backspace on an empty line ----------

test.describe('Backspace on an empty row', () => {
  test('deletes the row and puts the caret at the end of the previous row', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await expect.poll(async () => strip(await mathValue(page))).toContain('\\\\');
    await page.keyboard.press('Backspace');
    await expect.poll(async () => strip(await mathValue(page))).not.toContain('\\\\');
    await expectMathMode(page);
    await pressKeys(page, 'c');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummaryPlain(page))[0]).toBe('$$a=bc$$');
  });

  test('in a 3-row value only the empty row goes and typing continues at the end of row 2', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=c');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Backspace');
    await pressKeys(page, 'd');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect
      .poll(async () => (await docSummaryPlain(page))[0])
      .toBe('$$\\begin{aligned}a&=b\\\\&=cd\\end{aligned}$$');
  });
});

// ---------- Exiting ----------

test.describe('leaving a multi-row block', () => {
  async function twoRows(page: Page): Promise<void> {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=c');
  }

  test('ArrowDown on the last row exits to the text after the block', async ({ page }) => {
    await twoRows(page);
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await page.keyboard.type('z');
    await expect
      .poll(async () => await docSummaryPlain(page))
      .toEqual(['$$\\begin{aligned}a&=b\\\\&=c\\end{aligned}$$', 'z']);
  });

  test('ArrowUp between rows stays in math, ArrowUp on the first row exits to the text before', async ({ page }) => {
    await page.keyboard.type('pre');
    await page.keyboard.press('Enter');
    await twoRows(page);
    await page.keyboard.press('ArrowUp'); // row 2 -> row 1
    await expectMathMode(page);
    await page.keyboard.press('ArrowUp'); // exit before
    await expectTextMode(page);
    await page.keyboard.type('z');
    await expect.poll(async () => (await docSummaryPlain(page))[0]).toBe('prez');
    expect((await docSummaryPlain(page))[1]).toBe('$$\\begin{aligned}a&=b\\\\&=c\\end{aligned}$$');
  });

  test('Ctrl+M exits and tidies the rows', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Control+m');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummaryPlain(page))[0]).toBe('$$a=b$$');
  });

  test('clicking elsewhere tidies the rows', async ({ page }) => {
    await page.keyboard.type('abc');
    await page.keyboard.press('Enter');
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await page.locator('#editor .ProseMirror p').first().click();
    await expectTextMode(page);
    await expect.poll(async () => (await docSummaryPlain(page))[1]).toBe('$$a=b$$');
  });
});

// ---------- = in the left cell ----------

test.describe('a relation typed in the left cell', () => {
  test('lines up on the = after leaving the math', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowLeft'); // right cell -> left cell of the new row
    await pressKeys(page, 'x=');
    await page.keyboard.press('ArrowRight'); // left cell -> right cell
    await pressKeys(page, '1');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect
      .poll(async () => (await docSummaryPlain(page))[0])
      .toBe('$$\\begin{aligned}a&=b\\\\x&=1\\end{aligned}$$');
    await expectAligned(page, 2);
  });
});

// ---------- Copy ----------

test.describe('copy of a multi-row block', () => {
  const EXPECTED_BLOCK = `$$${EXPORT_3}$$`;

  test('Ctrl+Shift+C while editing writes the pinned aligned format', async ({ page }) => {
    await typeExample(page);
    await page.keyboard.press('Control+Shift+c');
    await expect.poll(async () => unfence(await readClipboard(page))).toBe(EXPECTED_BLOCK);
  });

  test('Ctrl+Shift+C output is one line', async ({ page }) => {
    await typeExample(page);
    await page.keyboard.press('Control+Shift+c');
    await expect.poll(async () => (await readClipboard(page)).length).toBeGreaterThan(0);
    expect(await readClipboard(page)).not.toContain('\n');
  });

  test('copy event in the math field writes the same format', async ({ page }) => {
    await typeExample(page);
    expect(unfence(await fireCopy(page))).toBe(EXPECTED_BLOCK);
  });

  test('copy event after Ctrl+A in sentence mode writes the same format', async ({ page }) => {
    await typeExample(page);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.press('Control+a');
    expect(unfence(await fireCopy(page))).toBe(EXPECTED_BLOCK);
  });

  test('the copied math parses in KaTeX display mode', async ({ page }) => {
    await typeExample(page);
    await page.keyboard.press('Control+Shift+c');
    await expect.poll(async () => (await readClipboard(page)).length).toBeGreaterThan(0);
    const latex = (await readClipboard(page)).replace(/^\$\$|\$\$$/g, '');
    expect(() => katex.renderToString(latex, { throwOnError: true, displayMode: true })).not.toThrow();
  });

  test('an unfinished empty row is left out of the copy', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Control+Shift+c');
    await expect.poll(async () => await readClipboard(page)).toBe('$$a=b$$');
  });
});

// ---------- Inline regressions ----------

test.describe('inline math regression', () => {
  test('Enter in inline math still exits after the math', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x=1');
    await page.keyboard.press('Enter');
    await expectTextMode(page);
    await page.keyboard.type('z');
    await expect.poll(() => docSummary(page)).toEqual(['$x=1$z']);
  });
});

// ---------- Review regressions (caret outside the array, empty aligned, undo grouping) ----------

/** Creates the block math a=b / =c (does not press Esc) */
async function typeTwoRows(page: Page): Promise<void> {
  await startBlock(page);
  await pressKeys(page, 'a=b');
  await page.keyboard.press('Enter');
  await pressKeys(page, '=c');
}

test.describe('review regressions: caret never sits outside the aligned', () => {
  test('re-entering with ArrowUp from below and typing stays inside the last row', async ({ page }) => {
    await typeTwoRows(page);
    await page.keyboard.press('ArrowDown');
    await expectTextMode(page);
    await page.keyboard.press('ArrowUp');
    await expectMathMode(page);
    await pressKeys(page, '+d');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=e');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummary(page))[0]).toBe('$$\\begin{aligned}a&=b\\\\&=c+d\\\\&=e\\end{aligned}$$');
  });

  // C-03: End goes to the end of the caret's line (it used to go to the end of the last line, deleting c)
  test('End then Backspace deletes only the last character of the caret line', async ({ page }) => {
    await typeTwoRows(page);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('End');
    await page.keyboard.press('Backspace');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\begin{aligned}a&=\\\\&=c\\end{aligned}');
  });

  test('entering from the line above with ArrowDown and typing stays inside the first row', async ({ page }) => {
    await page.keyboard.type('top');
    await typeTwoRows(page);
    await page.keyboard.press('Escape');
    await page.locator('#editor .ProseMirror p').first().click();
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowDown');
    await expectMathMode(page);
    await pressKeys(page, 'y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\begin{aligned}ya&=b\\\\&=c\\end{aligned}');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Delete');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\begin{aligned}a&=b\\\\&=c\\end{aligned}');
  });

  test('ArrowRight at the end of the last row and ArrowLeft at the start exit the math', async ({ page }) => {
    await typeTwoRows(page);
    await page.keyboard.press('ArrowRight');
    await expectTextMode(page);
    await page.keyboard.press('ArrowLeft');
    await expectMathMode(page);
    // C-03: Home now stays on the caret's (last) line; Ctrl+Home goes to the start of the first line
    await page.keyboard.press('Control+Home');
    await page.keyboard.press('ArrowLeft');
    await expectTextMode(page);
  });

  test('ArrowUp from a new empty row moves to the end of the row above', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Backspace');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\begin{aligned}&\\\\&\\end{aligned}');
  });
});

test.describe('review regressions: empty aligned and undo', () => {
  test('an aligned left with only empty cells is not committed, so undo after deleting it brings the content back', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(500);
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(500);
    expect((await docSummary(page))[0]).toContain('x');
    await page.keyboard.press('Backspace');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['']);
    await page.keyboard.press('Control+z');
    await expect.poll(async () => (await docSummary(page))[0]).toContain('x');
  });

  test('Enter then Esc (tidied back to the same value) leaves no undo step (D-06)', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.waitForTimeout(600);
    await pressKeys(page, '+c');
    await page.waitForTimeout(600);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(600);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['$$a=b+c$$', '']);
    // Enter and the cleanup on exit cancel out and leave no history entry, so the first Ctrl+Z undoes +c
    await page.keyboard.press('Control+z');
    await expect.poll(async () => (await docSummary(page))[0]).toBe('$$a=b$$');
  });

  test('Ctrl+Enter and Alt+Enter do nothing in inline math', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'q');
    await page.keyboard.press('Control+Enter');
    await page.keyboard.press('Alt+Enter');
    await expectMathMode(page);
    expect(strip(await mathValue(page, 'span.math-inline math-field'))).toBe('q');
  });
});

// ---------- C-03: Home / End in multi-line math (test-review/convenience-plan.md §4) ----------
//
// End: end of the right cell of the caret's line. Home: start of its left cell, or of its right cell when the left one is empty.
// Ctrl+Home / Ctrl+End: start of the first line / end of the last line. Shift extends the selection to the same place when the
// selection stays within one cell. Single-line block math and inline math are unchanged.
// Detail the plan leaves open, chosen here: Ctrl+Home on a first line whose left cell is empty goes to the start of its right cell
// (the same rule as Home). Caret positions are checked by typing a character and reading the value.

/** Presses the given keys (Playwright key names) 30 ms apart */
async function pressSeq(page: Page, keys: string[]): Promise<void> {
  for (const k of keys) {
    await page.keyboard.press(k);
    await page.waitForTimeout(30);
  }
}

/** Value of the block math (whitespace removed) */
const blockValue = async (page: Page): Promise<string> => strip(await mathValue(page));

const aligned = (...rows: string[]): string => `\\begin{aligned}${rows.join('\\\\')}\\end{aligned}`;

/** Block math x=1+2 / =3 / y=4 (y typed into the left cell of line 3); the caret stays at the end of line 3 */
async function threeRows(page: Page): Promise<void> {
  await startBlock(page);
  await pressKeys(page, 'x=1+2');
  await page.keyboard.press('Enter');
  await pressKeys(page, '=3');
  await page.keyboard.press('Enter');
  await pressKeys(page, '<y>=4'); // ← to the empty left cell, y, → back to the right cell, =4
  await expect.poll(() => blockValue(page)).toBe(aligned('x&=1+2', '&=3', 'y&=4'));
}

/** Vertical middle of each line of the block math (taken from its `=`, one per line) and the field's right edge */
const lineGeometry = (page: Page): Promise<{ right: number; mids: number[] }> =>
  page
    .locator(BLOCK)
    .first()
    .evaluate((el) => {
      const mids: number[] = [];
      (el as HTMLElement).shadowRoot!.querySelectorAll('[part=content] *').forEach((n) => {
        if (n.children.length !== 0 || n.textContent !== '=') return;
        const r = n.getBoundingClientRect();
        mids.push((r.top + r.bottom) / 2);
      });
      return { right: el.getBoundingClientRect().right, mids };
    });

test.describe('C-03: Home / End in multi-line block math', () => {
  test('End goes to the end of the right cell of the caret line, not of the last line', async ({ page }) => {
    await threeRows(page);
    await pressSeq(page, ['ArrowUp', 'ArrowUp']); // line 1
    await page.keyboard.press('End');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=1+2Z', '&=3', 'y&=4'));
  });

  test('End from inside a fraction goes to the end of the caret line (after the fraction)', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'x=1');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=0');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=5');
    await page.keyboard.press('ArrowUp'); // end of line 2 (=0 and =5 are equally wide)
    await pressKeys(page, '+3/4'); // the caret is in the denominator
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=1', '&=0+\\frac34', '&=5'));
    await page.keyboard.press('End');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=1', '&=0+\\frac34Z', '&=5'));
  });

  test('Home on a line whose left cell is empty goes to the start of its right cell', async ({ page }) => {
    await threeRows(page);
    await page.keyboard.press('ArrowUp'); // end of line 2
    await page.keyboard.press('Home');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=1+2', '&Z=3', 'y&=4'));
  });

  test('Home on a line with a left cell goes to the start of that left cell', async ({ page }) => {
    await threeRows(page);
    await page.keyboard.press('Home');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=1+2', '&=3', 'Zy&=4'));
  });

  test('Ctrl+Home goes to the start of the first line', async ({ page }) => {
    await threeRows(page);
    await page.keyboard.press('Control+Home');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe(aligned('Zx&=1+2', '&=3', 'y&=4'));
  });

  test('Ctrl+Home on a first line whose left cell is empty goes to the start of its right cell (as Home)', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a+b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=c');
    await expect.poll(() => blockValue(page)).toBe(aligned('&a+b', '&=c'));
    await page.keyboard.press('Control+Home');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe(aligned('&Za+b', '&=c'));
  });

  test('Ctrl+End goes to the end of the last line', async ({ page }) => {
    await threeRows(page);
    await pressSeq(page, ['ArrowUp', 'ArrowUp']); // line 1
    await page.keyboard.press('Control+End');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=1+2', '&=3', 'y&=4Z'));
  });

  test('Shift+End inside one cell selects to the end of that cell, and typing replaces the selection', async ({ page }) => {
    await threeRows(page);
    await pressSeq(page, ['ArrowUp', 'ArrowUp']); // line 1
    await page.keyboard.press('Home'); // start of line 1 (its left cell), the same before and after C-03
    await page.waitForTimeout(100);
    await pressKeys(page, '>>>>'); // after x, start of the right cell, after =, after 1
    await page.keyboard.press('Shift+End');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=1Z', '&=3', 'y&=4'));
  });

  test('Shift+Home in the right cell of a line whose left cell is empty selects to the start of that cell', async ({ page }) => {
    await threeRows(page);
    await page.keyboard.press('ArrowUp'); // end of line 2
    await page.keyboard.press('Shift+Home');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=1+2', '&Z', 'y&=4'));
  });

  test('a click just inside the right edge of the field, beside the array, goes to the end of the line at that height', async ({
    page,
  }) => {
    // The field is as wide as the array plus its 1 px padding: x = right edge - 0.5 is outside the array (MathLive puts the caret
    // after the array there, and today it ends up at the end of the last line)
    await threeRows(page);
    for (const [line, expected] of [
      [0, aligned('x&=1+2C', '&=3', 'y&=4')],
      [1, aligned('x&=1+2', '&=3C', 'y&=4')],
    ] as const) {
      const { right, mids } = await lineGeometry(page);
      expect(mids).toHaveLength(3);
      await page.mouse.click(right - 0.5, mids[line]!);
      await page.waitForTimeout(150);
      await expectMathMode(page);
      await pressKeys(page, 'C');
      await expect.poll(() => blockValue(page)).toBe(expected);
      await page.keyboard.press('Backspace');
      await expect.poll(() => blockValue(page)).toBe(aligned('x&=1+2', '&=3', 'y&=4'));
    }
  });

  test('guard: in single-line block math Home / End still go to the start / end of the whole formula', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a+1/2'); // the caret is in the denominator
    await expect.poll(() => blockValue(page)).toBe('a+\\frac12');
    await page.keyboard.press('End');
    await pressKeys(page, 'Z');
    await expect.poll(() => blockValue(page)).toBe('a+\\frac12Z');
    await page.keyboard.press('Home');
    await pressKeys(page, 'W');
    await expect.poll(() => blockValue(page)).toBe('Wa+\\frac12Z');
  });

  test('guard: in inline math Home / End still go to the start / end of the whole formula', async ({ page }) => {
    const INLINE = 'span.math-inline math-field';
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x/y'); // the caret is in the denominator
    await page.keyboard.press('End');
    await pressKeys(page, 'Z');
    await expect.poll(async () => strip(await mathValue(page, INLINE))).toBe('\\frac{x}{y}Z');
    await page.keyboard.press('Home');
    await pressKeys(page, 'W');
    await expect.poll(async () => strip(await mathValue(page, INLINE))).toBe('W\\frac{x}{y}Z');
  });
});

// ---------- C-03 review follow-up: a click beside block math ----------
//
// The block field is display:inline-block, centred and as wide as its content, so the blank space a user clicks beside a formula is
// the block node (div.math-block), outside the field. Decided behaviour:
// - A primary click in that blank space, from text mode or with the math focused, enters the math. Multi-line: the line whose
//   vertical extent holds the click's y; right of the field → end of that line (end of its right cell); left → start of that line
//   (start of its left cell, or of its right cell when the left one is empty). Single-line: right → end of the formula, left → start.
// - Inside the field box, beside a shorter line (x beyond the right end of that line's content), the caret goes to the end of that
//   line, not to another line.
// - A click that only places the caret adds no undo step.
// Line positions are measured on screen (the `=` of each line); clicks go to the middle of a line, BESIDE px from the field.

/** Horizontal distance of a click in the blank space beside the field (px) */
const BESIDE = 50;

/** Stored LaTeX of the (first) block math in the document (whitespace removed) */
async function storedBlock(page: Page): Promise<string> {
  const block = ((await getDoc(page)).content ?? []).find((n) => n.type === 'mathBlock');
  return strip(block?.attrs?.latex ?? '');
}

type Box = { left: number; top: number; right: number; bottom: number };

/**
 * Screen layout of the (first) block math: the field's box, and per line (DOM order, one `=` per line) the vertical middle of its `=`
 * and the right edge of its content (the rightmost glyph whose middle lies within that `=`'s height)
 */
const blockLayout = (page: Page): Promise<{ field: Box; lines: Array<{ mid: number; right: number }> }> =>
  page
    .locator(BLOCK)
    .first()
    .evaluate((el) => {
      const box = (r: DOMRect): Box => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
      const glyphs: DOMRect[] = [];
      const equals: DOMRect[] = [];
      (el as HTMLElement).shadowRoot!.querySelectorAll('[part=content] *').forEach((n) => {
        if (n.children.length !== 0) return;
        const text = (n.textContent ?? '').replace(/[\s\u200b]/g, '');
        if (!text) return;
        const r = n.getBoundingClientRect();
        glyphs.push(r);
        if (text === '=') equals.push(r);
      });
      const lines = equals.map((eq) => {
        const onLine = glyphs.filter((g) => (g.top + g.bottom) / 2 >= eq.top && (g.top + g.bottom) / 2 <= eq.bottom);
        return { mid: (eq.top + eq.bottom) / 2, right: Math.max(...onLine.map((g) => g.right)) };
      });
      return { field: box(el.getBoundingClientRect()), lines };
    });

/** Clicks (x, y) after checking that the point is in the blank space of the block node itself, not on the field */
async function clickBesideField(page: Page, x: number, y: number): Promise<void> {
  const onBlockNode = await page.evaluate(
    ([px, py]) => document.elementFromPoint(px, py)?.classList.contains('math-block') ?? false,
    [x, y] as const,
  );
  expect(onBlockNode, `(${x}, ${y}) must be on the block node beside the field`).toBe(true);
  await page.mouse.click(x, y);
  await page.waitForTimeout(150);
}

const UNEVEN = aligned('x&=1+2+3+4+5', 'y&=5', '&=7');

/** Block math with lines of different lengths: x=1+2+3+4+5 / y=5 (y in the left cell) / =7; the caret stays at the end of line 3 */
async function unevenRows(page: Page): Promise<void> {
  await startBlock(page);
  await pressKeys(page, 'x=1+2+3+4+5');
  await page.keyboard.press('Enter');
  await pressKeys(page, '<y>=5');
  await page.keyboard.press('Enter');
  await pressKeys(page, '=7');
  await expect.poll(() => blockValue(page)).toBe(UNEVEN);
}

/** Leaves the math with Esc and types ab in the paragraph after it (text mode, the math not focused) */
async function toTextAfter(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await expectTextMode(page);
  await page.keyboard.type('ab');
  await expect.poll(async () => (await docSummary(page))[1]).toBe('ab');
}

test.describe('C-03: a click in the blank space beside block math', () => {
  for (const from of ['with the math focused', 'from text mode'] as const) {
    test(`${from}, a click right of the field at line 2's height goes to the end of line 2`, async ({ page }) => {
      await unevenRows(page);
      if (from === 'from text mode') await toTextAfter(page);
      const { field, lines } = await blockLayout(page);
      expect(lines).toHaveLength(3);
      await clickBesideField(page, field.right + BESIDE, lines[1]!.mid);
      await expectMathMode(page);
      await pressKeys(page, 'C');
      await expect.poll(() => storedBlock(page)).toBe(aligned('x&=1+2+3+4+5', 'y&=5C', '&=7'));
      if (from === 'from text mode') expect((await docSummary(page))[1]).toBe('ab');
    });

    test(`${from}, a click left of the field at line 2's height goes to the start of line 2 (its left cell)`, async ({ page }) => {
      await unevenRows(page);
      if (from === 'from text mode') await toTextAfter(page);
      const { field, lines } = await blockLayout(page);
      expect(lines).toHaveLength(3);
      await clickBesideField(page, field.left - BESIDE, lines[1]!.mid);
      await expectMathMode(page);
      await pressKeys(page, 'C');
      await expect.poll(() => storedBlock(page)).toBe(aligned('x&=1+2+3+4+5', 'Cy&=5', '&=7'));
      if (from === 'from text mode') expect((await docSummary(page))[1]).toBe('ab');
    });
  }

  test("with the math focused, a click right of the field at line 1's height goes to the end of line 1", async ({ page }) => {
    await unevenRows(page);
    const { field, lines } = await blockLayout(page);
    await clickBesideField(page, field.right + BESIDE, lines[0]!.mid);
    await expectMathMode(page);
    await pressKeys(page, 'C');
    await expect.poll(() => storedBlock(page)).toBe(aligned('x&=1+2+3+4+5C', 'y&=5', '&=7'));
  });

  test('from text mode, a click left of the field at the height of a line whose left cell is empty goes to the start of its right cell', async ({
    page,
  }) => {
    await unevenRows(page);
    await toTextAfter(page);
    const { field, lines } = await blockLayout(page);
    await clickBesideField(page, field.left - BESIDE, lines[2]!.mid);
    await expectMathMode(page);
    await pressKeys(page, 'C');
    await expect.poll(() => storedBlock(page)).toBe(aligned('x&=1+2+3+4+5', 'y&=5', '&C=7'));
  });

  test('a click inside the field box beside a shorter line (right of its end) goes to the end of that line, not to another line', async ({
    page,
  }) => {
    await unevenRows(page);
    const first = await blockLayout(page);
    // A few px inside the field's right edge, and half-way between the end of line 2 and that edge: both are right of the end of
    // line 2 and straight below the longer line 1's content
    for (const x of [first.field.right - 4, (first.lines[1]!.right + first.field.right) / 2]) {
      const { field, lines } = await blockLayout(page);
      expect(x).toBeLessThan(field.right);
      expect(x).toBeGreaterThan(lines[1]!.right + 10);
      await page.mouse.click(x, lines[1]!.mid);
      await page.waitForTimeout(150);
      await expectMathMode(page);
      await pressKeys(page, 'C');
      await expect.poll(() => storedBlock(page), `click at x=${x}`).toBe(aligned('x&=1+2+3+4+5', 'y&=5C', '&=7'));
      await page.keyboard.press('Backspace');
      await expect.poll(() => storedBlock(page)).toBe(UNEVEN);
    }
  });

  test('single-line block math: from text mode, a click right of the field goes to the end of the formula', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'x=1');
    await toTextAfter(page);
    const { field } = await blockLayout(page);
    await clickBesideField(page, field.right + BESIDE, (field.top + field.bottom) / 2);
    await expectMathMode(page);
    await pressKeys(page, 'C');
    await expect.poll(() => storedBlock(page)).toBe('x=1C');
    expect((await docSummary(page))[1]).toBe('ab');
  });

  test('single-line block math: from text mode, a click left of the field goes to the start of the formula', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'x=1');
    await toTextAfter(page);
    const { field } = await blockLayout(page);
    await clickBesideField(page, field.left - BESIDE, (field.top + field.bottom) / 2);
    await expectMathMode(page);
    await pressKeys(page, 'C');
    await expect.poll(() => storedBlock(page)).toBe('Cx=1');
    expect((await docSummary(page))[1]).toBe('ab');
  });

  test('from text mode, a click beside the block adds no undo step: the next Ctrl+Z undoes the typing before it', async ({ page }) => {
    await unevenRows(page);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.waitForTimeout(700); // prosemirror-history starts a new group after 500 ms
    await page.keyboard.type('ab');
    await page.waitForTimeout(700);
    await expect.poll(() => docSummary(page)).toEqual([`$$${UNEVEN}$$`, 'ab']);
    const { field, lines } = await blockLayout(page);
    await clickBesideField(page, field.right + BESIDE, lines[1]!.mid);
    await expectMathMode(page);
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual([`$$${UNEVEN}$$`, '']);
  });

  test('with the math focused, a click beside the block adds no undo step: the next Ctrl+Z undoes the last edit in the math', async ({
    page,
  }) => {
    await unevenRows(page);
    await page.waitForTimeout(700);
    await pressKeys(page, '+8'); // the last edit, in its own undo group
    await expect.poll(() => storedBlock(page)).toBe(aligned('x&=1+2+3+4+5', 'y&=5', '&=7+8'));
    await page.waitForTimeout(700);
    const { field, lines } = await blockLayout(page);
    await clickBesideField(page, field.right + BESIDE, lines[0]!.mid);
    await expectMathMode(page);
    await page.keyboard.press('Control+z');
    await expect.poll(() => storedBlock(page)).toBe(UNEVEN);
  });
});

// ---------- C-04: Backspace at the start of a cell (test-review/convenience-plan.md §5) ----------
//
// With no selection, in multi-line math: at the start of the right cell with a non-empty left cell, Backspace deletes the last element
// of the left cell. At the start of a line's content (its left cell, or its right cell when the left one is empty), not on the first
// line, the line is appended to the line above and removed, the caret goes to the joint, and the merged line is realigned at its first
// top-level relation; one Ctrl+Z undoes the merge. On the first line nothing happens. An empty line is deleted as before (see
// "Backspace on an empty row" above). This replaces the Phase 3 rule "Backspace at the start of a cell on a line with content does
// nothing (lines are not merged)" (spec §3.3), which no test asserted.
// Detail the plan leaves open, chosen here: the caret in the empty left cell of a line (reached with ← from the start of its right
// cell, the same place on screen) also merges.

/** Block math a=b / +c / =d typed so that the caret ends at the end of line 2 (+c goes in the right cell: no relation) */
async function rowsWithPlusC(page: Page): Promise<void> {
  await startBlock(page);
  await pressKeys(page, 'a=b');
  await page.keyboard.press('Enter');
  await pressKeys(page, '=d');
  await page.keyboard.press('ArrowUp'); // line 1; Enter adds the new line after it
  await page.keyboard.press('Enter');
  await pressKeys(page, '+c');
  await expect.poll(() => blockValue(page)).toBe(aligned('a&=b', '&+c', '&=d'));
}

test.describe('C-04: Backspace at the start of a cell in multi-line math', () => {
  test('at the start of the right cell with a non-empty left cell, deletes the last character of the left cell', async ({
    page,
  }) => {
    await startBlock(page);
    await pressKeys(page, 'ab=1');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=2');
    await page.keyboard.press('ArrowUp'); // line 1
    await page.keyboard.press('Home'); // start of line 1 (its left cell), the same before and after C-03
    await page.waitForTimeout(100);
    await pressKeys(page, '>>>'); // after a, after b, start of the right cell
    await page.keyboard.press('Backspace');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=1', '&=2'));
    await expectMathMode(page);
    // The caret stays between a and =: whichever cell holds Q, the line reads aQ=1
    await pressKeys(page, 'Q');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummaryPlain(page))[0]).toBe(`$$${aligned('aQ&=1', '&=2')}$$`);
  });

  test('on a lower line, the start of the right cell with a non-empty left cell deletes in the left cell (no merge)', async ({
    page,
  }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '<y>=2'); // y in the left cell, =2 in the right cell
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=b', 'y&=2'));
    await pressKeys(page, '<<'); // after =, start of the right cell
    await page.keyboard.press('Backspace');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=b', '&=2'));
    await expectMathMode(page);
  });

  test('the deletion in the left cell is kept when Esc follows right away (y deleted, line 2 becomes &=2)', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '<y>=2'); // y in the left cell, =2 in the right cell
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=b', 'y&=2'));
    await pressKeys(page, '<<'); // after =, start of the right cell
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Escape'); // right away, before MathLive's late input event
    await expectTextMode(page);
    const expected = `$$${aligned('a&=b', '&=2')}$$`;
    await expect.poll(async () => (await docSummaryPlain(page))[0]).toBe(expected);
    // Nothing arriving late (MathLive's input event) puts y back
    await page.waitForTimeout(300);
    expect((await docSummaryPlain(page))[0]).toBe(expected);
    expect(await blockValue(page)).toBe(aligned('a&=b', '&=2'));
  });

  test('repeated Backspace empties the left cell, then does nothing at the start of the first line', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'ab=1');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=2');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Home');
    await page.waitForTimeout(100);
    await pressKeys(page, '>>>');
    await pressSeq(page, ['Backspace', 'Backspace', 'Backspace']);
    await expect.poll(() => blockValue(page)).toBe(aligned('&=1', '&=2'));
    await page.waitForTimeout(200);
    expect(await blockValue(page)).toBe(aligned('&=1', '&=2'));
    await expectMathMode(page);
    await pressKeys(page, 'Q');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummaryPlain(page))[0]).toBe(`$$${aligned('Q&=1', '&=2')}$$`);
  });

  test('at the start of a line whose left cell is empty, the line is appended to the line above, caret at the joint', async ({
    page,
  }) => {
    await rowsWithPlusC(page);
    await pressKeys(page, '<<'); // after +, start of the right cell
    await page.keyboard.press('Backspace');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=b+c', '&=d'));
    await expectMathMode(page);
    await pressKeys(page, 'Q');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=bQ+c', '&=d'));
  });

  test('at the start of a line with a left cell, the merged line is realigned at its first relation (a&=by=2)', async ({
    page,
  }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=3');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await pressKeys(page, '<y>=2');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=b', 'y&=2', '&=3'));
    await pressKeys(page, '<<<<'); // after =, start of the right cell, after y, start of the left cell
    await page.keyboard.press('Backspace');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=by=2', '&=3'));
    await pressKeys(page, 'Q');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=bQy=2', '&=3'));
  });

  test('a merge realigns a line above that had no relation (a+b then =c gives a+b&=c)', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a+b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=d');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=c');
    await expect.poll(() => blockValue(page)).toBe(aligned('&a+b', '&=c', '&=d'));
    await pressKeys(page, '<<');
    await page.keyboard.press('Backspace');
    await expect.poll(() => blockValue(page)).toBe(aligned('a+b&=c', '&=d'));
    // The joint is between b and =: whichever cell holds Q, the line reads a+bQ=c
    await pressKeys(page, 'Q');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummaryPlain(page))[0]).toBe(`$$${aligned('a+bQ&=c', '&=d')}$$`);
  });

  test('the caret in the empty left cell of a line (reached with ←) also merges the line into the one above', async ({ page }) => {
    await rowsWithPlusC(page);
    await pressKeys(page, '<<<'); // after +, start of the right cell, the empty left cell
    await page.keyboard.press('Backspace');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=b+c', '&=d'));
    await pressKeys(page, 'Q');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=bQ+c', '&=d'));
  });

  test('one Ctrl+Z after a merge restores both lines', async ({ page }) => {
    await rowsWithPlusC(page);
    await page.waitForTimeout(700);
    await pressKeys(page, '<<');
    await page.keyboard.press('Backspace');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=b+c', '&=d'));
    await page.keyboard.press('Control+z');
    await expect.poll(() => blockValue(page)).toBe(aligned('a&=b', '&+c', '&=d'));
    await expectMathMode(page);
    expect((await docSummaryPlain(page))[0]).toBe(`$$${aligned('a&=b', '&+c', '&=d')}$$`);
  });

  test('a merge keeps a command apart from a letter that follows it (\\alpha b, not \\alphab)', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'x=alpha');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=d');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await pressKeys(page, 'b');
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=\\alpha', '&b', '&=d'));
    await pressKeys(page, '<'); // start of the right cell
    await page.keyboard.press('Backspace');
    await expect.poll(() => blockValue(page)).toBe(aligned('x&=\\alphab', '&=d'));
    expect(await mathValue(page)).toMatch(/\\alpha\s+b/);
  });

  test('guard: Backspace at the start of the first line does nothing', async ({ page }) => {
    await typeTwoRows(page);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Home');
    await page.waitForTimeout(100);
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(200);
    expect(await blockValue(page)).toBe(aligned('a&=b', '&=c'));
    await expectMathMode(page);
    await pressKeys(page, 'Q');
    await expect.poll(() => blockValue(page)).toBe(aligned('Qa&=b', '&=c'));
  });

  test('guard: Backspace at the start of the right cell of a first line whose left cell is empty does nothing', async ({
    page,
  }) => {
    await startBlock(page);
    await pressKeys(page, 'a+b');
    await page.keyboard.press('Enter');
    await pressKeys(page, '=c');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Home');
    await page.waitForTimeout(100);
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(200);
    expect(await blockValue(page)).toBe(aligned('&a+b', '&=c'));
    await expectMathMode(page);
    await pressKeys(page, 'Q');
    await expect.poll(() => blockValue(page)).toBe(aligned('&Qa+b', '&=c'));
  });
});
