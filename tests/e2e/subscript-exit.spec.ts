import { expect, test, type Page } from '@playwright/test';

// Wave 3, track F, C-01: leaving a subscript automatically (test-review/convenience-plan.md §2, docs/spec.md §3.2, §5).
// Written from the decisions, not from an implementation.
//
// Expected values are written in the serialization MathLive 0.111.4 gives for the intended structure, measured on the code
// before the change by typing the same keys with ArrowRight where the subscript should end (`v_0` ArrowRight `=` gives `v_0=`).
// MathLive writes a one-digit subscript without braces (`v_0`, `t_1`) and a letter subscript with braces (`F_{x}`, `v_{i}`),
// a fraction of two digits as `\frac12`, and `[ ]` with smart fences as `\left\lbrack ... \right\rbrack`.
// Values are compared with all whitespace removed.
//
// Key strings are pressed one key at a time; `→` is ArrowRight, `←` ArrowLeft, `↓` ArrowDown, `⌫` Backspace.
// Every other character is pressed as itself (`>` is the `>` key here, unlike multiline.spec.ts).

// ---------- helpers (copied from accents.spec.ts / shortcut-input.spec.ts) ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

const NAMED_KEYS: Record<string, string> = {
  '→': 'ArrowRight',
  '←': 'ArrowLeft',
  '↓': 'ArrowDown',
  '⌫': 'Backspace',
  '|': 'Shift+Backslash', // keyboard.press('|') arrives as \ in a math field
};

/** Real key presses about 30 ms apart (keyboard.type / insertText bypass MathLive inline shortcuts) */
async function pressKeys(page: Page, keys: string): Promise<void> {
  for (const ch of keys) {
    await page.keyboard.press(NAMED_KEYS[ch] ?? ch);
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

/** Summarizes the document line by line: paragraph = text (inline math as $latex$), block math = $$latex$$ (whitespace removed) */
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

/** Polls the focused math field's value (whitespace removed) until it equals the expected latex */
async function expectValue(page: Page, expected: string): Promise<void> {
  await expect.poll(async () => strip((await focusedMathValue(page)) ?? '(no math focus)')).toBe(strip(expected));
}

/** Ctrl+M (new inline math) and the given keys */
async function typeInNewMath(page: Page, keys: string): Promise<void> {
  await page.keyboard.press('Control+m');
  await expectMathMode(page);
  await pressKeys(page, keys);
}

/** Ctrl+Shift+M (new block math) and the given keys */
async function typeInNewBlock(page: Page, keys: string): Promise<void> {
  await page.keyboard.press('Control+Shift+m');
  await expectMathMode(page);
  await pressKeys(page, keys);
}

/** Types the keys into a new inline math and expects the value */
async function expectTyped(page: Page, keys: string, expected: string): Promise<void> {
  await typeInNewMath(page, keys);
  await expectValue(page, expected);
}

let pageErrors: string[] = [];

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  await page.goto('/');
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

test.afterEach(() => {
  expect(pageErrors).toEqual([]);
});

// ---------- = < > * ----------

test.describe('C-01 = < > * at the end of a subscript leave it, then insert', () => {
  for (const [keys, expected] of [
    ['v_0=', 'v_0='],
    ['m_e*c', 'm_{e}\\cdot c'],
    ['x_0<1', 'x_0<1'],
    ['x_0>1', 'x_0>1'],
    ['F=m_e*a', 'F=m_{e}\\cdot a'],
  ] as const) {
    test(`"${keys}" -> ${expected}`, async ({ page }) => {
      await expectTyped(page, keys, expected);
    });
  }

  test('"v_0=at" reaches the document as v_0=at (Esc)', async ({ page }) => {
    await expectTyped(page, 'v_0=at', 'v_0=at');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['$v_0=at$']);
  });
});

// ---------- ^ ----------

test.describe('C-01 ^ at the end of a subscript leaves it and puts a superscript on the same base', () => {
  test('"v_0^2" -> v_0^2 (one atom with both scripts, not v_{0^2})', async ({ page }) => {
    await expectTyped(page, 'v_0^2', 'v_0^2');
  });

  // The superscript still leaves after one digit (MathLive smartSuperscript), so the whole equation types straight through
  test('"v^2=v_0^2+2as" -> v^2=v_0^2+2as (the multiline example without ArrowRight)', async ({ page }) => {
    await expectTyped(page, 'v^2=v_0^2+2as', 'v^2=v_0^2+2as');
  });
});

// ---------- / ----------

test.describe('C-01 / at the end of a subscript leaves it, and MathLive builds the fraction with its implicit numerator', () => {
  for (const [keys, expected] of [
    ['v_0/t', '\\frac{v_0}{t}'],
    ['2v_0/t', '\\frac{2v_0}{t}'],
    ['m_1/m_2', '\\frac{m_1}{m_2}'],
    ['v_i/t', '\\frac{v_{i}}{t}'], // an index letter does not keep / inside (only + and - wait for the next key)
    ['t_1/2', '\\frac{t_1}{2}'], // known cost (plan §2): no longer t_{1/2}
  ] as const) {
    test(`"${keys}" -> ${expected}`, async ({ page }) => {
      await expectTyped(page, keys, expected);
    });
  }

  test('guard: "/" first in the empty subscript still gives a fraction in it: "t_/1↓2" -> t_{\\frac12}', async ({
    page,
  }) => {
    await expectTyped(page, 't_/1↓2', 't_{\\frac12}');
  });
});

// ---------- + - ----------

test.describe('C-01 + - at the end of a subscript leave it', () => {
  for (const [keys, expected] of [
    ['v_0+', 'v_0+'],
    ['v=v_0+at', 'v=v_0+at'],
    ['F_x+F_y', 'F_{x}+F_{y}'],
    ['T_1-T_2', 'T_1-T_2'],
  ] as const) {
    test(`"${keys}" -> ${expected}`, async ({ page }) => {
      await expectTyped(page, keys, expected);
    });
  }

  test('"v=v_0+at" reaches the document as v=v_0+at (Esc)', async ({ page }) => {
    await expectTyped(page, 'v=v_0+at', 'v=v_0+at');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['$v=v_0+at$']);
  });

  // Only lowercase i j k l m n are index letters (plan §2)
  test('an uppercase letter is not an index letter: "a_N+1" -> a_{N}+1', async ({ page }) => {
    await expectTyped(page, 'a_N+1', 'a_{N}+1');
  });
});

