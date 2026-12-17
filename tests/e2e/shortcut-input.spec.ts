import { expect, test, type Page } from '@playwright/test';
import katex from 'katex';

// Fix loop wave 1, track A: the inline shortcut table and the shortcut panel (F-03, F-04, F-05, F-11, F-13).
// Written from test-review/fix-loop-plan.md §2 (confirmed decisions) and docs/spec.md §5, not from the implementation.
// Values marked "measured" were read on the code before the fix and must not change.

// ---------- helpers (only the ones needed, copied from math-mode.spec.ts / copy.spec.ts) ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

/**
 * Real key presses about 30 ms apart (keyboard.type / insertText bypass MathLive inline shortcuts).
 * A string is pressed one character at a time; an array is a list of key names (`ArrowRight`, `Escape`, ...).
 */
async function pressKeys(page: Page, keys: string | readonly string[]): Promise<void> {
  for (const key of typeof keys === 'string' ? [...keys] : keys) {
    await page.keyboard.press(key);
    await page.waitForTimeout(30);
  }
}

/** Compared form: whitespace removed, and `\middle{|}` (how MathLive 0.111.4 writes `\middle|`) read as `\middle|` */
const norm = (s: string): string => s.replace(/\s+/g, '').replaceAll('\\middle{|}', '\\middle|');

const P = '\\placeholder{}';

async function getDoc(page: Page): Promise<PMNode> {
  return page.evaluate(
    () =>
      (
        window as unknown as { __simplelatex: { editor: { getJSON(): unknown } } }
      ).__simplelatex.editor.getJSON() as PMNode,
  );
}

/** Latex of every inline math in the document, in order (compared form) */
async function inlineLatexes(page: Page): Promise<string[]> {
  const out: string[] = [];
  const walk = (n: PMNode): void => {
    if (n.type === 'mathInline') out.push(norm(n.attrs?.latex ?? ''));
    (n.content ?? []).forEach(walk);
  };
  walk(await getDoc(page));
  return out;
}

const activeTag = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.tagName);

/** Value of the math field being edited */
const activeMathValue = (page: Page): Promise<string> =>
  page.evaluate(() => (document.activeElement as unknown as { value?: string }).value ?? '');

/** Glyphs MathLive rendered in the math field being edited (zero-width spaces of its layout removed) */
const activeRendered = (page: Page): Promise<string> =>
  page.evaluate(() =>
    ((document.activeElement as HTMLElement).shadowRoot?.querySelector('[part=content]')?.textContent ?? '').replace(
      /\u200b/g,
      '',
    ),
  );

const modeCell = (page: Page) => page.locator('[data-status="mode"]');

async function expectMathMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('수식 모드');
}

async function expectTextMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).not.toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('문장 모드');
}

/** Ctrl+M (new inline math) and the given keys */
async function typeInNewMath(page: Page, keys: string | readonly string[]): Promise<void> {
  await page.keyboard.press('Control+m');
  await expectMathMode(page);
  await pressKeys(page, keys);
}

/** Polls the value of the math field being edited (compared form) until it equals the expected latex */
async function expectMathValue(page: Page, expected: string): Promise<void> {
  await expect.poll(async () => norm(await activeMathValue(page))).toBe(norm(expected));
}

// Clipboard stub for Ctrl+Shift+C (as in copy.spec.ts): records what the app writes, leaves the system clipboard alone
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

const readClipboard = (page: Page): Promise<string> =>
  page.evaluate(() => (window as unknown as ClipWindow).__written.at(-1) ?? '');

const parsesInKatex = (latex: string): boolean => {
  try {
    katex.renderToString(latex, { throwOnError: true });
    return true;
  } catch {
    return false;
  }
};

// Shortcut panel (docs/spec.md §8 DOM contract: `.keys`, rows `.keys-row[data-group]`, triggers in `kbd`)
type PanelRow = { label: string; triggers: string[] };

/** Rows of one panel group: the label is the row text without its kbd triggers */
async function panelRows(page: Page, group: string): Promise<PanelRow[]> {
  return page.locator(`.keys .keys-row[data-group="${group}"]`).evaluateAll((els) =>
    els.map((el) => {
      const triggers = [...el.querySelectorAll('kbd')].map((k) => (k.textContent ?? '').trim());
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('kbd').forEach((k) => k.remove());
      return { label: (clone.textContent ?? '').trim(), triggers };
    }),
  );
}

