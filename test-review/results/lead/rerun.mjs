// Phase 2 re-runs by the lead: disagreement items and mixed-verdict groups. Each item in its own fresh context.
// Usage: node rerun.mjs [V-xxxx ...]
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const URL = 'http://localhost:5173/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--force-dark-mode'] });

async function ctxPage({ width = 1280, height = 800, colorScheme = 'dark', timezoneId } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, acceptDownloads: true, colorScheme, timezoneId });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://localhost:5173' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message)));
  page.on('dialog', (d) => d.accept());
  await page.goto(URL);
  return { ctx, page, errors };
}
async function fresh(opts) {
  const r = await ctxPage(opts);
  await r.page.evaluate(() => localStorage.clear());
  await r.page.reload();
  await r.page.waitForSelector('#editor .ProseMirror');
  await sleep(300);
  return r;
}
async function seeded(entries, opts) {
  const r = await ctxPage(opts);
  await r.page.evaluate((e) => { localStorage.clear(); for (const [k, v] of e) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, entries);
  await r.page.reload();
  await r.page.waitForSelector('#editor .ProseMirror');
  await sleep(300);
  return r;
}
const session = (ids, active) => ['simplelatex:session', { version: 1, openTabIds: ids, activeTabId: active, zoom: 100, theme: 'system', shortcutPanelOpen: false, statusBarVisible: true }];
const note = (id, doc, extra = {}) => [`simplelatex:note:${id}`, { version: 1, id, title: id, titleEdited: false, doc, updatedAt: 1700000000000, ...extra }];
const P = (...c) => ({ type: 'paragraph', ...(c.length ? { content: c } : {}) });
const T = (text) => ({ type: 'text', text });
const D = (...c) => ({ type: 'doc', content: c });

async function k(page, ...keys) { for (const key of keys) { await page.keyboard.press(key); await sleep(35); } }
async function t(page, s) { for (const ch of s) { if (ch === '?') await page.keyboard.press('Shift+Slash'); else if (ch === '|') await page.keyboard.press('Shift+Backslash'); else await page.keyboard.type(ch); await sleep(35); } }
const J = (page) => page.evaluate(() => JSON.stringify(window.__simplelatex.editor.getJSON()));
const S = (page, n) => page.evaluate((n) => document.querySelector(`[data-status="${n}"]`)?.textContent, n);
const AE = (page) => page.evaluate(() => { const a = document.activeElement; return a.tagName + (a.tagName === 'MATH-FIELD' ? ':' + a.value : '.' + a.className); });
const SEL = (page) => page.evaluate(() => window.__simplelatex.editor.state.selection.from);
const openNotesSeed = () => [
  ['simplelatex:note:aaa', { version: 1, id: 'aaa', title: 'Alpha', titleEdited: false, updatedAt: 1764633600000, doc: D(P(T('alpha text'))) }],
  ['simplelatex:note:bbb', { version: 1, id: 'bbb', title: 'Beta', titleEdited: false, updatedAt: Date.now() - 60000, doc: D(P(T('beta text'))) }],
  ['simplelatex:note:ccc', { version: 1, id: 'ccc', title: 'Gamma', titleEdited: false, updatedAt: 1768435500000, doc: D(P(T('gamma text'))) }],
];

const items = {
  'V-0029': async () => { const { page } = await fresh(); await k(page, 'Control+m'); await sleep(100); await t(page, 'a?=b'); await sleep(200); return { value: await page.evaluate(() => document.activeElement.value) }; },
  'V-0035': async () => {
    const { page } = await seeded([session(['n1'], 'n1'), note('n1', D(P(T('ab'))))], { width: 1200 });
    await k(page, 'End', 'Control+m'); await sleep(100); await k(page, 'x', 'Escape', 'Home'); await sleep(150);
    return { pos: await S(page, 'position'), from: await SEL(page) };
  },
  'V-0446': async () => {
    const { page } = await seeded([session(['n1'], 'n1'), note('n1', D(P(T('top')), P(T('ab'))))], { width: 1200 });
    await k(page, 'ArrowDown', 'End', 'Control+m'); await sleep(100); await k(page, 'x', 'Escape', 'Control+Home'); await sleep(150);
    return { pos: await S(page, 'position') };
  },
  'V-0231': async () => {
    const out = [];
    for (let i = 0; i < 3; i++) {
      const { ctx, page } = await fresh(); await t(page, 'ab'); await k(page, 'Control+m'); await sleep(100); await k(page, 'x', 'Escape'); await sleep(100); await k(page, 'Home'); await sleep(100);
      out.push(await SEL(page)); await ctx.close();
    }
    return { fromRuns: out };
  },
  'V-0938': async () => { const { page } = await fresh(); await t(page, 'ab'); await k(page, 'Control+m'); await sleep(100); await k(page, 'x', 'Escape'); await t(page, 'cd'); await k(page, 'Home'); await sleep(100); return { sel: await page.evaluate(() => JSON.stringify(window.__simplelatex.editor.state.selection.toJSON())) }; },
  'V-1724': async () => { const { page } = await fresh(); await k(page, 'Control+m'); await sleep(100); await k(page, 'x', 'Escape'); await t(page, 'cd'); await sleep(150); await k(page, 'Home'); await sleep(150); return { from: await SEL(page) }; },
  'V-0103': async () => {
    const { page } = await seeded([session(['n1', 'n2'], 'n2'), note('n1', D(P(T('first'))), { title: 'first' }), note('n2', D(P(T('second'))), { title: 'second', updatedAt: 1700000001000 })], { width: 1200 });
    await page.evaluate(() => { window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'simplelatex:session') throw new DOMException('full', 'QuotaExceededError'); return window.__origSet.call(this, k, v); }; });
    await k(page, 'Control+Equal'); await sleep(300); const s1 = await S(page, 'save');
    await page.evaluate(() => { Storage.prototype.setItem = window.__origSet; });
    await k(page, 'Control+Minus'); await sleep(300); const s2 = await S(page, 'save');
    await sleep(1500); const s3 = await S(page, 'save');
    await t(page, 'x'); await sleep(1200); const s4 = await S(page, 'save');
    return { s1, s2, after1500ms: s3, afterTypingANoteEdit: s4, session: await page.evaluate(() => localStorage.getItem('simplelatex:session')) };
  },
  'V-0174': async () => {
    const { page } = await seeded([['simplelatex:note:aaa', { version: 1, id: 'aaa', title: 'H', titleEdited: false, updatedAt: 5, doc: D(P(T('p')), { type: 'mathBlock', attrs: { latex: 'E=mc^2' } }) }], ['simplelatex:session', { version: 1, openTabIds: ['aaa'], activeTabId: 'aaa' }]]);
    const loaded = await J(page);
    await k(page, 'Control+a', 'Control+m'); await sleep(200);
    return { loaded, after: await J(page), ae: await AE(page) };
  },
  'V-0215': async () => { const { page } = await fresh({ width: 1200 }); await k(page, 'Control+m'); await sleep(100); await t(page, 'alpha'); await k(page, 'Shift+Backspace'); await sleep(150); const v1 = await AE(page); await k(page, 'Backspace'); await sleep(150); return { afterShiftBackspace: v1, afterPlainBackspace: await AE(page) }; },
  'V-0225': async () => { const { page } = await fresh(); await k(page, 'Control+m'); await sleep(100); await k(page, 'Backslash', 'g', 'a', 'm', 'm', 'a'); const before = await J(page); await page.reload(); await page.waitForSelector('#editor .ProseMirror'); await sleep(300); return { beforeReload: before, afterReload: await J(page), note: 'reload via page.reload() within 500 ms' }; },
  'V-0225-F5': async () => { const { page } = await fresh(); await k(page, 'Control+m'); await sleep(100); await k(page, 'Backslash', 'g', 'a', 'm', 'm', 'a'); let nav = false; page.once('framenavigated', () => { nav = true; }); await k(page, 'F5'); await sleep(800); return { reloadedByF5: nav, json: await J(page) }; },
  'V-1492': async () => { const { page } = await fresh({ width: 1200 }); await k(page, 'Control+m'); await sleep(100); await k(page, 'Backslash', 'a', 'l', 'p', 'h', 'a'); await page.reload(); await page.waitForSelector('#editor .ProseMirror'); await sleep(300); return { afterReload: await J(page) }; },
  'V-0742': async () => { const { page } = await fresh({ width: 1200 }); await k(page, 'Control+m'); await sleep(100); await k(page, 'x', 'Backslash', 'a', 'l', 'p', 'h', 'a'); await page.reload(); await page.waitForSelector('#editor .ProseMirror'); await sleep(300); return { afterReload: await J(page) }; },
  'V-1792': async () => { const { page } = await fresh(); await k(page, 'Control+m'); await sleep(100); await k(page, 'Backslash', 'b', 'e', 't', 'a'); await page.reload(); await page.waitForSelector('#editor .ProseMirror'); await sleep(300); return { afterReload: await J(page) }; },
  'V-0383': async () => {
    const { page } = await fresh(); await t(page, 'ab'); await sleep(700); await k(page, 'Control+m'); await sleep(100); await t(page, 'xy'); await sleep(700); await k(page, 'Escape'); await sleep(700);
    await k(page, 'ArrowLeft'); await sleep(100); await k(page, 'Backspace', 'Backspace'); const mid = await J(page); await sleep(700); await k(page, 'Backspace'); await sleep(700); await k(page, 'Control+z'); await sleep(200);
    return { afterTwoBackspaces: mid, afterUndo: await J(page) };
  },
  'V-1478': async () => { const { page } = await fresh(); await k(page, 'Control+m'); await sleep(100); await t(page, 'xy'); await k(page, 'Backspace', 'Backspace'); await sleep(100); const a = await J(page); await k(page, 'Backspace'); await sleep(150); return { step5: a, step7: await J(page), ae: await AE(page) }; },
  'V-1486': async () => {
    const { page } = await fresh(); await k(page, 'Control+Shift+M'); await sleep(100); await t(page, 'a=b'); await k(page, 'Enter'); await t(page, '=c'); await k(page, 'ArrowUp');
    const trace = [];
    for (let i = 1; i <= 6; i++) { await k(page, 'ArrowLeft'); await sleep(60); trace.push(i + ':' + (await AE(page)).slice(0, 12)); }
    return { trace, json: await J(page), pos: await S(page, 'position') };
  },
  'V-0002': async () => {
    const { page } = await fresh(); await t(page, 'top'); await k(page, 'Enter', 'Control+Shift+M'); await sleep(100); await t(page, 'a=b'); await k(page, 'Enter'); await t(page, '=c'); await k(page, 'ArrowUp');
    const trace = []; for (let i = 1; i <= 6; i++) { await k(page, 'ArrowLeft'); await sleep(60); trace.push(i + ':' + (await AE(page)).slice(0, 12)); } return { trace };
  },
  'V-0613': async () => {
    const { page } = await fresh(); await k(page, 'Control+Slash'); await sleep(100); await k(page, 'Control+m'); await sleep(150); await t(page, 'ab'); await page.click('.keys input'); await sleep(100);
    await k(page, 'Escape'); await sleep(150); const a1 = await AE(page); await k(page, 'Escape'); await sleep(150); const a2 = await AE(page);
    await page.click('.keys-close'); await sleep(100);
    return { afterEsc1: a1, afterEsc2: a2, panels: await page.locator('.keys').count(), final: await AE(page) };
  },
  'V-0680': async () => { const { page } = await fresh(); await k(page, 'Control+m'); await sleep(100); await t(page, 'veca'); await k(page, 'Space'); await t(page, 'b'); await sleep(100); return { value: await page.evaluate(() => document.activeElement.value) }; },
  'V-0998-alt': async () => {
    const { page } = await seeded([session(['n1'], 'n1'), note('n1', D({ type: 'mathBlock', attrs: { latex: '\\begin{aligned}a&=b\\\\&\\\\&=c\\end{aligned}' } }, P()))], { width: 1200 });
    await k(page, 'ArrowUp'); await sleep(150); const a1 = await AE(page); await k(page, 'ArrowUp'); await sleep(100);
    // caret now on the empty middle line (per verifier); go to its start, then ArrowDown
    await k(page, 'ArrowDown'); await k(page, 'Z', 'Escape'); await sleep(200);
    return { firstArrowUp: a1, json: await J(page), note: 'alternative: 2 ArrowUp instead of 3 + ArrowLeft' };
  },
  'V-1022': async () => { const { page } = await seeded(openNotesSeed()); await k(page, 'Control+o'); await sleep(100); await k(page, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown'); return { list: await page.$$eval('.open-item', (els) => els.map((e) => e.textContent)), sel: await page.textContent('.open-item.sel .open-title') }; },
  'V-1677': async () => { const { page } = await seeded(openNotesSeed()); await k(page, 'Control+o'); await sleep(100); await k(page, 'ArrowDown', 'ArrowDown', 'Enter'); await sleep(100); return { tabs: await page.$$eval('.tab', (els) => els.map((e) => (e.classList.contains('on') ? '*' : '') + e.textContent)) }; },
  'V-1694': async () => {
    const r = {};
    for (const tz of [undefined, 'Asia/Seoul']) { const { ctx, page } = await seeded(openNotesSeed(), { timezoneId: tz }); await k(page, 'Control+o'); await sleep(100); r[tz || 'machine'] = await page.$$eval('.open-item', (els) => els.map((e) => e.className + '|' + e.querySelector('.open-title').textContent + '|' + e.querySelector('.open-time').textContent)); await ctx.close(); }
    return r;
  },
  'V-1191': async () => {
    const seed = [
      ['simplelatex:note:n1', '{"version":1,"id":"n1","title":"T","titleEdited":false,"updatedAt":1.5,"doc":{"type":"doc","content":[]}}'],
      ['simplelatex:note:n2', '{"version":1,"id":"n2","title":5,"titleEdited":false,"updatedAt":1,"doc":{"type":"doc","content":[]}}'],
      ['simplelatex:note:n3', '{"version":1,"id":"n3","title":"T","titleEdited":false,"updatedAt":1,"doc":{"type":"paragraph"}}'],
      ['simplelatex:note:n4', '{"version":1,"id":"n4","title":"T","titleEdited":false,"updatedAt":1,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{}}]}]}}'],
      ['simplelatex:note:n5', '{"version":1,"id":"n5","title":"Fine","titleEdited":true,"updatedAt":1,"doc":{"type":"doc","content":[]}}'],
    ];
    const r = {};
    for (const tz of [undefined, 'Asia/Seoul']) { const { ctx, page } = await seeded(seed, { timezoneId: tz }); const mode = await S(page, 'mode'); await k(page, 'Control+o'); await sleep(100); r[tz || 'machine'] = { mode, items: await page.$$eval('.open-item', (els) => els.map((e) => e.textContent)) }; await ctx.close(); }
    return r;
  },
  'V-1704': async () => {
    const { page } = await fresh({ colorScheme: 'light' }); await page.click('.icon[data-command="app.settings"]'); await page.click('[data-theme-choice="dark"]'); await sleep(200);
    return await page.evaluate(() => { const cs = (s) => getComputedStyle(document.querySelector(s)).backgroundColor; return { theme: document.documentElement.dataset.theme, editor: cs('#editor'), body: cs('body'), pm: cs('#editor .ProseMirror'), popover: !!document.querySelector('.settings') }; });
  },
  'V-1592': async () => {
    const { page } = await fresh(); await t(page, 'ab'); await k(page, 'F2'); await sleep(100); await k(page, 'End', 'Backspace', 'b', 'Enter'); await sleep(150);
    const afterRename = { ae: await AE(page), from: await SEL(page), stored: await page.evaluate(() => { const id = window.__simplelatex.notes.activeId(); return localStorage.getItem('simplelatex:note:' + id); }) };
    await k(page, 'Home'); await sleep(100); const fromAfterHome = await SEL(page); await k(page, 'z'); await sleep(300);
    return { afterRename, fromAfterHome, tabs: await page.$$eval('.tab', (els) => els.map((e) => e.textContent)) };
  },
  'V-1164': async () => { const { page, errors } = await fresh(); await k(page, 'Control+Shift+M'); await sleep(100); await k(page, 'y', 'ArrowUp'); await sleep(300); return { json: await J(page), ae: await AE(page), errors }; },
};

const want = process.argv.slice(2);
const out = {};
try {
  for (const [id, fn] of Object.entries(items)) {
    if (want.length && !want.includes(id)) continue;
    try { out[id] = await fn(); } catch (e) { out[id] = { error: String(e) }; }
    for (const c of browser.contexts()) await c.close();
    console.log(id, JSON.stringify(out[id]));
  }
} finally {
  await browser.close();
}
