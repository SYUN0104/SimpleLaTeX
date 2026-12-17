import { chromium, expect, test, type BrowserContext, type Page } from '@playwright/test';

// Local-files plan, phase L0: the throwaway File System Access test page at /spike/ (spike/index.html, spike/spike.js,
// served on its own by spike/vite.config.js). `?opfs` makes the page use the origin private file system instead of the
// folder picker, so the whole flow runs without a dialog. The page itself is deleted in L2, together with this file.
//
// Checked here: loading, 모두 실행, nothing outside the page's own folder, the stored folder after a reload, 외부 변경 확인,
// the log, installability, the main app, and the L0 review fixes: when the page refuses to run (a note in localStorage,
// at load or written later by another page; localStorage that throws when read; the notes' port 5173 without
// automation, served to the browser by a route so that the real server on 5173 is never contacted), no manifest link
// in the HTML and none on a blocked page (asked from Chrome too), the page's own dev server on port 5174 (started from
// the test with node and Vite's CLI script, no npx or shell, only when that port is free, and always stopped), the run
// location per line (`[탭]` / `[설치된 앱]`), the memo, one 불러옴 line per load, and the folder safety refusals.
// Not checked (cannot be automated): the real folder picker and Chrome's permission prompts, a real browser restart, a
// real install (the move of an open tab into the app window is emulated by a matchMedia stub; a Chrome `--app` window
// gives a real standalone display mode from the start), and the instructions text on the page.

// ---------- helpers ----------

const SPIKE = '/spike/?opfs';
const PREFIX = 'SimpleLaTeX-시험-';

/**
 * Page errors and console errors while the spike page is open (checked after every test). The main app at / is
 * left out: it has no favicon, so Chrome logs a 404 for /favicon.ico there, which has nothing to do with this page.
 */
let problems: string[] = [];

const onMainApp = (page: Page): boolean => new URL(page.url()).pathname === '/';

function watchProblems(page: Page): void {
  page.on('pageerror', (e) => {
    if (!onMainApp(page)) problems.push(`pageerror: ${e.message}`);
  });
  page.on('console', (m) => {
    if (m.type() === 'error' && !onMainApp(page)) problems.push(`console.error: ${m.text()} (${m.location().url})`);
  });
}

test.beforeEach(async ({ page }) => {
  problems = [];
  watchProblems(page);
});

test.afterEach(() => {
  expect(problems, 'no page errors or console errors').toEqual([]);
});

async function openSpike(page: Page): Promise<void> {
  await page.goto(SPIKE);
  await expect(page.locator('body[data-ready="yes"]')).toHaveCount(1);
}

async function reloadSpike(page: Page): Promise<void> {
  await page.reload();
  await expect(page.locator('body[data-ready="yes"]')).toHaveCount(1);
}

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** The log as the user sees it, one entry per line */
async function logLines(page: Page): Promise<string[]> {
  const text = (await page.locator('#log').textContent()) ?? '';
  return text.split('\n').filter((l) => l !== '');
}

/** Log lines look like `12:34:56 [탭, OPFS] ✔ id: text`; this is the part after the bracket */
const body = (line: string): string => line.replace(/^\d\d:\d\d:\d\d \[[^\]]*\] /, '');

/** The bracket of a log line (`탭, OPFS` or `설치된 앱, OPFS`), or null if the line has none */
const tag = (line: string): string | null => /^\d\d:\d\d:\d\d \[([^\]]*)\] /.exec(line)?.[1] ?? null;

/** Lines of one result kind (✔ ✘ ·) for one test id */
const linesOf = (lines: string[], mark: '✔' | '✘' | '·', id: string): string[] =>
  lines.filter((l) => body(l).startsWith(`${mark} ${id}: `));

/** `· 불러옴 #<n>: <type>`, logged once per load before the start check */
const isLoadLine = (line: string): boolean => /^· 불러옴 #\d+: /.test(body(line));

/** The log without the 불러옴 lines (for the checks that are about other lines; the 불러옴 lines have their own tests) */
const withoutLoadLines = (lines: string[]): string[] => lines.filter((l) => !isLoadLine(l));

/** Waits until a line of that kind and id appears after the first `from` lines, and returns it */
async function waitForLine(page: Page, mark: '✔' | '✘' | '·', id: string, from = 0): Promise<string> {
  await expect
    .poll(async () => linesOf((await logLines(page)).slice(from), mark, id).length, {
      message: `log line "${mark} ${id}:"`,
      timeout: 15_000,
    })
    .toBeGreaterThan(0);
  return linesOf((await logLines(page)).slice(from), mark, id)[0];
}

async function pickFolder(page: Page): Promise<string> {
  const from = (await logLines(page)).length;
  await button(page, '폴더 선택').click();
  const line = await waitForLine(page, '✔', '폴더 선택', from);
  expect(line).toContain('권한(readwrite): granted');
  const name = new RegExp(`"(${PREFIX}\\d{8}-\\d{6})"`).exec(line)?.[1];
  expect(name, `the test folder name in ${JSON.stringify(line)}`).toBeTruthy();
  return name!;
}

async function runAll(page: Page): Promise<string[]> {
  const from = (await logLines(page)).length;
  await button(page, '모두 실행').click();
  await waitForLine(page, '·', '끝', from);
  return (await logLines(page)).slice(from);
}

type Entry = { name: string; kind: string; text?: string; lastModified?: number };

/** Entries of an OPFS folder (path given as names from the root; files with content and time), read by the test itself */
function opfsFolder(page: Page, path: string[]): Promise<Entry[]> {
  return page.evaluate(async (names) => {
    let dir = await navigator.storage.getDirectory();
    for (const n of names) dir = await dir.getDirectoryHandle(n);
    const out: Entry[] = [];
    for await (const [name, handle] of (dir as unknown as { entries(): AsyncIterable<[string, FileSystemHandle]> }).entries()) {
      if (handle.kind === 'file') {
        const file = await (handle as FileSystemFileHandle).getFile();
        out.push({ name, kind: 'file', text: await file.text(), lastModified: file.lastModified });
      } else {
        out.push({ name, kind: 'directory' });
      }
    }
    return out.sort((a, b) => (a.name < b.name ? -1 : 1));
  }, path);
}

const opfsRoot = (page: Page): Promise<Entry[]> => opfsFolder(page, []);

type TreeEntry = { path: string; kind: string; text?: string; lastModified?: number };

/** Every entry of the OPFS root, subfolders included (`a/`, `a/b.md`), with file content and time */
function opfsTree(page: Page): Promise<TreeEntry[]> {
  return page.evaluate(async () => {
    const out: TreeEntry[] = [];
    const walk = async (dir: FileSystemDirectoryHandle, prefix: string): Promise<void> => {
      for await (const [name, handle] of (dir as unknown as { entries(): AsyncIterable<[string, FileSystemHandle]> }).entries()) {
        if (handle.kind === 'file') {
          const file = await (handle as FileSystemFileHandle).getFile();
          out.push({ path: prefix + name, kind: 'file', text: await file.text(), lastModified: file.lastModified });
        } else {
          out.push({ path: `${prefix + name}/`, kind: 'directory' });
          await walk(handle as FileSystemDirectoryHandle, `${prefix + name}/`);
        }
      }
    };
    await walk(await navigator.storage.getDirectory(), '');
    return out.sort((a, b) => (a.path < b.path ? -1 : 1));
  });
}

/** Writes files into an OPFS folder (created if missing), from the test (not through the page's buttons) */
async function writeOpfsFiles(page: Page, folder: string, files: Record<string, string>): Promise<void> {
  await page.evaluate(
    async ({ folder, files }) => {
      const root = await navigator.storage.getDirectory();
      const dir = await root.getDirectoryHandle(folder, { create: true });
      for (const [name, text] of Object.entries(files)) {
        const w = await (await dir.getFileHandle(name, { create: true })).createWritable();
        await w.write(text);
        await w.close();
      }
    },
    { folder, files },
  );
}

