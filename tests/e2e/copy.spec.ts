import { expect, test, type Page } from '@playwright/test';
import katex from 'katex';

// ---------- helpers (only the ones needed, copied from math-mode.spec.ts) ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

/** Real key presses, one character at a time (keyboard.type / insertText bypass MathLive inline shortcuts) */
async function pressKeys(page: Page, keys: string): Promise<void> {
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

const activeTag = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.tagName);

const mathValue = (page: Page, selector = 'math-field'): Promise<string> =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => (el as unknown as { value: string }).value);

const modeCell =(page: Page) => page.locator('[data-status="mode"]');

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

// ---------- helpers for this file only ----------

const CRLF = String.fromCharCode(13, 10);

type ClipWindow = { __written: string[]; __calls: number; __failWrite?: boolean };

/**
 * Swaps in a stub for navigator.clipboard.writeText (used by Ctrl+Shift+C): records each string in window.__written and resolves.
 * Leaves the system clipboard alone (the user's real clipboard is not overwritten, and concurrent runs do not interfere).
 * Rejects when window.__failWrite is true. window.__calls counts every call, failed ones included.
 */
async function installClipboardMock(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as ClipWindow;
    w.__written = [];
    w.__calls = 0;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (text: string): Promise<void> => {
          w.__calls += 1;
          if (w.__failWrite) return Promise.reject(new Error('NotAllowedError'));
          w.__written.push(text);
          return Promise.resolve();
        },
        readText: (): Promise<string> => Promise.resolve(w.__written.at(-1) ?? ''),
      },
    });
  });
}

/** The last string written with writeText so far (empty string if none) */
const readClipboard = async (page: Page): Promise<string> =>
  (await page.evaluate(() => (window as unknown as ClipWindow).__written.at(-1) ?? '')).replaceAll(CRLF, '\n');

const writeCount = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as ClipWindow).__written.length);

/** How many times writeText was called (successful or not) */
const writeCalls = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as ClipWindow).__calls);

// Chrome handles Ctrl+C/X/V on the browser side, so automated key presses fire no copy/cut/paste events.
// Hence a synthetic ClipboardEvent. The system clipboard is left alone; the DataTransfer goes to window.__lastClipboard.
// Real Ctrl+C/X/V is left to the user's manual check.
let copied = '';
let copiedTypes: string[] = [];

/**
 * Selects a range of document positions (the first paragraph starts at 1). After the Home key the native selection sometimes
 * does not reach the PM state (automation environment), so this uses an editor command instead of Shift+arrow keys.
 */
async function selectRange(page: Page, from: number, to: number): Promise<void> {
  await page.evaluate(
    ([f, t]) =>
      (
        window as unknown as {
          __simplelatex: { editor: { chain(): { focus(): { setTextSelection(r: { from: number; to: number }): { run(): void } } } } };
        }
      ).__simplelatex.editor
        .chain()
        .focus()
        .setTextSelection({ from: f!, to: t! })
        .run(),
    [from, to],
  );
  await page.waitForTimeout(50);
}

async function fireClipboard(page: Page, type: 'copy' | 'cut'): Promise<void> {
  await page.waitForTimeout(150); // time for selectionchange to reach PM
  const r = await page.evaluate((t) => {
    let el: Element | null = document.activeElement;
    if (el && el.tagName === 'MATH-FIELD' && (el as HTMLElement).shadowRoot?.activeElement) {
      el = (el as HTMLElement).shadowRoot!.activeElement;
    }
    const dt = new DataTransfer();
    (window as unknown as { __lastClipboard: DataTransfer }).__lastClipboard = dt;
    el?.dispatchEvent(new ClipboardEvent(t, { clipboardData: dt, bubbles: true, cancelable: true, composed: true }));
    return { text: dt.getData('text/plain'), types: [...dt.types] };
  }, type);
  copied = r.text.replaceAll(CRLF, '\n');
  copiedTypes = r.types;
}
const copy = (page: Page): Promise<void> => fireClipboard(page, 'copy');
const cut = (page: Page): Promise<void> => fireClipboard(page, 'cut');
async function paste(page: Page): Promise<void> {
  await page.evaluate(() => {
    const dt = (window as unknown as { __lastClipboard: DataTransfer }).__lastClipboard;
    document.activeElement?.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true, composed: true }),
    );
  });
}
const getCopied = async (): Promise<string> => copied;
async function expectCopied(expected: string): Promise<void> {
  expect(copied).toBe(expected);
}

/** Waits until the clipboard equals expected, then returns (copying can finish asynchronously after the key is handled) */
async function expectClipboard(page: Page, expected: string): Promise<void> {
  await expect.poll(() => readClipboard(page)).toBe(expected);
}

/** The clipboard value once it is no longer empty (for comparisons that ignore whitespace differences) */
async function clipboardStripped(page: Page): Promise<string> {
  await expect.poll(() => readClipboard(page)).not.toBe('');
  return strip(await readClipboard(page));
}

/**
 * C-06: the copy-all that was just triggered did nothing visible. Waits long enough for the notice of a copy (shown right after
 * writeText resolves, kept 2 s) to have appeared, then checks once: writeText was not called again (`callsBefore` calls so far),
 * and the mode cell holds only its normal text (`modeText`, no ` · notice`).
 */
