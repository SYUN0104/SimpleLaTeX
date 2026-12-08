import { chromium } from '@playwright/test';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--force-dark-mode'] });
try {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.stack));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#editor .ProseMirror'); await sleep(300);
  for (const k of ['Control+Shift+M']) { await p.keyboard.press(k); await sleep(100); }
  await p.keyboard.press('y'); await sleep(35); await p.keyboard.press('ArrowUp'); await sleep(400);
  console.log(errs.join('\n----\n').slice(0, 2500));
} finally { await b.close(); }