const SENTINEL_FILE = '내 노트.md';
const SENTINEL_TEXT = '이 파일은 시험 페이지가 건드리면 안 됩니다.\n$x^2$\n';
/** A test folder left by an earlier run (the user runs the page twice: in a tab and in the installed app) */
const EARLIER_FOLDER = `${PREFIX}20000101-000000`;
const EARLIER_FILE = '쓰기 시험.md';

/** Creates the sentinels in the OPFS root, from the test (not through the page's buttons) */
async function makeSentinels(page: Page): Promise<void> {
  await page.evaluate(
    async ({ file, text, folder, inner }) => {
      const root = await navigator.storage.getDirectory();
      const write = async (dir: FileSystemDirectoryHandle, name: string) => {
        const w = await (await dir.getFileHandle(name, { create: true })).createWritable();
        await w.write(text);
        await w.close();
      };
      await write(root, file);
      await write(await root.getDirectoryHandle(folder, { create: true }), inner);
    },
    { file: SENTINEL_FILE, text: SENTINEL_TEXT, folder: EARLIER_FOLDER, inner: EARLIER_FILE },
  );
}

/** Time to let a refused action show that it did nothing else (a run that went on would write within milliseconds) */
const SETTLE_MS = 1000;

// ---------- Loading ----------

test.describe('spike page: loading', () => {
  test('loads without errors, becomes ready and reports no stored folder on a fresh start', async ({ page }) => {
    await openSpike(page);
    await expect(page.locator('#where')).toHaveText('탭 (OPFS 자동 시험 모드)');
    const lines = await logLines(page);
    expect(withoutLoadLines(lines).map(body)).toEqual(['· 시작: 저장된 폴더 없음']);
    expect(lines[0]).toContain('[탭, OPFS]');
  });

  test('each Playwright test starts with an empty OPFS root (the checks below rely on it)', async ({ page }) => {
    await openSpike(page);
    expect(await opfsRoot(page)).toEqual([]);
  });
});

// ---------- 모두 실행 ----------

const MUST_PASS = [
  '쓰기·되읽기',
  '쓰기 중단',
  'lastModified',
  '같은 이름 create:true',
  'move() 이름 바꾸기',
  'move() 대소문자만',
  'move() 하위 폴더로',
  'removeEntry()',
  '외부 편집 준비',
];

/** Every check of 모두 실행 passed and the run ended with a 끝 line */
function expectCleanRun(lines: string[]): void {
  for (const id of MUST_PASS) {
    expect(linesOf(lines, '✔', id), `✔ ${id}`).toHaveLength(1);
    expect(linesOf(lines, '✘', id), `✘ ${id}`).toEqual([]);
  }
  expect(lines.filter((l) => body(l).startsWith('✘ ')), 'no ✘ line at all').toEqual([]);
  expect(body(lines.at(-1)!)).toMatch(/^· 끝: 시험 폴더 목록 \[/);
  // The informational checks ran too (their results are for the user to read, not pass/fail)
  for (const id of ['환경', 'move() 같은 이름이 있을 때', '파일 이름 문자', '한글 이름 정규화']) {
    expect(linesOf(lines, '·', id).length, `· ${id}`).toBeGreaterThan(0);
  }
}

test.describe('spike page: 폴더 선택 then 모두 실행', () => {
  test('every check passes and the run ends with a 끝 line', async ({ page }) => {
    await openSpike(page);
    await pickFolder(page);
    expectCleanRun(await runAll(page));
  });

  test('모두 실행 before 폴더 선택 only asks for a folder', async ({ page }) => {
    await openSpike(page);
    await button(page, '모두 실행').click();
    const line = await waitForLine(page, '✘', '모두 실행');
    expect(body(line)).toBe('✘ 모두 실행: 먼저 폴더 선택을 누르세요');
    expect(await opfsRoot(page)).toEqual([]);
  });
});

// ---------- Nothing outside its own folder ----------

test.describe('spike page: touches nothing outside its own folder', () => {
  test('sentinels in the OPFS root survive 모두 실행 and 시험 폴더 지우기; the test folder is removed', async ({ page }) => {
    await openSpike(page);
    await makeSentinels(page);
    const rootBefore = await opfsRoot(page);
    const earlierBefore = await opfsFolder(page, [EARLIER_FOLDER]);
    expect(rootBefore.map((e) => e.name)).toEqual([EARLIER_FOLDER, SENTINEL_FILE]);

    const folder = await pickFolder(page);
    expect(folder).not.toBe(EARLIER_FOLDER);
    await runAll(page);
    const rootAfterRun = await opfsRoot(page);
    expect(rootAfterRun).toEqual(
      [...rootBefore, { name: folder, kind: 'directory' }].sort((a, b) => (a.name < b.name ? -1 : 1)),
    );
    expect(await opfsFolder(page, [EARLIER_FOLDER])).toEqual(earlierBefore);
    // The page's own folder holds what the run made
    expect((await opfsFolder(page, [folder])).map((e) => e.name)).toContain('외부 편집.md');

    const from = (await logLines(page)).length;
    await button(page, '시험 폴더 지우기').click();
    expect(body(await waitForLine(page, '✔', '정리', from))).toBe(`✔ 정리: "${folder}"를 지웠습니다`);
    expect(await opfsRoot(page)).toEqual(rootBefore);
    expect(await opfsFolder(page, [EARLIER_FOLDER])).toEqual(earlierBefore);
  });
});

// ---------- Reload: stored folder ----------

test.describe('spike page: after a reload', () => {
  test('the start check reopens the stored folder without a click; 다시 연결 is granted; 지우기 still works', async ({ page }) => {
    await openSpike(page);
    await makeSentinels(page);
    const rootBefore = await opfsRoot(page);
    const folder = await pickFolder(page);
    await runAll(page);

    const from = (await logLines(page)).length;
    await reloadSpike(page);
    expect(body(await waitForLine(page, '·', '시작', from))).toBe(
      `· 시작: 저장된 폴더 "${folder}", 클릭 없이 queryPermission: granted`,
    );
    const listed = body(await waitForLine(page, '✔', '시작', from));
    expect(listed).toMatch(/^✔ 시작: 클릭 없이 목록 읽기 \[.*외부 편집\.md.*\]$/);
    // The start check needed no requestPermission (it was granted already)
    expect(linesOf((await logLines(page)).slice(from), '·', '시작')).toHaveLength(1);

    const beforeClick = (await logLines(page)).length;
    await button(page, '다시 연결 (클릭)').click();
    await expect
      .poll(async () => (await logLines(page)).slice(beforeClick).map(body))
      .toEqual([
        '✔ 다시 연결: 클릭으로 requestPermission: granted',
        expect.stringMatching(/^✔ 다시 연결: 목록 \[.*외부 편집\.md.*\]$/),
      ]);

    // After a restart the page no longer knows the parent folder: 지우기 removes the folder through its own handle
    const beforeClean = (await logLines(page)).length;
    await button(page, '시험 폴더 지우기').click();
    expect(body(await waitForLine(page, '✔', '정리', beforeClean))).toBe(`✔ 정리: "${folder}"를 지웠습니다`);
    expect(await opfsRoot(page)).toEqual(rootBefore);

    // Nothing stored any more: the next start reports no folder
    const beforeReload = (await logLines(page)).length;
    await reloadSpike(page);
    expect(body(await waitForLine(page, '·', '시작', beforeReload))).toBe('· 시작: 저장된 폴더 없음');
  });
});

// ---------- 외부 변경 확인 ----------

test.describe('spike page: 외부 변경 확인', () => {
  test('sees an edit made outside the page (simulated Notepad save with CRLF)', async ({ page }) => {
    await openSpike(page);
    const folder = await pickFolder(page);
    await runAll(page);
    await page.evaluate(async (name) => {
      const root = await navigator.storage.getDirectory();
      const fh = await (await root.getDirectoryHandle(name)).getFileHandle('외부 편집.md');
      const w = await fh.createWritable();
      await w.write('메모장에서 고친 줄입니다.\r\n');
      await w.close();
    }, folder);
    const from = (await logLines(page)).length;
    await button(page, '외부 변경 확인').click();
    expect(body(await waitForLine(page, '✔', '외부 변경', from))).toMatch(/^✔ 외부 변경: lastModified .* 내용 바뀜$/);
    expect(body(await waitForLine(page, '·', '외부 변경', from))).toBe('· 외부 변경: UTF-8로 읽힘, BOM 없음, 줄바꿈 CRLF');
    expect(linesOf((await logLines(page)).slice(from), '✘', '외부 변경')).toEqual([]);
  });
});

// ---------- Log ----------

type ClipWindow = { __written: string[] };

/**
 * Swaps in a stub for navigator.clipboard.writeText that records each string in window.__written (as copy.spec.ts does).
 * The system clipboard is left alone (the user's real clipboard is not overwritten, and concurrent runs do not interfere).
 */
async function installClipboardMock(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as ClipWindow;
    w.__written = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (text: string): Promise<void> => {
          w.__written.push(text);
          return Promise.resolve();
        },
        readText: (): Promise<string> => Promise.resolve(w.__written.at(-1) ?? ''),
      },
    });
  });
}

