import { expect, test, type Page } from '@playwright/test';

// Phase 4 B: notes, tabs, autosave, rename, delete, menus, status bar. Follows the "tests" list in the instruction doc .omc/plans/phase-4.md.

// ---------- helpers ----------

type PMNode = {
  type: string;
  attrs?: { latex?: string };
  text?: string;
  content?: PMNode[];
};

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

const modeCell = (page: Page) => page.locator('[data-status="mode"]');
const saveCell = (page: Page) => page.locator('[data-status="save"]');
const positionCell = (page: Page) => page.locator('[data-status="position"]');
const charsCell = (page: Page) => page.locator('[data-status="chars"]');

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

const tabs = (page: Page) => page.locator('.tabs .tab[data-note-id]');
const tabTitles = (page: Page): Promise<string[]> => tabs(page).locator('.tab-title').allInnerTexts();
const activeTab = (page: Page) => page.locator('.tabs .tab.on');
const activeTitle = async (page: Page): Promise<string> => (await activeTab(page).locator('.tab-title').innerText()).trim();
const activeId = (page: Page): Promise<string | null> => activeTab(page).getAttribute('data-note-id');

async function openMenu(page: Page, name: '파일' | '편집' | '보기'): Promise<void> {
  await page.locator('.bar .menu', { hasText: name }).click();
}

async function runMenu(page: Page, menu: '파일' | '편집' | '보기', command: string): Promise<void> {
  await openMenu(page, menu);
  await page.locator(`.dd-item[data-command="${command}"]`).click();
}

/** Waits until the content just typed is saved */
async function waitSaved(page: Page): Promise<void> {
  await expect(saveCell(page)).toHaveText('자동 저장됨');
}

/** Creates a new note and types text into it (Alt+N) */
async function newNoteWith(page: Page, content: string): Promise<void> {
  await page.keyboard.press('Alt+n');
  await page.keyboard.type(content);
}

const noteKeys = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    Object.keys(localStorage).filter((k) => k.startsWith('simplelatex:note:')),
  );

async function reloadApp(page: Page): Promise<void> {
  await page.reload();
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
}

async function downloadWithCtrlS(page: Page): Promise<string> {
  const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Control+s')]);
  return download.suggestedFilename();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await reloadApp(page);
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

// ---------- New note ----------

test.describe('new note', () => {
  test('the app starts with one tab named 제목 없음', async ({ page }) => {
    expect(await tabTitles(page)).toEqual(['제목 없음']);
    await expect(activeTab(page)).toHaveCount(1);
  });

  test('the + button opens a new tab to the right of the current one and selects it', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.locator('.tab-new').click();
    await expect(tabs(page)).toHaveCount(2);
    expect(await tabTitles(page)).toEqual(['AAA', '제목 없음']);
    expect(await activeTitle(page)).toBe('제목 없음');
  });

  test('the + button gives the editor focus so typing goes into the new note', async ({ page }) => {
    await page.locator('.tab-new').click();
    await page.keyboard.type('hello');
    await expect.poll(() => docSummary(page)).toEqual(['hello']);
  });

  test('Alt+N opens a new tab and focuses the editor', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('Alt+n');
    await expect(tabs(page)).toHaveCount(2);
    await page.keyboard.type('BBB');
    await expect.poll(() => docSummary(page)).toEqual(['BBB']);
  });

  test('a new tab is inserted right of the selected tab, not at the end', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await tabs(page).nth(0).click();
    await page.keyboard.press('Alt+n');
    await page.keyboard.type('CCC');
    await expect.poll(() => tabTitles(page)).toEqual(['AAA', 'CCC', 'BBB']);
  });

  test('File > New note opens a new tab', async ({ page }) => {
    await runMenu(page, '파일', 'note.new');
    await expect(tabs(page)).toHaveCount(2);
  });
});

// ---------- Automatic title ----------

test.describe('automatic title', () => {
  test('the first sentence becomes the tab title', async ({ page }) => {
    await page.keyboard.type('속도 문제');
    await expect.poll(() => activeTitle(page)).toBe('속도 문제');
  });

  test('the title follows later edits while it has not been renamed', async ({ page }) => {
    await page.keyboard.type('abc');
    await expect.poll(() => activeTitle(page)).toBe('abc');
    await page.keyboard.type('def');
    await expect.poll(() => activeTitle(page)).toBe('abcdef');
  });

  test('an inline math inside the first paragraph goes into the title as latex', async ({ page }) => {
    await page.keyboard.type('답 ');
    await makeInline(page, 'x+y');
    await expect.poll(() => activeTitle(page)).toBe('답 x+y');
  });

  test('a first line that is a block math uses the math as the title', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+y');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => activeTitle(page)).toBe('x+y');
  });

  test('the title is cut to 40 characters and the full text is in the title attribute', async ({ page }) => {
    const long = 'a'.repeat(50);
    await page.keyboard.type(long);
    await expect.poll(() => activeTitle(page)).toBe('a'.repeat(40));
    await expect(activeTab(page)).toHaveAttribute('title', 'a'.repeat(40));
  });

  test('the first non-empty paragraph is used, skipping empty lines', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await page.keyboard.type('셋째 줄');
    await expect.poll(() => activeTitle(page)).toBe('셋째 줄');
  });

  test('emptying the note brings the title back to 제목 없음', async ({ page }) => {
    await page.keyboard.type('abc');
    await expect.poll(() => activeTitle(page)).toBe('abc');
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Backspace');
    await expect.poll(() => activeTitle(page)).toBe('제목 없음');
  });
});

// ---------- Autosave ----------

