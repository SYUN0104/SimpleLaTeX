import { expect, test, type Page } from '@playwright/test';
import { shortcutCatalog } from '../../src/editor/mathlive/shortcutCatalog';

// Phase 5 B: shortcut panel (open and close, search, real behavior), settings popover (theme), backup export and import.
// Follows the "tests" list in the instruction doc .omc/plans/phase-5.md. Written from the spec (DOM contract), not the implementation.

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

const activeTag = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.tagName);

const modeCell = (page: Page) => page.locator('[data-status="mode"]');
const saveCell = (page: Page) => page.locator('[data-status="save"]');

async function expectMathMode(page: Page): Promise<void> {
  await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
  await expect(modeCell(page)).toContainText('수식 모드');
}

/** Focus is inside the main editor (ProseMirror) */
const inEditor = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.activeElement?.closest('.ProseMirror') != null);

const mathValue = (page: Page): Promise<string> =>
  page
    .locator('math-field')
    .first()
    .evaluate((el) => (el as unknown as { value: string }).value);

const strip = (s: string): string => s.replace(/\s+/g, '').replaceAll('\\placeholder{}', '');

const tabs = (page: Page) => page.locator('.tabs .tab[data-note-id]');
const tabTitles = (page: Page): Promise<string[]> => tabs(page).locator('.tab-title').allInnerTexts();

async function openMenu(page: Page, name: '파일' | '편집' | '보기'): Promise<void> {
  await page.locator('.bar .menu', { hasText: name }).click();
}

async function runMenu(page: Page, menu: '파일' | '편집' | '보기', command: string): Promise<void> {
  await openMenu(page, menu);
  await page.locator(`.dd-item[data-command="${command}"]`).click();
}

async function waitSaved(page: Page): Promise<void> {
  await expect(saveCell(page)).toHaveText('자동 저장됨');
}

async function reloadApp(page: Page): Promise<void> {
  await page.reload();
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
}

const noteKeys = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    Object.keys(localStorage).filter((k) => k.startsWith('simplelatex:note:') && !k.endsWith(':broken')),
  );

const storedRaw = (page: Page, key: string): Promise<string | null> =>
  page.evaluate((k) => localStorage.getItem(k), key);

// Panel
const panel = (page: Page) => page.locator('.keys');
const searchBox = (page: Page) => page.locator('.keys input');
const rows = (page: Page) => page.locator('.keys .keys-row');
const keyboardIcon = (page: Page) => page.locator('[title^="단축키 일람"]:not(.dd-item)').first();

// Settings
const settings = (page: Page) => page.locator('.settings');
const gearIcon = (page: Page) => page.locator('[title^="설정"]:not(.dd-item)').first();
const themeItem = (page: Page, choice: 'system' | 'dark' | 'light') =>
  page.locator(`.settings-item[data-theme-choice="${choice}"]`);

async function openSettings(page: Page): Promise<void> {
  if ((await settings(page).count()) === 0) await gearIcon(page).click();
  await expect(settings(page)).toBeVisible();
}

const themeAttr = (page: Page): Promise<string | null> =>
  page.evaluate(
    () => document.documentElement.getAttribute('data-theme') ?? document.body.getAttribute('data-theme'),
  );

async function pickTheme(page: Page, choice: 'system' | 'dark' | 'light'): Promise<void> {
  await openSettings(page);
  await themeItem(page, choice).click();
}

// Building backup files
const para = (text: string): PMNode => ({ type: 'paragraph', content: [{ type: 'text', text }] });
const mkNote = (id: string, text: string, updatedAt: number, title = text) => ({
  version: 1,
  id,
  title,
  titleEdited: false,
  doc: { type: 'doc', content: [para(text)] },
  updatedAt,
});
/** Tests run in node. tsconfig has no node types, so the global Buffer is fetched this way (setInputFiles takes a Buffer) */
const NodeBuffer = (globalThis as unknown as { Buffer: { from(s: string): Uint8Array } }).Buffer;
const backupFile = (notes: unknown[], broken: Record<string, string> = {}, extra: Record<string, unknown> = {}) => ({
  name: 'simplelatex-backup-test.json',
  mimeType: 'application/json',
  buffer: NodeBuffer.from(JSON.stringify({ app: 'simplelatex', version: 1, exportedAt: Date.now(), notes, broken, ...extra })),
});
const rawFile = (text: string) => ({
  name: 'broken.json',
  mimeType: 'application/json',
  buffer: NodeBuffer.from(text),
});

/** Records each confirm and accepts/dismisses it. Check them through messages after the call */
function handleDialogs(page: Page, accept: boolean): string[] {
  const messages: string[] = [];
  page.on('dialog', (d) => {
    messages.push(d.message());
    void (accept ? d.accept() : d.dismiss());
  });
  return messages;
}

const IMPORT_CONFIRM = (n: number): string =>
  `노트 ${n}개를 가져올까요? 같은 노트가 있으면 더 최근에 고친 쪽을 남깁니다.`;

