import { expect, test, type Page } from '@playwright/test';
import katex from 'katex';
import { shortcutCatalog } from '../../src/editor/mathlive/shortcutCatalog';
import { normalizeLatex } from '../../src/editor/serialize/normalize';

// Local-files plan, phase L0: notes will be stored as text with normalized LaTeX (local-files-plan.md §3.3) and read
// back into MathLive. A failing entry here is a real finding (the remedy belongs to the next phase): do not skip or
// weaken it.
//
// What is re-read: the string the file will hold, stored = normalizeLatex(field.value) (what
// src/editor/serialize/toLatex.ts writes for a formula).
// What is compared: MathLive 0.111.4 keeps the source text of each parsed command (Atom.verbatimLatex) and serializes
// an atom from it until that atom is edited, so `value` of a fresh field returns its input verbatim and a comparison
// of values could not fail. Both sides of every comparison are therefore the expanded serialization,
// `getValue('latex-expanded')` (MathfieldElement.getValue in node_modules/mathlive/mathlive.mjs), which skips the
// verbatim text and serializes each atom from what MathLive parsed (and expands macros), passed through normalizeLatex.
//
// Checked:
// 1. For every trigger of every catalog entry: the trigger is typed key by key into an inline formula in the app
//    (and, where it leaves an empty box, once more with the first box filled). stored = normalizeLatex(field.value);
//    a fresh <math-field> (not configured by the app, as a parser of the stored text would see it) gets
//    value = stored; normalizeLatex(fresh.getValue('latex-expanded')) === normalizeLatex(field.getValue('latex-expanded')),
//    and the fresh field reports no LaTeX syntax errors (`errors`). Exception: the three EMPTY_BOX_DROPS (pinned below).
// 2. For whole-solution strings s (already in the stored form): fresh1.value = s; stored = normalizeLatex(fresh1.value);
//    fresh2.value = stored. normalizeLatex(fresh1 expanded) === normalizeLatex(fresh2 expanded), neither field reports
//    errors, and KaTeX parses stored (with the options the app's export check uses, src/editor/serialize/validate.ts).
// Not checked: that the re-read formula renders the same, that stored equals s, KaTeX for the catalog triggers, that
// the editor's document holds field.value (the app's own tests cover that), and anything about the text around the
// formulas (the file format itself is phase L1).

// ---------- helpers (only the ones needed, copied from panel-settings.spec.ts) ----------

/** Real key presses, one character at a time (keyboard.type / insertText bypass MathLive inline shortcuts) */
async function pressKeys(page: Page, keys: string): Promise<void> {
  for (const ch of keys) {
    await page.keyboard.press(ch);
    await page.waitForTimeout(30);
  }
}

const activeTag = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.tagName);

const modeCell = (page: Page) => page.locator('[data-status="mode"]');

async function expectMathMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('수식 모드');
}

// ---------- helpers for this file only ----------

type Field = HTMLElement & { value: string; errors: unknown[]; getValue(format: string): string };

/** The formula being typed in the editor (the fresh test fields are appended to body, outside #editor) */
const editorMath = (page: Page) => page.locator('#editor math-field').first();

const editorMathValue = (page: Page): Promise<string> => editorMath(page).evaluate((el) => (el as Field).value);

/**
 * The formula value once the late MathLive events and the app's fixes after them have run:
 * the same value read twice 150 ms apart.
 */
async function settledValue(page: Page): Promise<string> {
  let previous = await editorMathValue(page);
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(150);
    const current = await editorMathValue(page);
    if (current === previous) return current;
    previous = current;
  }
  throw new Error(`the formula value kept changing: ${JSON.stringify(previous)}`);
}

/** A formula's `value` and its expanded serialization */
type Forms = { value: string; expanded: string };

/** Both forms of the formula in the editor (read once its value has settled) */
const editorMathForms = (page: Page): Promise<Forms> =>
  editorMath(page).evaluate((el) => ({ value: (el as Field).value, expanded: (el as Field).getValue('latex-expanded') }));

/**
 * Puts latex into a fresh <math-field> (not configured by the app, as a parser of the stored text would see it) and
 * returns its value and expanded serialization with the LaTeX syntax errors it found (`errors`, public API). The
 * field is removed afterwards.
 */
