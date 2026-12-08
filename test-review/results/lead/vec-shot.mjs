// Screenshot of the vector input problems with real keystrokes (no extra elements added to the page).
import { chromium } from '@playwright/test';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ channel: 'chrome', headless: false });
try {
  const ctx = await b.newContext({ viewport: { width: 900, height: 360 }, colorScheme: 'light' });
  const p = await ctx.newPage();
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#editor .ProseMirror'); await sleep(300);
  const keys = async (list) => { for (const k of list) { if (k.length === 1) await p.keyboard.type(k); else await p.keyboard.press(k); await sleep(40); } };
  const chars = (s) => [...s].map((c) => (c === ' ' ? 'Space' : c));
  const line = async (label, mathKeys, last) => {
    await p.keyboard.insertText(label); await keys(['Control+m']); await sleep(120); await keys(mathKeys); await sleep(200);
    if (!last) { await keys(['Escape']); await sleep(150); await keys(['Enter']); }
  };
  await line('1) vec F = m vec a (no spaces): ', chars('vecF=mveca'));
  await line('2) vec F = m vec a (with spaces): ', chars('vec F=m vec a'));
  await line('3) vec F, then Backspace x3: ', [...chars('vecF'), 'Backspace', 'Backspace', 'Backspace'], true);
  await sleep(300);
  await p.screenshot({ path: 'test-review/results/lead/vec-input.png' });
  console.log(await p.evaluate(() => JSON.stringify(window.__simplelatex.editor.getJSON().content.map((n) => (n.content || []).map((c) => c.attrs?.latex)).flat().filter(Boolean))));
  console.log(await p.evaluate(() => document.activeElement.value));
} finally { await b.close(); }