test.describe('C-01 + - behind an index letter (i j k l m n): the next key decides', () => {
  // A digit or i j k n keeps the operator inside (guards: today everything stays inside)
  for (const [keys, expected] of [
    ['a_n+1', 'a_{n+1}'],
    ['x_i+j', 'x_{i+j}'],
    ['a_n-1', 'a_{n-1}'],
    ['a_m+1', 'a_{m+1}'],
    ['x_l-1', 'x_{l-1}'],
    ['T_j+k', 'T_{j+k}'],
    ['x_k-i', 'x_{k-i}'],
    ['a_m+n', 'a_{m+n}'],
    ['a_2n+1', 'a_{2n+1}'], // the last character of the subscript decides
  ] as const) {
    test(`guard: "${keys}" keeps the operator inside -> ${expected}`, async ({ page }) => {
      await expectTyped(page, keys, expected);
    });
  }

  // Anything else moves the operator out first and is then inserted after it
  for (const [keys, expected] of [
    ['E_k+E_p', 'E_{k}+E_{p}'],
    ['v_i+at', 'v_{i}+at'],
    ['x_n+m', 'x_{n}+m'], // m is an index letter for the subscript's last character, but not one of the next keys (digit, i j k n)
  ] as const) {
    test(`"${keys}" moves the operator out -> ${expected}`, async ({ page }) => {
      await expectTyped(page, keys, expected);
    });
  }

  test('"E_k+" keeps + inside for now (E_{k+}); the next key E moves it out -> E_{k}+E_{p}', async ({ page }) => {
    await expectTyped(page, 'E_k+', 'E_{k+}');
    await pressKeys(page, 'E_p');
    await expectValue(page, 'E_{k}+E_{p}');
  });

  test('guard: leaving the math right after "a_n+" (Esc) keeps a_{n+} in the document', async ({ page }) => {
    await expectTyped(page, 'a_n+', 'a_{n+}');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['$a_{n+}$']);
  });

  test('guard: moving the caret after "a_n+" (ArrowRight) keeps + inside: "a_n+→b" -> a_{n+}b', async ({ page }) => {
    await expectTyped(page, 'a_n+→b', 'a_{n+}b');
  });
});

// ---------- ) ] ----------