test.describe('autosave', () => {
  test('typing shows 저장 중… and then 자동 저장됨', async ({ page }) => {
    await expect(saveCell(page)).toHaveText('자동 저장됨');
    await page.keyboard.type('abc');
    await expect(saveCell(page)).toHaveText('저장 중…');
    await expect(saveCell(page)).toHaveText('자동 저장됨');
  });

  test('the note is written under simplelatex:note:<id> with version 1', async ({ page }) => {
    await page.keyboard.type('abc');
    await waitSaved(page);
    const id = await activeId(page);
    const raw = await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), id);
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw!);
    expect(parsed.version).toBe(1);
    expect(parsed.id).toBe(id);
    expect(JSON.stringify(parsed.doc)).toContain('abc');
    expect(await page.evaluate(() => localStorage.getItem('simplelatex:session'))).not.toBeNull();
  });

  test('typing inside a math field is saved too', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+y');
    await waitSaved(page);
    const id = await activeId(page);
    const raw = await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), id);
    expect(strip(raw ?? '')).toContain('x+y');
  });

  test('tabs, selection, text and inline math are restored after a reload', async ({ page }) => {
    await page.keyboard.type('AAA ');
    await makeInline(page, 'x+y');
    await newNoteWith(page, 'BBB');
    await waitSaved(page);
    await reloadApp(page);
    await expect.poll(() => tabTitles(page)).toEqual(['AAA x+y', 'BBB']);
    expect(await activeTitle(page)).toBe('BBB');
    await expect.poll(() => docSummary(page)).toEqual(['BBB']);
    await tabs(page).nth(0).click();
    await expect.poll(() => docSummary(page)).toEqual(['AAA $x+y$']);
    await expect(page.locator('span.math-inline > math-field')).toHaveCount(1);
  });

  test('the selected tab is restored, not just the last opened one', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await tabs(page).nth(0).click();
    await expect.poll(() => docSummary(page)).toEqual(['AAA']);
    await waitSaved(page);
    await reloadApp(page);
    await expect.poll(() => activeTitle(page)).toBe('AAA');
    await expect.poll(() => docSummary(page)).toEqual(['AAA']);
  });

  test('a block math is restored after a reload', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x/y');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await waitSaved(page);
    await reloadApp(page);
    await expect(page.locator('div.math-block > math-field')).toHaveCount(1);
    await expect.poll(async () => (await docSummary(page))[0]).toContain('\\frac{x}{y}');
  });

  test('a multi-line block math (aligned) is restored after a reload', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'a=1');
    await page.keyboard.press('Enter');
    await pressKeys(page, 'b=2');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    const before = (await docSummary(page))[0]!;
    expect(before).toContain('aligned');
    await waitSaved(page);
    await reloadApp(page);
    await expect.poll(async () => (await docSummary(page))[0]).toBe(before);
  });

  test('the undo history of a restored note starts empty (Ctrl+Z changes nothing)', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await reloadApp(page);
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['AAA']);
  });

  test('a failing localStorage.setItem shows 저장 실패 in the warning style and keeps the content', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.evaluate(() => {
      (window as unknown as { __origSet: unknown }).__origSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function () {
        throw new DOMException('quota', 'QuotaExceededError');
      };
    });
    await page.keyboard.type('BBB');
    await expect(saveCell(page)).toHaveText('저장 실패');
    await expect(saveCell(page)).toHaveClass(/warn/);
    await expect.poll(() => docSummary(page)).toEqual(['AAABBB']);
  });

  test('after a failure, the next change retries and shows 자동 저장됨 on success', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.evaluate(() => {
      (window as unknown as { __origSet: unknown }).__origSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function () {
        throw new DOMException('quota', 'QuotaExceededError');
      };
    });
    await page.keyboard.type('B');
    await expect(saveCell(page)).toHaveText('저장 실패');
    await page.evaluate(() => {
      Storage.prototype.setItem = (window as unknown as { __origSet: typeof Storage.prototype.setItem }).__origSet;
    });
    await page.keyboard.type('C');
    await expect(saveCell(page)).toHaveText('자동 저장됨');
    await expect(saveCell(page)).not.toHaveClass(/warn/);
    const id = await activeId(page);
    const raw = await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), id);
    expect(raw).toContain('AAABC');
  });

  test('a broken note in storage is skipped without being deleted and the app still works', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.evaluate(() => localStorage.setItem('simplelatex:note:broken-id', '{broken'));
    await reloadApp(page);
    await expect(tabs(page)).toHaveCount(1);
    expect(await page.evaluate(() => localStorage.getItem('simplelatex:note:broken-id'))).toBe('{broken');
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.type('!');
    await expect.poll(async () => (await docSummary(page)).join('')).toContain('!');
  });

  test('a session that lists a note id missing from storage skips it', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const id = await activeId(page);
    await page.evaluate((k) => {
      localStorage.removeItem(`simplelatex:note:${k}`);
    }, id);
    await reloadApp(page);
    // A note missing from storage is skipped; with no open tab left, a new empty note opens
    expect(await tabTitles(page)).toEqual(['제목 없음']);
    await expect.poll(() => docSummary(page)).toEqual(['']);
  });
});

// ---------- Switching notes and undo ----------

test.describe('switching notes', () => {
  test('Ctrl+Z in a new note does not bring back another note', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('Alt+n');
    await page.keyboard.press('Control+z');
    await expect.poll(() => docSummary(page)).toEqual(['']);
    await page.waitForTimeout(100);
    expect(await docSummary(page)).toEqual(['']);
  });

  test('undoing in one note never changes the other', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await tabs(page).nth(0).click();
    await expect.poll(() => docSummary(page)).toEqual(['AAA']);
    for (let i = 0; i < 3; i++) await page.keyboard.press('Control+z');
    expect((await docSummary(page)).join('')).not.toContain('BBB');
    await tabs(page).nth(1).click();
    await expect.poll(() => docSummary(page)).toEqual(['BBB']);
  });

  test('each note keeps its own undo history when you come back', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await tabs(page).nth(0).click();
    await tabs(page).nth(1).click();
    await page.keyboard.press('Control+z');
    // B's history undoes only B (A's content does not appear)
    await expect.poll(async () => (await docSummary(page)).join('')).not.toContain('AAA');
  });

  test('switching tabs while a math field is being edited keeps the typed math', async ({ page }) => {
    await page.keyboard.type('a ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x+y'); // No Esc
    await page.locator('.tab-new').click();
    await expect(tabs(page)).toHaveCount(2);
    await tabs(page).nth(0).click();
    await expect.poll(() => docSummary(page)).toEqual(['a $x+y$']);
  });

  test('switching tabs while an empty math field is open removes the empty math', async ({ page }) => {
    await page.keyboard.type('a ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.locator('.tab-new').click();
    await tabs(page).nth(0).click();
    await expect.poll(() => docSummary(page)).toEqual(['a ']);
  });

  test('after a switch the editor has focus and typing goes into the selected note', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await tabs(page).nth(0).click();
    await page.keyboard.type('!');
    await expect.poll(async () => (await docSummary(page)).join('')).toContain('!');
    expect((await docSummary(page)).join('')).not.toContain('BBB');
  });

  test('a switch saves the old note right away, without waiting for the debounce', async ({ page }) => {
    await page.keyboard.type('AAA');
    const id = await activeId(page);
    await page.keyboard.press('Alt+n');
    const raw = await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), id);
    expect(raw).toContain('AAA');
  });

  test('a late save does not write the old note into the new one', async ({ page }) => {
    await page.keyboard.type('AAA');
    const idA = await activeId(page);
    await page.keyboard.press('Alt+n');
    await page.keyboard.type('BBB');
    const idB = await activeId(page);
    await waitSaved(page);
    const rawA = await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), idA);
    const rawB = await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), idB);
    expect(rawA).toContain('AAA');
    expect(rawA).not.toContain('BBB');
    expect(rawB).toContain('BBB');
    expect(rawB).not.toContain('AAA');
  });
});