async function expectNoCopyAll(page: Page, modeText: '문장 모드' | '수식 모드', callsBefore = 0): Promise<void> {
  await page.waitForTimeout(500);
  expect(await writeCalls(page)).toBe(callsBefore);
  expect(await page.locator('[data-status="mode"] .notice').count()).toBe(0);
  expect((await modeCell(page).innerText()).trim()).toBe(modeText);
}

/** The latex, with its `$…$` / `$$…$$` wrapper removed, parses in KaTeX without errors */
function expectParses(clip: string): void {
  const latex = clip.replace(/^\$\$?/, '').replace(/\$\$?$/, '');
  expect(() => katex.renderToString(latex, { throwOnError: true })).not.toThrow();
}

function mathNodes(node: PMNode): PMNode[] {
  const out: PMNode[] = [];
  const walk = (n: PMNode): void => {
    if (n.type === 'mathInline' || n.type === 'mathBlock') out.push(n);
    (n.content ?? []).forEach(walk);
  };
  walk(node);
  return out;
}

async function downloadWithCtrlS(page: Page): Promise<{ name: string; content: string }> {
  const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Control+s')]);
  const stream = await download.createReadStream();
  const chunks: Uint8Array[] = [];
  for await (const chunk of stream as AsyncIterable<Uint8Array>) chunks.push(chunk);
  const bytes = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.length;
  }
  return { name: download.suggestedFilename(), content: new TextDecoder('utf-8').decode(bytes) };
}

test.beforeEach(async ({ page }) => {
  copied = '';
  copiedTypes = [];
  await installClipboardMock(page);
  await page.goto('/');
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

// ---------- Ctrl+C on a partial selection on the text side ----------

test.describe('Ctrl+C with a partial selection in sentence mode', () => {
  // Document: "hello " + math x+y + " end"
  async function setup(page: Page): Promise<void> {
    await page.keyboard.type('hello ');
    await makeInline(page, 'x+y');
    await page.keyboard.type(' end');
    await expect.poll(() => docSummary(page)).toEqual(['hello $x+y$ end']);
  }

  test('text plus the following inline math copies as text with $...$', async ({ page }) => {
    await setup(page);
    await selectRange(page, 1, 8); // "hello " + math
    await copy(page);
    await expectCopied('hello $x+y$');
  });

  test('a selection that starts mid-text copies only the covered part', async ({ page }) => {
    await setup(page);
    await selectRange(page, 3, 8); // "llo " + math
    await copy(page);
    await expectCopied('llo $x+y$');
  });

  test('a selection of text only copies plain text', async ({ page }) => {
    await setup(page);
    await selectRange(page, 1, 4); // "hel"
    await copy(page);
    await expectCopied('hel');
  });

  test('a selection that holds only one inline math copies as one $...$', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+y');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await selectRange(page, 1, 2);
    await copy(page);
    await expectCopied('$x+y$');
  });

  test('does not write text/html to the clipboard', async ({ page }) => {
    await setup(page);
    await selectRange(page, 1, 8);
    await copy(page);
    await expectCopied('hello $x+y$');
    expect(copiedTypes).toContain('text/plain');
    expect(copiedTypes).not.toContain('text/html');
  });
});

// ---------- Ctrl+C on select all / copy all with Ctrl+Shift+C ----------

test.describe('whole note copy', () => {
  // Document: a paragraph "a " ending with inline math x+y, then block math x, then an empty paragraph
  async function buildDoc(page: Page): Promise<void> {
    await page.keyboard.type('a ');
    await makeInline(page, 'x+y');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['a $x+y$', '$$x$$', '']);
  }

  const EXPECTED = 'a $x+y$\n\n$$x$$';

  test('Ctrl+A then Ctrl+C copies the whole note', async ({ page }) => {
    await buildDoc(page);
    await page.keyboard.press('Control+a');
    await copy(page);
    await expectCopied(EXPECTED);
  });

  test('Ctrl+Shift+C in sentence mode copies the whole note and says so', async ({ page }) => {
    await buildDoc(page);
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, EXPECTED);
    await expect(modeCell(page)).toContainText('전체를 LaTeX로 복사했습니다');
  });

  test('Ctrl+Shift+C works while a math field has focus and includes its latest value', async ({ page }) => {
    await page.keyboard.type('a ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+y');
    // Right away, without Esc: a value not yet applied to the document must not be left out
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, 'a $x+y$');
    await expect(modeCell(page)).toContainText('전체를 LaTeX로 복사했습니다');
  });

  test('copy result has no trailing newline and empty paragraphs are omitted', async ({ page }) => {
    await buildDoc(page);
    await page.keyboard.press('Control+Shift+c');
    await expect.poll(() => readClipboard(page)).toBe(EXPECTED);
    expect((await readClipboard(page)).endsWith('\n')).toBe(false);
  });

  // C-06 (convenience-plan §6) replaced the old expectation "writes an empty string": an empty note leaves the clipboard alone.
  // More cases in the C-06 describe at the end of this file.
  test('C-06 Ctrl+Shift+C on a fresh empty note does not call writeText and shows no notice', async ({ page }) => {
    await page.keyboard.press('Control+Shift+c');
    await expectNoCopyAll(page, '문장 모드');
  });

  test('Ctrl+Shift+C shows a failure notice when writeText rejects', async ({ page }) => {
    await buildDoc(page);
    await page.evaluate(() => {
      (window as unknown as ClipWindow).__failWrite = true;
    });
    await page.keyboard.press('Control+Shift+c');
    await expect(modeCell(page)).toContainText('복사하지 못했습니다');
    await expect(modeCell(page)).not.toContainText('전체를 LaTeX로 복사했습니다');
    expect(await writeCount(page)).toBe(0);
  });
});