test.describe('C-01 ) ] leave the subscript when the opening bracket is outside it (smart fences)', () => {
  // MathLive's smart fence already closes the outer ( from inside the subscript today
  test('guard: "f(x_0)" -> f\\left(x_0\\right)', async ({ page }) => {
    await expectTyped(page, 'f(x_0)', 'f\\left(x_0\\right)');
  });

  test('guard: "f(x_0)=1" -> f\\left(x_0\\right)=1', async ({ page }) => {
    await expectTyped(page, 'f(x_0)=1', 'f\\left(x_0\\right)=1');
  });

  // Today the ] closes the fence and a stray ] is inserted after it: \left\lbrack x_0\right\rbrack]
  test('"[x_0]" -> \\left\\lbrack x_0\\right\\rbrack (no stray ])', async ({ page }) => {
    await expectTyped(page, '[x_0]', '\\left\\lbrack x_0\\right\\rbrack');
  });

  test('guard: a bracket opened inside the subscript closes inside: "x_(i)" -> x_{\\left(i\\right)}', async ({ page }) => {
    await expectTyped(page, 'x_(i)', 'x_{\\left(i\\right)}');
  });

  test('guard: "x_(i+1)" -> x_{\\left(i+1\\right)}', async ({ page }) => {
    await expectTyped(page, 'x_(i+1)', 'x_{\\left(i+1\\right)}');
  });
});

// ---------- letters, digits, comma ----------

test.describe('C-01 letters, digits and , stay in the subscript', () => {
  for (const [keys, expected] of [
    ['x_12', 'x_{12}'],
    ['x_ab', 'x_{ab}'],
    ['x_1,2', 'x_{1,2}'],
  ] as const) {
    test(`guard: "${keys}" -> ${expected}`, async ({ page }) => {
      await expectTyped(page, keys, expected);
    });
  }
});

// ---------- where the rule applies ----------

test.describe('C-01 the rule applies only at the end of a non-empty subscript with no selection', () => {
  test('guard: empty subscript: "x_=" -> x_{=}', async ({ page }) => {
    await expectTyped(page, 'x_=', 'x_{=}');
  });

  test('guard: caret not at the end: "x_ab←=" -> x_{a=b}', async ({ page }) => {
    await expectTyped(page, 'x_ab←=', 'x_{a=b}');
  });

  // The rule depends on where the caret is when the key is pressed, not on how it got there
  test('caret moved back to the end of the subscript with arrows: "x_0←→=" -> x_0=', async ({ page }) => {
    await expectTyped(page, 'x_0←→=', 'x_0=');
  });

  test('guard: selection at the end (Shift+ArrowLeft over b), then "=" replaces it inside -> x_{a=}', async ({
    page,
  }) => {
    await expectTyped(page, 'x_ab', 'x_{ab}');
    await page.keyboard.press('Shift+ArrowLeft');
    await page.waitForTimeout(30);
    await pressKeys(page, '=');
    await expectValue(page, 'x_{a=}');
  });
});

// ---------- big operators and named functions ----------

test.describe('C-01 big operators keep their lower limit for every key except ^, which moves to the upper limit', () => {
  test('"sum" "n=1" "^" "N" -> \\sum_{n=1}^{N} (= stays in the limit, ^ reuses the upper placeholder)', async ({
    page,
  }) => {
    await expectTyped(page, 'sumn=1', '\\sum_{n=1}^{\\placeholder{}}');
    await pressKeys(page, '^N');
    await expectValue(page, '\\sum_{n=1}^{N}');
  });

  test('"int" "_0^1" -> \\int_0^1', async ({ page }) => {
    await expectTyped(page, 'int_0^1', '\\int_0^1');
  });

  // Measured today: \lim_{x\to0\to\placeholder{}} (the -> typed in the first box comes before the template's own \to□).
  // C-01 only requires that nothing typed leaves the limit.
  test('guard: "lim" "x->0" keeps x\\to0 in the limit (nothing after the subscript)', async ({ page }) => {
    await typeInNewMath(page, 'limx->0');
    await expect.poll(async () => strip((await focusedMathValue(page)) ?? '')).toMatch(/^\\lim_\{x\\to0.*\}$/);
  });

  test('guard: "+" at the end of a non-empty \\lim limit stays: "lim" "x" "→" "0+" -> \\lim_{x\\to0+}', async ({
    page,
  }) => {
    await expectTyped(page, 'limx→0+', '\\lim_{x\\to0+}');
  });

  test('guard: ">" at the end of a \\min subscript stays: "min_x>0" -> \\min_{x>0}', async ({ page }) => {
    await expectTyped(page, 'min_x>0', '\\min_{x>0}');
  });

  // Orchestrator's reading of convenience-plan §2 (reported at Gate 1): `^` moves to the upper limit only for operators that
  // have one (\sum, \prod, \int: MathLive extensible symbols). \lim, \min, \max, \log and the like have none, and a one-sided
  // limit needs `^` inside the limit, so there `^` stays inside as today.
  test('guard: "^" at the end of a \\lim limit stays inside (one-sided limit): "lim" "x" "→" "0^+" -> \\lim_{x\\to0^{+}}', async ({
    page,
  }) => {
    await expectTyped(page, 'limx→0^+', '\\lim_{x\\to0^{+}}');
  });
});