// ---------- Closing tabs ----------

test.describe('closing tabs', () => {
  test('✕ on the selected tab selects the tab to its right', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await newNoteWith(page, 'CCC');
    await tabs(page).nth(1).click();
    await activeTab(page).locator('.tab-close').click();
    await expect.poll(() => tabTitles(page)).toEqual(['AAA', 'CCC']);
    expect(await activeTitle(page)).toBe('CCC');
  });

  test('✕ on the last tab of several selects the tab to its left', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await activeTab(page).locator('.tab-close').click();
    await expect.poll(() => tabTitles(page)).toEqual(['AAA']);
    expect(await activeTitle(page)).toBe('AAA');
    await expect.poll(() => docSummary(page)).toEqual(['AAA']);
  });

  test('closing a tab that is not selected keeps the selection', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await tabs(page).nth(0).hover();
    await tabs(page).nth(0).locator('.tab-close').click();
    await expect.poll(() => tabTitles(page)).toEqual(['BBB']);
    expect(await activeTitle(page)).toBe('BBB');
  });

  test('closing the last tab opens a new empty note', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const oldId = await activeId(page);
    await activeTab(page).locator('.tab-close').click();
    await expect(tabs(page)).toHaveCount(1);
    expect(await activeTitle(page)).toBe('제목 없음');
    expect(await activeId(page)).not.toBe(oldId);
    await expect.poll(() => docSummary(page)).toEqual(['']);
  });

  test('closing a tab keeps the note in storage', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await tabs(page).nth(0).hover();
    await tabs(page).nth(0).locator('.tab-close').click();
    await waitSaved(page);
    expect((await noteKeys(page)).length).toBe(2);
  });

  test('a closed note can be reopened from Ctrl+O', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await tabs(page).nth(0).hover();
    await tabs(page).nth(0).locator('.tab-close').click();
    await expect.poll(() => tabTitles(page)).toEqual(['BBB']);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
    await page.locator('.open-dialog .open-item', { hasText: 'AAA' }).click();
    await expect(page.locator('.open-dialog')).toHaveCount(0);
    await expect.poll(() => tabTitles(page)).toEqual(['BBB', 'AAA']);
    expect(await activeTitle(page)).toBe('AAA');
    await expect.poll(() => docSummary(page)).toEqual(['AAA']);
  });
});

// ---------- Open-note dialog ----------

test.describe('open note dialog', () => {
  test('lists stored notes by last modified, newest first', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await newNoteWith(page, 'CCC');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    const items = page.locator('.open-dialog .open-item');
    await expect(items).toHaveCount(3);
    const texts = await items.allInnerTexts();
    expect(texts[0]).toContain('CCC');
    expect(texts[1]).toContain('BBB');
    expect(texts[2]).toContain('AAA');
  });

  test('each item shows the modified time (오늘 for a note changed today)', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog .open-item').first()).toContainText(/오늘 \d{2}:\d{2}/);
  });

  test('ArrowDown moves the selection mark and Enter opens that note', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await newNoteWith(page, 'CCC');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog .open-item.sel')).toHaveCount(1);
    await expect(page.locator('.open-dialog .open-item.sel')).toContainText('CCC');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('.open-dialog .open-item.sel')).toContainText('BBB');
    await page.keyboard.press('Enter');
    await expect(page.locator('.open-dialog')).toHaveCount(0);
    expect(await activeTitle(page)).toBe('BBB');
  });

  test('ArrowUp moves the selection mark back up', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('.open-dialog .open-item.sel')).toContainText('BBB');
  });

  test('opening a note that is already open goes to its tab instead of adding one', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await page.locator('.open-dialog .open-item', { hasText: 'AAA' }).click();
    await expect(tabs(page)).toHaveCount(2);
    expect(await activeTitle(page)).toBe('AAA');
  });

  test('Esc closes the dialog without changing anything', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.open-dialog')).toHaveCount(0);
    await expect(tabs(page)).toHaveCount(1);
  });

  test('clicking outside closes the dialog', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
    await page.mouse.click(5, 600);
    await expect(page.locator('.open-dialog')).toHaveCount(0);
  });

  test('shows 저장된 노트가 없습니다 when nothing is stored', async ({ page }) => {
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog .open-empty')).toHaveText('저장된 노트가 없습니다');
    await expect(page.locator('.open-dialog .open-item')).toHaveCount(0);
  });

  test('File > Open note opens the dialog', async ({ page }) => {
    await runMenu(page, '파일', 'note.open');
    await expect(page.locator('.open-dialog')).toBeVisible();
  });

  test('after the dialog closes, typing goes into the editor', async ({ page }) => {
    await page.keyboard.press('Control+o');
    await page.keyboard.press('Escape');
    await page.keyboard.type('hi');
    await expect.poll(() => docSummary(page)).toEqual(['hi']);
  });
});

// ---------- Cleaning up empty notes ----------

test.describe('empty notes are not kept', () => {
  test('pressing Alt+N many times does not leave empty notes in storage or in the list', async ({ page }) => {
    await page.keyboard.press('Alt+n');
    await page.keyboard.press('Alt+n');
    await page.keyboard.press('Alt+n');
    await page.waitForTimeout(700);
    expect(await noteKeys(page)).toEqual([]);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog .open-empty')).toBeVisible();
  });

  test('the open list shows only notes with content', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('Alt+n');
    await page.waitForTimeout(700);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog .open-item')).toHaveCount(1);
    await expect(page.locator('.open-dialog .open-item').first()).toContainText('AAA');
  });

  test('a note emptied by the user is dropped from storage when you leave it', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    expect((await noteKeys(page)).length).toBe(1);
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Alt+n');
    await expect.poll(async () => (await noteKeys(page)).length).toBe(0);
  });

  test('a renamed empty note is kept', async ({ page }) => {
    await page.keyboard.press('F2');
    await page.keyboard.type('내 노트');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Alt+n');
    await expect.poll(async () => (await noteKeys(page)).length).toBe(1);
  });
});

// ---------- Rename ----------