test.beforeEach(async ({ page }) => {
  await installClipboardMock(page);
  await page.goto('/');
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

// ---------- F-03: units convert only right after a digit (docs/spec.md §5 G) ----------

test.describe('F-03 units only right after a digit', () => {
  // Defect cases: at the start of a field they must stay letters
  for (const unit of ['rad', 'mm', 'cm', 'km', 'kg']) {
    test(`"${unit}" at the start of a math field stays letters`, async ({ page }) => {
      await typeInNewMath(page, unit);
      await expectMathValue(page, unit);
      await page.keyboard.press('Escape');
      await expectTextMode(page);
      await expect.poll(() => inlineLatexes(page)).toEqual([unit]);
    });
  }

  // Defect cases: after an operator (\sin, \int, \ln are MathLive "operator" atoms) and at the start of a bracket
  for (const [keys, expected] of [
    ['sinmm', '\\sin mm'],
    // Typed with a space: without it `tr` matches from the `t` of `int` (MathLive matching, kept; see the block below)
    ['int rad', '\\int rad'],
    ['lnkg', '\\ln kg'],
    ['(kg', '\\left(kg\\right)'],
  ] as const) {
    test(`"${keys}" keeps the unit letters (no number right before) -> ${expected}`, async ({ page }) => {
      await typeInNewMath(page, keys);
      await expectMathValue(page, expected);
    });
  }

  // Defect case (V-0620, V-1603): rm then kg at the start gives upright letters, not \operatorname{kg}
  test('"rm" then "kg" at the start gives \\mathrm{kg}', async ({ page }) => {
    await typeInNewMath(page, 'rmkg');
    await expectMathValue(page, '\\mathrm{kg}');
  });

  // Guards (pass before the fix): after a binary/relation operator or a letter they already stay letters
  for (const [keys, expected] of [
    ['x+cm', 'x+cm'],
    ['x=km', 'x=km'],
    ['xmm', 'xmm'],
    ['2xmm', '2xmm'],
  ] as const) {
    test(`guard: "${keys}" stays letters -> ${expected}`, async ({ page }) => {
      await typeInNewMath(page, keys);
      await expectMathValue(page, expected);
    });
  }

  // Guards: right after a number they still convert (values measured before the fix)
  for (const [keys, expected] of [
    ['3mm', '3\\operatorname{\\mathrm{mm}}'],
    ['3cm', '3\\operatorname{\\mathrm{cm}}'],
    ['3km', '3\\operatorname{\\mathrm{km}}'],
    ['3kg', '3\\operatorname{\\mathrm{kg}}'],
    ['3rad', '3\\mathrm{rad}'],
    ['2.5mm', '2.5\\operatorname{\\mathrm{mm}}'],
    ['10cm', '10\\operatorname{\\mathrm{cm}}'],
    // V-0463: 3, rm, kg
    ['3rmkg', '3\\operatorname{\\mathrm{kg}}'],
  ] as const) {
    test(`guard: "${keys}" still converts after the number -> ${expected}`, async ({ page }) => {
      await typeInNewMath(page, keys);
      await expectMathValue(page, expected);
    });
  }

  test('guard: "grad" stays \\nabla', async ({ page }) => {
    await typeInNewMath(page, 'grad');
    await expectMathValue(page, '\\nabla');
  });
});

// ---------- F-04: liminf / limsup (docs/spec.md §5 B; decision (a): rewrite \lim when inf/sup is typed into its first box) ----------

test.describe('F-04 liminf and limsup', () => {
  for (const name of ['liminf', 'limsup']) {
    test(`"${name}" gives \\${name}_{□} (MathLive's built-in value)`, async ({ page }) => {
      await typeInNewMath(page, name);
      await expectMathValue(page, `\\${name}_{${P}}`);
    });

    test(`"${name}" then "n" puts n in the subscript box -> \\${name}_{n}`, async ({ page }) => {
      await typeInNewMath(page, `${name}n`);
      await expectMathValue(page, `\\${name}_{n}`);
      // The rewrite must reach the document, not only the field
      await page.keyboard.press('Escape');
      await expectTextMode(page);
      await expect.poll(() => inlineLatexes(page)).toEqual([norm(`\\${name}_{n}`)]);
    });
  }

  // Guards (pass before the fix)
  test('guard: "lim" alone gives \\lim_{□\\to□}', async ({ page }) => {
    await typeInNewMath(page, 'lim');
    await expectMathValue(page, `\\lim_{${P}\\to${P}}`);
  });

  test('guard: "lim" then "x" fills the first box -> \\lim_{x\\to□}', async ({ page }) => {
    await typeInNewMath(page, 'limx');
    await expectMathValue(page, `\\lim_{x\\to${P}}`);
  });

  test('guard: "inf" alone gives \\inf', async ({ page }) => {
    await typeInNewMath(page, 'inf');
    await expectMathValue(page, '\\inf');
  });

  test('guard: "sup" alone gives \\sup', async ({ page }) => {
    await typeInNewMath(page, 'sup');
    await expectMathValue(page, '\\sup');
  });

  // Only the first box rewrites: n -> infinity is the most common limit and must keep working
  test('guard: "lim" "n" ArrowRight "infty" gives \\lim_{n\\to\\infty}', async ({ page }) => {
    await typeInNewMath(page, ['l', 'i', 'm', 'n', 'ArrowRight', 'i', 'n', 'f', 't', 'y']);
    await expectMathValue(page, '\\lim_{n\\to\\infty}');
  });

  test('guard: "inf" typed into the second box of \\lim is not rewritten -> \\lim_{n\\to\\inf}', async ({ page }) => {
    await typeInNewMath(page, ['l', 'i', 'm', 'n', 'ArrowRight', 'i', 'n', 'f']);
    await expectMathValue(page, '\\lim_{n\\to\\inf}');
  });
});

// ---------- F-05: braket (docs/spec.md §5 E; decision (a): rewrite a fresh bra when ket is typed into its box) ----------

test.describe('F-05 braket', () => {
  test('"braket" gives one bra-ket \\left\\langle□\\middle|□\\right\\rangle', async ({ page }) => {
    await typeInNewMath(page, 'braket');
    await expectMathValue(page, `\\left\\langle${P}\\middle|${P}\\right\\rangle`);
  });

  test('"braket" then "a" puts a in the first slot', async ({ page }) => {
    await typeInNewMath(page, 'braketa');
    await expectMathValue(page, `\\left\\langle a\\middle|${P}\\right\\rangle`);
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => inlineLatexes(page)).toEqual([norm(`\\left\\langle a\\middle|${P}\\right\\rangle`)]);
  });

  // The exported LaTeX of a braket must parse in KaTeX (docs/spec.md §5 I). MathLive 0.111.4 serializes \middle| as
  // \middle{|}, which KaTeX rejects ("Invalid delimiter type 'ordgroup'"), so the export has to write \middle|.
  test('copy-all of a filled braket gives KaTeX-valid \\middle| and no unknown-command warning', async ({ page }) => {
    await typeInNewMath(page, ['b', 'r', 'a', 'k', 'e', 't', 'a', 'ArrowRight', 'b']);
    await expectMathValue(page, '\\left\\langle a\\middle|b\\right\\rangle');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await page.keyboard.press('Control+Shift+c');
    await expect.poll(() => readClipboard(page)).not.toBe('');
    const copied = await readClipboard(page);
    expect(copied.replace(/\s+/g, '')).toBe('$\\left\\langlea\\middle|b\\right\\rangle$');
    expect(parsesInKatex(copied.slice(1, -1))).toBe(true);
    await expect(modeCell(page)).toContainText('전체를 LaTeX로 복사했습니다');
    await expect(modeCell(page)).not.toContainText('알 수 없는 명령');
  });

  // Guards (pass before the fix)
  test('guard: "bra" gives \\left\\langle□\\right|', async ({ page }) => {
    await typeInNewMath(page, 'bra');
    await expectMathValue(page, `\\left\\langle${P}\\right|`);
  });

  test('guard: "ket" gives \\left|□\\right\\rangle', async ({ page }) => {
    await typeInNewMath(page, 'ket');
    await expectMathValue(page, `\\left|${P}\\right\\rangle`);
  });

  test('guard: "bra" then "x" gives \\left\\langle x\\right|', async ({ page }) => {
    await typeInNewMath(page, 'brax');
    await expectMathValue(page, '\\left\\langle x\\right|');
  });

  // A bra whose box already has content is not fresh: "ket" typed after x is an ordinary ket inside it (measured)
  test('guard: "bra" "x" then "ket" is not rewritten (the box was not empty)', async ({ page }) => {
    await typeInNewMath(page, 'braxket');
    await expectMathValue(page, `\\left\\langle x\\left|${P}\\right\\rangle\\right|`);
  });
});

// ---------- F-11: the // shortcut is removed (decision (a)) ----------

test.describe('F-11 no // shortcut', () => {
  test('the live inline shortcut table of a math field has no // entry', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    const keys = await page
      .locator('math-field')
      .first()
      .evaluate((el) => Object.keys((el as unknown as { inlineShortcuts: Record<string, unknown> }).inlineShortcuts));
    expect(keys.length).toBeGreaterThan(50);
    expect(keys).not.toContain('//');
  });

  // Guard (measured): with no // entry each / is MathLive's fraction key, as before
  test('guard: "a//b" is two fractions as before', async ({ page }) => {
    await typeInNewMath(page, 'a//b');
    await expectMathValue(page, `\\frac{a}{\\frac{b}{${P}}}`);
  });
});