// ---------- upright letters ----------

test.describe('C-01 upright letters (rm) are not index letters', () => {
  test('"v_" "rm" "n" "+" -> v_{\\mathrm{n}}+ (+ after the subscript)', async ({ page }) => {
    await expectTyped(page, 'v_rmn', 'v_{\\mathrm{n}}');
    await pressKeys(page, '+');
    await expectValue(page, 'v_{\\mathrm{n}}+');
  });
});

// ---------- operator shortcuts of several characters ----------

test.describe('C-01 operator shortcuts of several characters convert and end up outside the subscript', () => {
  // Commands measured on the current code (the same keys typed after ArrowRight)
  for (const [keys, expected] of [
    ['x_0->', 'x_0\\to'],
    ['a_n->', 'a_{n}\\to'], // - behind an index letter waits; > moves it out and the -> shortcut still converts
    ['x_0<=', 'x_0\\le'],
    ['x_0>=', 'x_0\\ge'],
    ['x_0!=', 'x_0\\ne'], // ! stays inside; the converted \ne is moved out
    ['x_0~~', 'x_0\\approx'], // the first ~ stays inside; the converted \approx is moved out
    ['x_0+-', 'x_0\\pm'],
  ] as const) {
    test(`"${keys}" -> ${expected}, and the caret is after it ("1" -> ${expected}1)`, async ({ page }) => {
      await expectTyped(page, keys, expected);
      await pressKeys(page, '1');
      await expectValue(page, `${expected}1`);
    });
  }
});

// ---------- Backspace and undo ----------

test.describe('C-01 Backspace and undo right after an automatic exit', () => {
  // keys, value after the automatic exit, value after one Backspace (the typed operator is deleted, nothing else)
  for (const [keys, afterExit, afterBackspace] of [
    ['v_0=', 'v_0=', 'v_0'],
    ['v_0+', 'v_0+', 'v_0'],
    ['m_e*', 'm_{e}\\cdot', 'm_{e}'],
    ['v_0^', 'v_0^{}', 'v_0'], // the empty superscript MathLive's ^ creates
    ['v_0/', '\\frac{v_0}{\\placeholder{}}', 'v_0'], // the fraction with the empty denominator
  ] as const) {
    test(`"${keys}" -> ${afterExit}, then Backspace -> ${afterBackspace} (still in math)`, async ({ page }) => {
      await expectTyped(page, keys, afterExit);
      await pressKeys(page, '⌫');
      await expectValue(page, afterBackspace);
      await expectMathMode(page);
    });
  }

  // One undo step as for any typed character: "=" typed after a pause (prosemirror-history groups input within 500 ms)
  test('"v_0", pause, "=", pause, Ctrl+Z -> v_0 in one step (still in math); Ctrl+Y -> v_0=', async ({ page }) => {
    await expectTyped(page, 'v_0', 'v_0');
    await page.waitForTimeout(700);
    await pressKeys(page, '=');
    await expectValue(page, 'v_0=');
    await page.waitForTimeout(700);
    await page.keyboard.press('Control+z');
    await expectValue(page, 'v_0');
    await expectMathMode(page);
    await page.keyboard.press('Control+y');
    await expectValue(page, 'v_0=');
  });
});

// ---------- accents ----------

test.describe('C-01 inside an accent the accent rule goes first', () => {
  test('"vecv_0=" -> \\vec{v}_0=', async ({ page }) => {
    await expectTyped(page, 'vecv_0=', '\\vec{v}_0=');
  });

  // The accent rule goes first, then the subscript rule: `=` leaves the accent, lands at the end of the subscript, and
  // leaves that too (orchestrator's reading of "the accent rule goes first", reported at Gate 1)
  test('"x_" "vecv" "=" -> x_{\\vec{v}}= (both rules in a row)', async ({ page }) => {
    await expectTyped(page, 'x_vecv=', 'x_{\\vec{v}}=');
  });
});

// ---------- superscripts ----------

test.describe('C-01 superscripts are unchanged', () => {
  test('guard: "x^2y" -> x^2y', async ({ page }) => {
    await expectTyped(page, 'x^2y', 'x^2y');
  });

  test('guard: "x^a+b" -> x^{a+b} (+ at the end of a superscript stays)', async ({ page }) => {
    await expectTyped(page, 'x^a+b', 'x^{a+b}');
  });
});