/** Puts a file into the hidden file input (the spec does not give its exact place, so it is taken as the single input[type=file]) */
async function importFile(page: Page, file: { name: string; mimeType: string; buffer: Uint8Array }): Promise<void> {
  await openSettings(page);
  await page.locator('input[type=file]').setInputFiles(file);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await reloadApp(page);
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

// ---------- Opening and closing the panel ----------

test.describe('shortcut panel: open and close', () => {
  test('is closed by default (no .keys in the DOM)', async ({ page }) => {
    await expect(panel(page)).toHaveCount(0);
  });

  test('toggles with the 보기 menu item', async ({ page }) => {
    await runMenu(page, '보기', 'view.shortcuts');
    await expect(panel(page)).toBeVisible();
    await runMenu(page, '보기', 'view.shortcuts');
    await expect(panel(page)).toHaveCount(0);
  });

  test('toggles with the keyboard icon', async ({ page }) => {
    await keyboardIcon(page).click();
    await expect(panel(page)).toBeVisible();
    await keyboardIcon(page).click();
    await expect(panel(page)).toHaveCount(0);
  });

  test('toggles with Ctrl+/', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toHaveCount(0);
  });

  test('closes with the ✕ button', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
    await page.locator('.keys-close').click();
    await expect(panel(page)).toHaveCount(0);
  });

  test('has the title and the close button in .keys-head', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await expect(page.locator('.keys-head')).toContainText('단축키 일람');
    await expect(page.locator('.keys-head .keys-close')).toBeVisible();
  });

  test('is about 214px wide', async ({ page }) => {
    await page.keyboard.press('Control+/');
    const box = await panel(page).boundingBox();
    expect(box!.width).toBeGreaterThan(200);
    expect(box!.width).toBeLessThan(230);
  });

  test('stays open after a reload', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
    await reloadApp(page);
    await expect(panel(page)).toBeVisible();
  });

  test('stays closed after a reload when it was closed', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toHaveCount(0);
    await reloadApp(page);
    await expect(panel(page)).toHaveCount(0);
  });

  test('keeps the editor focus in text mode when opened and closed by any path', async ({ page }) => {
    await page.keyboard.type('abc');
    await runMenu(page, '보기', 'view.shortcuts');
    await expect(panel(page)).toBeVisible();
    expect(await inEditor(page)).toBe(true);
    await keyboardIcon(page).click();
    await expect(panel(page)).toHaveCount(0);
    expect(await inEditor(page)).toBe(true);
    await keyboardIcon(page).click();
    await page.locator('.keys-close').click();
    await expect(panel(page)).toHaveCount(0);
    expect(await inEditor(page)).toBe(true);
    await page.keyboard.type('def');
    await expect(page.locator('#editor .ProseMirror')).toContainText('abcdef');
  });

  test('keeps the math field focus while a formula is edited and the panel opens and closes', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    for (const open of [
      () => page.keyboard.press('Control+/'),
      () => keyboardIcon(page).click(),
      () => runMenu(page, '보기', 'view.shortcuts'),
    ]) {
      await open();
      await expect(panel(page)).toBeVisible();
      expect(await activeTag(page)).toBe('MATH-FIELD');
      await page.locator('.keys-close').click();
      await expect(panel(page)).toHaveCount(0);
      expect(await activeTag(page)).toBe('MATH-FIELD');
    }
    await pressKeys(page, 'y');
    expect(strip(await mathValue(page))).toBe('xy');
  });

  test('keeps .keys-top in view when the list is scrolled down', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await expect(rows(page).first()).toBeVisible();
    await panel(page).hover();
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(200);
    const top = await page.locator('.keys-top').boundingBox();
    const box = await panel(page).boundingBox();
    expect(top).not.toBeNull();
    expect(Math.abs(top!.y - box!.y)).toBeLessThanOrEqual(2);
    await expect(page.locator('.keys-top')).toBeInViewport();
    await expect(searchBox(page)).toBeInViewport();
  });

  test('scrolls only inside the panel, not the whole page', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await panel(page).hover();
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

// ---------- Panel content ----------

test.describe('shortcut panel: content', () => {
  test.beforeEach(async ({ page }) => {
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
  });

  test('has a search input with the placeholder sqrt', async ({ page }) => {
    await expect(searchBox(page)).toHaveAttribute('placeholder', 'sqrt');
  });

  test('lists 모드, 파일·편집 and 보기 headings and the math groups', async ({ page }) => {
    const headings = await page.locator('.keys h3').allInnerTexts();
    const text = headings.join('|');
    for (const h of ['모드', '파일·편집', '보기', '구조', '함수', '그리스 문자', '미적분·벡터해석', '물리 표기', '관계·연산 기호', '단위']) {
      expect(text, h).toContain(h);
    }
  });

  test('shows the command shortcut next to its name (새 노트 Alt+N)', async ({ page }) => {
    const row = rows(page).filter({ hasText: '새 노트' });
    await expect(row).toHaveCount(1);
    await expect(row.locator('kbd')).toContainText('Alt+N');
  });

  test('has no row for commands without a shortcut (노트 삭제, 상태 표시줄)', async ({ page }) => {
    await expect(rows(page).filter({ hasText: '노트 삭제' })).toHaveCount(0);
    await expect(rows(page).filter({ hasText: '상태 표시줄' })).toHaveCount(0);
  });

  test('has 모드 rows for Esc and Enter', async ({ page }) => {
    await expect(rows(page).filter({ hasText: 'Esc' }).first()).toBeVisible();
    await expect(rows(page).filter({ hasText: 'Enter' }).first()).toBeVisible();
  });

  test('has a 제곱근 row with sqrt', async ({ page }) => {
    const row = rows(page).filter({ hasText: '제곱근' }).first();
    await expect(row).toContainText('sqrt');
  });

  test('tags rows with data-group', async ({ page }) => {
    await expect(page.locator('.keys .keys-row[data-group]').first()).toBeVisible();
    const total = await rows(page).count();
    expect(total).toBeGreaterThan(100);
    expect(await page.locator('.keys .keys-row[data-group]').count()).toBe(total);
  });
});

// ---------- Search ----------

test.describe('shortcut panel: search', () => {
  test.beforeEach(async ({ page }) => {
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toBeVisible();
  });

  test('filters rows by name', async ({ page }) => {
    const all = await rows(page).count();
    await searchBox(page).fill('제곱근');
    const n = await rows(page).count();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(all);
    for (const t of await rows(page).allInnerTexts()) expect(t).toContain('제곱근');
  });

  test('filters rows by key text', async ({ page }) => {
    await searchBox(page).fill('sqrt');
    await expect(rows(page).filter({ hasText: '제곱근' }).first()).toBeVisible();
    for (const t of await rows(page).allInnerTexts()) expect(t.toLowerCase()).toContain('sqrt');
  });

  test('ignores case in the key text', async ({ page }) => {
    await searchBox(page).fill('SQRT');
    await expect(rows(page).filter({ hasText: '제곱근' }).first()).toBeVisible();
    await searchBox(page).fill('gAmMa');
    const texts = await rows(page).allInnerTexts();
    expect(texts.length).toBeGreaterThanOrEqual(2); // gamma, Gamma
    for (const t of texts) expect(t.toLowerCase()).toContain('gamma');
  });

  test('hides group headings that have no matching row', async ({ page }) => {
    await searchBox(page).fill('sqrt');
    await expect(rows(page).first()).toBeVisible();
    const headings = await page.locator('.keys h3').allInnerTexts();
    expect(headings.length).toBe(1);
    expect(headings[0]).toContain('구조');
  });

  test('shows 찾는 단축키가 없습니다 when nothing matches', async ({ page }) => {
    await searchBox(page).fill('zzqqxx');
    await expect(page.locator('.keys-empty')).toHaveText('찾는 단축키가 없습니다');
    await expect(rows(page)).toHaveCount(0);
    await expect(page.locator('.keys h3')).toHaveCount(0);
  });

  test('hides .keys-empty again when the query is cleared', async ({ page }) => {
    await searchBox(page).fill('zzqqxx');
    await expect(page.locator('.keys-empty')).toBeVisible();
    await searchBox(page).fill('');
    await expect(page.locator('.keys-empty')).toHaveCount(0);
    expect(await rows(page).count()).toBeGreaterThan(100);
  });

  test('typing into the search does not change the document', async ({ page }) => {
    await searchBox(page).click();
    await page.keyboard.type('sqrt');
    await expect(searchBox(page)).toHaveValue('sqrt');
    await expect(page.locator('#editor .ProseMirror')).not.toContainText('sqrt');
  });

  test('Esc clears a non-empty query and keeps the focus in the search', async ({ page }) => {
    await searchBox(page).click();
    await page.keyboard.type('sqrt');
    await page.keyboard.press('Escape');
    await expect(searchBox(page)).toHaveValue('');
    await expect(searchBox(page)).toBeFocused();
    await expect(panel(page)).toBeVisible();
  });

  test('Esc on an empty search returns the focus to the editor and keeps the panel open', async ({ page }) => {
    await searchBox(page).click();
    await page.keyboard.press('Escape');
    await expect.poll(() => inEditor(page)).toBe(true);
    await expect(panel(page)).toBeVisible();
  });

  test('Esc twice: clear first, then editor focus', async ({ page }) => {
    await searchBox(page).click();
    await page.keyboard.type('vec');
    await page.keyboard.press('Escape');
    await expect(searchBox(page)).toHaveValue('');
    expect(await inEditor(page)).toBe(false);
    await page.keyboard.press('Escape');
    await expect.poll(() => inEditor(page)).toBe(true);
  });

  test('the query is not kept when the panel is closed and opened again', async ({ page }) => {
    await searchBox(page).click();
    await page.keyboard.type('vec');
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toHaveCount(0);
    await page.keyboard.press('Control+/');
    await expect(searchBox(page)).toHaveValue('');
  });

  test('F2 in the search does not start a rename', async ({ page }) => {
    await page.keyboard.type('hello');
    await searchBox(page).click();
    await page.keyboard.press('F2');
    await expect(page.locator('.tab input.tab-rename')).toHaveCount(0);
    await expect(searchBox(page)).toBeFocused();
  });

  test('Ctrl+S in the search does not export a file', async ({ page }) => {
    await page.keyboard.type('hello');
    await searchBox(page).click();
    const download = page.waitForEvent('download', { timeout: 800 }).then(
      () => 'downloaded',
      () => 'none',
    );
    await page.keyboard.press('Control+s');
    expect(await download).toBe('none');
  });

  test('Ctrl+Shift+C in the search is kept from the browser (no element inspector)', async ({ page }) => {
    await searchBox(page).click();
    await page.evaluate(() => {
      const w = window as unknown as { __prevented?: boolean };
      w.__prevented = undefined;
      window.addEventListener('keydown', (e) => {
        if (e.code === 'KeyC') w.__prevented = e.defaultPrevented;
      });
    });
    await page.keyboard.press('Control+Shift+C');
    expect(await page.evaluate(() => (window as unknown as { __prevented?: boolean }).__prevented)).toBe(true);
    await expect(searchBox(page)).toBeFocused();
  });

  test('a key pressed right after the second Esc goes into the formula, not the search', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await searchBox(page).click();
    await page.keyboard.type('vec');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.keyboard.press('y'); // Right away, without waiting
    await expect.poll(async () => strip(await mathValue(page))).toBe('xy');
    await expect(searchBox(page)).toHaveValue('');
    expect(await activeTag(page)).toBe('MATH-FIELD');
  });

  test('returning to a multi-row block formula puts the caret back inside the rows', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expectMathMode(page);
    await pressKeys(page, 'a=b');
    await page.keyboard.press('Enter');
    await pressKeys(page, 'c=d');
    await page.keyboard.press('Enter'); // Empty line: it is cleaned up when focus moves to the search box
    await searchBox(page).click();
    await page.keyboard.press('Escape');
    await page.keyboard.press('e');
    await expect.poll(async () => strip(await mathValue(page))).toMatch(/e\\end\{aligned\}$/);
  });

  test('Ctrl+/ in the search still closes the panel', async ({ page }) => {
    await searchBox(page).click();
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toHaveCount(0);
  });

  test('Alt+N in the search still creates a note', async ({ page }) => {
    await searchBox(page).click();
    const before = await tabs(page).count();
    await page.keyboard.press('Alt+n');
    await expect(tabs(page)).toHaveCount(before + 1);
  });

  test('Ctrl+O in the search still opens the note list', async ({ page }) => {
    await searchBox(page).click();
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
  });
});