function readIntoFreshField(page: Page, latex: string): Promise<Forms & { errors: unknown[] }> {
  return page.evaluate(async (value) => {
    const mf = document.createElement('math-field') as HTMLElement & {
      value: string;
      errors: unknown[];
      getValue(format: string): string;
    };
    const mounted = new Promise<void>((resolve, reject) => {
      mf.addEventListener('mount', () => resolve(), { once: true });
      setTimeout(() => reject(new Error('the fresh math-field did not mount')), 5000);
    });
    document.body.append(mf);
    await mounted;
    mf.value = value;
    const back = { value: mf.value, expanded: mf.getValue('latex-expanded'), errors: [...mf.errors] };
    mf.remove();
    return back;
  }, latex);
}

/**
 * A typed formula as the file will hold it, stored = normalizeLatex(field.value), read into a fresh field, parses to
 * the same formula: typed = normalizeLatex(field expanded), reread = normalizeLatex(fresh expanded), reread === typed
 * (or the pinned `expected`).
 */
async function expectReread(page: Page, field: Forms, what: string, expected?: string): Promise<void> {
  const stored = normalizeLatex(field.value);
  const typed = normalizeLatex(field.expanded);
  const fresh = await readIntoFreshField(page, stored);
  const reread = normalizeLatex(fresh.expanded);
  // Recorded on passing tests too (JSON/HTML reporters), so the whole table can be reviewed
  test.info().annotations.push({
    type: what,
    description: `stored ${JSON.stringify(stored)}: typed ${JSON.stringify(typed)} -> reread ${JSON.stringify(reread)}`,
  });
  expect
    .soft(reread, `${what}: stored ${JSON.stringify(stored)}, typed ${JSON.stringify(typed)}, re-read ${JSON.stringify(reread)}`)
    .toBe(expected ?? typed);
  expect.soft(fresh.errors, `${what}: MathLive syntax errors reading ${JSON.stringify(stored)}`).toEqual([]);
}

/** Keys typed before the trigger so that it converts: units only right after a digit, / ^ _ need a base */
function keysBefore(group: string, trigger: string): string {
  if (group === '단위') return '3';
  if (trigger === '/' || trigger === '^' || trigger === '_') return 'x';
  return '';
}

// L0 finding (2026-12-17, unchanged with the stored-form comparison): re-reading the stored text of these triggers as
// typed (boxes left empty) drops the empty box. Stored and typed (expanded) are \sqrt[]{}, \bm{} and \mathrm{}; the
// re-read expanded forms are \sqrt{} and, for the other two, nothing. The formula renders the same (KaTeX draws no
// index for \sqrt[]{} and nothing for an empty \bm{} / \mathrm{}); their filled forms survive. The file format (phase L1)
// decides how to store empty boxes. The re-read results are pinned here so that a change in either direction is noticed.
const EMPTY_BOX_DROPS: Readonly<Record<string, string>> = { nthroot: '\\sqrt{}', bf: '', rm: '' };

/** Typed into the first empty box the trigger leaves (the "filled" variant, as in 'sqrtx' / 'vecF' in panel-settings) */
const FILL = 'x';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

// ---------- 1. Every catalog trigger ----------

test.describe('catalog triggers: normalized LaTeX survives a MathLive re-read', () => {
  for (const { group, triggers } of shortcutCatalog) {
    for (const trigger of triggers) {
      test(`[${group}] "${trigger}"`, async ({ page }) => {
        const keys = keysBefore(group, trigger) + trigger;
        await page.keyboard.press('Control+m');
        await expectMathMode(page);
        await pressKeys(page, keys);
        const raw = await settledValue(page);
        // The shortcut really converted (otherwise the check below would only re-read plain letters)
        expect(raw.replace(/\s+/g, ''), `"${keys}" was not converted`).not.toBe(keys);
        const typed = await editorMathForms(page);

        // A trigger that leaves an empty box (a placeholder, or an empty script such as `x^{}`) is checked as typed
        // and with the first box filled
        let filled: Forms | null = null;
        if (raw.includes('\\placeholder') || raw.includes('{}')) {
          await expectMathMode(page);
          await pressKeys(page, FILL);
          const rawFilled = await settledValue(page);
          expect(rawFilled, `"${keys}${FILL}" did not change the formula`).not.toBe(raw);
          filled = await editorMathForms(page);
        }

        await expectReread(page, typed, `"${keys}" (as typed, value ${JSON.stringify(raw)})`, EMPTY_BOX_DROPS[trigger]);
        if (filled !== null) await expectReread(page, filled, `"${keys}${FILL}" (first box filled)`);
      });
    }
  }
});