// ---------- block math ----------

test.describe('C-01 in block math and multi-line math', () => {
  test('block math "v^2=v_0^2+2as" -> v^2=v_0^2+2as', async ({ page }) => {
    await typeInNewBlock(page, 'v^2=v_0^2+2as');
    await expectValue(page, 'v^2=v_0^2+2as');
  });

  // Today the = goes into the subscript, so the first line has no alignment point: \begin{aligned}&v_{0=at}\\&=1\end{aligned}
  test('block math "v_0=at" Enter "=1" Esc: the first line aligns at its = -> \\begin{aligned}v_0&=at\\\\&=1\\end{aligned}', async ({
    page,
  }) => {
    await typeInNewBlock(page, 'v_0=at');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(30);
    await pressKeys(page, '=1');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummary(page))[0]).toBe('$$\\begin{aligned}v_0&=at\\\\&=1\\end{aligned}$$');
  });
});

// ---------- wave 3 review follow-ups ----------

// Letters stay (plan §2): a shortcut typed with letters at the end of a subscript converts inside it and stays there, as
// before C-01. Only shortcuts made of symbols (`->` `<=` `>=` `!=` `~~` `+-` and the like) end up after the subscript. This
// also keeps a shortcut that gives several atoms in one piece (`divv` used to be split as x_{0\nabla}\cdot v).
test.describe('C-01 review: shortcuts typed with letters stay inside the subscript', () => {
  for (const [keys, expected] of [
    ['x_0divv', 'x_{0\\nabla\\cdot v}'],
    ['x_0curlv', 'x_{0\\nabla\\times v}'],
    ['x_0in', 'x_{0\\in}'],
    ['x_0times', 'x_{0\\times}'],
  ] as const) {
    test(`"${keys}" -> ${expected}`, async ({ page }) => {
      await expectTyped(page, keys, expected);
    });
  }

  test('guard: a symbol shortcut still ends up outside: "x_0!=1" -> x_0\\ne1', async ({ page }) => {
    await expectTyped(page, 'x_0!=1', 'x_0\\ne1');
  });
});

// Absolute values (orchestrator's reading of "`)` `]` leave when the matching opening bracket is outside", reported at Gate
// 1): `|` closes an outer |…| instead of opening a new one inside the subscript.
test.describe('C-01 review: | leaves the subscript when an outer | is open', () => {
  test('"|v_0|" -> \\left|v_0\\right|', async ({ page }) => {
    await expectTyped(page, '|v_0|', '\\left|v_0\\right|');
  });

  test('"|F_1|=2" -> \\left|F_1\\right|=2', async ({ page }) => {
    await expectTyped(page, '|F_1|=2', '\\left|F_1\\right|=2');
  });

  test('guard: a | opened inside the subscript closes inside: "x_|a|" -> x_{\\left|a\\right|}', async ({ page }) => {
    await expectTyped(page, 'x_|a|', 'x_{\\left|a\\right|}');
  });
});

test.describe('C-01 review: more limits and Backspace', () => {
  test('"prod" "i=1" "^" "N" -> \\prod_{i=1}^{N}', async ({ page }) => {
    await expectTyped(page, 'prodi=1^N', '\\prod_{i=1}^{N}');
  });

  // Backspace right after a symbol shortcut: §3.2 (Desmos style) when the shortcut converted outside the subscript; a
  // shortcut whose first character waited inside converts there and is moved out, which empties MathLive's input history,
  // so Backspace deletes the whole symbol (documented in spec §3.2)
  test('"x_0->" then Backspace -> x_0- (the shortcut converted outside)', async ({ page }) => {
    await expectTyped(page, 'x_0->', 'x_0\\to');
    await pressKeys(page, '⌫');
    await expectValue(page, 'x_0-');
  });

  test('"x_0!=" then Backspace -> x_0 (converted inside and moved out: the whole symbol goes)', async ({ page }) => {
    await expectTyped(page, 'x_0!=', 'x_0\\ne');
    await pressKeys(page, '⌫');
    await expectValue(page, 'x_0');
  });

  test('second line of block math: "a=b" Enter "v_0=1" -> line 2 aligns at its =', async ({ page }) => {
    await typeInNewBlock(page, 'a=b');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(30);
    await pressKeys(page, 'v_0=1');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(async () => (await docSummary(page))[0]).toBe('$$\\begin{aligned}a&=b\\\\v_0&=1\\end{aligned}$$');
  });
});
