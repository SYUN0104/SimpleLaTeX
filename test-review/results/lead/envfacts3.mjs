// Phase 0 follow-up: how shifted characters typed by Playwright arrive in a math field; which URL 404s.
import { chromium } from '@playwright/test';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const notFound = [];
page.on('response', (r) => { if (r.status() >= 400) notFound.push(r.status() + ' ' + r.url()); });
await page.goto('http://localhost:5173/');
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForSelector('#editor .ProseMirror');
await sleep(300);

const out = { notFound };
const cases = [
  ['press', ['a', 'Shift+Backslash', 'b']],
  ['type', ['a', ':', 'b']],
  ['type', ['a', '>', 'b']],
  ['type', ['a', '+', 'b']],
  ['type', ['a', '{', 'b']],
  ['type', ['a', '~', 'b']],
  ['type', ['a', '"', 'b']],
  ['press', ['a', 'Shift+Semicolon', 'b']],
  ['press', ['a', 'Shift+Period', 'b']],
  ['press', ['a', 'Shift+Equal', 'b']],
  ['press', ['a', 'Shift+Digit6', '2']],
  ['press', ['a', 'Shift+Digit9', 'b']],
];
const _old = [
  ['type', ['a', '?', 'b']],
  ['press', ['a', 'Shift+Slash', 'b']],
  ['press', ['a', '?', 'b']],
  ['type', ['x', '^', '2']],
  ['type', ['x', '_', '1']],
  ['type', ['(', 'x']],
  ['type', ['a', '*', 'b']],
  ['type', ['a', '<', 'b']],
  ['type', ['a', '|', 'b']],
  ['type', ['a', '!']],
];
for (const [how, keys] of cases) {
  await page.keyboard.press('Control+m');
  await sleep(200);
  for (const k of keys) {
    if (how === 'type') await page.keyboard.type(k); else await page.keyboard.press(k);
    await sleep(35);
  }
  await sleep(200);
  out[how + ':' + keys.join(' ')] = await page.evaluate(() => document.activeElement?.value ?? document.activeElement?.tagName);
  await page.keyboard.press('Escape');
  await sleep(150);
  await page.keyboard.press('Enter');
  await sleep(100);
}
await browser.close();
console.log(JSON.stringify(out, null, 2));