// ---------- Escaping $ in body text ----------

test.describe('dollar sign escape', () => {
  test('$ in text is copied as \\$ (selection copy)', async ({ page }) => {
    await page.keyboard.type('cost $5 or $6');
    await page.keyboard.press('Control+a');
    await copy(page);
    await expectCopied('cost \\$5 or \\$6');
  });

  test('$ in text is copied as \\$ (whole copy) next to math', async ({ page }) => {
    await page.keyboard.type('price $5 ');
    await makeInline(page, 'x');
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, 'price \\$5 $x$');
  });
});

// ---------- Ctrl+C inside math ----------

test.describe('Ctrl+C inside a math field (no selection = whole field)', () => {
  test('inline math copies as $...$', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+y');
    await copy(page);
    await expectCopied('$x+y$');
  });

  test('inline fraction copies as $\\frac{..}{..}$', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x/y');
    await copy(page);
    const clip = await strip(copied);
    expect(clip).toBe('$\\frac{x}{y}$');
  });

  test('block math copies as $$...$$', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x/y');
    await copy(page);
    const clip = await strip(copied);
    expect(clip).toBe('$$\\frac{x}{y}$$');
  });

  test('the copied unit is normalized: 3mm -> \\mathrm{mm}', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, '3mm');
    await copy(page);
    const clip = await strip(copied);
    expect(clip).toBe('$3\\mathrm{mm}$');
    expect(clip).not.toContain('operatorname');
    expectParses(clip);
  });

  test('the whole note copy also normalizes a unit', async ({ page }) => {
    await page.keyboard.type('d = ');
    await makeInline(page, '3mm');
    await page.keyboard.press('Control+Shift+c');
    const clip = await clipboardStripped(page);
    expect(clip).toBe('d=$3\\mathrm{mm}$');
  });

  // Typing after a function makes MathLive re-serialize it as \operatorname{\mathrm{sech}} (measured 2026-12-17):
  // the function name keeps \operatorname on export (§5 I), the unit becomes \mathrm
  test('a function name keeps \\operatorname after more is typed: sechx+3mm', async ({ page }) => {
    await makeInline(page, 'sechx+3mm');
    await page.keyboard.press('Control+Shift+c');
    expect(await clipboardStripped(page)).toBe('$\\operatorname{sech}x+3\\mathrm{mm}$');
    await page.keyboard.press('ArrowLeft');
    await expectMathMode(page);
    await copy(page);
    expect(await strip(copied)).toBe('$\\operatorname{sech}x+3\\mathrm{mm}$');
  });
});

// ---------- Partly filled math ----------

test.describe('partially filled math', () => {
  /** Makes a fraction with `/`, fills only a into the numerator, then exits the math */
  async function makeHalfFilledFraction(page: Page): Promise<void> {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, '/');
    await pressKeys(page, 'a');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
  }

  test('selection copy has no \\placeholder and parses in KaTeX', async ({ page }) => {
    await makeHalfFilledFraction(page);
    await page.keyboard.press('Control+a');
    await copy(page);
    const clip = await strip(copied);
    expect(clip).not.toContain('placeholder');
    expect(clip).toBe('$\\frac{a}{}$');
    expectParses(clip);
  });

  test('whole copy has no \\placeholder and parses in KaTeX', async ({ page }) => {
    await makeHalfFilledFraction(page);
    await page.keyboard.press('Control+Shift+c');
    const clip = await clipboardStripped(page);
    expect(clip).not.toContain('placeholder');
    expectParses(clip);
  });

  test('Ctrl+C inside the half-filled math has no \\placeholder and parses in KaTeX', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, '/');
    await pressKeys(page, 'a');
    await copy(page);
    const clip = await strip(copied);
    expect(clip).not.toContain('placeholder');
    expectParses(clip);
  });

  test('a fraction with both slots blank is copied as frac with empty groups', async ({ page }) => {
    await page.keyboard.type('hi ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, '/');
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, 'hi $\\frac{}{}$');
    expectParses((await readClipboard(page)).slice(3));
  });

  test('a fully valid copy shows no unknown-command warning', async ({ page }) => {
    await makeHalfFilledFraction(page);
    await page.keyboard.press('Control+Shift+c');
    await expect(modeCell(page)).toContainText('전체를 LaTeX로 복사했습니다');
    await expect(modeCell(page)).not.toContainText('알 수 없는 명령');
  });
});

// ---------- Ctrl+S ----------

test.describe('Ctrl+S downloads a .md file', () => {
  test('has the note title as file name and the note content ending with one newline', async ({ page }) => {
    await page.keyboard.type('a ');
    await makeInline(page, 'x+y');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);

    const { name, content } = await downloadWithCtrlS(page);
    expect(name).toBe('a x+y.md');
    expect(content).toBe('a $x+y$\n\n$$x$$\n');
  });

  test('works while a math field has focus and includes its latest value', async ({ page }) => {
    await page.keyboard.type('a ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+y');
    const { name, content } = await downloadWithCtrlS(page);
    expect(name).toBe('a x+y.md');
    expect(content).toBe('a $x+y$\n');
  });

  test('escapes $ and normalizes math in the file', async ({ page }) => {
    await page.keyboard.type('cost $5 ');
    await makeInline(page, '3mm');
    const { content } = await downloadWithCtrlS(page);
    expect(strip(content)).toBe('cost\\$5$3\\mathrm{mm}$');
    expect(content.endsWith('\n')).toBe(true);
    expect(content.endsWith('\n\n')).toBe(false);
  });
});

