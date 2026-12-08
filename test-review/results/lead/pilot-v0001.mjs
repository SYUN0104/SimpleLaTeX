// Pilot: V-0001 (set 3), run end to end in headed system Chrome.
import { chromium } from '@playwright/test';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

// Preconditions
await page.goto('http://localhost:5173/');
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForSelector('#editor .ProseMirror');
await sleep(300);
const pre = await page.evaluate(() => ({
  tabs: window.__simplelatex.notes.openIds().length,
  focus: document.activeElement?.className,
  pos: document.querySelector('[data-status="position"]')?.textContent,
  zoom: document.querySelector('[data-status="zoom"]')?.textContent,
}));

// Steps
await page.keyboard.press('Control+Shift+M'); await sleep(35);
await page.keyboard.press('Enter'); await sleep(35);
await page.keyboard.press('x'); await sleep(35);
await page.keyboard.press('Escape'); await sleep(300);
const json = await page.evaluate(() => JSON.stringify(window.__simplelatex.editor.getJSON()));
const blocks = JSON.parse(json).content.filter((n) => n.type === 'mathBlock');
const latex = blocks.map((b) => b.attrs.latex);
const verdict = blocks.length === 1 && latex[0] === 'x' ? 'PASS' : 'FAIL';

await browser.close();
console.log(JSON.stringify({ pre, json, latex, verdict, errors }, null, 2));
