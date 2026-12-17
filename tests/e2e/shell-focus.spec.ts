import { expect, test, type Page } from '@playwright/test';

// Wave 2 track E: shell focus and menus (D-01, D-02, D-03, D-09, D-13).
// Written from the confirmed decisions (fix-loop plan §2) and docs/spec.md (DOM contract §8), not from the implementation.
// Tests marked "(guard)" check neighbouring behaviour that already works and must keep working.

// ---------- helpers ----------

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

const strip = (s: string): string => s.replace(/\s+/g, '').replaceAll('\\placeholder{}', '');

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

const editor = (page: Page) => page.locator('#editor .ProseMirror');
const modeCell = (page: Page) => page.locator('[data-status="mode"]');
const saveCell = (page: Page) => page.locator('[data-status="save"]');

async function expectMathMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('수식 모드');
}

async function expectTextMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).not.toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('문장 모드');
}

/** The editor itself (`#editor .ProseMirror`) is document.activeElement */
async function expectEditorFocused(page: Page): Promise<void> {
  await expect(editor(page)).toBeFocused();
}

const mathValue = (page: Page): Promise<string> =>
  page
    .locator('math-field')
    .first()
    .evaluate((el) => (el as unknown as { value: string }).value);

/** Creates inline math, types the latex, then exits to just after the math with Esc */
async function makeInline(page: Page, keys: string): Promise<void> {
  await page.keyboard.press('Control+m');
  await expectMathMode(page);
  await pressKeys(page, keys);
  await page.keyboard.press('Escape');
  await expectTextMode(page);
}

/** Puts the text caret at a document position (Home is unreliable under automation; same approach as tabs-autosave.spec.ts) */
async function setCaret(page: Page, pos: number): Promise<void> {
  await page.evaluate(
    (p) =>
      (
        window as unknown as {
          __simplelatex: { editor: { chain(): { focus(): { setTextSelection(p: number): { run(): void } } } } };
        }
      ).__simplelatex.editor
        .chain()
        .focus()
        .setTextSelection(p)
        .run(),
    pos,
  );
}

const tabs = (page: Page) => page.locator('.tabs .tab[data-note-id]');
const activeTab = (page: Page) => page.locator('.tabs .tab.on');
const activeTitle = async (page: Page): Promise<string> => (await activeTab(page).locator('.tab-title').innerText()).trim();
const renameInput = (page: Page) => page.locator('.tab input.tab-rename');

// Menus
const dropdown = (page: Page) => page.locator('.dd');
const menuLabel = (page: Page, name: '파일' | '편집' | '보기') => page.locator('.bar .menu', { hasText: name });

async function openMenu(page: Page, name: '파일' | '편집' | '보기'): Promise<void> {
  await menuLabel(page, name).click();
  await expect(dropdown(page)).toBeVisible();
}

const statusBarItem = (page: Page) => page.locator('.dd-item[data-command="view.statusBar"]');
const statusBar = (page: Page) => page.locator('.status');

// Popups and the panel
const openDialog = (page: Page) => page.locator('.open-dialog');
const settings = (page: Page) => page.locator('.settings');
const gearIcon = (page: Page) => page.locator('.icon[data-command="app.settings"]');
const panel = (page: Page) => page.locator('.keys');
const searchBox = (page: Page) => page.locator('.keys input');

async function waitSaved(page: Page): Promise<void> {
  await expect(saveCell(page)).toHaveText('자동 저장됨');
}

async function reloadApp(page: Page): Promise<void> {
  await page.reload();
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
}

async function downloadWithCtrlS(page: Page): Promise<string> {
  const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Control+s')]);
  return download.suggestedFilename();
}