// ---------- Cut and paste inside the app ----------

test.describe('cut and paste inside the app', () => {
  test('Ctrl+X then Ctrl+V keeps the math as a math node', async ({ page }) => {
    await page.keyboard.type('ab ');
    await makeInline(page, 'x+y');
    await expect.poll(() => docSummary(page)).toEqual(['ab $x+y$']);
    await selectRange(page, 1, 5); // "ab " + math
    await cut(page);
    await expectCopied('ab $x+y$');
    await expect.poll(() => docSummary(page)).toEqual(['']);
    expect(mathNodes(await getDoc(page))).toEqual([]);

    await paste(page);
    await expect.poll(async () => mathNodes(await getDoc(page)).map((n) => strip(n.attrs?.latex ?? ''))).toEqual([
      'x+y',
    ]);
    await expect.poll(() => docSummary(page)).toEqual(['ab $x+y$']);
    expect((await getDoc(page)).content?.[0]?.content?.some((c) => c.type === 'mathInline')).toBe(true);
  });

  test('Ctrl+C then Ctrl+V duplicates the math as a math node', async ({ page }) => {
    await makeInline(page, 'x');
    await selectRange(page, 1, 2);
    await copy(page);
    await expectCopied('$x$');
    await selectRange(page, 2, 2);
    await paste(page);
    await expect.poll(async () => mathNodes(await getDoc(page)).length).toBe(2);
  });
});

// ---------- Unknown command warning ----------

test.describe('unknown command warning', () => {
  /** Types `\thta`, confirms it (Enter), then exits the math */
  async function makeTypoMath(page: Page): Promise<void> {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+\\thta');
    await page.keyboard.press('Enter');
    await expect.poll(async () => strip(await page.locator('math-field').first().evaluate((el) => (el as unknown as { value: string }).value))).toContain('\\thta');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
  }

  test('selection copy keeps the command as typed and warns in the status bar', async ({ page }) => {
    await makeTypoMath(page);
    await page.keyboard.press('Control+a');
    await copy(page);
    await expect.poll(async () => strip(await getCopied())).toContain('\\thta');
    await expect(modeCell(page)).toContainText('알 수 없는 명령');
    await expect(modeCell(page)).toContainText('수식 1개');
  });

  test('whole copy keeps the command and the warning wins over the success notice', async ({ page }) => {
    await makeTypoMath(page);
    await page.keyboard.press('Control+Shift+c');
    await expect.poll(async () => strip(await readClipboard(page))).toContain('\\thta');
    await expect(modeCell(page)).toContainText('알 수 없는 명령');
    await expect(modeCell(page)).not.toContainText('전체를 LaTeX로 복사했습니다');
  });

  test('Ctrl+C inside the math field also warns', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+\\thta');
    await page.keyboard.press('Enter');
    await copy(page);
    await expect.poll(async () => strip(await getCopied())).toContain('\\thta');
    await expect(modeCell(page)).toContainText('알 수 없는 명령');
  });

  test('typing the typo does not warn before any copy', async ({ page }) => {
    await makeTypoMath(page);
    await page.waitForTimeout(300);
    await expect(modeCell(page)).not.toContainText('알 수 없는 명령');
  });

  test('copying valid math does not warn', async ({ page }) => {
    await makeInline(page, 'x/y');
    await page.keyboard.press('Control+a');
    await copy(page);
    await expect.poll(async () => strip(await getCopied())).toBe('$\\frac{x}{y}$');
    await expect(modeCell(page)).not.toContainText('알 수 없는 명령');
  });

  // A command that MathLive knows but KaTeX does not
  test('a MathLive-only command that KaTeX does not know is kept and warned about', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+\\imaginaryJ');
    await page.keyboard.press('Enter');
    const value = strip(await mathValue(page));
    console.log(`mathValue after \\imaginaryJ + Enter: ${value}`);
    expect(value).toContain('imaginaryJ');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.press('Control+Shift+c');
    await expect.poll(async () => strip(await readClipboard(page))).toBe(`$${value}$`);
    await expect(modeCell(page)).toContainText('알 수 없는 명령');
  });
});

// ---------- Math whose content was deleted ----------

test.describe('math emptied by Backspace while focused', () => {
  async function makeEmptiedMath(page: Page): Promise<void> {
    await page.keyboard.type('keep ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+y');
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Backspace');
      await page.waitForTimeout(30);
    }
    await expect.poll(async () => strip(await mathValue(page))).toBe('');
    expect(await activeTag(page)).toBe('MATH-FIELD');
  }

  test('Ctrl+Shift+C leaves the emptied math out and keeps the text', async ({ page }) => {
    await makeEmptiedMath(page);
    await page.keyboard.press('Control+Shift+c');
    await expect.poll(() => writeCount(page)).toBeGreaterThan(0);
    const clip = await readClipboard(page);
    expect(clip.trim()).toBe('keep');
    expect(clip).not.toContain('$');
    expect(clip).not.toContain('x+y');
  });

  test('Ctrl+S leaves the emptied math out and keeps the text', async ({ page }) => {
    await makeEmptiedMath(page);
    const { content } = await downloadWithCtrlS(page);
    expect(content.trim()).toBe('keep');
    expect(content).not.toContain('$');
    expect(content.endsWith('\n')).toBe(true);
  });
});