// ---------- The catalog vs the real inline shortcut table ----------

// Triggers that work through plain key input and so are not in the inline shortcut table (Stage A result)
const NOT_IN_TABLE = new Set(['/', '^', '_', '(', '[', '{']);

test.describe('catalog vs the live shortcut table', () => {
  test('every catalog trigger (except / ^ _ ( [ {) is in the math-field inlineShortcuts', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    const keys = await page
      .locator('math-field')
      .first()
      .evaluate((el) => Object.keys((el as unknown as { inlineShortcuts: Record<string, unknown> }).inlineShortcuts));
    const table = new Set(keys);
    const triggers = shortcutCatalog.flatMap((e) => e.triggers).filter((t) => !NOT_IN_TABLE.has(t));
    expect(triggers.length).toBeGreaterThan(150);
    const missing = triggers.filter((t) => !table.has(t));
    expect(missing).toEqual([]);
  });
});

// ---------- Actually typing them ----------

const TYPED_CASES: Array<[group: string, keys: string, expected: string | RegExp]> = [
  ['구조', 'sqrtx', '\\sqrt{x}'],
  ['구조', 'abs', /\\left\|.*\\right\|/],
  ['함수', 'sinh', '\\sinh'],
  ['함수', 'sech', '\\operatorname{sech}'],
  ['그리스 문자', 'alpha', '\\alpha'],
  ['그리스 문자', 'Omega', '\\Omega'],
  ['미적분·벡터해석', 'dv', /\\frac\{\\mathrm\{d\}.*\}\{\\mathrm\{d\}.*\}/],
  ['미적분·벡터해석', 'oo', '\\infty'],
  ['물리 표기', 'vecF', '\\vec{F}'],
  ['물리 표기', 'hbar', '\\hbar'],
  ['관계·연산 기호', '<=', /^\\leq?$/],
  ['관계·연산 기호', '->', '\\to'],
  ['관계·연산 기호', 'perp', '\\perp'],
  ['단위', '3rad', '3\\mathrm{rad}'],
];

test.describe('catalog entries typed one key at a time in a formula', () => {
  for (const [group, keys, expected] of TYPED_CASES) {
    test(`[${group}] "${keys}" -> ${expected}`, async ({ page }) => {
      await page.keyboard.press('Control+m');
      await expectMathMode(page);
      await pressKeys(page, keys);
      const check = expect.poll(async () => strip(await mathValue(page)));
      if (typeof expected === 'string') await check.toBe(expected);
      else await check.toMatch(expected);
    });
  }

  test('typing works while the panel is open', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'alpha');
    await expect.poll(async () => strip(await mathValue(page))).toBe('\\alpha');
  });
});

// ---------- Command keyboard shortcuts shown in the panel ----------

