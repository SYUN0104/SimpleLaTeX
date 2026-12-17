import { expect, test, type Page } from '@playwright/test';

// Accents (`vec` `hat` `dot` `ddot` `bar` `tilde`): Space and Backspace inside the accent body (F-02),
// and Shift+Backspace in math (D-12). docs/spec.md §3.2, §5 E.

// ---------- helpers ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

/** Real key presses, one character at a time (keyboard.type / insertText bypass MathLive inline shortcuts). ' ' is a real Space key */
async function pressKeys(page: Page, keys: string): Promise<void> {
  for (const ch of keys) {
    await page.keyboard.press(ch);
    await page.waitForTimeout(30);
  }
}

/** Presses a named key `times` times, spaced out like pressKeys */
async function pressKey(page: Page, key: string, times = 1): Promise<void> {
  for (let i = 0; i < times; i++) {
    await page.keyboard.press(key);
    await page.waitForTimeout(30);
  }
}

const strip = (s: string): string => s.replace(/\s+/g, '');
const withoutPlaceholders = (s: string): string => strip(s).replaceAll('\\placeholder{}', '');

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

/** Number of math nodes in the document (recursive) */
async function mathNodeCount(page: Page): Promise<number> {
  const doc = await getDoc(page);
  let count = 0;
  const walk = (n: PMNode): void => {
    if (n.type === 'mathInline' || n.type === 'mathBlock') count++;
    (n.content ?? []).forEach(walk);
  };
  walk(doc);
  return count;
}

const activeTag = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.tagName);

/** Value of the math field being edited (null when no math field has focus) */
const focusedMathValue = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el?.tagName === 'MATH-FIELD' ? (el as unknown as { value: string }).value : null;
  });

const modeCell = (page: Page) => page.locator('[data-status="mode"]');

async function expectMathMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('수식 모드');
}

async function expectTextMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).not.toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('문장 모드');
}

/** Polls the focused math field's value (whitespace removed) */
const pollValue = (page: Page) => expect.poll(async () => strip((await focusedMathValue(page)) ?? '(no math focus)'));

async function startInlineMath(page: Page): Promise<void> {
  await page.keyboard.press('Control+m');
  await expectMathMode(page);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

// ---------- F-02 (A): Space inside an accent ----------

test.describe('F-02 Space inside an accent body is ignored and the caret stays in the body', () => {
  // name, Space, then the body typed key by key
  const ACCENT_CASES: [string, string][] = [
    ['vec F', '\\vec{F}'],
    ['hat x', '\\hat{x}'],
    ['dot theta', '\\dot{\\theta}'],
    ['ddot x', '\\ddot{x}'],
    ['bar x', '\\bar{x}'],
    ['tilde x', '\\tilde{x}'],
  ];
  for (const [keys, expected] of ACCENT_CASES) {
    test(`"${keys}" (real Space) -> ${expected}`, async ({ page }) => {
      await startInlineMath(page);
      await pressKeys(page, keys);
      await pollValue(page).toBe(expected);
      await page.keyboard.press('Escape');
      await expectTextMode(page);
      await expect.poll(() => docSummary(page)).toEqual([`$${expected}$`]);
    });
  }

  test('Space right after "vec" leaves the field value unchanged (placeholder kept, still in math)', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vec');
    await pollValue(page).toMatch(/^\\vec\{/);
    await page.waitForTimeout(150);
    const before = await focusedMathValue(page);
    await pressKey(page, ' ');
    await page.waitForTimeout(200);
    expect(await focusedMathValue(page)).toBe(before);
    await expectMathMode(page);
  });

  test('the user case "vec F = m vec a" typed with real spaces -> \\vec{F}=m\\vec{a}', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vec F = m vec a');
    await pollValue(page).toBe('\\vec{F}=m\\vec{a}');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['$\\vec{F}=m\\vec{a}$']);
  });

  test('V-0680: "veca" Space "b" keeps both letters in the accent -> \\vec{ab} (same as "vecab")', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'veca b');
    await pollValue(page).toBe('\\vec{ab}');
  });

  test('"vec" Space "a" Space "b" -> \\vec{ab}', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vec a b');
    await pollValue(page).toBe('\\vec{ab}');
  });

  // A non-letter after the space still exits the accent first (spec §5 E)
  const EXIT_CASES: [string, string][] = [
    ['vecF =1', '\\vec{F}=1'],
    ['vec F =1', '\\vec{F}=1'],
    ['vecF /m', '\\frac{\\vec{F}}{m}'],
    ['vec F /m', '\\frac{\\vec{F}}{m}'],
  ];
  for (const [keys, expected] of EXIT_CASES) {
    test(`a non-letter after the space exits the accent: "${keys}" -> ${expected}`, async ({ page }) => {
      await startInlineMath(page);
      await pressKeys(page, keys);
      await pollValue(page).toBe(expected);
    });
  }

  test('guard: an operator shortcut typed after the space still lands outside: "vecF cross B" -> \\vec{F}\\times B', async ({
    page,
  }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vecF crossB');
    await pollValue(page).toBe('\\vec{F}\\timesB');
  });

  // Detail not fixed by the decision: Space still separates letters for inline shortcuts, as it does outside an accent
  // ("p" Space "i" stays the letters pi), so the space is not "invisible" to shortcut matching.
  test('Space inside an accent still separates shortcut letters: "vecp" Space "i" -> \\vec{pi} (not \\vec{\\pi})', async ({
    page,
  }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vecp i');
    await pollValue(page).toBe('\\vec{pi}');
  });

  test('guard: "bf" Space "F" -> \\mathbf{F} (unchanged)', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'bf F');
    await pollValue(page).toBe('\\mathbf{F}');
  });

  test('guard: Space outside an accent still leaves a superscript: "x^2" Space "y" -> x^2y', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'x^2 y');
    await pollValue(page).toBe('x^2y');
  });

  test('guard: Space outside an accent still separates shortcut letters: "p" Space "i" -> pi', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'p i');
    await pollValue(page).toBe('pi');
  });
});