// ---------- Paste inside the app: broken app-specific format ----------

test.describe('paste with a broken app-only format', () => {
  const MIME = 'application/x-simplelatex+json';

  async function pasteWith(page: Page, internal: string): Promise<void> {
    await page.evaluate(
      ([mime, json]) => {
        const dt = new DataTransfer();
        dt.setData('text/plain', 'plain text');
        dt.setData(mime!, json!);
        (window as unknown as { __lastClipboard: DataTransfer }).__lastClipboard = dt;
        document.activeElement?.dispatchEvent(
          new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true, composed: true }),
        );
      },
      [MIME, internal],
    );
  }

  const cases: Array<[name: string, json: string]> = [
    ['invalid JSON', '{broken'],
    ['a math whose latex is a number', JSON.stringify({
      content: [{ type: 'paragraph', content: [{ type: 'mathInline', attrs: { latex: 123 } }] }],
      openStart: 1,
      openEnd: 1,
    })],
  ];

  for (const [name, json] of cases) {
    test(`${name} does not break the document and falls back to the plain text`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await pasteWith(page, json);
      await expect.poll(async () => (await docSummary(page)).join('\n')).toContain('plain text');
      for (const n of mathNodes(await getDoc(page))) expect(typeof n.attrs?.latex).toBe('string');
      expect(((await getDoc(page)).content ?? []).length).toBeGreaterThan(0);
      expect(errors).toEqual([]);
      // The editor is still usable
      await page.keyboard.type('!');
      await expect.poll(async () => (await docSummary(page)).join('\n')).toContain('!');
    });
  }
});

// ---------- Fix loop wave 1, track C: export and copy-all while math is being edited ----------

/** The latex of the inline math nodes in document order (spaces kept: `\pi x` and `\pix` must differ) */
async function inlineLatexRaw(page: Page): Promise<string[]> {
  return mathNodes(await getDoc(page)).map((n) => n.attrs?.latex ?? '');
}

// F-01: reload, tab switch and backup export already complete a `\command` that is still being typed; Ctrl+S and
// Ctrl+Shift+C must do the same, so the file and the clipboard hold what is on screen.
test.describe('F-01: export and copy-all complete a \\command still being typed', () => {
  /** Optional text, Ctrl+M, then the keys one at a time; the command stays open (no Enter/Esc) */
  async function typeOpenCommand(page: Page, text: string, keys: string): Promise<void> {
    if (text) await page.keyboard.type(text);
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, keys);
  }

  test('Ctrl+S while \\pi is being typed exports ab$\\pi$ (V-0084)', async ({ page }) => {
    await typeOpenCommand(page, 'ab', '\\pi');
    const { content } = await downloadWithCtrlS(page);
    expect(content).toBe('ab$\\pi$\n');
    // After the export the math field and the document hold the completed command, and the math keeps the focus
    // (as Ctrl+S already does for math that is not in command input)
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\pi');
    await expect.poll(() => docSummary(page)).toEqual(['ab$\\pi$']);
    await expectMathMode(page);
  });

  test('Ctrl+S while \\beta is being typed after a+ exports $a+\\beta$ (V-1617)', async ({ page }) => {
    await typeOpenCommand(page, '', 'a+\\beta');
    const { content } = await downloadWithCtrlS(page);
    expect(content).toBe('$a+\\beta$\n');
    await expect.poll(async () => strip(await mathValue(page))).toBe('a+\\beta');
    await expect.poll(() => docSummary(page)).toEqual(['$a+\\beta$']);
  });

  test('Ctrl+Shift+C while \\beta is being typed after a+ copies $a+\\beta$ (V-0413)', async ({ page }) => {
    await typeOpenCommand(page, '', 'a+\\beta');
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, '$a+\\beta$');
    await expect.poll(async () => strip(await mathValue(page))).toBe('a+\\beta');
    await expect.poll(() => docSummary(page)).toEqual(['$a+\\beta$']);
  });

  test('Ctrl+Shift+C while \\pi is being typed copies ab$\\pi$ (V-0843)', async ({ page }) => {
    await typeOpenCommand(page, 'ab', '\\pi');
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, 'ab$\\pi$');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\pi');
    await expect.poll(() => docSummary(page)).toEqual(['ab$\\pi$']);
  });

  // Decision left open by the plan: the command is completed for good (not only in the copy), so the next letter
  // goes after π as a new atom instead of extending the command to `\pix` (Notepad-like: what was copied is what stays).
  test('after Ctrl+Shift+C completed \\pi, the next letter goes after it (V-0843 steps 7-9)', async ({ page }) => {
    await typeOpenCommand(page, 'ab', '\\pi');
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, 'ab$\\pi$');
    await page.waitForTimeout(200);
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => inlineLatexRaw(page)).toEqual(['\\pi x']);
  });

  test('guard: Ctrl+S after the command was confirmed with Enter exports it (unchanged behaviour)', async ({ page }) => {
    await typeOpenCommand(page, 'ab', '\\pi');
    await page.keyboard.press('Enter');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\pi');
    const { content } = await downloadWithCtrlS(page);
    expect(content).toBe('ab$\\pi$\n');
  });
});