test.describe('command shortcuts shown in the panel really work', () => {
  test('Alt+N adds a tab (새 노트)', async ({ page }) => {
    await page.keyboard.press('Control+/');
    const before = await tabs(page).count();
    await page.keyboard.press('Alt+n');
    await expect(tabs(page)).toHaveCount(before + 1);
    await expect(panel(page)).toBeVisible();
  });

  test('Ctrl+/ toggles the panel (단축키 일람)', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await expect(rows(page).filter({ hasText: '단축키 일람' })).toHaveCount(1);
    await expect(rows(page).filter({ hasText: '단축키 일람' }).locator('kbd')).toContainText('Ctrl+/');
    await page.keyboard.press('Control+/');
    await expect(panel(page)).toHaveCount(0);
  });

  test('Ctrl+O opens the note list (노트 열기)', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
  });

  test('Ctrl+M inserts an inline math (인라인 수식 넣기)', async ({ page }) => {
    await page.keyboard.press('Control+/');
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
  });
});

// ---------- Settings popover ----------

test.describe('settings popup', () => {
  test('is closed by default', async ({ page }) => {
    await expect(settings(page)).toHaveCount(0);
  });

  test('opens and closes with the gear icon', async ({ page }) => {
    await gearIcon(page).click();
    await expect(settings(page)).toBeVisible();
    await gearIcon(page).click();
    await expect(settings(page)).toHaveCount(0);
  });

  test('closes on Esc', async ({ page }) => {
    await gearIcon(page).click();
    await expect(settings(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(settings(page)).toHaveCount(0);
  });

  test('closes on an outside click', async ({ page }) => {
    await gearIcon(page).click();
    await expect(settings(page)).toBeVisible();
    await page.locator('#editor .ProseMirror').click();
    await expect(settings(page)).toHaveCount(0);
  });

  test('has the theme and backup items', async ({ page }) => {
    await openSettings(page);
    await expect(themeItem(page, 'system')).toContainText('시스템 따름');
    await expect(themeItem(page, 'dark')).toContainText('어둡게');
    await expect(themeItem(page, 'light')).toContainText('밝게');
    await expect(page.locator('.settings-item[data-backup="export"]')).toContainText('모든 노트 내보내기');
    await expect(page.locator('.settings-item[data-backup="import"]')).toContainText('가져오기');
  });

  test('does not open together with the note list (opening the list closes it)', async ({ page }) => {
    await gearIcon(page).click();
    await expect(settings(page)).toBeVisible();
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
    await expect(settings(page)).toHaveCount(0);
  });

  test('does not open together with the note list (opening settings closes the list)', async ({ page }) => {
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog')).toBeVisible();
    await gearIcon(page).click();
    await expect(settings(page)).toBeVisible();
    await expect(page.locator('.open-dialog')).toHaveCount(0);
  });

  test('closes when a menu is opened', async ({ page }) => {
    await gearIcon(page).click();
    await expect(settings(page)).toBeVisible();
    await openMenu(page, '보기');
    await expect(page.locator('.dd-item[data-command="view.shortcuts"]')).toBeVisible();
    await expect(settings(page)).toHaveCount(0);
  });

  test('keeps the editor focus in text mode', async ({ page }) => {
    await gearIcon(page).click();
    await expect(settings(page)).toBeVisible();
    expect(await inEditor(page)).toBe(true);
    await gearIcon(page).click();
    expect(await inEditor(page)).toBe(true);
  });

  test('keeps the math field focus while a formula is edited', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x');
    await gearIcon(page).click();
    await expect(settings(page)).toBeVisible();
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await themeItem(page, 'dark').click();
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await openSettings(page);
    await gearIcon(page).click();
    await expect(settings(page)).toHaveCount(0);
    expect(await activeTag(page)).toBe('MATH-FIELD');
    await pressKeys(page, 'y');
    expect(strip(await mathValue(page))).toBe('xy');
  });
});

// ---------- Theme ----------

test.describe('theme', () => {
  test('defaults to 시스템 따름 with no data-theme', async ({ page }) => {
    expect(await themeAttr(page)).toBeNull();
    await openSettings(page);
    await expect(themeItem(page, 'system')).toHaveClass(/\bon\b/);
    await expect(themeItem(page, 'dark')).not.toHaveClass(/\bon\b/);
    await expect(themeItem(page, 'light')).not.toHaveClass(/\bon\b/);
  });

  test('어둡게 sets data-theme=dark and marks only that item', async ({ page }) => {
    await pickTheme(page, 'dark');
    await expect.poll(() => themeAttr(page)).toBe('dark');
    await openSettings(page);
    await expect(themeItem(page, 'dark')).toHaveClass(/\bon\b/);
    await expect(page.locator('.settings-item.on[data-theme-choice]')).toHaveCount(1);
  });

  test('밝게 sets data-theme=light and marks only that item', async ({ page }) => {
    await pickTheme(page, 'light');
    await expect.poll(() => themeAttr(page)).toBe('light');
    await openSettings(page);
    await expect(themeItem(page, 'light')).toHaveClass(/\bon\b/);
    await expect(page.locator('.settings-item.on[data-theme-choice]')).toHaveCount(1);
  });

  test('시스템 따름 removes data-theme again', async ({ page }) => {
    await pickTheme(page, 'dark');
    await expect.poll(() => themeAttr(page)).toBe('dark');
    await pickTheme(page, 'system');
    await expect.poll(() => themeAttr(page)).toBeNull();
    await openSettings(page);
    await expect(themeItem(page, 'system')).toHaveClass(/\bon\b/);
  });

  test('the choice is kept after a reload (light)', async ({ page }) => {
    await pickTheme(page, 'light');
    await expect.poll(() => themeAttr(page)).toBe('light');
    await reloadApp(page);
    expect(await themeAttr(page)).toBe('light');
    await openSettings(page);
    await expect(themeItem(page, 'light')).toHaveClass(/\bon\b/);
  });

  test('the choice is kept after a reload (dark)', async ({ page }) => {
    await pickTheme(page, 'dark');
    await expect.poll(() => themeAttr(page)).toBe('dark');
    await reloadApp(page);
    expect(await themeAttr(page)).toBe('dark');
    await openSettings(page);
    await expect(themeItem(page, 'dark')).toHaveClass(/\bon\b/);
  });

  test('changes the page background between dark and light', async ({ page }) => {
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await pickTheme(page, 'dark');
    await expect.poll(() => themeAttr(page)).toBe('dark');
    const dark = await bg();
    await pickTheme(page, 'light');
    await expect.poll(() => themeAttr(page)).toBe('light');
    expect(await bg()).not.toBe(dark);
  });
});

// ---------- Backup: export ----------

async function exportBackup(page: Page): Promise<{ name: string; json: Record<string, unknown> }> {
  await openSettings(page);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.settings-item[data-backup="export"]').click(),
  ]);
  const stream = await download.createReadStream();
  const chunks: Uint8Array[] = [];
  for await (const chunk of stream as AsyncIterable<Uint8Array>) chunks.push(chunk);
  const bytes = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.length;
  }
  const json = JSON.parse(new TextDecoder('utf-8').decode(bytes)) as Record<string, unknown>;
  return { name: download.suggestedFilename(), json };
}