/** Clicks the empty part of the tab bar to the right of the + button (checks that the point really is empty tab-bar space) */
async function clickEmptyTabBar(page: Page): Promise<void> {
  const strip = (await page.locator('.tabs').boundingBox())!;
  const plus = (await page.locator('.tab-new').boundingBox())!;
  const x = strip.x + strip.width - 20;
  const y = strip.y + strip.height / 2;
  expect(x).toBeGreaterThan(plus.x + plus.width + 10);
  const hitsTabBar = await page.evaluate(
    ([px, py]) => document.elementFromPoint(px, py)?.classList.contains('tabs') ?? false,
    [x, y] as const,
  );
  expect(hitsTabBar).toBe(true);
  await page.mouse.click(x, y);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await reloadApp(page);
  await editor(page).click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

// ---------- D-01: Tab and Shift+Tab in text mode are ignored ----------

test.describe('D-01 Tab in text mode', () => {
  test('Tab keeps the focus in the editor, inserts nothing, and the next key is typed (V-1170)', async ({ page }) => {
    await page.keyboard.type('a');
    await page.keyboard.press('Tab');
    await expectEditorFocused(page);
    expect(await docSummary(page)).toEqual(['a']);
    await page.keyboard.press('b');
    await expect.poll(() => docSummary(page)).toEqual(['ab']);
    await expectEditorFocused(page);
  });

  test('Shift+Tab keeps the focus in the editor, inserts nothing, and the next keys are typed', async ({ page }) => {
    await page.keyboard.type('ab');
    await page.keyboard.press('Shift+Tab');
    await expectEditorFocused(page);
    expect(await docSummary(page)).toEqual(['ab']);
    await page.keyboard.type('cd');
    await expect.poll(() => docSummary(page)).toEqual(['abcd']);
  });

  test('Tab and Shift+Tab in the middle of a paragraph leave the caret where it was (next key lands there)', async ({ page }) => {
    await page.keyboard.type('abcd');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expectEditorFocused(page);
    await page.keyboard.press('X');
    await expect.poll(() => docSummary(page)).toEqual(['abXcd']);
  });

  test('Tab before an inline math does not move into the math (focus stays on the editor, text mode)', async ({ page }) => {
    await page.keyboard.type('a');
    await makeInline(page, 'x');
    await page.keyboard.type('b');
    await expect.poll(() => docSummary(page)).toEqual(['a$x$b']);
    await setCaret(page, 1); // start of the paragraph, before "a"
    await page.keyboard.press('Tab');
    await expectEditorFocused(page);
    await expect(modeCell(page)).toContainText('문장 모드');
    await page.keyboard.press('c');
    await expect.poll(() => docSummary(page)).toEqual(['ca$x$b']);
  });

  test('Tab with the shortcut panel open does not move the focus to the search box', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
    await page.keyboard.type('a');
    await page.keyboard.press('Tab');
    await expectEditorFocused(page);
    await page.keyboard.press('b');
    await expect.poll(() => docSummary(page)).toEqual(['ab']);
    await expect(searchBox(page)).toHaveValue('');
  });

  test('(guard) Tab at the end of an inline math still leaves the math and the next key goes after it (V-0977)', async ({ page }) => {
    await page.keyboard.type('a');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Tab');
    await expectTextMode(page);
    await expectEditorFocused(page);
    await page.keyboard.press('y');
    await expect.poll(() => docSummary(page)).toEqual(['a$x$y']);
  });
});

// ---------- D-02: an open menu closes on a key that reaches the editor and when another popup opens ----------

test.describe('D-02 open menu dropdown', () => {
  test('typing a letter closes the open 파일 menu and the letters go into the editor (V-1009)', async ({ page }) => {
    await openMenu(page, '파일');
    await page.keyboard.press('a');
    await expect(dropdown(page)).toHaveCount(0);
    await page.keyboard.press('b');
    await expect.poll(() => docSummary(page)).toEqual(['ab']);
    await expectEditorFocused(page);
  });

  test('typing in a formula closes the open menu and the key goes into the formula', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await openMenu(page, '편집');
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await pressKeys(page, 'y');
    await expect(dropdown(page)).toHaveCount(0);
    await expect.poll(async () => strip(await mathValue(page))).toBe('xy');
    expect(await activeTag(page)).toBe('MATH-FIELD');
  });

  test('Ctrl+O with the 파일 menu open shows only the open-note dialog (V-1198)', async ({ page }) => {
    await page.keyboard.type('a');
    await waitSaved(page);
    await openMenu(page, '파일');
    await page.keyboard.press('Control+o');
    await expect(openDialog(page)).toBeVisible();
    await expect(dropdown(page)).toHaveCount(0);
  });

  test('(guard) clicking the gear with the 보기 menu open shows only the settings popover', async ({ page }) => {
    await openMenu(page, '보기');
    await gearIcon(page).click();
    await expect(settings(page)).toBeVisible();
    await expect(dropdown(page)).toHaveCount(0);
  });

  test('(guard) Esc closes the open menu (V-1268)', async ({ page }) => {
    await openMenu(page, '파일');
    await page.keyboard.press('Escape');
    await expect(dropdown(page)).toHaveCount(0);
  });

  test('(guard) clicking the open menu label again closes it (V-1729)', async ({ page }) => {
    await openMenu(page, '파일');
    await menuLabel(page, '파일').click();
    await expect(dropdown(page)).toHaveCount(0);
  });

  // Wave 2 review: keys that only switch the input mode (Korean 한/영, 한자, AltGr, NumLock) do not close the menu, like CapsLock
  for (const key of ['HangulMode', 'HanjaMode', 'AltGraph', 'NumLock', 'CapsLock'] as const) {
    test(`(mode key) ${key} keeps the open menu open`, async ({ page }) => {
      await openMenu(page, '파일');
      await page.evaluate((k) => {
        const target = document.activeElement ?? document.body;
        target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
        target.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true, cancelable: true }));
      }, key);
      await page.waitForTimeout(100);
      await expect(dropdown(page)).toBeVisible();
    });
  }

  test('(guard) Esc with a menu open while a formula is edited closes only the menu', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await openMenu(page, '파일');
    await page.keyboard.press('Escape');
    await expect(dropdown(page)).toHaveCount(0);
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await expect(modeCell(page)).toContainText('수식 모드');
    await pressKeys(page, 'y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('xy');
  });
});