test.describe('rename', () => {
  test('F2 turns the title into an input with the whole title selected', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    const input = page.locator('.tab input.tab-rename');
    await expect(input).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('AAA');
    await page.keyboard.type('Z');
    await expect(input).toHaveValue('Z');
  });

  test('Enter confirms the new title and returns focus to the editor', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('내 제목');
    await page.keyboard.press('Enter');
    await expect(page.locator('.tab input.tab-rename')).toHaveCount(0);
    expect(await activeTitle(page)).toBe('내 제목');
    await page.keyboard.type('!');
    await expect.poll(() => docSummary(page)).toEqual(['AAA!']);
  });

  test('a renamed title no longer follows the document', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('내 제목');
    await page.keyboard.press('Enter');
    await page.keyboard.type('more');
    await expect.poll(() => docSummary(page)).toEqual(['AAAmore']);
    expect(await activeTitle(page)).toBe('내 제목');
  });

  test('moving focus away confirms the rename', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('바깥 클릭');
    await page.locator('#editor .ProseMirror').click();
    await expect(page.locator('.tab input.tab-rename')).toHaveCount(0);
    expect(await activeTitle(page)).toBe('바깥 클릭');
  });

  test('Esc cancels the rename and keeps the old title', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('버릴 제목');
    await page.keyboard.press('Escape');
    await expect(page.locator('.tab input.tab-rename')).toHaveCount(0);
    expect(await activeTitle(page)).toBe('AAA');
  });

  test('after Esc the title still follows the document (rename was not applied)', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('버릴 제목');
    await page.keyboard.press('Escape');
    await page.keyboard.type('B');
    await expect.poll(() => activeTitle(page)).toBe('AAAB');
  });

  test('confirming an empty string goes back to the automatic title', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('고정');
    await page.keyboard.press('Enter');
    expect(await activeTitle(page)).toBe('고정');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('');
    await page.keyboard.press('Enter');
    await expect.poll(() => activeTitle(page)).toBe('AAA');
    await page.keyboard.type('B');
    await expect.poll(() => activeTitle(page)).toBe('AAAB');
  });

  test('double-clicking the selected tab starts a rename', async ({ page }) => {
    await page.keyboard.type('AAA');
    await activeTab(page).locator('.tab-title').dblclick();
    await expect(page.locator('.tab input.tab-rename')).toBeVisible();
    await expect(page.locator('.tab input.tab-rename')).toHaveValue('AAA');
  });

  test('File > Rename starts a rename', async ({ page }) => {
    await page.keyboard.type('AAA');
    await runMenu(page, '파일', 'note.rename');
    await expect(page.locator('.tab input.tab-rename')).toBeVisible();
  });

  test('the renamed title survives a reload', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('내 제목');
    await page.keyboard.press('Enter');
    await waitSaved(page);
    await reloadApp(page);
    await expect.poll(() => activeTitle(page)).toBe('내 제목');
  });
});

// ---------- Deleting a note ----------

test.describe('delete note', () => {
  test('accepting the confirm removes the note from storage and closes the tab', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await waitSaved(page);
    const id = await activeId(page);
    let message = '';
    page.once('dialog', (d) => {
      message = d.message();
      void d.accept();
    });
    await runMenu(page, '파일', 'note.delete');
    await expect.poll(() => tabTitles(page)).toEqual(['AAA']);
    expect(message).toContain('"BBB"');
    expect(message).toContain('영구 삭제');
    expect(await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), id)).toBeNull();
    expect(await activeTitle(page)).toBe('AAA');
  });

  test('dismissing the confirm keeps the note and the tab', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const id = await activeId(page);
    page.once('dialog', (d) => void d.dismiss());
    await runMenu(page, '파일', 'note.delete');
    await page.waitForTimeout(200);
    expect(await tabTitles(page)).toEqual(['AAA']);
    expect(await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), id)).not.toBeNull();
  });

  test('deleting the only note leaves one new empty note', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    page.once('dialog', (d) => void d.accept());
    await runMenu(page, '파일', 'note.delete');
    await expect.poll(() => tabTitles(page)).toEqual(['제목 없음']);
    await expect.poll(() => docSummary(page)).toEqual(['']);
    await expect.poll(async () => (await noteKeys(page)).length).toBe(0);
  });

  test('a deleted note does not come back after a reload', async ({ page }) => {
    await page.keyboard.type('AAA');
    await newNoteWith(page, 'BBB');
    await waitSaved(page);
    page.once('dialog', (d) => void d.accept());
    await runMenu(page, '파일', 'note.delete');
    await expect.poll(() => tabTitles(page)).toEqual(['AAA']);
    await reloadApp(page);
    expect(await tabTitles(page)).toEqual(['AAA']);
  });
});

// ---------- Menu items and icons run commands ----------

test.describe('menu items and icons run commands', () => {
  test('Edit > Insert inline math enters math mode with an inline math', async ({ page }) => {
    await runMenu(page, '편집', 'edit.inlineMath');
    await expectMathMode(page);
    await expect(page.locator('span.math-inline > math-field')).toHaveCount(1);
  });

  test('Edit > Insert block math enters math mode with a block math', async ({ page }) => {
    await runMenu(page, '편집', 'edit.blockMath');
    await expectMathMode(page);
    await expect(page.locator('div.math-block > math-field')).toHaveCount(1);
  });

  test('the inline math icon inserts an inline math', async ({ page }) => {
    await page.locator('.icon[data-command="edit.inlineMath"]').click();
    await expectMathMode(page);
    await expect(page.locator('span.math-inline > math-field')).toHaveCount(1);
  });

  test('the block math icon inserts a block math', async ({ page }) => {
    await page.locator('.icon[data-command="edit.blockMath"]').click();
    await expectMathMode(page);
    await expect(page.locator('div.math-block > math-field')).toHaveCount(1);
  });

  test('Edit > Undo undoes the last typing', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.waitForTimeout(600);
    await page.keyboard.type('BBB');
    await runMenu(page, '편집', 'edit.undo');
    await expect.poll(async () => (await docSummary(page)).join('')).not.toContain('BBB');
  });

  test('Edit > Redo brings back what Undo removed', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.waitForTimeout(600);
    await page.keyboard.type('BBB');
    await runMenu(page, '편집', 'edit.undo');
    await expect.poll(async () => (await docSummary(page)).join('')).not.toContain('BBB');
    await runMenu(page, '편집', 'edit.redo');
    await expect.poll(() => docSummary(page)).toEqual(['AAABBB']);
  });

  test('closing a menu returns focus to the editor so typing continues', async ({ page }) => {
    await page.keyboard.type('AAA');
    await openMenu(page, '파일');
    await page.keyboard.press('Escape');
    await page.keyboard.type('B');
    await expect.poll(() => docSummary(page)).toEqual(['AAAB']);
  });

  test('File > Export downloads the note as a .md file', async ({ page }) => {
    await page.keyboard.type('AAA');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      runMenu(page, '파일', 'note.export'),
    ]);
    expect(download.suggestedFilename()).toBe('AAA.md');
  });
});