test.describe('spike page: log', () => {
  test('survives a reload, and 기록 지우기 empties it', async ({ page }) => {
    await openSpike(page);
    await pickFolder(page);
    const before = await logLines(page);
    expect(before.length).toBeGreaterThanOrEqual(2);

    await reloadSpike(page);
    const after = await logLines(page);
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after.length).toBeGreaterThan(before.length); // the start check of the new load

    await button(page, '기록 지우기').click();
    await expect(page.locator('#log')).toHaveText('');
    expect(await page.evaluate(() => localStorage.getItem('simplelatex-spike:log'))).toBeNull();

    // A later load starts from the empty log (only its own lines)
    await reloadSpike(page);
    expect(withoutLoadLines(await logLines(page)).map(body)).toEqual([
      expect.stringMatching(/^· 시작: 저장된 폴더 "SimpleLaTeX-시험-/),
      expect.stringMatching(/^✔ 시작: 클릭 없이 목록 읽기 \[/),
    ]);
  });

  test('결과 복사 puts the whole log on the clipboard', async ({ page }) => {
    await installClipboardMock(page);
    await openSpike(page);
    await pickFolder(page);
    await runAll(page);
    await button(page, '결과 복사').click();
    await expect(page.locator('#copy')).toHaveText('복사했습니다');
    const written = await page.evaluate(() => (window as unknown as ClipWindow).__written);
    expect(written).toHaveLength(1);
    expect(written[0]).toBe(await page.locator('#log').textContent());
    expect(written[0].split('\n').length).toBeGreaterThan(MUST_PASS.length);
    await expect(page.locator('#copy')).toHaveText('결과 복사');
  });
});

// ---------- One line per load ----------

test.describe('spike page: one 불러옴 line per load', () => {
  test('#1 navigate on the first load, #2 reload after a reload, before the start check; 기록 지우기 resets the count', async ({ page }) => {
    await openSpike(page);
    await expect
      .poll(async () => (await logLines(page)).map(body))
      .toEqual(['· 불러옴 #1: navigate', '· 시작: 저장된 폴더 없음']);

    await reloadSpike(page);
    await expect
      .poll(async () => (await logLines(page)).map(body))
      .toEqual(['· 불러옴 #1: navigate', '· 시작: 저장된 폴더 없음', '· 불러옴 #2: reload', '· 시작: 저장된 폴더 없음']);
    expect(Number(await page.evaluate(() => localStorage.getItem('simplelatex-spike:loads')))).toBe(2);
    expect((await logLines(page)).map(tag)).toEqual(['탭, OPFS', '탭, OPFS', '탭, OPFS', '탭, OPFS']);

    // 기록 지우기 resets the count together with the log: the next load is #1 again
    await button(page, '기록 지우기').click();
    await expect(page.locator('#log')).toHaveText('');
    await reloadSpike(page);
    await expect
      .poll(async () => (await logLines(page)).map(body))
      .toEqual(['· 불러옴 #1: reload', '· 시작: 저장된 폴더 없음']);
  });

  test('the 불러옴 line comes before the start check of a stored folder', async ({ page }) => {
    await openSpike(page);
    const folder = await pickFolder(page);
    const from = (await logLines(page)).length;
    await reloadSpike(page);
    await expect
      .poll(async () => (await logLines(page)).slice(from).map(body))
      .toEqual([
        '· 불러옴 #2: reload',
        `· 시작: 저장된 폴더 "${folder}", 클릭 없이 queryPermission: granted`,
        '✔ 시작: 클릭 없이 목록 읽기 []',
      ]);
  });
});

// ---------- Memo ----------

test.describe('spike page: memo', () => {
  test('메모 기록 logs the trimmed text and clears the input; blank text adds nothing; Enter works too', async ({ page }) => {
    await openSpike(page);
    const memo = page.locator('input#memo');
    const add = page.locator('#addMemo');
    await expect(memo).toHaveCount(1);
    await expect(add).toHaveText('메모 기록');
    // In the second button row (the one with 결과 복사)
    expect(
      await page.evaluate(() => document.getElementById('copy')?.parentElement?.contains(document.getElementById('addMemo')) ?? false),
    ).toBe(true);

    const from = (await logLines(page)).length;
    const first = '권한 창: 이번 방문 동안 허용 / 허용 안함 → 이번 방문 동안 허용';
    await memo.fill(`  ${first}  `);
    await add.click();
    expect(body(await waitForLine(page, '·', '메모', from))).toBe(`· 메모: ${first}`);
    await expect(memo).toHaveValue('');

    // Blank and empty text add nothing (the Enter memo below is the next line)
    await memo.fill('   ');
    await add.click();
    await memo.fill('');
    await add.click();
    await memo.fill('엔터로 남긴 메모');
    await memo.press('Enter');
    await expect
      .poll(async () => (await logLines(page)).slice(from).map(body))
      .toEqual([`· 메모: ${first}`, '· 메모: 엔터로 남긴 메모']);
    await expect(memo).toHaveValue('');
    expect((await logLines(page)).slice(from).map(tag)).toEqual(['탭, OPFS', '탭, OPFS']);

    // Memos are part of the log: they survive a reload
    await reloadSpike(page);
    expect(linesOf(await logLines(page), '·', '메모')).toHaveLength(2);
  });
});

// ---------- When the page refuses to run ----------

const BLOCKED_TEXT =
  '이 주소에서는 시험하지 않습니다. 노트가 저장된 주소라서, 시험 앱을 지울 때 노트까지 지워질 수 있기 때문입니다. ' +
  'SimpleLaTeX 폴더에서 npx vite --config spike/vite.config.js 를 실행하고 http://localhost:5174/spike/ 를 여세요.';
/** Case 1: localStorage holds a note */
const BLOCKED_LINE = '✘ 시작: 이 주소에 SimpleLaTeX 노트가 있어 시험하지 않습니다';
/** Case 2: the notes' own dev port, not driven by automation */
const PORT_BLOCKED_LINE = '✘ 시작: 노트가 쓰는 주소(5173)라서 시험하지 않습니다';
/** A note of the main app (NOTE_PREFIX `simplelatex:note:` in src/state/storage.ts) */
const NOTE_KEY = 'simplelatex:note:spike-test';
const NOTE_VALUE = '{"text":"노트"}';
const MANIFEST_LINK = 'link[rel="manifest"]';
/** Disabled while the page refuses to run */
const FILE_BUTTONS = ['pick', 'run', 'external', 'reconnect', 'clean'];
/** Still enabled while the page refuses to run */
const OTHER_CONTROLS = ['copy', 'clear', 'memo', 'addMemo'];

async function expectBlocked(page: Page): Promise<void> {
  await expect(page.locator('body')).toHaveAttribute('data-blocked', 'yes');
  await expect(page.locator('#blocked')).toBeVisible();
  await expect(page.locator('#blocked')).toHaveText(BLOCKED_TEXT);
  for (const id of FILE_BUTTONS) await expect(page.locator(`#${id}`), `#${id}`).toBeDisabled();
  for (const id of OTHER_CONTROLS) await expect(page.locator(`#${id}`), `#${id}`).toBeEnabled();
}

async function expectNotBlocked(page: Page): Promise<void> {
  await expect(page.locator('body')).toHaveAttribute('data-blocked', 'no');
  await expect(page.locator('#blocked')).toHaveCount(1);
  await expect(page.locator('#blocked')).toBeHidden();
  for (const id of [...FILE_BUTTONS, ...OTHER_CONTROLS]) await expect(page.locator(`#${id}`), `#${id}`).toBeEnabled();
  await expect(page.locator(MANIFEST_LINK)).toHaveCount(1);
}

/** Writes a note before the page's own script runs, on every load of the spike page (not on the initial about:blank) */
const noteBeforeLoad = async (target: Page | BrowserContext): Promise<void> => {
  await target.addInitScript(
    ([key, value]) => {
      if (location.pathname.startsWith('/spike/')) localStorage.setItem(key, value);
    },
    [NOTE_KEY, NOTE_VALUE],
  );
};

/** Makes navigator.webdriver read false, as in the user's own Chrome (Chrome under Playwright always reports true) */
const hideAutomation = async (context: BrowserContext): Promise<void> => {
  await context.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => false });
  });
};

