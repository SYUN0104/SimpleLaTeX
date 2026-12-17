// Throwaway page for phase L0 of the local-files plan (deleted in L2). It measures how the File System Access API behaves
// in the user's own Chrome: permission after a browser restart (tab and installed app), move(), removeEntry(), createWritable().
// It only works inside a subfolder it creates itself ("SimpleLaTeX-시험-<time>"); the chosen folder's own files are never touched.
// `?opfs` uses the origin private file system instead of the folder picker (automated check in tests/e2e/spike.spec.ts).
// It must not run on the origin that holds the user's notes (http://localhost:5173): uninstalling the test app with
// "also delete app data" clears all site data of its origin. The user serves it on its own with
// `npx vite --config spike/vite.config.js` (http://localhost:5174/spike/; it runs next to `npm run dev`), and the page
// refuses to work where it finds a note in localStorage (now or later) or on port 5173 outside automation (`block`).
// The main dev server still serves it at /spike/ (the e2e tests use that with `?opfs`).

const opfs = new URLSearchParams(location.search).has('opfs');
/** Not a constant: Chrome moves an open tab into the app window on install without reloading the page */
const standalone = matchMedia('(display-mode: standalone)');
const where = () => (standalone.matches ? '설치된 앱' : '탭');
const LOG_KEY = 'simplelatex-spike:log';
const LOADS_KEY = 'simplelatex-spike:loads';
const EXTERNAL_KEY = 'simplelatex-spike:external';
const HANDLE_KEY = opfs ? 'work-opfs' : 'work';
const DB_NAME = 'simplelatex-spike';
const STORE = 'handles';
const PREFIX = 'SimpleLaTeX-시험-';
/**
 * Prefix of the notes app's note keys in localStorage (`simplelatex:note:<id>`). Only notes are at risk: the app's other
 * keys (`simplelatex:session`, …) do not block, nor do the page's own `simplelatex-spike:` keys.
 */
const NOTE_PREFIX = 'simplelatex:note:';
/** The notes' own dev origin is http://localhost:<this port> (vite.config.ts) */
const NOTES_PORT = '5173';
/** Why the page refuses to run (the ✘ 시작 line) */
const HAS_NOTES = '이 주소에 SimpleLaTeX 노트가 있어 시험하지 않습니다';
const ON_NOTES_PORT = `노트가 쓰는 주소(${NOTES_PORT})라서 시험하지 않습니다`;
/** The buttons that touch files; disabled while blocked */
const FILE_BUTTONS = ['pick', 'run', 'external', 'reconnect', 'clean'];

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');
const stamp = (d = new Date()) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
const iso = (ms) => new Date(ms).toISOString();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const errText = (e) => (e && e.name ? `${e.name}: ${e.message}` : String(e));
const show = (s) => JSON.stringify(s);

// ---------- localStorage, tolerating errors ----------
// Even reading `localStorage` throws (SecurityError) where the browser blocks site storage. The start-up must still end
// blocked and ready then (see `hasNotes`), so no storage access may stop the script.

/** localStorage, or null if it cannot be used */
function storage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getItem(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Whether the value was stored */
function setItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function removeItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing stored to remove
  }
}

// ---------- Log (kept in localStorage so that it survives a browser restart) ----------

/** The log of this load alone, once localStorage could not take a line */
let memoryLog = null;