// ---------- Ctrl+S file name ----------

test.describe('Ctrl+S file name is the note title', () => {
  test('uses the automatic title', async ({ page }) => {
    await page.keyboard.type('풀이 1');
    expect(await downloadWithCtrlS(page)).toBe('풀이 1.md');
  });

  test('uses 제목 없음 for an untitled note', async ({ page }) => {
    expect(await downloadWithCtrlS(page)).toBe('제목 없음.md');
  });

  test('uses the renamed title', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    await page.locator('.tab input.tab-rename').fill('내보낼 이름');
    await page.keyboard.press('Enter');
    expect(await downloadWithCtrlS(page)).toBe('내보낼 이름.md');
  });

  test('replaces characters that cannot be in a file name with underscores', async ({ page }) => {
    await page.keyboard.type('속도/시간: 문제?');
    expect(await downloadWithCtrlS(page)).toBe('속도_시간_ 문제_.md');
  });
});

// ---------- Status bar ----------

test.describe('status bar', () => {
  test('starts at line 1, column 1 with 0 characters', async ({ page }) => {
    await expect(positionCell(page)).toHaveText('줄 1, 열 1');
    await expect(charsCell(page)).toHaveText('0자');
  });

  test('typing advances the column and the character count', async ({ page }) => {
    await page.keyboard.type('ab');
    await expect(positionCell(page)).toHaveText('줄 1, 열 3');
    await expect(charsCell(page)).toHaveText('2자');
  });

  test('a new paragraph moves to line 2 and the line break is not counted', async ({ page }) => {
    await page.keyboard.type('ab');
    await page.keyboard.press('Enter');
    await page.keyboard.type('cd');
    await expect(positionCell(page)).toHaveText('줄 2, 열 3');
    await expect(charsCell(page)).toHaveText('4자');
  });

  test('moving the caret updates the position', async ({ page }) => {
    await page.keyboard.type('abc');
    // Under automation the Home key sometimes does not reach the PM selection, so move with an editor command (as in copy.spec.ts)
    await page.evaluate(() =>
      (
        window as unknown as {
          __simplelatex: { editor: { chain(): { focus(): { setTextSelection(p: number): { run(): void } } } } };
        }
      ).__simplelatex.editor
        .chain()
        .focus()
        .setTextSelection(1)
        .run(),
    );
    await expect(positionCell(page)).toHaveText('줄 1, 열 1');
  });

  test('an inline math takes one column and no characters', async ({ page }) => {
    await page.keyboard.type('a ');
    await makeInline(page, 'x+y');
    await expect(positionCell(page)).toHaveText('줄 1, 열 4');
    await expect(charsCell(page)).toHaveText('2자');
  });

  test('a block math counts as one line and adds no characters', async ({ page }) => {
    await page.keyboard.type('ab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect(charsCell(page)).toHaveText('2자');
  });

  test('switching tabs updates the position and the character count', async ({ page }) => {
    await page.keyboard.type('abcdef');
    await page.keyboard.press('Alt+n');
    await expect(charsCell(page)).toHaveText('0자');
    await expect(positionCell(page)).toHaveText('줄 1, 열 1');
    await tabs(page).nth(0).click();
    await expect(charsCell(page)).toHaveText('6자');
  });

  test('View > Status bar hides the status bar and a second time brings it back', async ({ page }) => {
    await expect(page.locator('.status')).toHaveCount(1);
    await runMenu(page, '보기', 'view.statusBar');
    await expect(page.locator('.status')).toHaveCount(0);
    await runMenu(page, '보기', 'view.statusBar');
    await expect(page.locator('.status')).toHaveCount(1);
  });

  test('a hidden status bar stays hidden after a reload', async ({ page }) => {
    await runMenu(page, '보기', 'view.statusBar');
    await expect(page.locator('.status')).toHaveCount(0);
    await page.waitForTimeout(700);
    await reloadApp(page);
    await expect(page.locator('.status')).toHaveCount(0);
  });

  test('editing keeps working with the status bar hidden', async ({ page }) => {
    await runMenu(page, '보기', 'view.statusBar');
    await page.keyboard.type('abc');
    await expect.poll(() => docSummary(page)).toEqual(['abc']);
  });
});

// ---------- Independent review feedback incorporated (Phase 4 B) ----------

test.describe('review fixes', () => {
  test('switching tabs while typing a LaTeX command keeps the typed text and leaves no empty math', async ({ page }) => {
    await page.keyboard.type('a ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    for (const k of ['Backslash', 'a', 'l', 'p']) {
      await page.keyboard.press(k);
      await page.waitForTimeout(30);
    }
    await page.locator('.tab-new').click();
    await tabs(page).nth(0).click();
    await expect.poll(async () => (await docSummary(page))[0]).toContain('alp');
    expect((await docSummary(page))[0]).not.toContain('$$');
  });

  test('switching tabs right after typing only a backslash leaves no empty math node', async ({ page }) => {
    // As with Esc inside math, the typed text (`\`) is confirmed as is. No math node with empty latex is left behind
    await page.keyboard.type('a ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await page.keyboard.press('Backslash');
    await page.waitForTimeout(30);
    await page.locator('.tab-new').click();
    await tabs(page).nth(0).click();
    await expect.poll(async () => (await docSummary(page))[0]).toBe('a $\\$');
  });

  test('a note whose save keeps failing keeps 저장 실패 even when another note saves', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const idA = await activeId(page);
    // Make writes fail for A's key only
    await page.evaluate((id) => {
      const w = window as unknown as { __origSet: typeof Storage.prototype.setItem };
      w.__origSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k === `simplelatex:note:${id}`) throw new DOMException('quota', 'QuotaExceededError');
        return w.__origSet.call(this, k, v);
      };
    }, idA);
    await page.keyboard.type('B');
    await expect(saveCell(page)).toHaveText('저장 실패');
    await page.keyboard.press('Alt+n');
    await page.keyboard.type('CCC');
    await page.waitForTimeout(800);
    await expect(saveCell(page)).toHaveText('저장 실패');
    await page.evaluate(() => {
      Storage.prototype.setItem = (window as unknown as { __origSet: typeof Storage.prototype.setItem }).__origSet;
    });
    // When the next save of another note succeeds, A, which had failed, is written again too
    await page.keyboard.type('D');
    await expect(saveCell(page)).toHaveText('자동 저장됨');
    const rawA = await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), idA);
    expect(rawA).toContain('AAAB');
  });

  test('closing the tab of a note whose save failed retries the save first', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const idA = await activeId(page);
    await page.evaluate(() => {
      (window as unknown as { __origSet: unknown }).__origSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function () {
        throw new DOMException('quota', 'QuotaExceededError');
      };
    });
    await page.keyboard.type('B');
    await expect(saveCell(page)).toHaveText('저장 실패');
    await page.keyboard.press('Alt+n');
    await page.evaluate(() => {
      Storage.prototype.setItem = (window as unknown as { __origSet: typeof Storage.prototype.setItem }).__origSet;
    });
    await tabs(page).nth(0).hover();
    await tabs(page).nth(0).locator('.tab-close').click();
    await expect(tabs(page)).toHaveCount(1);
    const rawA = await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), idA);
    expect(rawA).toContain('AAAB');
    await expect(saveCell(page)).toHaveText('자동 저장됨');
  });

  test('a failing session write shows 저장 실패', async ({ page }) => {
    await page.evaluate(() => {
      const w = window as unknown as { __origSet: typeof Storage.prototype.setItem };
      w.__origSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k === 'simplelatex:session') throw new DOMException('quota', 'QuotaExceededError');
        return w.__origSet.call(this, k, v);
      };
    });
    await page.keyboard.press('Control+=');
    await expect(saveCell(page)).toHaveText('저장 실패');
  });

  test('a note whose doc the editor cannot read is backed up before it is overwritten', async ({ page }) => {
    const bogus = { type: 'doc', content: [{ type: 'bogus' }] };
    await page.evaluate((doc) => {
      localStorage.clear();
      localStorage.setItem(
        'simplelatex:note:bad',
        JSON.stringify({ version: 1, id: 'bad', title: '옛 노트', titleEdited: true, doc, updatedAt: 1 }),
      );
      localStorage.setItem(
        'simplelatex:session',
        JSON.stringify({
          version: 1,
          openTabIds: ['bad'],
          activeTabId: 'bad',
          zoom: 100,
          theme: 'system',
          shortcutPanelOpen: false,
          statusBarVisible: true,
        }),
      );
    }, bogus);
    await reloadApp(page);
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.type('x');
    await waitSaved(page);
    const backup = await page.evaluate(() => localStorage.getItem('simplelatex:note:bad:broken'));
    expect(backup).toContain('bogus');
    // The backup does not count as a note
    await reloadApp(page);
    await expect(tabs(page)).toHaveCount(1);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog .open-item')).toHaveCount(1);
    await page.keyboard.press('Escape');
    // The next save does not overwrite the backup
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.type('y');
    await waitSaved(page);
    expect(await page.evaluate(() => localStorage.getItem('simplelatex:note:bad:broken'))).toBe(backup);
  });

  test('a stored note whose doc content is malformed is skipped and the app still starts', async ({ page }) => {
    await page.evaluate(() => {
      const base = { version: 1, title: 't', titleEdited: false, updatedAt: 1 };
      localStorage.setItem('simplelatex:note:n1', JSON.stringify({ ...base, id: 'n1', doc: { type: 'doc', content: [null] } }));
      localStorage.setItem('simplelatex:note:n2', JSON.stringify({ ...base, id: 'n2', doc: { type: 'doc', content: 'x' } }));
    });
    await reloadApp(page);
    await expect(tabs(page)).toHaveCount(1);
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.type('ok');
    await expect.poll(() => docSummary(page)).toEqual(['ok']);
  });

  test('typing while the open dialog is shown does not go into the note', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
    await page.keyboard.type('zz');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Delete');
    await page.keyboard.press('Escape');
    await expect(page.locator('.open-dialog')).toHaveCount(0);
    expect(await docSummary(page)).toEqual(['AAA']);
  });

  test('confirming a rename with the unchanged title keeps the automatic title', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    await page.keyboard.press('Enter');
    await page.keyboard.type('B');
    await expect.poll(() => activeTitle(page)).toBe('AAAB');
  });

  test('F2 while typing a LaTeX command keeps the typed text through rename and a tab switch', async ({ page }) => {
    await page.keyboard.type('a ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    for (const k of ['Backslash', 'a', 'l', 'p']) {
      await page.keyboard.press(k);
      await page.waitForTimeout(30);
    }
    await page.keyboard.press('F2');
    await expect(page.locator('.tab input.tab-rename')).toBeFocused();
    await page.keyboard.press('Enter');
    await page.locator('.tab-new').click();
    await tabs(page).nth(0).click();
    await expect.poll(async () => (await docSummary(page))[0]).toContain('alp');
    expect((await docSummary(page))[0]).not.toContain('$$');
  });

  test('clicking the sentence area while typing a LaTeX command keeps the typed text', async ({ page }) => {
    await page.keyboard.type('a ');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    for (const k of ['Backslash', 'a', 'l', 'p']) {
      await page.keyboard.press(k);
      await page.waitForTimeout(30);
    }
    const box = (await page.locator('#editor').boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height - 40);
    await expectTextMode(page);
    await page.waitForTimeout(100);
    await expect.poll(async () => (await docSummary(page))[0]).toContain('alp');
    expect((await docSummary(page))[0]).not.toContain('$$');
  });

  test('Alt+N while the open dialog is shown closes the dialog and opens a new note', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
    await page.keyboard.press('Alt+n');
    await expect(page.locator('.open-dialog')).toHaveCount(0);
    await expect(tabs(page)).toHaveCount(2);
    await page.keyboard.type('BBB');
    await expect.poll(() => docSummary(page)).toEqual(['BBB']);
  });

  test('F2 while the open dialog is shown closes the dialog and starts a rename', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await page.keyboard.press('F2');
    await expect(page.locator('.open-dialog')).toHaveCount(0);
    await expect(page.locator('.tab input.tab-rename')).toBeFocused();
  });

  test('editing shortcuts (Ctrl+Z, Ctrl+X) do not reach the note while the open dialog is shown', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
    await page.keyboard.press('Control+z');
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Control+x');
    await page.keyboard.press('Escape');
    await expect(page.locator('.open-dialog')).toHaveCount(0);
    expect(await docSummary(page)).toEqual(['AAA']);
  });

  test('a drag that starts in the rename input and ends on the same tab does not confirm the rename', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    const input = page.locator('.tab input.tab-rename');
    await expect(input).toBeFocused();
    const ib = (await input.boundingBox())!;
    const tb = (await activeTab(page).boundingBox())!;
    await page.mouse.move(ib.x + ib.width / 2, ib.y + ib.height / 2);
    await page.mouse.down();
    await page.mouse.move(tb.x + 3, tb.y + tb.height / 2, { steps: 5 });
    await page.mouse.up();
    await expect(input).toHaveCount(1);
    await expect(input).toBeFocused();
  });

  test('deleting a note also removes its backup of an unreadable original', async ({ page }) => {
    await page.evaluate(() => {
      localStorage.clear();
      const doc = { type: 'doc', content: [{ type: 'bogus' }] };
      localStorage.setItem(
        'simplelatex:note:bad',
        JSON.stringify({ version: 1, id: 'bad', title: '옛 노트', titleEdited: true, doc, updatedAt: 1 }),
      );
      localStorage.setItem(
        'simplelatex:session',
        JSON.stringify({
          version: 1,
          openTabIds: ['bad'],
          activeTabId: 'bad',
          zoom: 100,
          theme: 'system',
          shortcutPanelOpen: false,
          statusBarVisible: true,
        }),
      );
    });
    await reloadApp(page);
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.type('x');
    await waitSaved(page);
    expect(await page.evaluate(() => localStorage.getItem('simplelatex:note:bad:broken'))).not.toBeNull();
    page.once('dialog', (d) => void d.accept());
    await runMenu(page, '파일', 'note.delete');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('simplelatex:note:bad'))).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('simplelatex:note:bad:broken'))).toBeNull();
  });

  test('a stored note whose math latex is not a string is skipped and the app still starts', async ({ page }) => {
    await page.evaluate(() => {
      const doc = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'mathInline', attrs: { latex: 5 } }] }] };
      localStorage.setItem(
        'simplelatex:note:n5',
        JSON.stringify({ version: 1, id: 'n5', title: 't', titleEdited: false, doc, updatedAt: 1 }),
      );
    });
    await reloadApp(page);
    await expect(tabs(page)).toHaveCount(1);
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.type('ok');
    await expect.poll(() => docSummary(page)).toEqual(['ok']);
    expect(await page.evaluate(() => localStorage.getItem('simplelatex:note:n5'))).not.toBeNull();
  });

  test('clicking an empty part of the tab strip, menu bar or status bar keeps the math field focused', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    const strip = (await page.locator('.tabs').boundingBox())!;
    await page.mouse.click(strip.x + strip.width - 20, strip.y + strip.height / 2);
    expect(await activeTag(page)).toBe('MATH-FIELD');
    const bar = (await page.locator('.bar').boundingBox())!;
    await page.mouse.click(bar.x + bar.width / 4, bar.y + bar.height / 2);
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await positionCell(page).click();
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    await expect.poll(() => docSummary(page)).toEqual(['$x$']);
  });

  test('a note emptied while its saves were failing does not come back after the retry and a reload', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const idA = await activeId(page);
    await page.evaluate(() => {
      (window as unknown as { __origSet: unknown }).__origSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function () {
        throw new DOMException('quota', 'QuotaExceededError');
      };
    });
    await page.keyboard.type('B');
    await expect(saveCell(page)).toHaveText('저장 실패');
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(800);
    await page.evaluate(() => {
      Storage.prototype.setItem = (window as unknown as { __origSet: typeof Storage.prototype.setItem }).__origSet;
    });
    // Closing the window while still on A: on retry, if the note is empty, its old content is removed from storage
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await expect(saveCell(page)).toHaveText('자동 저장됨');
    expect(await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), idA)).toBeNull();
    await reloadApp(page);
    expect(await docSummary(page)).not.toContain('AAAB');
    expect(await docSummary(page)).not.toContain('AAA');
  });

  test('clicking text above after scrolling away from a math field in LaTeX command mode puts the caret where clicked', async ({ page }) => {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.type(`line ${i}`);
      await page.keyboard.press('Enter');
    }
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    for (const k of ['Backslash', 'f', 'r', 'a']) {
      await page.keyboard.press(k);
      await page.waitForTimeout(30);
    }
    const first = page.locator('#editor .ProseMirror p').first();
    const box = (await page.locator('#editor').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    for (let i = 0; i < 20; i++) await page.mouse.wheel(0, -400);
    await expect(first).toBeInViewport();
    await first.click();
    await expectTextMode(page);
    await page.waitForTimeout(100);
    await expect(first).toBeInViewport();
    // The caret must be inside the clicked first paragraph (the view does not jump to the math and put it on another line)
    const from = await page.evaluate(
      () => (window as unknown as { __simplelatex: { editor: { state: { selection: { from: number } } } } }).__simplelatex.editor.state.selection.from,
    );
    expect(from).toBeLessThanOrEqual(1 + 'line 0'.length);
    const summary = await docSummary(page);
    expect(summary.some((s) => s.includes('fra'))).toBe(true);
  });

  test('Esc in the open dialog opened during a rename keeps the rename input', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('F2');
    const input = page.locator('.tab input.tab-rename');
    await expect(input).toBeFocused();
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.open-dialog')).toHaveCount(0);
    await expect(input).toBeFocused();
  });
});