// F-09: Ctrl+S right after the math was emptied used to name the file after the deleted math (`abx.md` holding `ab`).
// The name must agree with the content that is exported.
test.describe('F-09: Ctrl+S file name follows the exported content', () => {
  test('Ctrl+S right after emptying the math with Backspace saves ab.md with ab (V-1386)', async ({ page }) => {
    await page.keyboard.type('ab');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.waitForTimeout(200);
    await page.keyboard.press('Backspace');
    await expect.poll(async () => strip(await mathValue(page))).toBe('');
    await page.waitForTimeout(100);
    expect(await activeTag(page)).toBe('MATH-FIELD');
    const { name, content } = await downloadWithCtrlS(page);
    expect(content).toBe('ab\n');
    expect(name).toBe('ab.md');
  });

  test('guard: Ctrl+S with the math still holding x saves abx.md (unchanged behaviour)', async ({ page }) => {
    await page.keyboard.type('ab');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.waitForTimeout(200);
    const { name, content } = await downloadWithCtrlS(page);
    expect(content).toBe('ab$x$\n');
    expect(name).toBe('abx.md');
  });

  // A title set by hand never follows the document, even when the editor's document (still holding the emptied math) gives the
  // same auto title. (Confirming a rename to the current auto title does not pin it, D-10, so the title is pinned while it is `ab`.)
  test('a title set by hand is kept even when it equals the auto title of the editor document: abx.md holding ab', async ({ page }) => {
    await page.keyboard.type('ab');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('abx');
    await page.keyboard.press('Enter');
    await expect(page.locator('.tab input.tab-rename')).toHaveCount(0);
    await page.keyboard.press('End');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.waitForTimeout(200);
    await page.keyboard.press('Backspace');
    await expect.poll(async () => strip(await mathValue(page))).toBe('');
    await page.waitForTimeout(100);
    expect(await activeTag(page)).toBe('MATH-FIELD');
    const { name, content } = await downloadWithCtrlS(page);
    expect(content).toBe('ab\n');
    expect(name).toBe('abx.md');
  });
});

// ---------- Wave 3, track H: C-05 dragging a selection, C-06 copy-all in an empty note (convenience-plan §6) ----------

type DragData = { types: string[]; plain: string };

type DragView = {
  state: { selection: { from: number; to: number }; doc: { content: { size: number } } };
  dom: HTMLElement;
  coordsAtPos(pos: number): { left: number; right: number; top: number; bottom: number };
  domAtPos(pos: number): { node: Node; offset: number };
};

type DragWindow = { __simplelatex: { editor: { view: DragView } }; __drops: DragData[] };

/**
 * A synthetic dragstart on the selected content, as a mouse drag of the selection would fire it: dispatched on the top-level block
 * that holds the start of the selection (an event inside a math node view is not ProseMirror's: its stopEvent returns true), at a
 * point on that position. Returns what the DataTransfer holds after every listener has run (a script-made DataTransfer stays
 * readable), then ends the drag.
 */
async function syntheticDragStart(page: Page): Promise<DragData> {
  const r = await page.evaluate(() => {
    const view = (window as unknown as DragWindow).__simplelatex.editor.view;
    const pos = Math.max(view.state.selection.from, 1);
    const at = view.domAtPos(pos);
    let el: Element | null = at.node.nodeType === 1 ? (at.node as Element) : at.node.parentElement;
    while (el && el.parentElement !== view.dom) el = el.parentElement;
    const target = el ?? view.dom;
    const c = view.coordsAtPos(pos);
    const dt = new DataTransfer();
    const init = { dataTransfer: dt, bubbles: true, cancelable: true, clientX: c.left + 1, clientY: (c.top + c.bottom) / 2 };
    target.dispatchEvent(new DragEvent('dragstart', init));
    const result = { types: [...dt.types], plain: dt.getData('text/plain') };
    target.dispatchEvent(new DragEvent('dragend', init));
    return result;
  });
  return { types: r.types, plain: r.plain.replaceAll(CRLF, '\n') };
}

type Point = { x: number; y: number };

/** Screen point `dx` px to the right of the caret at document position pos, vertically centred on its line */
const pointAtPos = (page: Page, pos: number, dx: number): Promise<Point> =>
  page.evaluate(
    ([p, d]) => {
      const c = (window as unknown as DragWindow).__simplelatex.editor.view.coordsAtPos(p!);
      return { x: c.left + d!, y: (c.top + c.bottom) / 2 };
    },
    [pos, dx],
  );

/** Real mouse drag (Playwright drives Chrome's own drag and drop). With `copy`, Ctrl is held over the drop target (a copy, not a move) */
async function mouseDrag(page: Page, from: Point, to: Point, copy = false): Promise<void> {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 10, from.y + 5, { steps: 3 });
  if (copy) await page.keyboard.down('Control');
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await page.mouse.up();
  if (copy) await page.keyboard.up('Control');
}

/** Records the drag data of every drop (window, bubble phase: after the app's own handlers). This is what the drag carried. */
async function recordDrops(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as DragWindow;
    w.__drops = [];
    window.addEventListener('drop', (e) => {
      const dt = (e as DragEvent).dataTransfer;
      if (dt) w.__drops.push({ types: [...dt.types], plain: dt.getData('text/plain') });
    });
  });
}

const drops = async (page: Page): Promise<DragData[]> =>
  (await page.evaluate(() => (window as unknown as DragWindow).__drops)).map((d) => ({
    types: d.types,
    plain: d.plain.replaceAll(CRLF, '\n'),
  }));

