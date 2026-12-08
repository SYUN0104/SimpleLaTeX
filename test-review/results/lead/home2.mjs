import { chromium } from '@playwright/test';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--force-dark-mode'] });
const res = {};
try {
  for (const w of [50, 150, 250, 350, 450, 700]) {
    res[w] = [];
    for (let i = 0; i < 3; i++) {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
      const p = await ctx.newPage(); await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#editor .ProseMirror'); await sleep(300);
      for (const x of ['a', 'b', 'Control+m']) { await p.keyboard.press(x); await sleep(35); }
      await sleep(100); await p.keyboard.press('x'); await sleep(35); await p.keyboard.press('Escape');
      await sleep(w); await p.keyboard.press('Home'); await sleep(100);
      const from = await p.evaluate(() => window.__simplelatex.editor.state.selection.from);
      await p.keyboard.type('Z'); await sleep(200);
      res[w].push(from + ' ' + await p.evaluate(() => document.querySelector('#editor .ProseMirror').textContent));
      await ctx.close();
    }
  }
} finally { await b.close(); }
console.log(JSON.stringify(res));