/**
 * Serves `origin` (e.g. http://localhost:5173, the notes' dev port) in this browser context from the test's own dev
 * server, so that the page runs with that location.port while no request reaches a real server on that port (5173
 * belongs to `npm run dev`; context routes also cover the service worker's script and its fetches). The socket Vite's
 * client opens to the page's own host is answered by an idle mock instead of the real port.
 */
async function serveAs(context: BrowserContext, origin: string, baseURL: string): Promise<void> {
  await context.route(`${origin}/**`, async (route) => {
    const url = new URL(route.request().url());
    await route.fulfill({ response: await route.fetch({ url: new URL(url.pathname + url.search, baseURL).href }) });
  });
  // Without connectToServer() the socket stays open with nothing on the other end
  await context.routeWebSocket((url) => url.host === new URL(origin).host, () => {});
}

const NOTES_ORIGIN = 'http://localhost:5173';
/** Where the user runs the page (spike/vite.config.js) */
const SPIKE_ORIGIN = 'http://localhost:5174';

const pageEnv = (page: Page): Promise<{ port: string; webdriver: boolean }> =>
  page.evaluate(() => ({ port: location.port, webdriver: navigator.webdriver }));

test.describe('spike page: when it refuses to run', () => {
  test('a note (simplelatex:note: key) blocks the page: notice, file buttons disabled, one ✘ 시작 line, no folder check', async ({ page }) => {
    await openSpike(page);
    const folder = await pickFolder(page);
    const treeBefore = await opfsTree(page);
    // A note of the main app on this origin
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [NOTE_KEY, NOTE_VALUE]);

    const from = (await logLines(page)).length;
    await reloadSpike(page);
    await expectBlocked(page);
    // The load line, then one ✘ 시작 line; the stored folder is not opened (that would log `· 시작: 저장된 폴더 "…"`)
    const blockedLines = ['· 불러옴 #2: reload', BLOCKED_LINE];
    await expect.poll(async () => (await logLines(page)).slice(from).map(body)).toEqual(blockedLines);
    await page.waitForTimeout(SETTLE_MS);
    expect((await logLines(page)).slice(from).map(body)).toEqual(blockedLines);
    // Not offered for install here: no manifest link
    await expect(page.locator(MANIFEST_LINK)).toHaveCount(0);

    // The memo still works (the user may want to note what happened)
    await page.locator('#memo').fill('막힘 확인');
    await page.locator('#addMemo').click();
    expect(body(await waitForLine(page, '·', '메모', from))).toBe('· 메모: 막힘 확인');
    expect(await opfsTree(page)).toEqual(treeBefore);

    // Without the note the next load is a normal one again, with the stored folder
    await page.evaluate((key) => localStorage.removeItem(key), NOTE_KEY);
    const beforeUnblocked = (await logLines(page)).length;
    await reloadSpike(page);
    await expectNotBlocked(page);
    expect(body(await waitForLine(page, '·', '시작', beforeUnblocked))).toBe(
      `· 시작: 저장된 폴더 "${folder}", 클릭 없이 queryPermission: granted`,
    );
  });

  test('blocked on the very first load too: no folder check, no manifest, no service worker', async ({ page }) => {
    await noteBeforeLoad(page);
    await openSpike(page);
    await expectBlocked(page);
    await expect.poll(async () => (await logLines(page)).map(body)).toEqual(['· 불러옴 #1: navigate', BLOCKED_LINE]);
    await expect(page.locator(MANIFEST_LINK)).toHaveCount(0);
    await page.waitForTimeout(SETTLE_MS);
    expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
    expect(await opfsRoot(page)).toEqual([]);
  });

  test("the main app's session key alone does not block (only notes are at risk)", async ({ page }) => {
    await page.addInitScript(() => {
      if (location.pathname.startsWith('/spike/')) localStorage.setItem('simplelatex:session', '{"tabs":[]}');
    });
    await openSpike(page);
    await expectNotBlocked(page);
    expect(await page.evaluate(() => localStorage.getItem('simplelatex:session'))).toBe('{"tabs":[]}');
    await expect
      .poll(async () => (await logLines(page)).map(body))
      .toEqual(['· 불러옴 #1: navigate', '· 시작: 저장된 폴더 없음']);
    await pickFolder(page);
  });

  test('if localStorage cannot be read (SecurityError), notes cannot be ruled out: blocked and ready, no page error', async ({ page }) => {
    // As in a browser that refuses storage to this origin: the getter itself throws
    await page.addInitScript(() => {
      if (!location.pathname.startsWith('/spike/')) return;
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('localStorage is not available (test)', 'SecurityError');
        },
      });
    });
    await page.goto(SPIKE);
    expect(
      await page.evaluate(() => {
        try {
          void window.localStorage;
          return 'readable';
        } catch (e) {
          return (e as DOMException).name;
        }
      }),
      'the stub is in place',
    ).toBe('SecurityError');
    // Start-up runs to its end (an uncaught error would leave data-ready at "loading")
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'yes');
    await expectBlocked(page);
    await expect(page.locator(MANIFEST_LINK)).toHaveCount(0);
    await page.waitForTimeout(SETTLE_MS);
    expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
    // No uncaught error: checked with the console errors in afterEach
  });

  test('a note written later in another page of the origin blocks the open page without a reload', async ({ page, context }) => {
    await openSpike(page);
    await expectNotBlocked(page);
    // Gone if the page reloaded
    await page.evaluate(() => ((window as unknown as { __sameLoad: boolean }).__sameLoad = true));
    const from = (await logLines(page)).length;

    // Another page of the same origin that does not run the spike page (it would log lines of its own)
    const other = await context.newPage();
    await other.goto('/spike/icon-192.png');
    // Keys that are not notes change nothing
    await other.evaluate(() => {
      localStorage.setItem('simplelatex:session', '{"tabs":[]}');
      localStorage.setItem('simplelatex-spike:other', '1');
    });
    await page.waitForTimeout(SETTLE_MS);
    await expectNotBlocked(page);
    expect((await logLines(page)).slice(from)).toEqual([]);

    await other.evaluate(([key, value]) => localStorage.setItem(key, value), [NOTE_KEY, NOTE_VALUE]);
    await expectBlocked(page);
    await expect(page.locator(MANIFEST_LINK)).toHaveCount(0);
    await expect.poll(async () => (await logLines(page)).slice(from).map(body)).toEqual([BLOCKED_LINE]);
    // A second note: still one line
    await other.evaluate(([key, value]) => localStorage.setItem(`${key}-2`, value), [NOTE_KEY, NOTE_VALUE]);
    await page.waitForTimeout(SETTLE_MS);
    expect((await logLines(page)).slice(from).map(body)).toEqual([BLOCKED_LINE]);
    await expectBlocked(page);
    expect(await page.evaluate(() => (window as unknown as { __sameLoad?: boolean }).__sameLoad)).toBe(true);
    await other.close();
  });

  test('on the notes port 5173 without automation (navigator.webdriver false) the page is blocked', async ({ page, context, baseURL }) => {
    await serveAs(context, NOTES_ORIGIN, baseURL!);
    await hideAutomation(context);
    await page.goto(NOTES_ORIGIN + SPIKE);
    await expect(page.locator('body[data-ready="yes"]')).toHaveCount(1);
    expect(await pageEnv(page)).toEqual({ port: '5173', webdriver: false });
    await expectBlocked(page);
    const blockedLines = ['· 불러옴 #1: navigate', PORT_BLOCKED_LINE];
    await expect.poll(async () => (await logLines(page)).map(body)).toEqual(blockedLines);
    await expect(page.locator(MANIFEST_LINK)).toHaveCount(0);
    await page.waitForTimeout(SETTLE_MS);
    expect((await logLines(page)).map(body)).toEqual(blockedLines);
    expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
    expect(await opfsRoot(page)).toEqual([]);
  });

  test('on the notes port 5173 under automation (as in the full e2e run) the page runs', async ({ page, context, baseURL }) => {
    await serveAs(context, NOTES_ORIGIN, baseURL!);
    await page.goto(NOTES_ORIGIN + SPIKE);
    await expect(page.locator('body[data-ready="yes"]')).toHaveCount(1);
    expect(await pageEnv(page)).toEqual({ port: '5173', webdriver: true });
    await expectNotBlocked(page);
    expect(withoutLoadLines(await logLines(page)).map(body)).toEqual(['· 시작: 저장된 폴더 없음']);
    await pickFolder(page);
  });

  test("on the page's own port 5174 without automation (the user's setup) the page runs", async ({ page, context, baseURL }) => {
    await serveAs(context, SPIKE_ORIGIN, baseURL!);
    await hideAutomation(context);
    await page.goto(SPIKE_ORIGIN + SPIKE);
    await expect(page.locator('body[data-ready="yes"]')).toHaveCount(1);
    expect(await pageEnv(page)).toEqual({ port: '5174', webdriver: false });
    await expectNotBlocked(page);
    expect(withoutLoadLines(await logLines(page)).map(body)).toEqual(['· 시작: 저장된 폴더 없음']);
    await pickFolder(page);
  });

  test("on the test port under automation the page runs; the page's own simplelatex-spike: keys do not block", async ({ page }) => {
    await openSpike(page);
    // Case 2 does not apply here: the test server's port is not 5173 (or, in the full run on 5173, Playwright drives it)
    const env = await pageEnv(page);
    expect(env.port !== '5173' || env.webdriver, `port ${env.port}, webdriver ${env.webdriver}`).toBe(true);
    await expectNotBlocked(page);

    // Keys that look like the app's but have the page's own prefix (including one named like a note), besides the log
    await page.evaluate(() => {
      localStorage.setItem('simplelatex-spike:session', '{}');
      localStorage.setItem('simplelatex-spike:note:abc', '{}');
    });
    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys.length).toBeGreaterThan(2);
    expect(keys.filter((k) => !k.startsWith('simplelatex-spike:')), "only the page's own keys").toEqual([]);

    const from = (await logLines(page)).length;
    await reloadSpike(page);
    await expectNotBlocked(page);
    expect(withoutLoadLines((await logLines(page)).slice(from)).map(body)).toEqual(['· 시작: 저장된 폴더 없음']);
    await pickFolder(page);
  });
});