// ---------- 2. Whole-solution strings the file format will hold ----------

const SOLUTIONS: readonly string[] = [
  String.raw`\frac{1}{2}mv^{2}`,
  String.raw`\begin{aligned}F&=ma\\&=10\,\mathrm{N}\end{aligned}`,
  String.raw`\begin{aligned}v&=v_{0}+at\\x&=v_{0}t+\frac{1}{2}at^{2}\\v^{2}-v_{0}^{2}&=2ax\end{aligned}`,
  String.raw`3\mathrm{mm}`,
  String.raw`9.8\,\mathrm{m/s^{2}}`,
  String.raw`\vec{F}=m\vec{a}`,
  String.raw`\mathbf{F}=q\vec{v}\times\vec{B}`,
  String.raw`x^{\prime\prime}`,
  String.raw`f^{\prime}(x)`,
  String.raw`30^{\circ}`,
  String.raw`\sqrt[3]{x}+\sqrt{2}`,
  String.raw`\left|\vec{v}\right|=\sqrt{v_{x}^{2}+v_{y}^{2}}`,
  String.raw`\frac{\mathrm{d}x}{\mathrm{d}t}`,
  String.raw`\frac{\partial^{2}u}{\partial x^{2}}`,
  String.raw`\int_{0}^{1}x^{2}\,\mathrm{d}x=\frac{1}{3}`,
  String.raw`\sum_{n=1}^{\infty}\frac{1}{n^{2}}=\frac{\pi^{2}}{6}`,
  String.raw`\lim_{x\to0}\frac{\sin x}{x}=1`,
  // What liminf, limsup and braket are meant to produce (typing them does not yet: fix-loop items F-04, F-05)
  String.raw`\liminf_{n\to\infty}a_{n}\leq\limsup_{n\to\infty}a_{n}`,
  String.raw`\left\langle\middle|\right\rangle`,
  String.raw`\mathrm{e}^{\mathrm{i}\pi}=-1`,
  String.raw`\begin{pmatrix}a&b\\c&d\end{pmatrix}`,
  String.raw`\left\langle\psi\middle|\phi\right\rangle`,
  String.raw`E=\hbar\omega`,
  String.raw`a\overset{?}{=}b`,
  String.raw`\operatorname{sgn}(x)`,
  String.raw`\nabla\cdot\vec{E}=\frac{\rho}{\varepsilon_{0}}`,
  String.raw`\Delta x\Delta p\geq\frac{\hbar}{2}`,
];

/** The KaTeX error for latex, or null if KaTeX parses it (the options of countInvalidMath in validate.ts, inline) */
function katexError(latex: string): string | null {
  try {
    katex.renderToString(latex, { throwOnError: true, strict: 'ignore', displayMode: false });
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

test.describe('whole-solution strings: normalized LaTeX survives a MathLive re-read', () => {
  for (const solution of SOLUTIONS) {
    test(`"${solution}"`, async ({ page }) => {
      const first = await readIntoFreshField(page, solution);
      const stored = normalizeLatex(first.value);
      const second = await readIntoFreshField(page, stored);
      const a = normalizeLatex(first.expanded);
      const b = normalizeLatex(second.expanded);
      test.info().annotations.push({
        type: 'solution',
        description: `s ${JSON.stringify(solution)} -> stored ${JSON.stringify(stored)}; expanded a ${JSON.stringify(a)}, re-read b ${JSON.stringify(b)}`,
      });
      expect.soft(b, `stored ${JSON.stringify(stored)}: s parsed as ${JSON.stringify(a)}, stored re-read as ${JSON.stringify(b)}`).toBe(a);
      expect.soft(first.errors, `MathLive syntax errors reading s ${JSON.stringify(solution)}`).toEqual([]);
      expect.soft(second.errors, `MathLive syntax errors reading stored ${JSON.stringify(stored)}`).toEqual([]);
      expect.soft(katexError(stored), `KaTeX parses stored ${JSON.stringify(stored)}`).toBeNull();
    });
  }
});
