// Same keys in a plain MathLive field (default settings, outside the editor) to tell MathLive defaults from app code.
import { chromium } from '@playwright/test';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--force-dark-mode'] });
const out = {};
const cases = [
  ['plain: vec F then Backspace x3', String.raw`\vec{F}`, ['End', 'Backspace', 'Backspace', 'Backspace']],
  ['plain: empty vec placeholder then Space, F', String.raw`\vec{\placeholder{}}`, ['Space', 'F']],
  ['plain: inline shortcut vec typed, Space, F', '', ['v', 'e', 'c', 'Space', 'F']],
  ['plain: inline shortcut vec typed, F, Backspace x3', '', ['v', 'e', 'c', 'F', 'Backspace', 'Backspace', 'Backspace']],
];
try {
  for (const [label, init, keys] of cases) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await ctx.newPage(); await p.goto('http://localhost:5173/'); await p.waitForSelector('#editor .ProseMirror'); await sleep(300);
    await p.evaluate((v) => {
      const mf = document.createElement('math-field'); mf.id = 'plain'; document.body.prepend(mf);
      mf.addEventListener('mount', () => { mf.inlineShortcuts = { ...mf.inlineShortcuts, vec: String.raw`\vec{#?}` }; });
      mf.value = v;
    }, init);
    await sleep(300); await p.click('#plain'); await sleep(150);
    if (init) await p.evaluate(() => { const mf = document.getElementById('plain'); mf.executeCommand('moveToMathfieldStart'); mf.executeCommand('moveToNextChar'); });
    const t = [];
    for (const k of keys) { if (k.length === 1) await p.keyboard.type(k); else await p.keyboard.press(k); await sleep(80); t.push(k + ' → ' + await p.evaluate(() => document.getElementById('plain').value)); }
    out[label] = t; await ctx.close();
  }
} finally { await b.close(); }
for (const [k, v] of Object.entries(out)) { console.log('## ' + k); for (const l of v) console.log('   ' + l); }
