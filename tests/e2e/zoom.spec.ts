import { expect, test, type Page } from '@playwright/test';

// Phase 4 B: zoom (docs/spec.md §3.7). 50%–300% in 10% steps; editor area font size = 15px × zoom.

async function pressKeys(page: Page, keys: string): Promise<void> {
  for (const ch of keys) {
    await page.keyboard.press(ch);
    await page.waitForTimeout(30);
  }
}

const zoomCell = (page: Page) => page.locator('[data-status="zoom"]');
const modeCell = (page: Page) => page.locator('[data-status="mode"]');
const activeTag = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.tagName);

const fontSize = (page: Page, selector: string): Promise<number> =>
  page.locator(selector).first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));

const editorFont = (page: Page): Promise<number> => fontSize(page, '#editor');

async function reloadApp(page: Page): Promise<void> {
  await page.reload();
  await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
}

async function ctrlWheel(page: Page, deltaY: number): Promise<void> {
  const box = await page.locator('#editor').boundingBox();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + 80);
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, deltaY);
  await page.keyboard.up('Control');
}

async function zoomIn(page: Page, times = 1): Promise<void> {
  for (let i = 0; i < times; i++) await page.keyboard.press('Control+=');
}

async function zoomOut(page: Page, times = 1): Promise<void> {
  for (let i = 0; i < times; i++) await page.keyboard.press('Control+-');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await reloadApp(page);
  await page.locator('#editor .ProseMirror').click();
  await expect(modeCell(page)).toContainText('문장 모드');
});

test.describe('keyboard zoom', () => {
  test('starts at 100% with a 15px editor font', async ({ page }) => {
    await expect(zoomCell(page)).toHaveText('100%');
    expect(await editorFont(page)).toBeCloseTo(15, 1);
  });

  test('Ctrl+= zooms in by 10% and the editor font is 15px times the zoom', async ({ page }) => {
    await zoomIn(page);
    await expect(zoomCell(page)).toHaveText('110%');
    expect(await editorFont(page)).toBeCloseTo(16.5, 1);
  });

  test('Ctrl+Shift+= (the + key) also zooms in', async ({ page }) => {
    await page.keyboard.press('Control+Shift+Equal');
    await expect(zoomCell(page)).toHaveText('110%');
  });

  test('Ctrl+numpad plus zooms in', async ({ page }) => {
    await page.keyboard.press('Control+NumpadAdd');
    await expect(zoomCell(page)).toHaveText('110%');
  });

  test('Ctrl+- zooms out by 10%', async ({ page }) => {
    await zoomOut(page);
    await expect(zoomCell(page)).toHaveText('90%');
    expect(await editorFont(page)).toBeCloseTo(13.5, 1);
  });

  test('Ctrl+numpad minus zooms out', async ({ page }) => {
    await page.keyboard.press('Control+NumpadSubtract');
    await expect(zoomCell(page)).toHaveText('90%');
  });

  test('Ctrl+0 returns to 100%', async ({ page }) => {
    await zoomIn(page, 5);
    await expect(zoomCell(page)).toHaveText('150%');
    await page.keyboard.press('Control+0');
    await expect(zoomCell(page)).toHaveText('100%');
    expect(await editorFont(page)).toBeCloseTo(15, 1);
  });

  test('Ctrl+numpad 0 returns to 100%', async ({ page }) => {
    await zoomIn(page, 2);
    await page.keyboard.press('Control+Numpad0');
    await expect(zoomCell(page)).toHaveText('100%');
  });

  test('zoom stops at 300%', async ({ page }) => {
    await zoomIn(page, 25);
    await expect(zoomCell(page)).toHaveText('300%');
    expect(await editorFont(page)).toBeCloseTo(45, 1);
  });

  test('zoom stops at 50%', async ({ page }) => {
    await zoomOut(page, 10);
    await expect(zoomCell(page)).toHaveText('50%');
    expect(await editorFont(page)).toBeCloseTo(7.5, 1);
  });

  test('five steps down from 100% reach exactly 50%', async ({ page }) => {
    await zoomOut(page, 5);
    await expect(zoomCell(page)).toHaveText('50%');
  });

  test('the shortcut does not trigger the browser page zoom (the default is prevented)', async ({ page }) => {
    const prevented = await page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          window.addEventListener('keydown', (e) => resolve(e.defaultPrevented), { once: false, capture: false });
          window.dispatchEvent(new KeyboardEvent('keydown', { key: '=', ctrlKey: true, bubbles: true, cancelable: true }));
          // The event above is handled synchronously in the same step, so the result is available immediately
        }),
    );
    expect(prevented).toBe(true);
  });
});