// ---------- Run location per line ----------

/**
 * Replaces matchMedia('(display-mode: standalone)') with a list the test can flip (window.__setStandalone), since
 * Playwright cannot change the display mode of an open page (page.emulateMedia has no display-mode, and CDP
 * Emulation.setEmulatedMedia ignores it). Other queries go to the real matchMedia.
 */
async function installDisplayModeStub(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const QUERY = '(display-mode: standalone)';
    const squash = (q: string): string => q.replace(/\s+/g, '');
    const real = window.matchMedia.bind(window);
    let matches = false;
    class StubList extends EventTarget {
      readonly media = QUERY;
      onchange: ((this: MediaQueryList, e: MediaQueryListEvent) => unknown) | null = null;
      get matches(): boolean {
        return matches;
      }
      addListener(fn: EventListener): void {
        this.addEventListener('change', fn);
      }
      removeListener(fn: EventListener): void {
        this.removeEventListener('change', fn);
      }
    }
    const list = new StubList();
    window.matchMedia = (q: string): MediaQueryList =>
      squash(q) === squash(QUERY) ? (list as unknown as MediaQueryList) : real(q);
    (window as unknown as { __setStandalone: (value: boolean) => void }).__setStandalone = (value) => {
      if (value === matches) return;
      matches = value;
      const event = new MediaQueryListEvent('change', { matches: value, media: QUERY });
      list.dispatchEvent(event);
      list.onchange?.call(list as unknown as MediaQueryList, event);
    };
  });
}

const setStandalone = (page: Page, value: boolean): Promise<void> =>
  page.evaluate((v) => (window as unknown as { __setStandalone: (value: boolean) => void }).__setStandalone(v), value);

test.describe('spike page: run location per line', () => {
  test('in a tab: #where, every line and the 환경 line say 탭', async ({ page }) => {
    await openSpike(page);
    await expect(page.locator('#where')).toHaveText('탭 (OPFS 자동 시험 모드)');
    await pickFolder(page);
    const run = await runAll(page);
    expect(linesOf(run, '·', '환경')[0]).toContain('display-mode browser');
    const all = await logLines(page);
    expect(all.filter((l) => tag(l) !== '탭, OPFS'), 'lines without [탭, OPFS]').toEqual([]);
  });

  test('a move into the app window (display-mode change) is logged and every later line says 설치된 앱', async ({ page }) => {
    await installDisplayModeStub(page);
    await openSpike(page);
    await expect(page.locator('#where')).toHaveText('탭 (OPFS 자동 시험 모드)');
    await pickFolder(page);
    const inTab = await logLines(page);
    expect(inTab.filter((l) => tag(l) !== '탭, OPFS'), 'lines without [탭, OPFS]').toEqual([]);

    await setStandalone(page, true);
    const moved = await waitForLine(page, '·', '실행 위치', inTab.length);
    expect(body(moved)).toBe('· 실행 위치: 설치된 앱');
    expect(tag(moved)).toBe('설치된 앱, OPFS');
    await expect(page.locator('#where')).toHaveText('설치된 앱 (OPFS 자동 시험 모드)');

    const run = await runAll(page);
    expectCleanRun(run);
    expect(linesOf(run, '·', '환경')[0]).toContain('display-mode standalone');
    expect(run.filter((l) => tag(l) !== '설치된 앱, OPFS'), 'run lines without [설치된 앱, OPFS]').toEqual([]);
    // The lines from before the move keep their tag
    expect((await logLines(page)).slice(0, inTab.length)).toEqual(inTab);

    const from = (await logLines(page)).length;
    await setStandalone(page, false);
    const back = await waitForLine(page, '·', '실행 위치', from);
    expect(body(back)).toBe('· 실행 위치: 탭');
    expect(tag(back)).toBe('탭, OPFS');
    await expect(page.locator('#where')).toHaveText('탭 (OPFS 자동 시험 모드)');
  });

  test('in a Chrome app window (really standalone from the start): #where, every line and the 환경 line say 설치된 앱', async ({}, testInfo) => {
    // `--app=<url>` opens the page in an app window, which Chrome reports as display-mode standalone (also headless)
    const { baseURL, channel, headless } = testInfo.project.use;
    const url = new URL(SPIKE, baseURL).href;
    const context = await chromium.launchPersistentContext('', { baseURL, channel, headless, args: [`--app=${url}`] });
    try {
      const page = context.pages()[0] ?? (await context.waitForEvent('page'));
      watchProblems(page);
      await page.waitForURL(/\/spike\/\?opfs$/);
      expect(await page.evaluate(() => matchMedia('(display-mode: standalone)').matches), 'the app window is standalone').toBe(true);
      await reloadSpike(page); // a load with the error listeners attached
      await expect(page.locator('#where')).toHaveText('설치된 앱 (OPFS 자동 시험 모드)');
      await pickFolder(page);
      const run = await runAll(page);
      expectCleanRun(run);
      expect(linesOf(run, '·', '환경')[0]).toContain('display-mode standalone');
      const all = await logLines(page);
      expect(all.length).toBeGreaterThan(MUST_PASS.length);
      expect(all.filter((l) => tag(l) !== '설치된 앱, OPFS'), 'lines without [설치된 앱, OPFS]').toEqual([]);
    } finally {
      await context.close();
    }
  });
});