// ---------- F-02 (B): Backspace in an emptied accent ----------

test.describe('F-02 Backspace in an emptied accent removes the accent', () => {
  test('guard: "vecF" Backspace deletes F and leaves the caret in the empty accent body ("G" -> \\vec{G})', async ({
    page,
  }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vecF');
    await pollValue(page).toBe('\\vec{F}');
    await pressKey(page, 'Backspace');
    await expect.poll(async () => withoutPlaceholders((await focusedMathValue(page)) ?? '')).toBe('\\vec{}');
    await pressKeys(page, 'G');
    await pollValue(page).toBe('\\vec{G}');
  });

  test('"vecF" Backspace x2 removes the accent: field empty, still in math', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vecF');
    await pollValue(page).toBe('\\vec{F}');
    await pressKey(page, 'Backspace', 2);
    await pollValue(page).toBe('');
    await expectMathMode(page);
  });

  test('"vecF" Backspace x2 then Esc leaves no math node and the surrounding text intact', async ({ page }) => {
    await page.keyboard.type('abcd');
    await pressKey(page, 'ArrowLeft', 2);
    await startInlineMath(page);
    await pressKeys(page, 'vecF');
    await pollValue(page).toBe('\\vec{F}');
    await pressKey(page, 'Backspace', 2);
    await pollValue(page).toBe('');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => mathNodeCount(page)).toBe(0);
    await expect.poll(() => docSummary(page)).toEqual(['abcd']);
  });

  test('"hatx" Backspace x2 removes the accent; Esc leaves no math node', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'hatx');
    await pollValue(page).toBe('\\hat{x}');
    await pressKey(page, 'Backspace', 2);
    await pollValue(page).toBe('');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => mathNodeCount(page)).toBe(0);
    await expect.poll(() => docSummary(page)).toEqual(['']);
  });

  test('"avecF" Backspace x2 keeps the a and removes the accent', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'avecF');
    await pollValue(page).toBe('a\\vec{F}');
    await pressKey(page, 'Backspace', 2);
    await pollValue(page).toBe('a');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['$a$']);
  });

  test('after "vecF" Backspace x2, typing G gives a plain G (not \\vec{G})', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vecF');
    await pollValue(page).toBe('\\vec{F}');
    await pressKey(page, 'Backspace', 2);
    await pollValue(page).toBe('');
    await pressKeys(page, 'G');
    await pollValue(page).toBe('G');
  });

  test('"vecF" Backspace x3: the third Backspace removes the now empty math (spec §3.2) and returns to text', async ({
    page,
  }) => {
    await page.keyboard.type('ab');
    await startInlineMath(page);
    await pressKeys(page, 'vecF');
    await pollValue(page).toBe('\\vec{F}');
    await pressKey(page, 'Backspace', 3);
    await expectTextMode(page);
    await expect.poll(() => mathNodeCount(page)).toBe(0);
    await expect.poll(() => docSummary(page)).toEqual(['ab']);
  });

  test('guard (spec §3.2): "vec" alone then Backspace empties the field (still in math); Esc leaves no math node', async ({
    page,
  }) => {
    await page.keyboard.type('abcd');
    await pressKey(page, 'ArrowLeft', 2);
    await startInlineMath(page);
    await pressKeys(page, 'vec');
    await pollValue(page).toMatch(/^\\vec\{/);
    await pressKey(page, 'Backspace');
    await pollValue(page).toBe('');
    await expectMathMode(page);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => mathNodeCount(page)).toBe(0);
    await expect.poll(() => docSummary(page)).toEqual(['abcd']);
  });
});