// ---------- D-03: clicking empty tab-bar space from the panel search box returns the focus ----------

test.describe('D-03 tab-bar click from the shortcut search box', () => {
  test('text: the focus returns to the editor and the next key lands at the caret where it was (V-1082)', async ({ page }) => {
    await page.keyboard.type('abcd');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
    await searchBox(page).click();
    await page.keyboard.type('sq');
    await expect(searchBox(page)).toBeFocused();
    await clickEmptyTabBar(page);
    await expectEditorFocused(page);
    await page.keyboard.press('X');
    await expect.poll(() => docSummary(page)).toEqual(['abXcd']);
    await expect(searchBox(page)).toHaveValue('sq');
  });

  test('math: the focus returns to the formula being edited and the next key goes into it', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
    await searchBox(page).click();
    await expect(searchBox(page)).toBeFocused();
    await clickEmptyTabBar(page);
    await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
    await expect(modeCell(page)).toContainText('수식 모드');
    await pressKeys(page, 'y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('xy');
    await page.keyboard.press('Escape');
    await expectTextMode(page);
    await expect.poll(() => docSummary(page)).toEqual(['$xy$']);
  });
});

// Wave 2 review: a window switch away and back fires blur / focusout with document.hasFocus() false, then focus / focusin on
// the same search box with relatedTarget null (simulated: windows cannot be switched in headless Chrome). The math that
// handed over the focus must still get it back.
test.describe('D-03 after a window switch', () => {
  test('math: search box entered from math, window switch away and back, tab-bar click returns to the formula', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
    await searchBox(page).click();
    await expect(searchBox(page)).toBeFocused();
    await page.evaluate(() => {
      const input = document.querySelector('.keys input')!;
      const orig = document.hasFocus;
      document.hasFocus = () => false;
      input.dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
      input.dispatchEvent(new FocusEvent('focusout', { relatedTarget: null, bubbles: true }));
      document.hasFocus = orig;
      input.dispatchEvent(new FocusEvent('focus', { relatedTarget: null }));
      input.dispatchEvent(new FocusEvent('focusin', { relatedTarget: null, bubbles: true }));
    });
    await expect(searchBox(page)).toBeFocused();
    await clickEmptyTabBar(page);
    await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
    await expect(modeCell(page)).toContainText('수식 모드');
    await pressKeys(page, 'y');
    await expect.poll(async () => strip(await mathValue(page))).toBe('xy');
  });
});

// ---------- Wave 1 review: keys act at once after the app hands the focus back to the editor (as F-07 for math) ----------

test.describe('Home right after the focus returns to the editor', () => {
  test('after the search box hands the focus back, Home moves to the line start at once', async ({ page }) => {
    await page.keyboard.type('abcd');
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
    await searchBox(page).click();
    await expect(searchBox(page)).toBeFocused();
    await clickEmptyTabBar(page);
    await expectEditorFocused(page);
    await page.keyboard.press('Home');
    await page.keyboard.press('X');
    await expect.poll(() => docSummary(page)).toEqual(['Xabcd']);
  });

  test('(guard) after switching notes by clicking a tab, Home moves to the line start at once', async ({ page }) => {
    await page.keyboard.type('abcd');
    await page.keyboard.press('Alt+n');
    await expect(page.locator('.tab')).toHaveCount(2);
    await page.keyboard.type('zz');
    await page.locator('.tab .tab-title').first().click();
    await expectEditorFocused(page);
    await page.keyboard.press('Home');
    await page.keyboard.press('X');
    await expect.poll(() => docSummary(page)).toEqual(['Xabcd']);
  });
});

// ---------- D-09: Ctrl+S with the rename box open commits the typed name first ----------