// ---------- Shortcuts that build on letters of an earlier conversion (wave 1 review) ----------
// MathLive matches a shortcut against the letters typed so far, including letters an earlier shortcut already converted
// (`sint` gives \sin t at the t, then `theta` still converts). The fix loop decided no change to this matching; these are
// the values of the code before the fix loop, and common physics input depends on them.

test.describe('shortcuts after an earlier conversion keep MathLive matching', () => {
  for (const [keys, expected] of [
    ['sintheta', '\\sin\\theta'],
    ['2sintheta', '2\\sin\\theta'],
    ['x=sintheta', 'x=\\sin\\theta'],
    ['F=mgsintheta', 'F=mg\\sin\\theta'],
    ['sintau', '\\sin\\tau'],
    ['sinthetadtheta', '\\sin\\theta d\\theta'],
    ['costheta', '\\cos\\theta'],
    ['dell', 'd\\ell'],
    ['psigma', 'p\\sigma'],
    ['Repsilon', 'R\\epsilon'],
  ] as const) {
    test(`"${keys}" gives ${expected}`, async ({ page }) => {
      await typeInNewMath(page, keys);
      await expectMathValue(page, expected);
    });
  }

  test('guard: "sint" gives \\sin t', async ({ page }) => {
    await typeInNewMath(page, 'sint');
    await expectMathValue(page, '\\sin t');
  });

  // The cost of that matching (docs/spec.md §5 intro): `intrdr` gives \in\operatorname{tr}dr. A space after `int` ends the
  // match (Space flushes MathLive's inline-shortcut input history), so ∫ r dr can be typed this way.
  test('"int rdr" (with a space) gives \\int rdr', async ({ page }) => {
    await typeInNewMath(page, 'int rdr');
    await expectMathValue(page, '\\int rdr');
  });
});