// ---------- D-12: Shift+Backspace in math behaves exactly like Backspace ----------

test.describe('D-12 Shift+Backspace in math behaves like Backspace', () => {
  test('"alpha" Shift+Backspace -> alph (inline-shortcut Backspace rule, spec §3.2)', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'alpha');
    await pollValue(page).toBe('\\alpha');
    await pressKey(page, 'Shift+Backspace');
    await pollValue(page).toBe('alph');
  });

  test('"ab" Shift+Backspace -> a', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'ab');
    await pollValue(page).toBe('ab');
    await pressKey(page, 'Shift+Backspace');
    await pollValue(page).toBe('a');
  });

  test('"ab" ArrowLeft Shift+Backspace deletes backward like Backspace -> b', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'ab');
    await pollValue(page).toBe('ab');
    await pressKey(page, 'ArrowLeft');
    await pressKey(page, 'Shift+Backspace');
    await pollValue(page).toBe('b');
  });

  test('guard: Shift+Backspace in empty inline math removes the math and returns to text mode', async ({ page }) => {
    await page.keyboard.type('ab');
    await startInlineMath(page);
    await pressKey(page, 'Shift+Backspace');
    await expectTextMode(page);
    await expect.poll(() => mathNodeCount(page)).toBe(0);
    await page.keyboard.type('c');
    await expect.poll(() => docSummary(page)).toEqual(['abc']);
  });

  test('"vec" Shift+Backspace empties the field like Backspace', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vec');
    await pollValue(page).toMatch(/^\\vec\{/);
    await pressKey(page, 'Shift+Backspace');
    await pollValue(page).toBe('');
    await expectMathMode(page);
  });

  test('"vecF" Shift+Backspace x2 removes the accent; Esc leaves no math node', async ({ page }) => {
    await startInlineMath(page);
    await pressKeys(page, 'vecF');
    await pollValue(page).toBe('\\vec{F}');
    await pressKey(page, 'Shift+Backspace', 2);
    await pollValue(page).toBe('');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => mathNodeCount(page)).toBe(0);
  });

  test('while a \\command is typed, Shift+Backspace deletes the last typed character: "\\pix" Shift+Backspace Enter -> \\pi', async ({
    page,
  }) => {
    await startInlineMath(page);
    await pressKey(page, 'Backslash');
    await pressKeys(page, 'pix');
    await pressKey(page, 'Shift+Backspace');
    await pressKey(page, 'Enter');
    await pollValue(page).toBe('\\pi');
  });
});

// Added by the orchestrator (D-12 follow-up): in text, Shift+Backspace keeps the protective rule of spec §3.2 that
// plain Backspace has (it moves into the math right before the caret instead of deleting it).
test.describe('D-12 Shift+Backspace in text behaves like Backspace', () => {
  test('right after inline math it enters the math instead of deleting it', async ({ page }) => {
    await page.keyboard.type('ab');
    await startInlineMath(page);
    await pressKeys(page, 'x');
    await pressKey(page, 'Escape');
    await expectTextMode(page);
    await pressKey(page, 'Shift+Backspace');
    await expectMathMode(page);
    await pollValue(page).toBe('x');
    await pressKey(page, 'Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['ab$x$']);
  });

  test('at the start of the paragraph below block math it enters the block', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'y');
    await pressKey(page, 'Escape');
    await expectTextMode(page);
    await pressKey(page, 'Shift+Backspace');
    await expectMathMode(page);
    await pollValue(page).toBe('y');
    await expect.poll(() => docSummary(page)).toEqual(['$$y$$', '']);
  });

  test('guard: in plain text it deletes one character', async ({ page }) => {
    await page.keyboard.type('abc');
    await pressKey(page, 'Shift+Backspace');
    await expect.poll(() => docSummary(page)).toEqual(['ab']);
    await expectTextMode(page);
  });
});
