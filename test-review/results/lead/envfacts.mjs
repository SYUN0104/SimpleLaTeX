// Phase 0: smoke test and environment facts, in headed system Chrome (as playwright.config.ts: channel 'chrome').
import { chromium } from '@playwright/test';

const URL = 'http://localhost:5173/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: 'chrome', headless: false });
const out = {};

async function freshPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true, ...opts });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://localhost:5173' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#editor .ProseMirror');
  await sleep(300);
  return { ctx, page, errors };
}

// 1. Smoke
{
  const { ctx, page, errors } = await freshPage();
  out.smoke = {
    prosemirror: await page.locator('#editor .ProseMirror').count(),
    handle: await page.evaluate(() => typeof window.__simplelatex === 'object' && !!window.__simplelatex.editor && !!window.__simplelatex.notes),
    active: await page.evaluate(() => document.activeElement?.className),
    errors,
  };
  await ctx.close();
}

// 2. Real copy/cut/paste events from automated Ctrl+C/X/V
{
  const { ctx, page } = await freshPage();
  await page.evaluate(() => {
    window.__ev = [];
    for (const t of ['copy', 'cut', 'paste']) document.addEventListener(t, () => window.__ev.push(t), true);
  });
  await page.keyboard.type('hello world', { delay: 30 });
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Control+c');
  await sleep(200);
  await page.keyboard.press('Control+x');
  await sleep(200);
  await page.keyboard.press('Control+v');
  await sleep(200);
  out.clipboardEvents = {
    fired: await page.evaluate(() => window.__ev),
    text: await page.evaluate(() => document.querySelector('#editor .ProseMirror').innerText),
    clipboard: await page.evaluate(() => navigator.clipboard.readText().catch((e) => 'ERR ' + e)),
  };
  await ctx.close();
}

// 3. '?' into a math field
{
  const { ctx, page } = await freshPage();
  await page.keyboard.press('Control+m');
  await sleep(200);
  for (const k of ['a', '?', 'b']) { await page.keyboard.type(k); await sleep(35); }
  await sleep(200);
  out.questionMark = {
    active: await page.evaluate(() => document.activeElement?.tagName),
    value: await page.evaluate(() => document.activeElement?.value ?? null),
  };
  await page.keyboard.press('Escape');
  await sleep(200);
  out.questionMark.doc = await page.evaluate(() => JSON.stringify(window.__simplelatex.editor.getJSON()));
  // Also via press('Shift+Slash')
  await page.keyboard.press('Control+m');
  await sleep(200);
  await page.keyboard.press('Shift+Slash');
  await sleep(200);
  out.questionMark.shiftSlashValue = await page.evaluate(() => document.activeElement?.value ?? null);
  await ctx.close();
}

// 4. Download name with Korean characters
{
  const { ctx, page } = await freshPage();
  await page.keyboard.type('가나다 제목', { delay: 30 });
  await sleep(300);
  const tabTitle = await page.evaluate(() => [...document.querySelectorAll('[role="tab"], .tab')].map((t) => t.textContent).join('|'));
  await page.evaluate(() => {
    window.__dl = [];
    const orig = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); return orig.call(this); };
  });
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.keyboard.press('Control+s')]);
  out.download = {
    tabTitle,
    suggested: dl.suggestedFilename(),
    anchorDownload: await page.evaluate(() => window.__dl),
  };
  await ctx.close();
}

await browser.close();
console.log(JSON.stringify(out, null, 2));