const localDate = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

type ExportedNote = { id: string; title: string; doc: PMNode; updatedAt: number };

test.describe('backup export', () => {
  test('downloads simplelatex-backup-YYYY-MM-DD.json with the local date', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const { name } = await exportBackup(page);
    expect(name).toMatch(/^simplelatex-backup-\d{4}-\d{2}-\d{2}\.json$/);
    expect(name).toBe(`simplelatex-backup-${localDate(new Date())}.json`);
  });

  test('has app, version 1, exportedAt, notes and broken', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const { json } = await exportBackup(page);
    expect(json.app).toBe('simplelatex');
    expect(json.version).toBe(1);
    expect(typeof json.exportedAt).toBe('number');
    expect(Math.abs((json.exportedAt as number) - Date.now())).toBeLessThan(60_000);
    expect(Array.isArray(json.notes)).toBe(true);
    expect(typeof json.broken).toBe('object');
  });

  test('contains all stored notes', async ({ page }) => {
    await page.keyboard.type('AAA');
    await page.keyboard.press('Alt+n');
    await page.keyboard.type('BBB');
    await waitSaved(page);
    const { json } = await exportBackup(page);
    const notes = json.notes as ExportedNote[];
    expect(notes.map((n) => n.title).sort()).toEqual(['AAA', 'BBB']);
    const ids = (await noteKeys(page)).map((k) => k.replace('simplelatex:note:', '')).sort();
    expect(notes.map((n) => n.id).sort()).toEqual(ids);
  });

  test('includes the broken originals keyed by note id', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    await page.evaluate(() => localStorage.setItem('simplelatex:note:zz:broken', '{broken raw'));
    const { json } = await exportBackup(page);
    expect(json.broken).toEqual({ zz: '{broken raw' });
  });

  test('includes the stored original of a note that could not be read', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('simplelatex:note:yy', '{unreadable'));
    await reloadApp(page);
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const { json } = await exportBackup(page);
    expect(json.broken).toEqual({ yy: '{unreadable' });
  });

  test('has an empty broken object when there is nothing broken', async ({ page }) => {
    await page.keyboard.type('AAA');
    await waitSaved(page);
    const { json } = await exportBackup(page);
    expect(json.broken).toEqual({});
  });

  test('includes text typed just before exporting (flush)', async ({ page }) => {
    await page.keyboard.type('latest words');
    const { json } = await exportBackup(page);
    const notes = json.notes as ExportedNote[];
    expect(notes).toHaveLength(1);
    expect(JSON.stringify(notes[0].doc)).toContain('latest words');
  });

  test('includes a formula that is still being edited', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x^2');
    const { json } = await exportBackup(page);
    const notes = json.notes as ExportedNote[];
    expect(notes).toHaveLength(1);
    expect(strip(JSON.stringify(notes[0].doc))).toContain('x^2');
  });

  test('keeps the editor focus after exporting', async ({ page }) => {
    await page.keyboard.type('AAA');
    await exportBackup(page);
    expect(await inEditor(page)).toBe(true);
  });
});

// ---------- Backup: import ----------

