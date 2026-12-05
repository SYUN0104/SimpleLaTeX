import { expect, test, type Page } from '@playwright/test';
import katex from 'katex';

// ---------- helpers ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

/** 한 글자씩 실제 키 입력 (keyboard.type / insertText 는 MathLive 단축어를 거치지 않는다) */
async function pressKeys(page: Page, keys: string): Promise<void> {
  // 사람이 치는 속도에 가깝게 키 사이를 띄운다. MathLive의 selection-change·input 이벤트가
  // 수십 ms 늦게 와서, 1ms 간격의 기계 입력에서는 bf·rm 빈칸 스타일 보정이 따라가지 못한다.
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

/** 문서를 한 줄씩 요약: 문단 = 텍스트(인라인 수식은 $latex$), 블록 수식 = $$latex$$ */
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

/** 인라인 수식을 만들고 latex 를 입력한 뒤 Esc 로 수식 뒤로 나온다 */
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

// ---------- 3.1 문장 모드 ----------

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

// ---------- 3.2 진입 ----------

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

// ---------- 3.2 탈출 ----------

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

// ---------- 3.2 문장에서 수식으로 들어가기 ----------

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

// ---------- 빈 수식 삭제 ----------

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

// ---------- 블록 수식 ----------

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

  // Phase 3: 블록 Enter 는 줄 추가 (자세한 흐름은 multiline.spec.ts). 여기서는 수식 안에 남는지만 본다
  test('Enter inside a block stays in the block and adds a row', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Enter');
    await expectMathMode(page);
    expect(strip(await mathValue(page, 'div.math-block math-field'))).toContain('\\begin{aligned}');
  });
});

// ---------- 한글 차단 ----------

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

// ---------- 단축어 ----------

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
  // 끈 항목: 글자 그대로 남아야 한다
  ['ii', 'ii'],
  ['xx', 'xx'],
  ['dx', 'dx'],
  ['Tii', 'Tii'],
  ['with', 'with'],
  // AFTER_NOT_LETTER 충돌 방지
  // (pin → π n, mint → min t 는 pi·min 단축어가 먼저 걸리는 정상 동작이라 다른 단어로 확인)
  ['ain', 'ain'],
  ['aint', 'aint'],
  ['abfr', 'a\\mathbf{r}'],
  ['=int', '=\\int'],
  ['x=in', 'x=\\in'],
  // 정확한 직렬화가 불확실한 항목은 핵심 명령만 확인
  ['v_rmout', /\\mathrm\{out\}/],
  // 장식 안 끝에서 글자가 아닌 키를 누르면 장식 밖으로 나간다 (글자는 안에 남는다)
  ['veca=vecF/m', '\\vec{a}=\\frac{\\vec{F}}{m}'],
  ['dottheta^2', '\\dot{\\theta}^2'],
  ['ddotx+dotx=0', '\\ddot{x}+\\dot{x}=0'],
  ['vecomega*vecr', '\\vec{\\omega}\\cdot\\vec{r}'],
  // 글자로 치는 연산 단축어도 장식 밖으로
  ['vecFtimesvecB', '\\vec{F}\\times\\vec{B}'],
  ['vecFcrossB', '\\vec{F}\\timesB'], // 받은 값의 공백을 지우고 비교한다 (실제 값은 \vec{F}\times B)
  ['vecv_0', '\\vec{v}_0'],
  // 단위 rad: 숫자 뒤에서만 곧은 글씨 (grad 는 ∇ 그대로)
  ['2rad', '2\\mathrm{rad}'],
  ['grad', '\\nabla'],
  // 앞 글자의 곧은 글씨가 뒤 글자로 번지지 않는다 (dv 의 \mathrm{d} 뒤 x 는 기울임)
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

// ---------- 리뷰 회귀 ----------

type Found = { latex: string; inline: boolean };

/** 문서 안의 모든 수식 노드 (재귀) */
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

/** 포커스가 수식 밖일 때 문서에 빈 수식 노드가 없어야 한다 */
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
    // 수식을 넣은 동작과 첫 입력은 한 번의 실행 취소 단위라 수식째 사라질 수 있다. 어느 쪽이든 xy 로 되살아나면 안 된다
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

  // 재검토(2차)에서 재현된 경우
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

  // 사용자 점검(Phase 1)에서 보고된 경우: `\` 로 LaTeX 명령을 치다가 지우면 수식이 통째로 지워졌다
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

  // 사용자 점검(Phase 1): 단축어로 바뀐 기호 뒤 Backspace 는 마지막 글자만 지운다 (A안, Desmos 방식).
  // MathLive 기본은 기호를 통째로 지우면서 입력 기록에 앞 글자를 남겨, 다음 글자에서 기호가 되살아났다.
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
      // 문서에도 반영되고, 화면에 그려진 것도 값과 같아야 한다 (다시 그리지 않아 옛 기호가 남던 문제)
      await expect.poll(() => docLatex(page)).toBe(afterBackspace);
      await expect.poll(() => renderedMath(page)).not.toContain(hidden);
      await pressKeys(page, next);
      await expect.poll(async () => strip(await mathValue(page))).toBe(final);
    });
  }

  // 재검토: 단축어 뒤 글자 하나를 더 쳤다 지운 다음 Backspace 도 기호를 되살리지 않는다
  for (const [typed, afterBackspaces, next, final] of [
    ['x+alphab', 'x+alph', 'a', 'x+\\alpha'],
    ['3kmx', '3k', 'g', '3\\operatorname{\\mathrm{kg}}'],
  ] as const) {
    test(`Backspace twice after "${typed}" goes back one letter at a time`, async ({ page }) => {
      await page.keyboard.press('Control+m');
      await expectMathMode(page);
      // 간격 없이 빠르게 친다 (늦게 오는 input 이벤트로 판정하던 구현이 여기서 틀렸다)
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

  // 독립 검토: 실행 취소로 필드 값이 바뀌어도 단축어 입력 기록이 남아, Backspace 가 지운 내용을 되살렸다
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

  // 독립 검토: 단축어가 아닌 변환(지수 표기 2e3 → 2×10³, 괄호 자동 닫기)은 MathLive 기본 Backspace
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