// C-05: after ProseMirror's dragstart, text/html is removed from the dataTransfer and text/plain is the Ctrl+C text. Apps such as
// Obsidian read the HTML first, and the math (an empty span) disappears. Before the fix, ProseMirror writes text/html
// (`<p data-pm-slice=…>hello <span data-latex="x+y" class="math-inline"></span></p>`); its text/plain already comes from the app's
// clipboardTextSerializer, so the text/plain checks below are guards.
test.describe('C-05: a dragged selection carries plain text only, the same as Ctrl+C (synthetic dragstart)', () => {
  async function helloDoc(page: Page): Promise<void> {
    await page.keyboard.type('hello ');
    await makeInline(page, 'x+y');
    await page.keyboard.type(' end');
    await expect.poll(() => docSummary(page)).toEqual(['hello $x+y$ end']);
  }

  const cases: Array<{ name: string; build(page: Page): Promise<void>; select(page: Page): Promise<void>; expected: string }> = [
    {
      name: 'text and the inline math after it',
      build: helloDoc,
      select: (page) => selectRange(page, 1, 8),
      expected: 'hello $x+y$',
    },
    {
      name: 'a selection that starts mid-text',
      build: helloDoc,
      select: (page) => selectRange(page, 3, 8),
      expected: 'llo $x+y$',
    },
    {
      name: 'only one inline math',
      build: async (page) => {
        await makeInline(page, 'x+y');
        await expect.poll(() => docSummary(page)).toEqual(['$x+y$']);
      },
      select: (page) => selectRange(page, 1, 2),
      expected: '$x+y$',
    },
    {
      name: 'the whole note with block math (Ctrl+A)',
      build: async (page) => {
        await page.keyboard.type('a ');
        await makeInline(page, 'x+y');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Control+Shift+m');
        await expectMathMode(page);
        await pressKeys(page, 'x');
        await page.keyboard.press('Escape');
        await expectTextMode(page);
        await expect.poll(() => docSummary(page)).toEqual(['a $x+y$', '$$x$$', '']);
      },
      select: (page) => page.keyboard.press('Control+a'),
      expected: 'a $x+y$\n\n$$x$$',
    },
    {
      name: 'text with a dollar sign (Ctrl+A)',
      build: async (page) => {
        await page.keyboard.type('cost $5 ');
        await makeInline(page, 'x');
        await expect.poll(() => docSummary(page)).toEqual(['cost $5 $x$']);
      },
      select: (page) => page.keyboard.press('Control+a'),
      expected: 'cost \\$5 $x$',
    },
  ];

  for (const c of cases) {
    const shown = c.expected.replaceAll('\n', '\\n');
    test(`C-05 dragstart on ${c.name}: no text/html, text/plain is the Ctrl+C text ${shown}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await c.build(page);
      await c.select(page);
      await copy(page);
      await expectCopied(c.expected);
      const drag = await syntheticDragStart(page);
      expect(drag.types).not.toContain('text/html');
      expect(drag.types).toContain('text/plain');
      expect(drag.plain).toBe(copied);
      expect(errors).toEqual([]);
    });
  }
});

// The same with a real mouse drag (Playwright drives Chrome's drag and drop; deterministic in repeated runs): the drag starts on the
// selected text, as a user's drag does.
test.describe('C-05: a real mouse drag of a selection', () => {
  // Document: "one " + inline math x+y, then "two". The selection is "one " + the math (positions 1..6).
  async function setup(page: Page): Promise<void> {
    await page.keyboard.type('one ');
    await makeInline(page, 'x+y');
    await page.keyboard.press('Enter');
    await page.keyboard.type('two');
    await expect.poll(() => docSummary(page)).toEqual(['one $x+y$', 'two']);
    await selectRange(page, 1, 6);
    await recordDrops(page);
  }

  /** Drags the selection from inside "one" to just after "two" (the end of the last paragraph) */
  async function dragToEndOfTwo(page: Page): Promise<void> {
    const from = await pointAtPos(page, 2, 2);
    const end = await page.evaluate(() => (window as unknown as DragWindow).__simplelatex.editor.view.state.doc.content.size - 1);
    await mouseDrag(page, from, await pointAtPos(page, end, 20));
  }

  test('C-05 a real mouse drag carries plain text only: the drop sees one $x+y$ and no text/html', async ({ page }) => {
    await setup(page);
    await dragToEndOfTwo(page);
    await expect.poll(async () => (await drops(page)).length).toBe(1);
    const [drop] = await drops(page);
    expect(drop!.types).not.toContain('text/html');
    expect(drop!.plain).toBe('one $x+y$');
  });

  // Inside the editor ProseMirror drops its own slice (view.dragging), not the dataTransfer, so the math stays a math node.
  test('guard: a real mouse drag inside the editor still moves the text with its math: ["", "twoone $x+y$"]', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await setup(page);
    await dragToEndOfTwo(page);
    await expect.poll(() => docSummary(page)).toEqual(['', 'twoone $x+y$']);
    const doc = await getDoc(page);
    expect(doc.content?.[1]?.content?.map((n) => n.type)).toEqual(['text', 'mathInline']);
    expect(mathNodes(doc).map((n) => strip(n.attrs?.latex ?? ''))).toEqual(['x+y']);
    expect(errors).toEqual([]);
  });

  // Stand-in for another app that reads HTML first (as Obsidian does): an editable element outside the editor, added by the test.
  // Ctrl is held over it so that the drop is a copy, as a drop into another app is (Chrome would otherwise delete the dragged text
  // from the editor, which only happens for a drop within the same page). Before the fix it receives the HTML: "one " and an empty span.
  test('C-05 a drop onto an HTML-reading editable outside the editor inserts one $x+y$, not the HTML without the math', async ({ page }) => {
    await setup(page);
    await page.evaluate(() => {
      const d = document.createElement('div');
      d.id = 'foreign-editable';
      d.contentEditable = 'true';
      d.style.cssText = 'position:fixed;right:10px;bottom:40px;width:200px;height:60px;z-index:9999;background:#fff';
      document.body.appendChild(d);
    });
    const box = (await page.locator('#foreign-editable').boundingBox())!;
    await mouseDrag(page, await pointAtPos(page, 2, 2), { x: box.x + 20, y: box.y + 20 }, true);
    await expect.poll(async () => (await drops(page)).length).toBe(1);
    expect((await drops(page))[0]!.types).not.toContain('text/html');
    const foreign = page.locator('#foreign-editable');
    await expect
      .poll(async () => (await foreign.evaluate((e) => (e as HTMLElement).innerText)).replace(/\u00a0/g, ' ').trim())
      .toBe('one $x+y$');
    expect(await foreign.locator('[data-latex]').count()).toBe(0);
  });
});

// C-06: "empty" means the LaTeX text of the whole note is empty (docToLatex drops empty paragraphs, whitespace-only paragraphs and
// empty math). Then Ctrl+Shift+C and the copy icon do not call writeText (the clipboard keeps what it held) and show no notice, not
// even the failure notice. Before the fix they write '' and show `전체를 LaTeX로 복사했습니다`.
// (The fresh-note case is the updated test in 'whole note copy' above.)
test.describe('C-06: copy-all in a note whose LaTeX text is empty', () => {
  const copyIcon = (page: Page) => page.locator('.icon[data-command="edit.copyLatex"]');

  test('C-06 the copy icon on a fresh empty note does not call writeText and shows no notice', async ({ page }) => {
    await copyIcon(page).click();
    await expectNoCopyAll(page, '문장 모드');
  });

  test('C-06 Ctrl+Shift+C on a note of only empty lines and spaces does not call writeText and shows no notice', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.keyboard.type('   ');
    await page.keyboard.press('Enter');
    await expect.poll(() => docSummary(page)).toEqual(['', '   ', '']);
    await page.keyboard.press('Control+Shift+c');
    await expectNoCopyAll(page, '문장 모드');
  });

  test('C-06 Ctrl+Shift+C while an empty inline math has the focus does not call writeText and shows no notice', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.keyboard.press('Control+Shift+c');
    await expectNoCopyAll(page, '수식 모드');
    expect(await activeTag(page)).toBe('MATH-FIELD');
  });

  test('C-06 Ctrl+Shift+C while an empty block math has the focus does not call writeText and shows no notice', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await page.keyboard.press('Control+Shift+c');
    await expectNoCopyAll(page, '수식 모드');
    expect(await activeTag(page)).toBe('MATH-FIELD');
  });

  // The document still holds x here (the emptied value is not committed yet); what counts is the exported text, which is empty
  test('C-06 Ctrl+Shift+C right after the only math was emptied with Backspace does not call writeText', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.waitForTimeout(200);
    await page.keyboard.press('Backspace');
    await expect.poll(async () => strip(await mathValue(page))).toBe('');
    await page.waitForTimeout(100);
    await page.keyboard.press('Control+Shift+c');
    await expectNoCopyAll(page, '수식 모드');
  });

  test('C-06 an empty note shows no failure notice either when writeText would reject', async ({ page }) => {
    await page.evaluate(() => {
      (window as unknown as ClipWindow).__failWrite = true;
    });
    await page.keyboard.press('Control+Shift+c');
    await expectNoCopyAll(page, '문장 모드');
  });

  test('C-06 after the note was emptied, Ctrl+Shift+C leaves the earlier clipboard text alone', async ({ page }) => {
    await page.keyboard.type('a');
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, 'a');
    await expect(modeCell(page)).toContainText('전체를 LaTeX로 복사했습니다');
    // The notice of that copy goes away after 2 s
    await expect(page.locator('[data-status="mode"] .notice')).toHaveCount(0, { timeout: 5000 });
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Backspace');
    await expect.poll(() => docSummary(page)).toEqual(['']);
    await page.keyboard.press('Control+Shift+c');
    await expectNoCopyAll(page, '문장 모드', 1);
    expect(await readClipboard(page)).toBe('a');
  });

  test('guard: the copy icon on a note with content copies it and shows the notice', async ({ page }) => {
    await page.keyboard.type('a ');
    await makeInline(page, 'x');
    await copyIcon(page).click();
    await expectClipboard(page, 'a $x$');
    await expect(modeCell(page)).toContainText('전체를 LaTeX로 복사했습니다');
  });

  // The emptiness check must look at the exported text, after the focused math is committed: here the document may not hold x yet
  test('guard: Ctrl+Shift+C with only math being typed in a fresh note copies $x$ and shows the notice', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, '$x$');
    await expect(modeCell(page)).toContainText('전체를 LaTeX로 복사했습니다');
  });

  // ... and after a command still being typed is completed (F-01)
  test('guard: Ctrl+Shift+C with only \\pi still being typed in a fresh note copies $\\pi$ and shows the notice', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, '\\pi');
    await page.keyboard.press('Control+Shift+c');
    await expectClipboard(page, '$\\pi$');
    await expect(modeCell(page)).toContainText('전체를 LaTeX로 복사했습니다');
  });
});