test.describe('backup import', () => {
  const FUTURE = Date.now() + 10 * 24 * 3600 * 1000;

  test('the 가져오기 item opens the file chooser', async ({ page }) => {
    await openSettings(page);
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.locator('.settings-item[data-backup="import"]').click(),
    ]);
    expect(chooser.isMultiple()).toBe(false);
  });

  test('the hidden file input accepts json', async ({ page }) => {
    await openSettings(page);
    await expect(page.locator('input[type=file]')).toHaveAttribute('accept', /json/);
  });

  test('confirm accepted: adds notes that are not stored yet and tells the count', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([mkNote('imp1', 'ONE', FUTURE), mkNote('imp2', 'TWO', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 2개를 가져왔습니다');
    expect(messages).toEqual([IMPORT_CONFIRM(2)]);
    const keys = await noteKeys(page);
    expect(keys).toContain('simplelatex:note:imp1');
    expect(keys).toContain('simplelatex:note:imp2');
  });

  test('imported notes appear in the Ctrl+O list', async ({ page }) => {
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote('imp1', 'ONE note', FUTURE), mkNote('imp2', 'TWO note', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 2개를 가져왔습니다');
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.press('Control+o');
    const items = page.locator('.open-dialog .open-item');
    await expect(items.filter({ hasText: 'ONE note' })).toHaveCount(1);
    await expect(items.filter({ hasText: 'TWO note' })).toHaveCount(1);
  });

  test('does not open the imported notes as tabs', async ({ page }) => {
    handleDialogs(page, true);
    const before = await tabTitles(page);
    await importFile(page, backupFile([mkNote('imp1', 'ONE', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    expect(await tabTitles(page)).toEqual(before);
  });

  test('replaces a stored note only when the imported one is more recent', async ({ page }) => {
    await page.keyboard.type('old text');
    await waitSaved(page);
    const key = (await noteKeys(page))[0];
    const id = key.replace('simplelatex:note:', '');
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote(id, 'brand new text', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    const stored = JSON.parse((await storedRaw(page, key))!);
    expect(JSON.stringify(stored.doc)).toContain('brand new text');
    expect(stored.updatedAt).toBe(FUTURE);
  });

  test('keeps the stored note when the imported one is older (no confirm, only a notice)', async ({ page }) => {
    await page.keyboard.type('keep me');
    await waitSaved(page);
    const key = (await noteKeys(page))[0];
    const id = key.replace('simplelatex:note:', '');
    const before = await storedRaw(page, key);
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([mkNote(id, 'stale text', 1000)]));
    await expect(modeCell(page)).toContainText('가져올 새 노트가 없습니다');
    expect(messages).toEqual([]);
    expect(await storedRaw(page, key)).toBe(before);
  });

  test('keeps the stored note when the times are equal', async ({ page }) => {
    await page.keyboard.type('same time');
    await waitSaved(page);
    const key = (await noteKeys(page))[0];
    const stored = JSON.parse((await storedRaw(page, key))!);
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([mkNote(stored.id, 'other text', stored.updatedAt)]));
    await expect(modeCell(page)).toContainText('가져올 새 노트가 없습니다');
    expect(messages).toEqual([]);
    expect(JSON.stringify(JSON.parse((await storedRaw(page, key))!).doc)).toContain('same time');
  });

  test('counts only the notes that change in the confirm message', async ({ page }) => {
    await page.keyboard.type('local one');
    await waitSaved(page);
    const key = (await noteKeys(page))[0];
    const id = key.replace('simplelatex:note:', '');
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([mkNote(id, 'stale', 1000), mkNote('fresh', 'fresh note', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    expect(messages).toEqual([IMPORT_CONFIRM(1)]);
  });

  test('confirm cancelled: nothing changes', async ({ page }) => {
    await page.keyboard.type('stay');
    await waitSaved(page);
    const keysBefore = await noteKeys(page);
    const messages = handleDialogs(page, false);
    await importFile(page, backupFile([mkNote('imp1', 'ONE', FUTURE)]));
    await expect.poll(() => messages.length).toBe(1);
    await page.waitForTimeout(300);
    expect(await noteKeys(page)).toEqual(keysBefore);
    await expect(modeCell(page)).not.toContainText('가져왔습니다');
  });

  test('a broken file shows 백업 파일을 읽지 못했습니다 and changes nothing', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(page, rawFile('this is not json'));
    await expect(modeCell(page)).toContainText('백업 파일을 읽지 못했습니다');
    expect(messages).toEqual([]);
    expect(await noteKeys(page)).toEqual([]);
  });

  test('a file of another app or version shows 백업 파일을 읽지 못했습니다', async ({ page }) => {
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote('a', 'A', FUTURE)], {}, { app: 'other' }));
    await expect(modeCell(page)).toContainText('백업 파일을 읽지 못했습니다');
    await importFile(page, backupFile([mkNote('a', 'A', FUTURE)], {}, { version: 2 }));
    await expect(modeCell(page)).toContainText('백업 파일을 읽지 못했습니다');
    expect(await noteKeys(page)).toEqual([]);
  });

  test('skips broken notes inside a valid backup and imports the rest', async ({ page }) => {
    handleDialogs(page, true);
    await importFile(
      page,
      backupFile([mkNote('good', 'GOOD', FUTURE), { id: 'bad', title: 1, doc: 'nope' }, 'garbage']),
    );
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    const keys = await noteKeys(page);
    expect(keys).toContain('simplelatex:note:good');
    expect(keys).not.toContain('simplelatex:note:bad');
  });

  test('an empty notes list shows 가져올 새 노트가 없습니다', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([]));
    await expect(modeCell(page)).toContainText('가져올 새 노트가 없습니다');
    expect(messages).toEqual([]);
  });

  test('revives a broken entry only when the same backup key is missing', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('simplelatex:note:q2:broken', 'local original'));
    handleDialogs(page, true);
    await importFile(
      page,
      backupFile([mkNote('q1', 'ONE', FUTURE), mkNote('q2', 'TWO', FUTURE)], {
        q1: 'raw one',
        q2: 'raw two',
        orphan: 'raw orphan',
        'a:b': 'bad id',
      }),
    );
    await expect(modeCell(page)).toContainText('노트 2개를 가져왔습니다');
    expect(await storedRaw(page, 'simplelatex:note:q1:broken')).toBe('raw one');
    expect(await storedRaw(page, 'simplelatex:note:q2:broken')).toBe('local original');
    // An original that has no note is kept too (the next export includes it)
    expect(await storedRaw(page, 'simplelatex:note:orphan:broken')).toBe('raw orphan');
    expect(await storedRaw(page, 'simplelatex:note:a:b:broken')).toBeNull();
  });

  test('the local original of an unreadable note keeps the backup slot over the file entry', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('simplelatex:note:xx', '{local original'));
    await reloadApp(page);
    handleDialogs(page, true);
    await importFile(page, backupFile([], { xx: 'file original' }));
    await expect(modeCell(page)).toContainText('가져올 새 노트가 없습니다');
    expect(await storedRaw(page, 'simplelatex:note:xx:broken')).toBe('{local original');
  });

  test('revives broken entries even when no note changes (no confirm)', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([], { lost: 'raw lost' }));
    await expect(modeCell(page)).toContainText('가져올 새 노트가 없습니다');
    expect(messages).toEqual([]);
    expect(await storedRaw(page, 'simplelatex:note:lost:broken')).toBe('raw lost');
  });

  test('skips a note whose id is not a plain id (cannot overwrite a backup key)', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('simplelatex:note:abc:broken', 'only original'));
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote('abc:broken', 'EVIL', FUTURE), mkNote('ok1', 'OK', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    expect(await storedRaw(page, 'simplelatex:note:abc:broken')).toBe('only original');
  });

  test('a stored note that could not be read keeps its original when the import replaces it', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('simplelatex:note:zz', '{unreadable'));
    await reloadApp(page);
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote('zz', 'ZZ NEW', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    expect(await storedRaw(page, 'simplelatex:note:zz:broken')).toBe('{unreadable');
    expect(JSON.stringify(JSON.parse((await storedRaw(page, 'simplelatex:note:zz'))!).doc)).toContain('ZZ NEW');
  });

  test('importing the same file again changes nothing', async ({ page }) => {
    const messages = handleDialogs(page, true);
    const file = backupFile([mkNote('fut', 'FROM THE FUTURE', FUTURE)]);
    await importFile(page, file);
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    await importFile(page, file);
    await expect(modeCell(page)).toContainText('가져올 새 노트가 없습니다');
    expect(messages).toEqual([IMPORT_CONFIRM(1)]);
  });

  test('a note with a future time edited here is not overwritten by importing the same file again', async ({ page }) => {
    await page.keyboard.type('local');
    await waitSaved(page);
    const key = (await noteKeys(page))[0];
    const id = key.replace('simplelatex:note:', '');
    handleDialogs(page, true);
    const file = backupFile([mkNote(id, 'FROM THE FUTURE', FUTURE)]);
    await importFile(page, file);
    await expect(page.locator('#editor .ProseMirror')).toContainText('FROM THE FUTURE');
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.press('Control+End');
    await page.keyboard.type(' edited here');
    await waitSaved(page);
    const edited = JSON.parse((await storedRaw(page, key))!);
    expect(edited.updatedAt).toBeGreaterThan(FUTURE);
    await importFile(page, file);
    await expect(modeCell(page)).toContainText('가져올 새 노트가 없습니다');
    await expect(page.locator('#editor .ProseMirror')).toContainText('edited here');
  });

  test('Ctrl+Z right after an import does not bring the replaced content back', async ({ page }) => {
    await page.keyboard.type('old content');
    await waitSaved(page);
    const id = (await noteKeys(page))[0].replace('simplelatex:note:', '');
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote(id, 'NEW CONTENT', FUTURE)]));
    await expect(page.locator('#editor .ProseMirror')).toContainText('NEW CONTENT');
    await page.keyboard.press('Control+z');
    await page.keyboard.press('Control+z');
    await expect(page.locator('#editor .ProseMirror')).toContainText('NEW CONTENT');
    await expect(page.locator('#editor .ProseMirror')).not.toContainText('old content');
  });

  test('importing while a formula is edited keeps the formula when the note is not replaced', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expectMathMode(page);
    await pressKeys(page, 'x^2');
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote('other', 'OTHER', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    await page.waitForTimeout(1200);
    const key = (await noteKeys(page)).find((k) => !k.endsWith(':other'))!;
    expect(strip(JSON.stringify(JSON.parse((await storedRaw(page, key))!).doc))).toContain('x^2');
  });

  test('tells how many notes could not be saved', async ({ page }) => {
    await page.evaluate(() => {
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k.includes('failme')) throw new DOMException('full', 'QuotaExceededError');
        return setItem.call(this, k, v);
      };
    });
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote('failme', 'F', FUTURE), mkNote('saved1', 'S', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 2개를 가져왔지만 1개는 저장하지 못했습니다');
  });

  test('cancels a rename of the note that the import replaces', async ({ page }) => {
    await page.keyboard.type('old text');
    await waitSaved(page);
    const key = (await noteKeys(page))[0];
    const id = key.replace('simplelatex:note:', '');
    await page.keyboard.press('F2');
    await expect(page.locator('.tab input.tab-rename')).toBeFocused();
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote(id, 'IMPORTED', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    await expect(page.locator('.tab input.tab-rename')).toHaveCount(0);
    expect(await tabTitles(page)).toEqual(['IMPORTED']);
    await page.waitForTimeout(1200);
    const stored = JSON.parse((await storedRaw(page, key))!);
    expect(stored.title).toBe('IMPORTED');
    expect(stored.titleEdited).toBe(false);
  });

  test('an open note replaced by the import shows the new content in the editor', async ({ page }) => {
    await page.keyboard.type('old content');
    await waitSaved(page);
    const key = (await noteKeys(page))[0];
    const id = key.replace('simplelatex:note:', '');
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote(id, 'NEW CONTENT', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    await expect(page.locator('#editor .ProseMirror')).toContainText('NEW CONTENT');
    await expect(page.locator('#editor .ProseMirror')).not.toContainText('old content');
    // Autosave does not write the old content back
    await page.waitForTimeout(1200);
    const stored = JSON.parse((await storedRaw(page, key))!);
    expect(JSON.stringify(stored.doc)).toContain('NEW CONTENT');
    expect(JSON.stringify(stored.doc)).not.toContain('old content');
    // Editing can continue from the newly loaded state
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.press('Control+End');
    await page.keyboard.type('!');
    await expect(page.locator('#editor .ProseMirror')).toContainText('NEW CONTENT');
  });

  test('a background tab note replaced by the import shows the new content when opened', async ({ page }) => {
    await page.keyboard.type('first note');
    await page.keyboard.press('Alt+n');
    await page.keyboard.type('second note');
    await waitSaved(page);
    const firstTab = tabs(page).first();
    const firstId = (await firstTab.getAttribute('data-note-id'))!;
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote(firstId, 'FIRST REPLACED', FUTURE)]));
    await expect(modeCell(page)).toContainText('노트 1개를 가져왔습니다');
    await firstTab.click();
    await expect(page.locator('#editor .ProseMirror')).toContainText('FIRST REPLACED');
    await expect(page.locator('#editor .ProseMirror')).not.toContainText('first note');
  });
});