// ---------- Wave 2, track D: workspace and storage (F-06, F-12, D-04) ----------

/** Makes every write of the session key throw (other keys are written as usual). restoreSetItem undoes it */
async function failSessionWrites(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __origSet: typeof Storage.prototype.setItem };
    w.__origSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k: string, v: string) {
      if (k === 'simplelatex:session') throw new DOMException('quota', 'QuotaExceededError');
      return w.__origSet.call(this, k, v);
    };
  });
}

async function restoreSetItem(page: Page): Promise<void> {
  await page.evaluate(() => {
    Storage.prototype.setItem = (window as unknown as { __origSet: typeof Storage.prototype.setItem }).__origSet;
  });
}

const storedSession = async (page: Page): Promise<Record<string, unknown>> =>
  JSON.parse((await page.evaluate(() => localStorage.getItem('simplelatex:session'))) ?? 'null');

const zoomCell = (page: Page) => page.locator('[data-status="zoom"]');

/** Focus is inside the main editor (ProseMirror) */
const inEditor = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.activeElement?.closest('.ProseMirror') != null);

test.describe('a failed session write clears once writing works again (F-06)', () => {
  test('Ctrl+= fails, setItem is restored, Ctrl+- returns to the last written zoom: 자동 저장됨 and the stored zoom is 100 (V-0103)', async ({ page }) => {
    await waitSaved(page);
    await failSessionWrites(page);
    await page.keyboard.press('Control+=');
    await expect(zoomCell(page)).toHaveText('110%');
    await expect(saveCell(page)).toHaveText('저장 실패');
    await restoreSetItem(page);
    await page.keyboard.press('Control+-');
    await expect(zoomCell(page)).toHaveText('100%');
    await expect(saveCell(page)).toHaveText('자동 저장됨');
    await expect(saveCell(page)).not.toHaveClass(/warn/);
    expect((await storedSession(page)).zoom).toBe(100);
  });

  test('another session field returning to its last written value clears it too (shortcut panel opened, then closed), and a later note save keeps 자동 저장됨', async ({ page }) => {
    await waitSaved(page);
    await failSessionWrites(page);
    await page.keyboard.press('Control+/');
    await expect(page.locator('.keys')).toBeVisible();
    await expect(saveCell(page)).toHaveText('저장 실패');
    await restoreSetItem(page);
    await page.keyboard.press('Control+/');
    await expect(page.locator('.keys')).toHaveCount(0);
    await expect(saveCell(page)).toHaveText('자동 저장됨');
    expect((await storedSession(page)).shortcutPanelOpen).toBe(false);
    // A note save afterwards (the session itself unchanged) does not bring the failure back
    await page.keyboard.type('abc');
    const id = await activeId(page);
    await expect
      .poll(async () => (await page.evaluate((k) => localStorage.getItem(`simplelatex:note:${k}`), id)) ?? '')
      .toContain('abc');
    await expect(saveCell(page)).toHaveText('자동 저장됨');
  });
});