// ---------- Folder safety ----------

/** `YYYYMMDD-HHMMSS` of the page's clock now (the format of the test folder names, as pickFolder above expects) */
const pageStamp = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  });

/** A folder of the user's that the page did not make (its name does not start with SimpleLaTeX-시험-) */
const FOREIGN_FOLDER = '내 노트';
const FOREIGN_FILES = { '역학 3번.md': SENTINEL_TEXT, '외부 편집.md': '사용자의 파일입니다.\n' };

/**
 * Stores a handle to FOREIGN_FOLDER where the page keeps its test folder (IndexedDB simplelatex-spike, store handles,
 * key work-opfs), as if a broken or older page had stored it, with the saved state 외부 변경 확인 reads.
 */
async function storeForeignFolder(page: Page): Promise<void> {
  await writeOpfsFiles(page, FOREIGN_FOLDER, FOREIGN_FILES);
  await page.evaluate(async (folder) => {
    const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle(folder);
    await new Promise<void>((resolve, reject) => {
      // No version: the page has created the database on its start already
      const req = indexedDB.open('simplelatex-spike');
      req.onupgradeneeded = () => req.result.createObjectStore('handles');
      req.onerror = () => reject(req.error);
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('handles', 'readwrite');
        tx.objectStore('handles').put(dir, 'work-opfs');
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
    });
    const file = await (await dir.getFileHandle('외부 편집.md')).getFile();
    localStorage.setItem(
      'simplelatex-spike:external',
      JSON.stringify({ lastModified: file.lastModified, size: file.size, text: await file.text() }),
    );
  }, FOREIGN_FOLDER);
}

const REFUSALS: Array<{ name: string; id: string; verb: string }> = [
  { name: '모두 실행', id: '모두 실행', verb: '쓰지' },
  { name: '외부 변경 확인', id: '외부 변경', verb: '쓰지' },
  { name: '다시 연결 (클릭)', id: '다시 연결', verb: '쓰지' },
  { name: '시험 폴더 지우기', id: '정리', verb: '지우지' },
];

test.describe('spike page: folder safety', () => {
  test('a second 모두 실행 in the same test folder is refused and changes nothing', async ({ page }) => {
    await openSpike(page);
    const folder = await pickFolder(page);
    expectCleanRun(await runAll(page));
    const treeBefore = await opfsTree(page);
    expect(treeBefore.filter((e) => e.path.startsWith(`${folder}/`)).length).toBeGreaterThan(0);

    const from = (await logLines(page)).length;
    await button(page, '모두 실행').click();
    expect(body(await waitForLine(page, '✘', '모두 실행', from))).toBe(
      '✘ 모두 실행: 시험 폴더가 비어 있지 않습니다. 폴더 선택으로 새 시험 폴더를 만드세요',
    );
    await page.waitForTimeout(SETTLE_MS);
    const after = (await logLines(page)).slice(from);
    expect(after.filter((l) => body(l).startsWith('✔ ')), 'no check ran').toEqual([]);
    expect(linesOf(after, '·', '끝'), 'no 끝 line').toEqual([]);
    expect(await opfsTree(page)).toEqual(treeBefore);
  });

  test('폴더 선택 refuses a name that exists already, stores nothing, and works a second later', async ({ page }) => {
    // A frozen clock fixes the name the page will choose (SimpleLaTeX-시험-<local time to the second>)
    const t0 = new Date('2026-12-17T10:20:30');
    await page.clock.setFixedTime(t0);
    await openSpike(page);
    const name = PREFIX + (await pageStamp(page));
    await writeOpfsFiles(page, name, { [SENTINEL_FILE]: SENTINEL_TEXT });
    const treeBefore = await opfsTree(page);

    const from = (await logLines(page)).length;
    await button(page, '폴더 선택').click();
    expect(body(await waitForLine(page, '✘', '폴더 선택', from))).toBe(
      `✘ 폴더 선택: "${name}"가 이미 있어 쓰지 않습니다. 1초 뒤 다시 누르세요`,
    );
    expect(linesOf((await logLines(page)).slice(from), '✔', '폴더 선택')).toEqual([]);
    // Nothing to run in: 모두 실행 is refused too, and the existing folder stays as it was
    await button(page, '모두 실행').click();
    await waitForLine(page, '✘', '모두 실행', from);
    await page.waitForTimeout(SETTLE_MS);
    expect(await opfsTree(page)).toEqual(treeBefore);
    // Not stored: the next load has no folder
    const beforeReload = (await logLines(page)).length;
    await reloadSpike(page);
    expect(body(await waitForLine(page, '·', '시작', beforeReload))).toBe('· 시작: 저장된 폴더 없음');

    // One second later the name is new, and 폴더 선택 works
    await page.clock.setFixedTime(new Date(t0.getTime() + 1000));
    const next = PREFIX + (await pageStamp(page));
    expect(next).not.toBe(name);
    expect(await pickFolder(page)).toBe(next);
    expect((await opfsTree(page)).filter((e) => !e.path.startsWith(`${next}/`))).toEqual(treeBefore);
  });

  for (const { name, id, verb } of REFUSALS) {
    test(`${name} refuses a stored folder the page did not make and leaves it unchanged`, async ({ page }) => {
      await openSpike(page);
      await storeForeignFolder(page);
      const treeBefore = await opfsTree(page);
      await reloadSpike(page);

      const from = (await logLines(page)).length;
      await button(page, name).click();
      expect(body(await waitForLine(page, '✘', id, from))).toBe(
        `✘ ${id}: "${FOREIGN_FOLDER}"는 이 페이지가 만든 폴더가 아니라서 ${verb} 않습니다`,
      );
      await page.waitForTimeout(SETTLE_MS);
      const after = (await logLines(page)).slice(from);
      expect(after.filter((l) => body(l).startsWith('✔ ')), 'nothing succeeded').toEqual([]);
      expect(linesOf(after, '·', '끝'), 'no 끝 line').toEqual([]);
      expect(await opfsTree(page)).toEqual(treeBefore);
    });
  }
});

// ---------- Installability ----------

/** Width and height from the IHDR chunk of a PNG file */
function pngSize(bytes: Uint8Array): [number, number] {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  expect(Array.from(bytes.slice(0, 8)), 'PNG signature').toEqual(signature);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return [view.getUint32(16), view.getUint32(20)];
}

