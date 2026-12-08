import { chromium } from '@playwright/test';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--force-dark-mode'] });
const traces = {};
async function trace(label, steps, block = false) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#editor .ProseMirror'); await sleep(300);
  await p.keyboard.press(block ? 'Control+Shift+M' : 'Control+m'); await sleep(120);
  const t = [];
  for (const s of steps) {
    if (s.length === 1) await p.keyboard.type(s); else await p.keyboard.press(s);
    await sleep(80);
    t.push(s + ' → ' + await p.evaluate(() => document.activeElement?.tagName === 'MATH-FIELD' ? document.activeElement.value : '(' + document.activeElement?.tagName + ')'));
  }
  await p.keyboard.press('Escape'); await sleep(250);
  t.push('Esc → doc ' + await p.evaluate(() => JSON.stringify(window.__simplelatex.editor.getJSON().content[0])));
  if (errs.length) t.push('errors: ' + errs.join(' | '));
  traces[label] = t; await ctx.close();
}
try {
  await trace('vec Space F', ['v', 'e', 'c', 'Space', 'F']);
  await trace('hat Space x', ['h', 'a', 't', 'Space', 'x']);
  await trace('bf Space F', ['b', 'f', 'Space', 'F']);
  await trace('dot Space theta', ['d', 'o', 't', 'Space', 't', 'h', 'e', 't', 'a']);
  await trace('vec F Backspace x3', ['v', 'e', 'c', 'F', 'Backspace', 'Backspace', 'Backspace']);
  await trace('hat x Backspace x2', ['h', 'a', 't', 'x', 'Backspace', 'Backspace']);
  await trace('vec Tab F', ['v', 'e', 'c', 'Tab', 'F']);
  await trace('vec ArrowRight F', ['v', 'e', 'c', 'ArrowRight', 'F']);
  await trace('m vec Space a (inside words)', ['m', 'v', 'e', 'c', 'Space', 'a']);
} finally { await b.close(); }
for (const [k, v] of Object.entries(traces)) { console.log('## ' + k); for (const l of v) console.log('   ' + l); }