function readLog() {
  if (memoryLog) return memoryLog;
  try {
    return JSON.parse(getItem(LOG_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function render() {
  $('log').textContent = readLog().join('\n');
}

function log(line) {
  const d = new Date();
  const lines = readLog();
  lines.push(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} [${where()}${opfs ? ', OPFS' : ''}] ${line}`);
  if (!memoryLog && !setItem(LOG_KEY, JSON.stringify(lines))) memoryLog = lines;
  render();
}

const ok = (id, text) => log(`✔ ${id}: ${text}`);
const fail = (id, text) => log(`✘ ${id}: ${text}`);
const info = (id, text) => log(`· ${id}: ${text}`);
const check = (cond, id, text) => (cond ? ok : fail)(id, text);

// ---------- IndexedDB: only the handle of the test folder is stored ----------

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbRun(mode, fn) {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

const dbGet = (key) => dbRun('readonly', (s) => s.get(key));
const dbSet = (key, value) => dbRun('readwrite', (s) => s.put(value, key));
const dbDelete = (key) => dbRun('readwrite', (s) => s.delete(key));

// ---------- File helpers ----------

/** The test folder (always a subfolder this page created) and, for this visit only, the folder it was created in */
let work = null;
let parent = null;
/** File object of 외부 편집.md taken before the external edit (is it still readable afterwards?) */
let fileBeforeEdit = null;

async function names(dir) {
  const out = [];
  for await (const [name, handle] of dir.entries()) out.push(handle.kind === 'directory' ? `${name}/` : name);
  return out.sort();
}

/**
 * Whether `dir` already has an entry called `name`. getDirectoryHandle() without `create` only reads: per the WHATWG
 * File System spec it rejects with NotFoundError when there is no such entry and TypeMismatchError when it is a file.
 * Any other error (no permission, the folder itself is gone) is thrown.
 */
async function exists(dir, name) {
  try {
    await dir.getDirectoryHandle(name);
    return true;
  } catch (e) {
    if (e?.name === 'NotFoundError') return false;
    if (e?.name === 'TypeMismatchError') return true;
    throw e;
  }
}

/** Only folders this page created itself are ever written, listed with a click or removed */
const ours = (handle) => handle.name.startsWith(PREFIX);
const refuse = (id, handle, verb = '쓰지') => fail(id, `"${handle.name}"는 이 페이지가 만든 폴더가 아니라서 ${verb} 않습니다`);

async function writeText(fileHandle, text) {
  const w = await fileHandle.createWritable();
  await w.write(text);
  await w.close();
}

const readText = async (fileHandle) => (await fileHandle.getFile()).text();

async function newFile(name, text) {
  const fh = await work.getFileHandle(name, { create: true });
  await writeText(fh, text);
  return fh;
}

// ---------- Environment ----------

async function environment() {
  const parts = [navigator.userAgent];
  try {
    const hi = await navigator.userAgentData?.getHighEntropyValues(['fullVersionList', 'platform', 'platformVersion']);
    if (hi) {
      const chrome = hi.fullVersionList?.find((b) => /Chrome|Chromium|Edge/.test(b.brand));
      parts.push(`${chrome ? `${chrome.brand} ${chrome.version}` : ''} ${hi.platform} ${hi.platformVersion}`.trim());
    }
  } catch {
    // Not available
  }
  const proto = (name) => typeof globalThis[name]?.prototype;
  parts.push(
    `보안 컨텍스트 ${isSecureContext}`,
    `display-mode ${standalone.matches ? 'standalone' : 'browser'}`,
    `showDirectoryPicker ${'showDirectoryPicker' in window}`,
    `launchQueue ${'launchQueue' in window}`,
    `FileSystemHandle.move ${typeof globalThis.FileSystemHandle?.prototype.move}`,
    `FileSystemFileHandle.move ${typeof globalThis.FileSystemFileHandle?.prototype.move}`,
    `FileSystemHandle.remove ${typeof globalThis.FileSystemHandle?.prototype.remove}`,
    `FileSystemObserver ${proto('FileSystemObserver')}`,
  );
  return parts.join(' | ');
}

// ---------- Tests ----------

const SAMPLE = String.raw`역학 3번 풀이
운동 에너지는 $\frac{1}{2}mv^2$ 이다.

$$\begin{aligned} F &= ma \\ &= 10\,\mathrm{N} \end{aligned}$$
`;

const TESTS = [
  [
    '쓰기·되읽기',
    async (id) => {
      const fh = await work.getFileHandle('쓰기 시험.md', { create: true });
      const w = await fh.createWritable();
      await w.write(SAMPLE);
      const during = await names(work);
      await w.close();
      const after = await names(work);
      const file = await fh.getFile();
      const back = await file.text();
      check(back === SAMPLE, id, `되읽은 내용 ${back === SAMPLE ? '같음' : `다름 ${show(back)}`}, 크기 ${file.size}B, type ${show(file.type)}`);
      info(id, `쓰는 동안 목록 [${during.join(', ')}] / close() 뒤 목록 [${after.join(', ')}]`);
    },
  ],
  [
    '쓰기 중단',
    async (id) => {
      const fh = await newFile('중단 시험.md', 'v1\n');
      const w = await fh.createWritable();
      await w.write('v2: 이 내용은 남으면 안 됩니다\n');
      await w.abort();
      const back = await readText(fh);
      check(back === 'v1\n', id, `abort() 뒤 내용 ${show(back)} (v1이 남아야 함)`);
      info(id, `목록 [${(await names(work)).join(', ')}]`);
    },
  ],
  [
    'lastModified',
    async (id) => {
      const fh = await newFile('시간 시험.md', 'a\n');
      const first = await fh.getFile();
      await sleep(1500);
      await writeText(fh, 'b\n');
      const second = await fh.getFile();
      check(
        second.lastModified > first.lastModified,
        id,
        `다시 쓰기 전 ${iso(first.lastModified)}, 뒤 ${iso(second.lastModified)} (차이 ${second.lastModified - first.lastModified} ms)`,
      );
      await sleep(300);
      const third = await fh.getFile();
      info(id, `읽기만 한 뒤 lastModified ${third.lastModified === second.lastModified ? '그대로' : '바뀜'}`);
      try {
        await first.text();
        info(id, '다시 쓰기 전에 받은 File 객체: 여전히 읽힘');
      } catch (e) {
        info(id, `다시 쓰기 전에 받은 File 객체: ${errText(e)}`);
      }
    },
  ],
  [
    '같은 이름 create:true',
    async (id) => {
      const fh = await newFile('기존 파일.md', '원래 내용\n');
      const again = await work.getFileHandle('기존 파일.md', { create: true });
      const back = await readText(again);
      check(
        back === '원래 내용\n',
        id,
        `같은 이름을 create: true로 다시 열면 내용 ${back === '원래 내용\n' ? '그대로(오류 없이 기존 파일이 열림)' : `바뀜 ${show(back)}`}, isSameEntry ${await fh.isSameEntry(again)}`,
      );
    },
  ],
  [
    'move() 이름 바꾸기',
    async (id) => {
      const fh = await newFile('이름 전.md', '이름 시험\n');
      if (typeof fh.move !== 'function') {
        fail(id, 'move()가 없습니다: 이름 바꾸기는 새 이름으로 쓰고 옛 파일을 지우는 방식이 필요합니다');
        return;
      }
      await fh.move('이름 후.md');
      const list = await names(work);
      let viaHandle;
      try {
        viaHandle = show(await readText(fh));
      } catch (e) {
        viaHandle = errText(e);
      }
      const moved = !list.includes('이름 전.md') && list.includes('이름 후.md');
      const content = await readText(await work.getFileHandle('이름 후.md'));
      check(moved && content === '이름 시험\n', id, `목록 [${list.join(', ')}], 옛 핸들 이름 ${show(fh.name)}, 옛 핸들로 읽기 ${viaHandle}`);
    },
  ],
  [
    'move() 같은 이름이 있을 때',
    async (id) => {
      const a = await newFile('충돌 A.md', 'A\n');
      await newFile('충돌 B.md', 'B\n');
      if (typeof a.move !== 'function') {
        info(id, 'move() 없음');
        return;
      }
      let result;
      try {
        await a.move('충돌 B.md');
        result = '오류 없음';
      } catch (e) {
        result = errText(e);
      }
      const b = await readText(await work.getFileHandle('충돌 B.md'));
      const list = await names(work);
      // Not a pass/fail of the app: it tells L2 whether move() can overwrite another file
      info(id, `A를 B 이름으로 move(): ${result}; B의 내용 ${show(b)} (${b === 'A\n' ? 'B를 덮어씀' : 'B 그대로'}); 목록 [${list.join(', ')}]`);
    },
  ],
  [
    'move() 대소문자만',
    async (id) => {
      const fh = await newFile('Case 시험.md', 'case\n');
      if (typeof fh.move !== 'function') {
        info(id, 'move() 없음');
        return;
      }
      let result;
      try {
        await fh.move('case 시험.md');
        result = '오류 없음';
      } catch (e) {
        result = errText(e);
      }
      const list = (await names(work)).filter((n) => n.toLowerCase() === 'case 시험.md');
      check(list.length === 1 && list[0] === 'case 시험.md', id, `move(): ${result}; 목록에 보이는 이름 [${list.join(', ')}]`);
    },
  ],
  [
    'move() 하위 폴더로',
    async (id) => {
      const trash = await work.getDirectoryHandle('.휴지통', { create: true });
      const fh = await newFile('지울 노트.md', '휴지통 시험\n');
      if (typeof fh.move !== 'function') {
        info(id, 'move() 없음: 휴지통으로 옮기기는 복사한 뒤 지우는 방식이 필요합니다');
        return;
      }
      await fh.move(trash);
      const inWork = (await names(work)).includes('지울 노트.md');
      const inTrash = await names(trash);
      const content = inTrash.includes('지울 노트.md') ? await readText(await trash.getFileHandle('지울 노트.md')) : '';
      check(!inWork && content === '휴지통 시험\n', id, `시험 폴더에 ${inWork ? '남음' : '없음'}, .휴지통 [${inTrash.join(', ')}]`);
    },
  ],
  [
    'removeEntry()',
    async (id) => {
      const fh = await newFile('삭제 시험.md', 'x\n');
      await work.removeEntry('삭제 시험.md');
      const gone = !(await names(work)).includes('삭제 시험.md');
      let missing;
      try {
        await work.removeEntry('없는 파일.md');
        missing = '오류 없음';
      } catch (e) {
        missing = errText(e);
      }
      let oldHandle;
      try {
        await fh.getFile();
        oldHandle = '읽힘';
      } catch (e) {
        oldHandle = errText(e);
      }
      check(gone, id, `지운 뒤 목록에 ${gone ? '없음' : '남음'}; 없는 이름 지우기: ${missing}; 지운 파일의 옛 핸들: ${oldHandle}`);
    },
  ],
  [
    '파일 이름 문자',
    async (id) => {
      const results = [];
      for (const name of ['a:b.md', 'a*b.md', 'a?b.md', 'a"b.md', 'a<b.md', 'a>b.md', 'a|b.md', 'a/b.md', '끝 점.', '끝 공백 ', '.숨김.md']) {
        try {
          await work.getFileHandle(name, { create: true });
          results.push(`${show(name)} 만들어짐`);
          await work.removeEntry(name).catch(() => {});
        } catch (e) {
          results.push(`${show(name)} ${e.name}`);
        }
      }
      info(id, results.join('; '));
    },
  ],
  [
    '한글 이름 정규화',
    async (id) => {
      const nfd = '\u1100\u1161 NFD 시험.md'; // 가 written as two jamo
      const nfc = nfd.normalize('NFC');
      await newFile(nfd, 'n\n');
      let found;
      try {
        await work.getFileHandle(nfc);
        found = '찾음';
      } catch (e) {
        found = errText(e);
      }
      const listed = (await names(work)).find((n) => n.normalize('NFC') === nfc);
      const form = listed === nfd ? 'NFD 그대로' : listed === nfc ? 'NFC로 바뀜' : show(listed);
      info(id, `NFD로 만든 이름을 NFC 이름으로 열기: ${found}; 목록의 이름: ${form}`);
    },
  ],
  [
    '외부 편집 준비',
    async (id) => {
      const fh = await newFile('외부 편집.md', '메모장으로 이 줄을 고치고 저장하세요.\n');
      fileBeforeEdit = await fh.getFile();
      const { lastModified, size } = fileBeforeEdit;
      localStorage.setItem(EXTERNAL_KEY, JSON.stringify({ lastModified, size, text: await fileBeforeEdit.text() }));
      ok(id, `"외부 편집.md"를 만들었습니다 (lastModified ${iso(lastModified)}, ${size}B)`);
    },
  ],
];

// ---------- Buttons ----------

async function pick() {
  try {
    let root;
    if (opfs) {
      root = await navigator.storage.getDirectory();
    } else {
      if (!('showDirectoryPicker' in window)) {
        fail('폴더 선택', 'showDirectoryPicker가 없습니다 (데스크톱 Chrome이 필요합니다)');
        return;
      }
      root = await window.showDirectoryPicker({ id: 'simplelatex-spike', mode: 'readwrite' });
    }
    const name = PREFIX + stamp();
    // Never reuse an existing folder (a second click within the same second, or a folder left from an earlier run)
    if (await exists(root, name)) {
      fail('폴더 선택', `"${name}"가 이미 있어 쓰지 않습니다. 1초 뒤 다시 누르세요`);
      return;
    }
    work = await root.getDirectoryHandle(name, { create: true });
    parent = root;
    await dbSet(HANDLE_KEY, work);
    ok('폴더 선택', `"${root.name || '(루트)'}" 안에 "${name}"를 만들었습니다. 권한(readwrite): ${await work.queryPermission({ mode: 'readwrite' })}`);
  } catch (e) {
    fail('폴더 선택', errText(e));
  }
}

async function runAll() {
  const id = '모두 실행';
  if (!work) {
    fail(id, '먼저 폴더 선택을 누르세요');
    return;
  }
  if (!ours(work)) {
    refuse(id, work);
    return;
  }
  // A second run in the same folder would mix its results with the leftovers of the first one
  try {
    if ((await names(work)).length > 0) {
      fail(id, '시험 폴더가 비어 있지 않습니다. 폴더 선택으로 새 시험 폴더를 만드세요');
      return;
    }
  } catch (e) {
    fail(id, errText(e));
    return;
  }
  info('환경', await environment());
  for (const [id, fn] of TESTS) {
    try {
      await fn(id);
    } catch (e) {
      fail(id, `예외 ${errText(e)}`);
    }
  }
  info('끝', `시험 폴더 목록 [${(await names(work)).join(', ')}]`);
}

async function external() {
  const id = '외부 변경';
  try {
    if (work && !ours(work)) {
      refuse(id, work);
      return;
    }
    const saved = JSON.parse(localStorage.getItem(EXTERNAL_KEY) ?? 'null');
    if (!work || !saved) {
      fail(id, '먼저 폴더 선택과 모두 실행을 하세요');
      return;
    }
    const file = await (await work.getFileHandle('외부 편집.md')).getFile();
    const bytes = new Uint8Array(await file.arrayBuffer());
    const text = await file.text();
    const changed = file.lastModified !== saved.lastModified || file.size !== saved.size;
    check(changed, id, `lastModified ${iso(saved.lastModified)} → ${iso(file.lastModified)}, 크기 ${saved.size} → ${file.size}B, 내용 ${text === saved.text ? '같음' : '바뀜'}`);
    let utf8;
    try {
      new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      utf8 = 'UTF-8로 읽힘';
    } catch (e) {
      utf8 = `UTF-8이 아님 (${e.name})`;
    }
    const bom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
    info(id, `${utf8}, BOM ${bom ? '있음' : '없음'}, 줄바꿈 ${text.includes('\r\n') ? 'CRLF' : 'LF'}`);
    if (fileBeforeEdit) {
      try {
        await fileBeforeEdit.text();
        info(id, '고치기 전에 받은 File 객체: 여전히 읽힘');
      } catch (e) {
        info(id, `고치기 전에 받은 File 객체: ${errText(e)}`);
      }
    }
  } catch (e) {
    fail(id, errText(e));
  }
}

async function reconnect() {
  const id = '다시 연결';
  try {
    const handle = work ?? (await dbGet(HANDLE_KEY));
    if (!handle) {
      fail(id, '저장된 폴더가 없습니다. 폴더 선택부터 하세요');
      return;
    }
    if (!ours(handle)) {
      refuse(id, handle);
      return;
    }
    const state = await handle.requestPermission({ mode: 'readwrite' });
    check(state === 'granted', id, `클릭으로 requestPermission: ${state}`);
    if (state !== 'granted') return;
    work = handle;
    ok(id, `목록 [${(await names(handle)).join(', ')}]`);
  } catch (e) {
    fail(id, errText(e));
  }
}

/** On every load: is the stored folder usable without a click? (the point of the restart check) */
async function checkStoredFolder() {
  const id = '시작';
  let handle;
  try {
    handle = await dbGet(HANDLE_KEY);
  } catch (e) {
    fail(id, `IndexedDB: ${errText(e)}`);
    return;
  }
  if (!handle) {
    info(id, '저장된 폴더 없음');
    return;
  }
  work = handle;
  let state;
  try {
    state = await handle.queryPermission({ mode: 'readwrite' });
  } catch (e) {
    state = errText(e);
  }
  info(id, `저장된 폴더 "${handle.name}", 클릭 없이 queryPermission: ${state}`);
  if (state !== 'granted') {
    try {
      info(id, `클릭 없이 requestPermission: ${await handle.requestPermission({ mode: 'readwrite' })}`);
    } catch (e) {
      info(id, `클릭 없이 requestPermission: ${errText(e)}`);
    }
  }
  try {
    ok(id, `클릭 없이 목록 읽기 [${(await names(handle)).join(', ')}]`);
  } catch (e) {
    info(id, `클릭 없이 목록 읽기 안 됨: ${errText(e)}`);
  }
}

async function clean() {
  const id = '정리';
  try {
    const handle = work ?? (await dbGet(HANDLE_KEY));
    if (!handle) {
      info(id, '지울 시험 폴더가 없습니다');
      return;
    }
    if (!ours(handle)) {
      refuse(id, handle, '지우지');
      return;
    }
    if (!opfs && !window.confirm(`시험 폴더 "${handle.name}"와 그 안의 파일을 모두 지울까요?`)) return;
    if (parent) await parent.removeEntry(handle.name, { recursive: true });
    else if (typeof handle.remove === 'function') await handle.remove({ recursive: true });
    else {
      fail(id, '이 브라우저에서는 지울 수 없습니다. 탐색기에서 시험 폴더를 지우세요');
      return;
    }
    await dbDelete(HANDLE_KEY);
    work = null;
    parent = null;
    ok(id, `"${handle.name}"를 지웠습니다`);
  } catch (e) {
    fail(id, errText(e));
  }
}

async function copyLog() {
  const button = $('copy');
  try {
    await navigator.clipboard.writeText($('log').textContent);
    button.textContent = '복사했습니다';
  } catch (e) {
    button.textContent = `복사 실패: ${e.name}`;
  }
  setTimeout(() => (button.textContent = '결과 복사'), 1500);
}

/** Empties the log; the load counter starts again at 1 with it */
function clearLog() {
  removeItem(LOG_KEY);
  removeItem(LOADS_KEY);
  if (memoryLog) memoryLog = [];
  render();
}

/** The user's own note, e.g. which buttons Chrome's permission prompt offered and which one they chose */
function addMemo() {
  const input = $('memo');
  const text = input.value.trim();
  if (!text) return;
  info('메모', text);
  input.value = '';
}

// ---------- Start ----------

/** Whether this origin holds a note. If localStorage cannot be read, notes cannot be ruled out: yes. */
function hasNotes() {
  try {
    for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i)?.startsWith(NOTE_PREFIX)) return true;
    return false;
  } catch {
    return true;
  }
}

/**
 * Why the page must not run here, or null. On the notes' own port even before the first note is saved; except under
 * automation (`navigator.webdriver`), because the full e2e run serves the app and this page on that port.
 */
function blockReason() {
  if (hasNotes()) return HAS_NOTES;
  if (location.port === NOTES_PORT && navigator.webdriver !== true) return ON_NOTES_PORT;
  return null;
}

let blocked = false;

/**
 * Stops the page from touching files or being offered for install; only the log, 결과 복사, 기록 지우기 and the memo
 * keep working. Called on start-up and when another tab of this origin saves a note; logs its line only once.
 */
function block(reason) {
  if (blocked) return;
  blocked = true;
  document.body.dataset.blocked = 'yes';
  $('blocked').hidden = false;
  for (const id of FILE_BUTTONS) $(id).disabled = true;
  document.querySelector('link[rel="manifest"]')?.remove();
  fail('시작', reason);
}

/**
 * Makes the page installable: the manifest link (not in the static HTML, since Chrome may read it there before a
 * script could remove it from a blocked page) and a service worker with a fetch handler (scope: /spike/ only).
 */
function offerInstall() {
  const link = document.createElement('link');
  link.rel = 'manifest';
  link.setAttribute('href', './manifest.webmanifest');
  document.head.append(link);
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((e) => info('설치', `서비스 워커 등록 실패: ${errText(e)}`));
  }
}

/** One line per load, so that the log shows every restart and reload, including ones Chrome did by itself */
function logLoad() {
  const n = (Number(getItem(LOADS_KEY)) || 0) + 1;
  setItem(LOADS_KEY, String(n));
  info(`불러옴 #${n}`, performance.getEntriesByType('navigation')[0]?.type ?? '알 수 없음');
}

function showWhere() {
  $('where').textContent = `${where()}${opfs ? ' (OPFS 자동 시험 모드)' : ''}`;
}

document.body.dataset.blocked = 'no';
document.body.dataset.ready = 'loading';
showWhere();
$('pick').addEventListener('click', pick);
$('run').addEventListener('click', runAll);
$('external').addEventListener('click', external);
$('reconnect').addEventListener('click', reconnect);
$('copy').addEventListener('click', copyLog);
$('clean').addEventListener('click', clean);
$('clear').addEventListener('click', clearLog);
$('addMemo').addEventListener('click', addMemo);
$('memo').addEventListener('keydown', (e) => {
  // Not the Enter that only ends an IME composition (a Korean syllable still being typed)
  if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) addMemo();
});
// Installing from an open tab moves that tab into the app window without a reload
standalone.addEventListener('change', () => {
  showWhere();
  info('실행 위치', where());
});
// A note saved later in another tab of this origin (the storage event only reaches the other documents). Without a
// usable localStorage here, a note cannot be ruled out: block as well.
window.addEventListener('storage', (e) => {
  if (!e.key?.startsWith(NOTE_PREFIX) || e.newValue === null) return;
  const local = storage();
  if (local === null || e.storageArea === local) block(HAS_NOTES);
});
// Decided before anything else touches storage; the 불러옴 line still comes first in the log
const reason = blockReason();
render();
logLoad();
if (reason) {
  block(reason);
  document.body.dataset.ready = 'yes';
} else {
  offerInstall();
  checkStoredFolder().finally(() => (document.body.dataset.ready = 'yes'));
}