// ---------- F-13: panel glyphs match what MathLive renders ----------

test.describe('F-13 Greek glyphs in the shortcut panel', () => {
  test('every Greek row label is the glyph MathLive renders for its trigger', async ({ page }) => {
    test.setTimeout(120_000);
    await page.keyboard.press('Control+/');
    await expect(page.locator('.keys')).toBeVisible();
    const rows = await panelRows(page, '그리스 문자');
    expect(rows.length).toBeGreaterThan(30);
    await page.keyboard.press('Control+/');
    await expect(page.locator('.keys')).toHaveCount(0);
    await page.locator('#editor .ProseMirror').click();

    const mismatches: string[] = [];
    for (const { label, triggers } of rows) {
      for (const trigger of triggers) {
        await typeInNewMath(page, trigger);
        await expect.poll(async () => norm(await activeMathValue(page))).toMatch(/^\\[A-Za-z]+$/);
        const glyph = await activeRendered(page);
        if (glyph !== label) mismatches.push(`${trigger}: panel "${label}", rendered "${glyph}"`);
        await page.keyboard.press('Escape');
        await expectTextMode(page);
      }
    }
    expect(mismatches).toEqual([]);
  });

  // The two pairs the review found (V-0196, V-0390), checked one by one in the open panel
  for (const [trigger, glyph] of [
    ['phi', '\u03d5'],
    ['varphi', '\u03c6'],
    ['epsilon', '\u03f5'],
    ['varepsilon', '\u03b5'],
  ] as const) {
    test(`the "${trigger}" row shows ${glyph}, the glyph \\${trigger} renders`, async ({ page }) => {
      await typeInNewMath(page, trigger);
      await expect.poll(() => activeRendered(page)).toBe(glyph);
      await page.keyboard.press('Escape');
      await expectTextMode(page);
      await page.keyboard.press('Control+/');
      await expect(page.locator('.keys')).toBeVisible();
      const row = (await panelRows(page, '그리스 문자')).find((r) => r.triggers.includes(trigger));
      expect(row, `panel row for ${trigger}`).toBeDefined();
      expect(row!.label).toBe(glyph);
    });
  }
});