const BLOCK_AT_END = {
  type: 'doc',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'p' }] },
    { type: 'mathBlock', attrs: { latex: 'E=mc^2' } },
  ],
};

/** Stores one note `aaa` with the given doc and a session that opens it, then reloads */
async function seedOpenNote(page: Page, doc: unknown): Promise<void> {
  await page.evaluate((d) => {
    localStorage.clear();
    localStorage.setItem(
      'simplelatex:note:aaa',
      JSON.stringify({ version: 1, id: 'aaa', title: 'H', titleEdited: false, updatedAt: 5, doc: d }),
    );
    localStorage.setItem('simplelatex:session', JSON.stringify({ version: 1, openTabIds: ['aaa'], activeTabId: 'aaa' }));
  }, doc);
  await reloadApp(page);
  await expect(activeTab(page)).toHaveAttribute('data-note-id', 'aaa');
}

const blockTypes = async (page: Page): Promise<string[]> => ((await getDoc(page)).content ?? []).map((n) => n.type);

test.describe('a stored note ending with block math gets a paragraph after it (F-12)', () => {
  test('loads as [paragraph p, block math, empty paragraph], and Ctrl+Z right after loading keeps the paragraph', async ({ page }) => {
    await seedOpenNote(page, BLOCK_AT_END);
    await expect.poll(() => docSummary(page)).toEqual(['p', '$$E=mc^2$$', '']);
    expect(await blockTypes(page)).toEqual(['paragraph', 'mathBlock', 'paragraph']);
    await expect.poll(() => inEditor(page)).toBe(true);
    await page.keyboard.press('Control+z');
    await page.waitForTimeout(100);
    expect(await docSummary(page)).toEqual(['p', '$$E=mc^2$$', '']);
  });

  test('Ctrl+A then Ctrl+M enters math mode with a new inline math (V-0174)', async ({ page }) => {
    await seedOpenNote(page, BLOCK_AT_END);
    await expect.poll(() => inEditor(page)).toBe(true);
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    const doc = await getDoc(page);
    const inlines = (doc.content ?? []).flatMap((b) => (b.content ?? []).filter((n) => n.type === 'mathInline'));
    expect(inlines).toHaveLength(1);
    // The rest of the document is untouched
    expect(doc.content?.[0]).toEqual({ type: 'paragraph', content: [{ type: 'text', text: 'p' }] });
    expect(doc.content?.[1]).toEqual({ type: 'mathBlock', attrs: { latex: 'E=mc^2' } });
  });

  test('guard: a note with block math in the middle loads unchanged', async ({ page }) => {
    await seedOpenNote(page, {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'a' }] },
        { type: 'mathBlock', attrs: { latex: 'x' } },
        { type: 'paragraph', content: [{ type: 'text', text: 'b' }] },
      ],
    });
    await expect.poll(() => docSummary(page)).toEqual(['a', '$$x$$', 'b']);
  });

  test('guard: a note holding only block math loads with one empty paragraph after it (V-1800)', async ({ page }) => {
    await seedOpenNote(page, { type: 'doc', content: [{ type: 'mathBlock', attrs: { latex: 'x' } }] });
    await expect.poll(() => docSummary(page)).toEqual(['$$x$$', '']);
  });

  // Wave 2 review: the stored note gets the paragraph at its next save (spec §3.2)
  test('the stored note gets the paragraph at its next save: typing z stores [p, block math, z]', async ({ page }) => {
    await seedOpenNote(page, BLOCK_AT_END);
    await expect.poll(() => docSummary(page)).toEqual(['p', '$$E=mc^2$$', '']);
    await expect.poll(() => inEditor(page)).toBe(true);
    await page.keyboard.press('Control+End');
    await page.keyboard.type('z');
    await waitSaved(page);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('simplelatex:note:aaa') ?? 'null'));
    expect(stored.doc.content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'p' }] },
      { type: 'mathBlock', attrs: { latex: 'E=mc^2' } },
      { type: 'paragraph', content: [{ type: 'text', text: 'z' }] },
    ]);
  });
});

