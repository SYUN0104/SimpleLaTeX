import { chromium } from '@playwright/test';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--force-dark-mode'] });
const res = {};
async function run(name, fn, n = 5) {
  res[name] = [];
  for (let i = 0; i < n; i++) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
    const p = await ctx.newPage(); await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#editor .ProseMirror'); await sleep(300);
    const k = async (...ks) => { for (const x of ks) { await p.keyboard.press(x); await sleep(35); } };
    res[name].push(await fn(p, k)); await ctx.close();
  }
}
const sel = (p) => p.evaluate(() => window.__simplelatex.editor.state.selection.from);
try {
  await run('V-0938 ab,M,x,Esc,cd,Home', async (p, k) => { await k('a', 'b', 'Control+m'); await sleep(100); await k('x', 'Escape', 'c', 'd', 'Home'); await sleep(100); return await sel(p); });
  await run('same, 500ms wait before Home', async (p, k) => { await k('a', 'b', 'Control+m'); await sleep(100); await k('x', 'Escape', 'c', 'd'); await sleep(500); await k('Home'); await sleep(100); return await sel(p); });
  await run('V-0231 ab,M,x,Esc,wait500,Home', async (p, k) => { await k('a', 'b', 'Control+m'); await sleep(100); await k('x', 'Escape'); await sleep(500); await k('Home'); await sleep(100); return await sel(p); });
  await run('text only abcd,Home', async (p, k) => { await k('a', 'b', 'c', 'd', 'Home'); await sleep(100); return await sel(p); });
  await run('ab,M,x,Esc,ArrowLeft,ArrowRight,Home', async (p, k) => { await k('a', 'b', 'Control+m'); await sleep(100); await k('x', 'Escape'); await sleep(200); await k('ArrowLeft'); await sleep(200); await k('ArrowRight'); await sleep(200); await k('Home'); await sleep(100); return await sel(p) + ' ae=' + await p.evaluate(() => document.activeElement.tagName); });
  await run('ab,M,x,Esc,cd,End,Home (math mid-line)', async (p, k) => { await k('a', 'b', 'Control+m'); await sleep(100); await k('x', 'Escape', 'c', 'd'); await sleep(300); await k('ArrowLeft', 'Home'); await sleep(100); return await sel(p); });
} finally { await b.close(); }
console.log(JSON.stringify(res, null, 1));