// ---------- Auxiliary: cleanup ----------

test('the page has no console errors while the panel and settings are used', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.keyboard.press('Control+/');
  await searchBox(page).fill('sqrt');
  await page.keyboard.press('Escape');
  await gearIcon(page).click();
  await themeItem(page, 'dark').click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+/');
  expect(errors).toEqual([]);
});

// ---------- Wave 2, track D: backup import (F-10, D-05, F-12) ----------

/** The notice in the mode cell, without the mode label in front ('' when there is none) */
async function noticeText(page: Page): Promise<string> {
  const text = (await modeCell(page).innerText()).trim();
  return text.replace(/^(문장|수식) 모드\s*(·\s*)?/, '');
}

/**
 * Waits for a notice to appear (one other than `previous`) and returns its exact text.
 * Reading it once it is there (instead of polling for the expected text) makes a wrong notice fail with its real text,
 * not with the empty cell left after the notice times out.
 */
async function nextNotice(page: Page, previous = ''): Promise<string> {
  let text = '';
  await expect
    .poll(async () => {
      text = await noticeText(page);
      return text !== '' && text !== previous;
    })
    .toBe(true);
  return text;
}

/** A note with no content whose title was not changed by hand (titleEdited: false) */
const emptyNote = (id: string, updatedAt: number, extra: Record<string, unknown> = {}) => ({
  version: 1,
  id,
  title: '제목 없음',
  titleEdited: false,
  doc: { type: 'doc', content: [{ type: 'paragraph' }] },
  updatedAt,
  ...extra,
});

const getDoc = (page: Page): Promise<PMNode> =>
  page.evaluate(
    () =>
      (
        window as unknown as { __simplelatex: { editor: { getJSON(): unknown } } }
      ).__simplelatex.editor.getJSON() as PMNode,
  );

const blockTypes = async (page: Page): Promise<string[]> => ((await getDoc(page)).content ?? []).map((n) => n.type);

const FAR_FUTURE = Date.now() + 10 * 24 * 3600 * 1000;

test.describe('backup import skips empty untitled notes (F-10)', () => {
  test('a backup holding only an empty untitled note: no confirm, 가져올 새 노트가 없습니다, nothing stored, the list stays empty (V-1787)', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([emptyNote('e1', FAR_FUTURE)]));
    expect(await nextNotice(page)).toBe('가져올 새 노트가 없습니다');
    expect(messages).toEqual([]);
    expect(await noteKeys(page)).toEqual([]);
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.press('Control+o');
    await expect(page.locator('.open-dialog .open-empty')).toHaveText('저장된 노트가 없습니다');
  });

  test('an empty untitled note next to a note with text: confirm and notice count 1, only the note with text is stored and listed (V-1787)', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([emptyNote('e1', FAR_FUTURE), mkNote('t1', 'TEXT note', FAR_FUTURE)]));
    expect(await nextNotice(page)).toBe('노트 1개를 가져왔습니다');
    expect(messages).toEqual([IMPORT_CONFIRM(1)]);
    expect(await noteKeys(page)).toEqual(['simplelatex:note:t1']);
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.press('Control+o');
    const items = page.locator('.open-dialog .open-item');
    await expect(items).toHaveCount(1);
    await expect(items.first()).toContainText('TEXT note');
  });

  test('empty means no text and no math: empty paragraphs around an empty block math are skipped too', async ({ page }) => {
    const messages = handleDialogs(page, true);
    const doc = { type: 'doc', content: [{ type: 'paragraph' }, { type: 'mathBlock', attrs: { latex: '' } }, { type: 'paragraph' }] };
    await importFile(page, backupFile([emptyNote('e2', FAR_FUTURE, { doc })]));
    expect(await nextNotice(page)).toBe('가져올 새 노트가 없습니다');
    expect(messages).toEqual([]);
    expect(await noteKeys(page)).toEqual([]);
  });

  test('an empty untitled note does not replace a stored note with the same id', async ({ page }) => {
    await page.keyboard.type('keep me');
    await waitSaved(page);
    const key = (await noteKeys(page))[0];
    const id = key.replace('simplelatex:note:', '');
    const before = await storedRaw(page, key);
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([emptyNote(id, FAR_FUTURE)]));
    expect(await nextNotice(page)).toBe('가져올 새 노트가 없습니다');
    expect(messages).toEqual([]);
    expect(await storedRaw(page, key)).toBe(before);
    await expect(page.locator('#editor .ProseMirror')).toContainText('keep me');
  });

  test('guard: an empty note that was renamed (titleEdited: true) is still imported and listed', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([emptyNote('r1', FAR_FUTURE, { title: '빈 노트 제목', titleEdited: true })]));
    expect(await nextNotice(page)).toBe('노트 1개를 가져왔습니다');
    expect(messages).toEqual([IMPORT_CONFIRM(1)]);
    expect(await noteKeys(page)).toEqual(['simplelatex:note:r1']);
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.press('Control+o');
    const items = page.locator('.open-dialog .open-item');
    await expect(items).toHaveCount(1);
    await expect(items.first()).toContainText('빈 노트 제목');
  });
});