test.describe('D-09 Ctrl+S during a rename', () => {
  test('commits the typed name: the box closes, the tab shows it and the file is <new name>.md (V-1551)', async ({ page }) => {
    await page.keyboard.type('one');
    await expect.poll(() => activeTitle(page)).toBe('one');
    await page.keyboard.press('F2');
    await expect(renameInput(page)).toBeFocused();
    await page.keyboard.press('Control+a');
    await page.keyboard.type('New');
    await expect(renameInput(page)).toHaveValue('New');
    expect(await downloadWithCtrlS(page)).toBe('New.md');
    await expect(renameInput(page)).toHaveCount(0);
    expect(await activeTitle(page)).toBe('New');
  });

  // Wave 2 review: spec §3.4 says the menu command does the same
  test('파일 → 파일로 내보내기 with the rename box open commits the typed name first: New.md, box closed, focus in the editor', async ({ page }) => {
    await page.keyboard.type('one');
    await expect.poll(() => activeTitle(page)).toBe('one');
    await page.keyboard.press('F2');
    await expect(renameInput(page)).toBeFocused();
    await page.keyboard.press('Control+a');
    await page.keyboard.type('New');
    await openMenu(page, '파일');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('.dd-item[data-command="note.export"]').click(),
    ]);
    expect(download.suggestedFilename()).toBe('New.md');
    await expect(renameInput(page)).toHaveCount(0);
    expect(await activeTitle(page)).toBe('New');
    await expectEditorFocused(page);
  });

  test('after Ctrl+S commits the rename, the focus is back in the editor (as after Enter) and the name stays pinned', async ({ page }) => {
    await page.keyboard.type('one');
    await expect.poll(() => activeTitle(page)).toBe('one');
    await page.keyboard.press('F2');
    await expect(renameInput(page)).toBeFocused();
    await page.keyboard.press('Control+a');
    await page.keyboard.type('New');
    expect(await downloadWithCtrlS(page)).toBe('New.md');
    await expectEditorFocused(page);
    await page.keyboard.type('!');
    await expect.poll(() => docSummary(page)).toEqual(['one!']);
    expect(await activeTitle(page)).toBe('New');
  });

  test('renames the active note of two and stores it (V-0340 updated: no longer exports the old title)', async ({ page }) => {
    await page.evaluate(() => {
      localStorage.clear();
      const note = (id: string, text: string, updatedAt: number) =>
        JSON.stringify({
          version: 1,
          id,
          title: text,
          titleEdited: false,
          doc: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] },
          updatedAt,
        });
      localStorage.setItem('simplelatex:note:n1', note('n1', 'first', 1700000000000));
      localStorage.setItem('simplelatex:note:n2', note('n2', 'second', 1700000001000));
      localStorage.setItem(
        'simplelatex:session',
        JSON.stringify({
          version: 1,
          openTabIds: ['n1', 'n2'],
          activeTabId: 'n2',
          zoom: 100,
          theme: 'system',
          shortcutPanelOpen: false,
          statusBarVisible: true,
        }),
      );
    });
    await reloadApp(page);
    await expect(tabs(page)).toHaveCount(2);
    await expect(activeTab(page)).toHaveAttribute('data-note-id', 'n2');
    await editor(page).click();
    await page.keyboard.press('F2');
    await expect(renameInput(page)).toBeFocused();
    await pressKeys(page, 'New'); // F2 selects the whole title, so typing replaces it
    expect(await downloadWithCtrlS(page)).toBe('New.md');
    await expect(renameInput(page)).toHaveCount(0);
    expect(await tabs(page).locator('.tab-title').allInnerTexts()).toEqual(['first', 'New']);
    await expect
      .poll(async () => {
        const raw = await page.evaluate(() => localStorage.getItem('simplelatex:note:n2'));
        const stored = raw ? (JSON.parse(raw) as { title: string; titleEdited: boolean }) : null;
        return stored && { title: stored.title, titleEdited: stored.titleEdited };
      })
      .toEqual({ title: 'New', titleEdited: true });
  });
});

// ---------- D-13: the 상태 표시줄 menu item shows whether the status bar is on ----------

test.describe('D-13 상태 표시줄 check mark', () => {
  async function expectItemOn(page: Page, on: boolean): Promise<void> {
    await openMenu(page, '보기');
    const item = statusBarItem(page);
    await expect(item).toHaveAttribute('aria-checked', on ? 'true' : 'false');
    await expect(item.locator('svg')).toHaveCount(on ? 1 : 0);
    await expect(item).toHaveText('상태 표시줄');
  }

  test('with the status bar visible the item is checked (aria-checked="true" and a check icon)', async ({ page }) => {
    await expect(statusBar(page)).toHaveCount(1);
    await expectItemOn(page, true);
  });

  test('toggling the status bar off and on updates the item each time (V-1153)', async ({ page }) => {
    await expectItemOn(page, true);
    await statusBarItem(page).click();
    await expect(statusBar(page)).toHaveCount(0);
    await expectItemOn(page, false);
    await statusBarItem(page).click();
    await expect(statusBar(page)).toHaveCount(1);
    await expectItemOn(page, true);
  });

  test('a status bar hidden before a reload shows the item unchecked after it', async ({ page }) => {
    await openMenu(page, '보기');
    await statusBarItem(page).click();
    await expect(statusBar(page)).toHaveCount(0);
    await page.waitForTimeout(700);
    await reloadApp(page);
    await expect(statusBar(page)).toHaveCount(0);
    await expectItemOn(page, false);
  });
});