test.describe('spike page: installability basics', () => {
  test('a service worker is registered for /spike/ and controls the page', async ({ page }) => {
    await openSpike(page);
    const sw = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return { scope: reg.scope, script: reg.active?.scriptURL };
    });
    expect(sw.scope).toMatch(/\/spike\/$/);
    expect(sw.script).toMatch(/\/spike\/sw\.js$/);
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
    // The page still works through the service worker after a reload
    await reloadSpike(page);
    expect(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toMatch(/\/spike\/sw\.js$/);
  });

  test('the manifest parses, is standalone, has a name, a start_url and 192/512 px PNG icons', async ({ page, request }) => {
    await openSpike(page);
    const href = await page.locator('link[rel="manifest"]').evaluate((el) => (el as HTMLLinkElement).href);
    expect(new URL(href).pathname).toBe('/spike/manifest.webmanifest');
    const res = await request.get('/spike/manifest.webmanifest');
    expect(res.ok()).toBe(true);
    const manifest = JSON.parse(await res.text()) as {
      name?: string;
      start_url?: string;
      display?: string;
      icons?: Array<{ src: string; sizes: string; type?: string }>;
    };
    expect(manifest.display).toBe('standalone');
    expect(typeof manifest.name === 'string' && manifest.name.length > 0).toBe(true);
    expect(typeof manifest.start_url === 'string' && manifest.start_url.length > 0).toBe(true);
    // start_url resolves inside /spike/ (so that the installed app opens the page, not the main app)
    expect(new URL(manifest.start_url!, href).pathname).toBe('/spike/');

    const icons = manifest.icons ?? [];
    for (const size of [192, 512]) {
      const icon = icons.find((i) => i.sizes.split(/\s+/).includes(`${size}x${size}`));
      expect(icon, `icon ${size}x${size}`).toBeTruthy();
      const url = new URL(icon!.src, href);
      const file = await request.get(url.pathname);
      expect(file.ok(), `${url.pathname} loads`).toBe(true);
      expect(file.headers()['content-type']).toMatch(/^image\/png/);
      expect(pngSize(new Uint8Array(await file.body())), `${url.pathname} is ${size} px`).toEqual([size, size]);
    }
  });

  test('Chrome reports no installability errors (in a normal, non-incognito profile)', async ({}, testInfo) => {
    // Playwright's usual contexts are incognito, where Chrome never offers to install ("in-incognito"),
    // so this test starts its own Chrome with a temporary profile ('' = a fresh temporary folder).
    const { baseURL, channel, headless } = testInfo.project.use;
    const context = await chromium.launchPersistentContext('', { baseURL, channel, headless });
    try {
      const page = context.pages()[0] ?? (await context.newPage());
      watchProblems(page);
      await openSpike(page);
      await page.evaluate(() => navigator.serviceWorker.ready);
      await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
      const cdp = await context.newCDPSession(page);
      const manifest = (await cdp.send('Page.getAppManifest')) as { url: string; errors: unknown[] };
      expect(new URL(manifest.url).pathname).toBe('/spike/manifest.webmanifest');
      expect(manifest.errors).toEqual([]);
      const { installabilityErrors } = (await cdp.send('Page.getInstallabilityErrors')) as {
        installabilityErrors: unknown[];
      };
      expect(installabilityErrors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  test('the HTML as served has no manifest link (spike.js adds it when the page may run)', async ({ page, request }) => {
    const res = await request.get('/spike/', { headers: { accept: 'text/html' } });
    expect(res.ok()).toBe(true);
    const html = await res.text();
    expect(html, 'the spike page').toContain('spike.js');
    expect(html.match(/<link\b[^>]*>/gi) ?? [], 'link elements').not.toContainEqual(expect.stringMatching(/\brel\s*=\s*["']?manifest\b/i));
    await openSpike(page);
    await expect(page.locator(MANIFEST_LINK)).toHaveCount(1);
  });

  test('Chrome reports no-manifest for a blocked page, on every load (in a normal, non-incognito profile)', async ({}, testInfo) => {
    const { baseURL, channel, headless } = testInfo.project.use;
    const context = await chromium.launchPersistentContext('', { baseURL, channel, headless });
    try {
      await noteBeforeLoad(context);
      const page = context.pages()[0] ?? (await context.newPage());
      watchProblems(page);
      const cdp = await context.newCDPSession(page);
      const errorIds: string[][] = [];
      for (let n = 1; n <= 5; n++) {
        // New navigations and reloads (Chrome checks a page again on each)
        if (n % 2 === 1) await openSpike(page);
        else await reloadSpike(page);
        await expect(page.locator('body')).toHaveAttribute('data-blocked', 'yes');
        const { installabilityErrors } = (await cdp.send('Page.getInstallabilityErrors')) as {
          installabilityErrors: Array<{ errorId: string }>;
        };
        errorIds.push(installabilityErrors.map((e) => e.errorId));
      }
      expect(errorIds.filter((ids) => !ids.includes('no-manifest')), `every load: ${JSON.stringify(errorIds)}`).toEqual([]);
      expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
    } finally {
      await context.close();
    }
  });
});

// ---------- The page's own dev server (spike/vite.config.js) ----------

/**
 * Node built-ins, loaded at run time: the project has no Node type definitions (tsconfig `types`: vite/client only),
 * so a static `import … from 'node:…'` would not type-check. Only the members used here are typed.
 */
const nodeBuiltin = (name: string): Promise<unknown> => import(`node:${name}`);

type PathModule = {
  resolve(...parts: string[]): string;
  join(...parts: string[]): string;
  relative(from: string, to: string): string;
  isAbsolute(p: string): boolean;
};
type UrlModule = { fileURLToPath(url: URL | string): string };
type FsModule = { readFileSync(path: string, encoding: 'utf8'): string; existsSync(path: string): boolean };
type Readable = { on(event: 'data', listener: (chunk: { toString(): string }) => void): void };
type Child = {
  pid?: number;
  exitCode: number | null;
  signalCode: string | null;
  stdout: Readable;
  stderr: Readable;
  kill(signal?: string): boolean;
  once(event: 'exit', listener: () => void): void;
  once(event: 'error', listener: (error: Error) => void): void;
};
type ChildProcessModule = {
  spawn(command: string, args: string[], options: { cwd: string; stdio: string[]; windowsHide: boolean }): Child;
};
type Socket = { once(event: 'connect' | 'error', listener: () => void): void; setTimeout(ms: number, listener: () => void): void; destroy(): void };
type NetModule = { connect(options: { host: string; port: number }): Socket };
type ProcessModule = {
  execPath: string;
  once(event: 'exit', listener: () => void): void;
  off(event: 'exit', listener: () => void): void;
};

/** The process object (its EventEmitter methods are not named exports of node:process, only of its default export) */
const nodeProcess = async (): Promise<ProcessModule> => ((await nodeBuiltin('process')) as { default: ProcessModule }).default;

const SPIKE_PORT = 5174;
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** The repository root and the spike folder, as file system paths (this file is tests/e2e/spike.spec.ts) */
async function repoPaths(): Promise<{ root: string; spike: string; config: string }> {
  const { fileURLToPath } = (await nodeBuiltin('url')) as UrlModule;
  return {
    root: fileURLToPath(new URL('../../', import.meta.url)),
    spike: fileURLToPath(new URL('../../spike/', import.meta.url)),
    config: fileURLToPath(new URL('../../spike/vite.config.js', import.meta.url)),
  };
}

/** Whether something accepts connections on localhost:port (IPv4 or IPv6) */
async function portInUse(port: number): Promise<boolean> {
  const net = (await nodeBuiltin('net')) as NetModule;
  const probe = (host: string): Promise<boolean> =>
    new Promise((resolve) => {
      const socket = net.connect({ host, port });
      const done = (result: boolean): void => {
        socket.destroy();
        resolve(result);
      };
      socket.once('connect', () => done(true));
      socket.once('error', () => done(false));
      socket.setTimeout(2000, () => done(false));
    });
  return (await Promise.all(['127.0.0.1', '::1'].map(probe))).some(Boolean);
}

/**
 * Vite's own CLI script, from node_modules/vite/package.json `bin.vite`. It is run with the test's node directly: no
 * npx (npx.cmd on Windows cannot be spawned without a shell) and no shell (a shell in between would outlive a kill),
 * so the server is a single process that `kill()` stops on every platform.
 */
async function viteBin(root: string): Promise<string> {
  const path = (await nodeBuiltin('path')) as PathModule;
  const fs = (await nodeBuiltin('fs')) as FsModule;
  const dir = path.join(root, 'node_modules', 'vite');
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')) as { bin?: string | Record<string, string> };
  const rel = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.vite;
  expect(rel, 'bin.vite in node_modules/vite/package.json').toBeTruthy();
  const bin = path.join(dir, rel!);
  expect(fs.existsSync(bin), `${bin} exists`).toBe(true);
  return bin;
}

/** The server this file started, and the worker-exit hook that stops it if the worker itself goes away first */
let spikeServer: { child: Child; onWorkerExit: () => void } | null = null;

const hasExited = (child: Child): boolean => child.exitCode !== null || child.signalCode !== null;

/** Waits up to ms for the process to exit; true if it has */
async function waitForExit(child: Child, ms: number): Promise<boolean> {
  if (hasExited(child)) return true;
  const exited = new Promise<boolean>((resolve) => child.once('exit', () => resolve(true)));
  return Promise.race([exited, sleep(ms).then(() => hasExited(child))]);
}

/**
 * Stops the server this file started (after each test, also when it failed or timed out): kill(), then a forced kill
 * if it has not exited within 10 s. Throws if it is still running after that, so that a leftover server is reported.
 */
async function stopSpikeServer(): Promise<void> {
  const server = spikeServer;
  spikeServer = null;
  if (!server) return;
  const { child, onWorkerExit } = server;
  try {
    if (!child.pid || hasExited(child)) return;
    child.kill();
    if (await waitForExit(child, 10_000)) return;
    child.kill('SIGKILL');
    if (!(await waitForExit(child, 5_000))) throw new Error(`the spike server (pid ${child.pid}) did not stop`);
  } finally {
    (await nodeProcess()).off('exit', onWorkerExit);
  }
}

/** Vite's own line once it listens (an HTTP probe could instead reach another server that took the port meanwhile) */
const LISTENING = new RegExp(`Local:\\s+http://localhost:${SPIKE_PORT}/spike/`);
/** Without terminal colours */
const plain = (s: string): string => s.replace(/\u001b\[[0-9;]*m/g, '');

test.describe('spike page: its own dev server (spike/vite.config.js)', () => {
  test.afterEach(stopSpikeServer);

  test('the config: root spike/, base /spike/, port 5174 (strict), a cacheDir apart from the main one, no plugins', async () => {
    const paths = await repoPaths();
    const path = (await nodeBuiltin('path')) as PathModule;
    const { pathToFileURL } = (await nodeBuiltin('url')) as { pathToFileURL(p: string): URL };
    const mod = (await import(pathToFileURL(paths.config).href)) as { default?: unknown };
    const exported = typeof mod.default === 'function' ? await mod.default({ command: 'serve', mode: 'development' }) : mod.default;
    const config = exported as {
      root?: string;
      base?: string;
      server?: { port?: number; strictPort?: boolean };
      cacheDir?: string;
      plugins?: unknown[];
    };
    expect(typeof config.root, 'root').toBe('string');
    expect(path.resolve(config.root!), 'root is the spike folder').toBe(path.resolve(paths.spike));
    expect(config.base).toBe('/spike/');
    expect(config.server?.port).toBe(SPIKE_PORT);
    expect(config.server?.strictPort).toBe(true);
    expect(typeof config.cacheDir, 'cacheDir').toBe('string');
    // Vite resolves a relative cacheDir against root
    const cacheDir = path.resolve(path.resolve(config.root!), config.cacheDir!);
    const mainCache = path.resolve(paths.root, 'node_modules', '.vite');
    const inside = (dir: string, parent: string): boolean => {
      const rel = path.relative(parent, dir);
      return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
    };
    expect(inside(cacheDir, mainCache) || inside(mainCache, cacheDir), `cacheDir ${cacheDir} apart from ${mainCache}`).toBe(false);
    expect((config.plugins ?? []).flat(Infinity).filter(Boolean), 'plugins').toEqual([]);
  });

  test('vite --config spike/vite.config.js runs next to the test server and serves the page on 5174, not the main app', async ({ page, context, request }) => {
    test.setTimeout(90_000);
    test.skip(await portInUse(SPIKE_PORT), `port ${SPIKE_PORT} is in use (another server, perhaps a probe of the page): not started`);
    const paths = await repoPaths();
    const cp = (await nodeBuiltin('child_process')) as ChildProcessModule;
    const proc = await nodeProcess();
    const bin = await viteBin(paths.root);
    let output = '';
    // What `npx vite --config spike/vite.config.js` (the page's instructions) runs, in the repository root
    const child = cp.spawn(proc.execPath, [bin, '--config', 'spike/vite.config.js'], {
      cwd: paths.root,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    // Registered at once, so that afterEach stops it whatever fails next; and if the worker exits before afterEach
    // runs, the server does not outlive it
    const onWorkerExit = (): void => {
      child.kill();
    };
    spikeServer = { child, onWorkerExit };
    proc.once('exit', onWorkerExit);
    child.stdout.on('data', (chunk) => (output += chunk.toString()));
    child.stderr.on('data', (chunk) => (output += chunk.toString()));
    // Not started at all (e.g. the script cannot be run): reported instead of an uncaught error in the test worker
    let spawnError: Error | null = null;
    child.once('error', (error) => (spawnError = error));
    const stopped = (): boolean => spawnError !== null || child.exitCode !== null || child.signalCode !== null;
    for (const deadline = Date.now() + 60_000; !LISTENING.test(plain(output)) && !stopped() && Date.now() < deadline; ) {
      await sleep(200);
    }
    if (stopped()) {
      test.skip(/already in use|EADDRINUSE/i.test(output), `port ${SPIKE_PORT} was taken while the server started: ${plain(output)}`);
      throw new Error(`the spike server stopped (${spawnError ?? `exit ${child.exitCode ?? child.signalCode}`}):\n${plain(output)}`);
    }
    expect(plain(output), 'Vite reports it listens on 5174').toMatch(LISTENING);
    // The test's own dev server (the main config, same project) still runs next to it
    expect((await request.get('/spike/', { headers: { accept: 'text/html' } })).ok()).toBe(true);

    await page.goto(`${SPIKE_ORIGIN}/spike/`);
    await expect(page.locator('body[data-ready="yes"]')).toHaveCount(1);
    await expectNotBlocked(page);
    expect(withoutLoadLines(await logLines(page)).map(body)).toEqual(['· 시작: 저장된 폴더 없음']);
    await page.goto('about:blank'); // before the server stops (its client would log the lost connection)

    // Not the main app at / or /spike (the main dev server serves the app there). A page without the error watch:
    // a 404 document may log a console error.
    const other = await context.newPage();
    for (const path of ['/', '/spike']) {
      const res = await request.get(SPIKE_ORIGIN + path, { headers: { accept: 'text/html' }, maxRedirects: 0 });
      const text = await res.text();
      test.info().annotations.push({
        type: `5174 ${path}`,
        description: `${res.status()} ${res.headers().location ?? ''} ${JSON.stringify(text.slice(0, 200))}`,
      });
      expect(text, `${path}: not the main app's HTML`).not.toContain('/src/main.tsx');
      await other.goto(SPIKE_ORIGIN + path);
      await other.waitForLoadState('load');
      await other.waitForTimeout(500);
      await expect(other.locator('#editor'), `${path}: no editor`).toHaveCount(0);
      expect(await other.evaluate(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex)), `${path}: no app`).toBe(false);
    }
    await other.close();

    // Stopped here on a pass (afterEach stops it after a failure or a timeout)
    await stopSpikeServer();
    expect(hasExited(child), 'the spike server has exited').toBe(true);
  });
});

// ---------- The main app ----------

test.describe('spike page: the main app is unaffected', () => {
  test('no service worker controls / after the spike page registered its own', async ({ page }) => {
    await openSpike(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.goto('/');
    await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
    const state = await page.evaluate(async () => ({
      controlled: navigator.serviceWorker.controller !== null,
      forRoot: (await navigator.serviceWorker.getRegistration('/'))?.scope ?? null,
      scopes: (await navigator.serviceWorker.getRegistrations()).map((r) => new URL(r.scope).pathname),
    }));
    expect(state).toEqual({ controlled: false, forRoot: null, scopes: ['/spike/'] });
    // Still not controlled after a reload (a claimed client would show it here)
    await page.reload();
    await page.waitForFunction(() => Boolean((window as unknown as { __simplelatex?: unknown }).__simplelatex));
    expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(false);
  });
});