test.describe('wheel zoom', () => {
  test('Ctrl+wheel up zooms in', async ({ page }) => {
    await ctrlWheel(page, -100);
    await expect(zoomCell(page)).toHaveText('110%');
  });

  test('Ctrl+wheel down zooms out', async ({ page }) => {
    await ctrlWheel(page, 100);
    await expect(zoomCell(page)).toHaveText('90%');
  });

  test('a plain wheel does not zoom', async ({ page }) => {
    await page.locator('#editor').hover();
    await page.mouse.wheel(0, -100);
    await page.waitForTimeout(200);
    await expect(zoomCell(page)).toHaveText('100%');
  });

  test('Ctrl+wheel stops at the 300% limit', async ({ page }) => {
    for (let i = 0; i < 25; i++) {
      await ctrlWheel(page, -100);
      await page.waitForTimeout(20);
    }
    await expect(zoomCell(page)).toHaveText('300%');
  });
});

test.describe('other ways to zoom', () => {
  test('View > Zoom in and Zoom out work', async ({ page }) => {
    await page.locator('.bar .menu', { hasText: '보기' }).click();
    await page.locator('.dd-item[data-command="view.zoomIn"]').click();
    await expect(zoomCell(page)).toHaveText('110%');
    await page.locator('.bar .menu', { hasText: '보기' }).click();
    await page.locator('.dd-item[data-command="view.zoomOut"]').click();
    await expect(zoomCell(page)).toHaveText('100%');
  });

  test('View > Reset size returns to 100%', async ({ page }) => {
    await zoomIn(page, 4);
    await expect(zoomCell(page)).toHaveText('140%');
    await page.locator('.bar .menu', { hasText: '보기' }).click();
    await page.locator('.dd-item[data-command="view.zoomReset"]').click();
    await expect(zoomCell(page)).toHaveText('100%');
  });

  test('clicking the zoom cell in the status bar returns to 100%', async ({ page }) => {
    await zoomIn(page, 3);
    await expect(zoomCell(page)).toHaveText('130%');
    await zoomCell(page).click();
    await expect(zoomCell(page)).toHaveText('100%');
    expect(await editorFont(page)).toBeCloseTo(15, 1);
  });

  test('after a menu zoom the editor still takes typing', async ({ page }) => {
    await page.locator('.bar .menu', { hasText: '보기' }).click();
    await page.locator('.dd-item[data-command="view.zoomIn"]').click();
    await page.keyboard.type('abc');
    await expect(page.locator('#editor .ProseMirror')).toContainText('abc');
  });
});

test.describe('zoom scope and persistence', () => {
  test('the zoom is kept after a reload', async ({ page }) => {
    await zoomIn(page, 3);
    await expect(zoomCell(page)).toHaveText('130%');
    await page.waitForTimeout(700);
    await reloadApp(page);
    await expect(zoomCell(page)).toHaveText('130%');
    expect(await editorFont(page)).toBeCloseTo(19.5, 1);
  });

  test('only the editor area grows; tab strip, menu bar and status bar keep their font size', async ({ page }) => {
    const before = {
      tabs: await fontSize(page, '.tabs .tab-title'),
      bar: await fontSize(page, '.bar .menu'),
      status: await fontSize(page, '.status [data-status="position"]'),
    };
    await zoomIn(page, 10);
    await expect(zoomCell(page)).toHaveText('200%');
    expect(await editorFont(page)).toBeCloseTo(30, 1);
    expect(await fontSize(page, '.tabs .tab-title')).toBe(before.tabs);
    expect(await fontSize(page, '.bar .menu')).toBe(before.bar);
    expect(await fontSize(page, '.status [data-status="position"]')).toBe(before.status);
  });

  test('the zoom is shared by all notes', async ({ page }) => {
    await page.keyboard.type('AAA');
    await zoomIn(page, 2);
    await page.keyboard.press('Alt+n');
    await expect(zoomCell(page)).toHaveText('120%');
    expect(await editorFont(page)).toBeCloseTo(18, 1);
  });

  test('a math field grows with the zoom', async ({ page }) => {
    await page.keyboard.press('Control+m');
    await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    const field = page.locator('span.math-inline > math-field');
    const h1 = (await field.boundingBox())!.height;
    await zoomIn(page, 10); // 200%
    await expect(zoomCell(page)).toHaveText('200%');
    await expect
      .poll(async () => (await field.boundingBox())!.height)
      .toBeGreaterThan(h1 * 1.6);
  });

  test('a block math grows with the zoom', async ({ page }) => {
    await page.keyboard.press('Control+Shift+m');
    await expect.poll(() => activeTag(page)).toBe('MATH-FIELD');
    await pressKeys(page, 'x');
    await page.keyboard.press('Escape');
    const field = page.locator('div.math-block > math-field');
    const h1 = (await field.boundingBox())!.height;
    await zoomIn(page, 10);
    await expect(zoomCell(page)).toHaveText('200%');
    await expect
      .poll(async () => (await field.boundingBox())!.height)
      .toBeGreaterThan(h1 * 1.6);
  });
});
