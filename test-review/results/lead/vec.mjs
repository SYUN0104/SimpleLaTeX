// Probe: vector input in math (vec / bf / hat ...), real keystrokes, page errors captured.
import { chromium } from '@playwright/test';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--force-dark-mode'] });

// keys: string of chars typed one by one; tokens in {..} are key names, e.g. {Space} {ArrowRight} {Backspace}
function parse(s) { const out = []; for (const m of s.matchAll(/\{([^}]+)\}|(.)/gu)) out.push(m[1] ? { key: m[1] } : { ch: m[2] }); return out; }
async function play(p, s, gap = 35) {
  for (const t of parse(s)) {
    if (t.key) await p.keyboard.press(t.key);
    else if (t.ch === '?') await p.keyboard.press('Shift+Slash');
    else if (t.ch === '|') await p.keyboard.press('Shift+Backslash');
    else await p.keyboard.type(t.ch);
    await sleep(gap);
  }
}

const cases = [
  // [label, block?, keys]
  ['F = m a with vectors', false, 'vecF=mveca'],
  ['vec F with spaces between words', false, 'vec F = m vec a'],
  ['vec after a letter (m vec a, no space)', false, 'mveca'],
  ['vec AB (two letters)', false, 'vecAB'],
  ['vec r prime', false, "vecr'"],
  ['vec F sub net', false, 'vecF_net'],
  ['vec F_1 + vec F_2', false, 'vecF_1{ArrowRight}+vecF_2'],
  ['vec a dot vec b (*)', false, 'veca*vecb'],
  ['vec a cross vec b', false, 'vecacrossvecb'],
  ['vec omega (Greek inside)', false, 'vecomega'],
  ['vec nabla', false, 'vecnabla'],
  ['vec E paren', false, 'vecE(x)'],
  ['vec F comma', false, 'vecF,vecG'],
  ['vec F close paren inside (', false, '(vecF)'],
  ['|vec F| via abs', false, 'absvecF'],
  ['vec v then v (vv disabled)', false, 'vecvv'],
  ['vec x x (xx disabled)', false, 'vecxx'],
  ['ArrowRight out of accent then letter', false, 'vecF{ArrowRight}x'],
  ['Backspace right after vec', false, 'vec{Backspace}'],
  ['Backspace after vec F', false, 'vecF{Backspace}{Backspace}'],
  ['hat i + hat j', false, 'hati+hatj'],
  ['bf F = m bf a', false, 'bfF=mbfa'],
  ['vec F / m', false, 'vecF/m'],
  ['vec F space then letter', false, 'vecF{Space}x'],
  ['dv vec r dt', false, 'dvvecr{ArrowRight}t'],
  ['block: vec F = m vec a, Enter, = m vec a', true, 'vecF=mveca{Enter}=mvecg'],
  ['block: vec at start of second line', true, 'a=b{Enter}vecF=c'],
];

const results = [];
try {
  for (const [label, block, keys] of cases) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://localhost:5173' });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text().slice(0, 160)); });
    await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#editor .ProseMirror'); await sleep(300);
    await p.keyboard.press(block ? 'Control+Shift+M' : 'Control+m'); await sleep(120);
    await play(p, keys);
    await sleep(250);
    const live = await p.evaluate(() => document.activeElement?.tagName === 'MATH-FIELD' ? document.activeElement.value : '(focus ' + document.activeElement?.tagName + ')');
    await p.keyboard.press('Escape'); await sleep(250);
    const doc = await p.evaluate(() => JSON.stringify(window.__simplelatex.editor.getJSON().content.map((n) => n.attrs?.latex ?? (n.content || []).map((c) => c.attrs?.latex ?? c.text))));
    const copied = await p.evaluate(async () => { const { docToLatex } = await import('/src/editor/serialize/toLatex.ts'); return docToLatex(window.__simplelatex.editor.getJSON()); }).catch((e) => 'ERR ' + e.message);
    const mode = await p.evaluate(() => document.querySelector('[data-status="mode"]')?.textContent);
    results.push({ label, keys, live, doc, copied, mode, errors });
    console.log(JSON.stringify(results.at(-1)));
    await ctx.close();
  }
} finally { await b.close(); }