test.describe('open-note list dates (D-04)', () => {
  test.use({ timezoneId: 'Asia/Seoul' });

  test('shows YYYY년 M월 D일 for another year (earlier or later), M월 D일 earlier this year and 오늘 HH:MM today (Asia/Seoul, clock fixed at 2026-06-15 10:00)', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-06-15T10:00:00+09:00'));
    const at = (iso: string): number => new Date(iso).getTime();
    // The 08:00 KST times are the previous day in UTC, so a date taken in UTC instead of local time shows the wrong day
    const seeded: [string, string, number][] = [
      ['old', 'Old', at('2023-11-14T08:00:00+09:00')],
      ['spring', 'Spring', at('2026-03-02T08:00:00+09:00')],
      ['today', 'Today', at('2026-06-15T09:05:00+09:00')],
      ['future', 'Future', at('2027-01-05T08:00:00+09:00')],
    ];
    await page.evaluate((notes) => {
      localStorage.clear();
      for (const [id, title, updatedAt] of notes) {
        const doc = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: title }] }] };
        localStorage.setItem(
          `simplelatex:note:${id}`,
          JSON.stringify({ version: 1, id, title, titleEdited: false, doc, updatedAt }),
        );
      }
    }, seeded);
    await reloadApp(page);
    await page.keyboard.press('Control+o');
    const item = (id: string) => page.locator(`.open-dialog .open-item[data-note-id="${id}"]`);
    await expect(item('old')).toHaveText(/^Old\s*2023년 11월 14일$/);
    await expect(item('future')).toHaveText(/^Future\s*2027년 1월 5일$/);
    await expect(item('spring')).toHaveText(/^Spring\s*3월 2일$/);
    await expect(item('today')).toHaveText(/^Today\s*오늘 09:05$/);
  });
});