test.describe('backup import reports unreadable entries (D-05)', () => {
  test('2 notes imported and 1 unreadable: 노트 2개를 가져왔습니다 (읽을 수 없는 노트 1개 건너뜀); the confirm still counts 2 (V-0384)', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(
      page,
      backupFile([mkNote('g1', 'GOOD ONE', FAR_FUTURE), { id: 'bad', title: 5 }, mkNote('g2', 'GOOD TWO', FAR_FUTURE)]),
    );
    expect(await nextNotice(page)).toBe('노트 2개를 가져왔습니다 (읽을 수 없는 노트 1개 건너뜀)');
    expect(messages).toEqual([IMPORT_CONFIRM(2)]);
    expect((await noteKeys(page)).sort()).toEqual(['simplelatex:note:g1', 'simplelatex:note:g2']);
  });

  test('every entry unreadable: 가져올 새 노트가 없습니다 (읽을 수 없는 노트 2개 건너뜀), no confirm, nothing stored (V-0917, V-1526)', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([{ id: 'x' }, 5]));
    expect(await nextNotice(page)).toBe('가져올 새 노트가 없습니다 (읽을 수 없는 노트 2개 건너뜀)');
    expect(messages).toEqual([]);
    expect(await noteKeys(page)).toEqual([]);
  });

  test('the skipped count also ends the could-not-save notice: 노트 2개를 가져왔지만 1개는 저장하지 못했습니다 (읽을 수 없는 노트 1개 건너뜀)', async ({ page }) => {
    await page.evaluate(() => {
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k.includes('failme')) throw new DOMException('full', 'QuotaExceededError');
        return setItem.call(this, k, v);
      };
    });
    handleDialogs(page, true);
    await importFile(page, backupFile([mkNote('failme', 'F', FAR_FUTURE), 'garbage', mkNote('saved1', 'S', FAR_FUTURE)]));
    expect(await nextNotice(page)).toBe('노트 2개를 가져왔지만 1개는 저장하지 못했습니다 (읽을 수 없는 노트 1개 건너뜀)');
  });

  test('an empty untitled note is not counted as unreadable: 가져올 새 노트가 없습니다 (읽을 수 없는 노트 1개 건너뜀)', async ({ page }) => {
    const messages = handleDialogs(page, true);
    await importFile(page, backupFile([emptyNote('e1', FAR_FUTURE), { id: 'bad' }]));
    expect(await nextNotice(page)).toBe('가져올 새 노트가 없습니다 (읽을 수 없는 노트 1개 건너뜀)');
    expect(messages).toEqual([]);
    expect(await noteKeys(page)).toEqual([]);
  });

  test('guard: without unreadable entries the notices stay exactly as they were', async ({ page }) => {
    const messages = handleDialogs(page, true);
    const file = backupFile([mkNote('g1', 'GOOD ONE', FAR_FUTURE), mkNote('g2', 'GOOD TWO', FAR_FUTURE)]);
    await importFile(page, file);
    expect(await nextNotice(page)).toBe('노트 2개를 가져왔습니다');
    await importFile(page, file);
    expect(await nextNotice(page, '노트 2개를 가져왔습니다')).toBe('가져올 새 노트가 없습니다');
    expect(messages).toEqual([IMPORT_CONFIRM(2)]);
  });
});

test.describe('a note ending with block math gets a paragraph after it when imported (F-12)', () => {
  const blockAtEnd = (id: string, text: string, updatedAt: number) => ({
    version: 1,
    id,
    title: text,
    titleEdited: false,
    doc: { type: 'doc', content: [para(text), { type: 'mathBlock', attrs: { latex: 'E=mc^2' } }] },
    updatedAt,
  });

  test('imported, then opened with Ctrl+O: [paragraph p, block math, empty paragraph]', async ({ page }) => {
    handleDialogs(page, true);
    await importFile(page, backupFile([blockAtEnd('blk', 'p', FAR_FUTURE)]));
    expect(await nextNotice(page)).toBe('노트 1개를 가져왔습니다');
    await page.locator('#editor .ProseMirror').click();
    await page.keyboard.press('Control+o');
    await page.locator('.open-dialog .open-item[data-note-id="blk"]').click();
    await expect(page.locator('.tabs .tab.on')).toHaveAttribute('data-note-id', 'blk');
    await expect.poll(() => blockTypes(page)).toEqual(['paragraph', 'mathBlock', 'paragraph']);
    const doc = await getDoc(page);
    expect(doc.content?.[0]).toEqual(para('p'));
    expect(doc.content?.[1]).toEqual({ type: 'mathBlock', attrs: { latex: 'E=mc^2' } });
    expect(doc.content?.[2]?.content ?? []).toEqual([]);
  });

  test('the open note replaced by the import shows [paragraph, block math, empty paragraph] at once', async ({ page }) => {
    await page.keyboard.type('old content');
    await waitSaved(page);
    const id = (await noteKeys(page))[0].replace('simplelatex:note:', '');
    handleDialogs(page, true);
    await importFile(page, backupFile([blockAtEnd(id, 'NEW', FAR_FUTURE)]));
    expect(await nextNotice(page)).toBe('노트 1개를 가져왔습니다');
    await expect.poll(() => blockTypes(page)).toEqual(['paragraph', 'mathBlock', 'paragraph']);
    expect((await getDoc(page)).content?.[0]).toEqual(para('NEW'));
  });
});
