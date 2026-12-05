import { expect, test, type Page } from '@playwright/test';
import katex from 'katex';

// Phase 3: 블록 수식 여러 줄 (aligned). 지시서 .omc/plans/phase-3.md 의 e2e 목록을 따른다.

// ---------- helpers (math-mode.spec.ts / copy.spec.ts 에서 필요한 것만 복사) ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

/**
 * 한 글자씩 실제 키 입력. '>' 는 ArrowRight (위·아래 첨자에서 빠져나올 때).
 * `^` 는 첨자로 들어가므로 `v_0^2` 처럼 첨자 뒤에 다시 첨자를 치려면 `v_0>^2` 로 쓴다.
 */
async function pressKeys(page: Page, keys: string): Promise<void> {
  for (const ch of keys) {
    await page.keyboard.press(ch === '>' ? 'ArrowRight' : ch);
    await page.waitForTimeout(30);
  }
}

const strip = (s: string): string => s.replace(/\s+/g, '');
/** smartFence 가 만든 \left( \right) 를 보통 괄호로 되돌려 비교한다 */
const unfence = (s: string): string => s.replaceAll('\\left(', '(').replaceAll('\\right)', ')');

async function getDoc(page: Page): Promise<PMNode> {
  return page.evaluate(
    () =>
      (
        window as unknown as { __simplelatex: { editor: { getJSON(): unknown } } }
      ).__simplelatex.editor.getJSON() as PMNode,
  );
}

/** 문서를 한 줄씩 요약: 문단 = 텍스트(인라인 수식은 $latex$), 블록 수식 = $$latex$$ (공백 제거) */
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

/** docSummary 에서 \left( \right) 를 보통 괄호로 되돌린 것 */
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

// ---------- clipboard (copy.spec.ts 방식) ----------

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

/** 합성 copy 이벤트를 보내고 DataTransfer 의 text/plain 을 돌려준다 */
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

// ---------- 렌더링 검사 (math-field 의 shadow DOM) ----------

/** 블록 수식 안에서 글자가 `=` 하나뿐인 잎 요소들의 왼쪽 x 좌표 (DOM 순서 = 줄 순서) */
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
 * MathLive 빈칸 표시(□) 요소들의 왼쪽 x 좌표.
 * 0.111.4 는 `\placeholder{}` 를 `<span class="ML__cmr">▢</span>` (U+25A2) 로 그린다 (`.ML__placeholder` 는 다른 종류의 칸).
 * 둘 다 찾는다.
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

// ---------- 시나리오 공통 ----------

const ROW1 = 'v^2=v_0>^2+2as';
const ROW2 = '=0+2(9.8)(10)';
const ROW3 = '=196';
const EXPORT_3 = '\\begin{aligned} v^2 &=v_0^2+2as \\\\ &=0+2(9.8)(10) \\\\ &=196 \\end{aligned}';
const DOC_3 = '\\begin{aligned}v^2&=v_0^2+2as\\\\&=0+2(9.8)(10)\\\\&=196\\end{aligned}';

async function startBlock(page: Page): Promise<void> {
  await page.keyboard.press('Control+Shift+m');
  await expectMathMode(page);
}

/** 예시 3줄을 키로 입력한다 (Esc 는 누르지 않음) */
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

// ---------- 예시 3줄 ----------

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

// ---------- 새 줄의 왼쪽 칸 ----------

test.describe('blank cell display', () => {
  test('a new row shows no □ in its empty left cell', async ({ page }) => {
    await startBlock(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    await expectAligned(page, 1);
    const alignX = (await equalsXs(page))[0]!;
    // 빈칸 표시가 있다면 오른쪽 칸(= 의 왼쪽 경계 이후)에만 있다. 왼쪽 칸(= 보다 왼쪽)에는 없다.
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

// ---------- Enter 동작 ----------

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

// ---------- 빈 줄 Backspace ----------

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

// ---------- 나가기 ----------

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

// ---------- 왼쪽 칸에 = ----------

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

// ---------- 복사 ----------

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

// ---------- 인라인 회귀 ----------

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

// ---------- 검토 회귀 (캐럿이 배열 밖, 빈 aligned, 실행 취소 묶음) ----------

/** 블록 수식 a=b / =c 를 만든다 (Esc 는 누르지 않음) */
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

  test('End then Backspace deletes only the last character', async ({ page }) => {
    await typeTwoRows(page);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('End');
    await page.keyboard.press('Backspace');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\begin{aligned}a&=b\\\\&=\\end{aligned}');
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
    await page.keyboard.press('Home');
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

  test('Enter then Esc is undone with a single Ctrl+Z', async ({ page }) => {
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
    await page.keyboard.press('Control+z'); // Enter + 나갈 때 정리
    await page.keyboard.press('Control+z'); // +c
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
