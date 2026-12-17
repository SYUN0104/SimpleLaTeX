# Plan: notes as local files, app as an installed PWA

> In a cloud session, `cloud-session.md` (same folder) overrides the branch, push, commit and review-stop rules and the browser-pane steps in this file.

Status: **plan approved; D1–D6 confirmed as recommended by the user (2026-12-05)**. Nothing is implemented yet. §4 and §6 were adapted on 2026-12-16 so that a cloud session can do the work.

## 1. Goal

Use SimpleLaTeX like Notepad:

- It opens from a desktop / Start menu / taskbar icon in its own window. There is no dev server to start or stop and no console window.
- Every note is an ordinary file in a folder on the disk (for example `문서\SimpleLaTeX\역학 3번.md`). The files can be opened, backed up, synced (OneDrive, Git) or edited with any other program.
- Browser site data no longer holds note contents. Clearing site data or reinstalling the app loses no notes.

Out of scope: cloud sync, collaboration, mobile, a custom window frame (spec §3.9 stays).

## 2. Current state (what changes)

- Notes are Tiptap JSON in `localStorage` (`simplelatex:note:<id>`, spec §8). `src/state/storage.ts` is the only `localStorage` wrapper; `notes.ts`, `session.ts`, `workspace.ts` sit on top.
- Copy and `Ctrl+S` export already write `$...$` text (`serialize/toLatex.ts`), but nothing parses that text back into a document. Paste of plain text inserts it as text; only the internal JSON clipboard format restores math.
- The app is only reachable through `npm run dev` at `localhost:5173`.

## 3. Approach

### 3.1 Platform: installed PWA + File System Access API (D1)

| | PWA + File System Access (recommended) | Tauri / Electron desktop app |
|---|---|---|
| Install | Chrome "Install app" once; icon, own window | Build an `.exe` installer |
| File access | `showDirectoryPicker()`, handle kept in IndexedDB | Native file system |
| Runs on | Chrome / Edge (the app already targets Chrome) | Its own WebView (WebView2 / Chromium) |
| Updates | Automatic after each push to `main` | Rebuild and reinstall |
| Extra work | Manifest, service worker, Pages deploy | Rust toolchain (Tauri) or ~150 MB bundle (Electron), IME re-check |

Facts checked against the official docs (2026-12-05):
- File System Access needs a secure context (`https` or `localhost`), so a `file://` copy cannot use it. The app has to be served from `https`: GitHub Pages of the public repository.
- Persistent permissions (Chrome 122+): "Installed apps will automatically persist permissions once the user grants access." In a normal tab, a stored handle's `requestPermission()` shows a prompt with "Allow on every visit". Source: developer.chrome.com/blog/persistent-permissions-for-the-file-system-access-api
- File Handling (`file_handlers` in the manifest + `launchQueue`, Chrome 102+, desktop only) lets the installed app open `.md` files by double-click / "Open with". Source: developer.chrome.com/docs/capabilities/web-apis/file-handling
- Still to verify in the spike (L0): whether `requestPermission()` on launch needs a user gesture in the installed app; `FileSystemFileHandle.move()` (rename) on user-visible files; `removeEntry()` behavior.

### 3.2 Storage model: one notes folder (D2)

- On first launch the app asks once for a notes folder (a single button; the picker needs a click). The folder handle is stored in IndexedDB.
- Each note is one file in that folder. Tabs, autosave, `Ctrl+O` and rename keep working as now, but on files:
  - autosave (0.5 s after typing, on tab switch, on blur) writes the file;
  - `Ctrl+O` lists the `.md` files in the folder (most recently modified first);
  - `F2` renames the file;
  - `노트 삭제` removes the file (D5).
- Alternative (not recommended for now): Notepad-style "any file anywhere", with Save As dialogs and untitled tabs. More dialogs, more states, and it breaks the current "no save button" model.

### 3.3 File format: Markdown + LaTeX, one line per paragraph (D3)

```
역학 3번 풀이
운동 에너지는 $\frac{1}{2}mv^2$ 이다.

$$\begin{aligned} F &= ma \\ &= 10\,\mathrm{N} \end{aligned}$$
```

- One paragraph = one line (as in Notepad: each `Enter` is one line break). Empty paragraphs are kept as empty lines. Block math is `$$...$$` on a line of its own. `$` in text is `\$` (same escape rules as spec §3.4).
- UTF-8, `\n` line endings on write; `\r\n` accepted on read. The file ends with one line break.
- Math is written as **normalized** LaTeX (`normalize.ts`), so the files render in Obsidian, VS Code and so on. Reading back relies on MathLive accepting standard LaTeX; the spike checks this for every inline shortcut in `shortcutCatalog.ts`.
- A new parser `serialize/fromText.ts` (pure function) turns the text back into Tiptap JSON. Round trip `doc → text → doc` must be stable after one normalization pass (Vitest property: `toText(fromText(toText(d))) === toText(d)`).
- Files that are not in this exact shape (hand-written Markdown, `\(...\)`, unclosed `$`) still open: unparsable parts stay plain text. Nothing is lost on save except what the editor cannot represent (Markdown formatting is kept as literal characters).
- `Ctrl+C` / `Ctrl+Shift+C` output is unchanged (blank line between paragraphs, spec §3.4).

Alternatives: blank-line-separated Markdown (identical to today's export, but empty lines cannot be represented), or JSON (lossless but unreadable outside the app).

### 3.4 File names and titles (D4)

- Tab title = file name without `.md`.
- A new note stays a draft (not written to disk) until it has content, as today (`isDisposable`). On its first save the file name comes from the auto title (first line, 40 chars, `safeFileName`). After that the name is fixed; only `F2` changes it. (Today's auto title keeps changing while you type the first line; renaming the file on every keystroke would be fragile and would confuse sync tools.)
- Name collisions get ` (2)`, ` (3)` as in Windows.
- Spec §3.5 "auto title until renamed" changes accordingly.

### 3.5 Delete (D5)

`removeEntry()` deletes permanently; it does not use the Recycle Bin. Recommended: move the file into a `.휴지통` subfolder of the notes folder instead (recoverable in Explorer). Alternative: permanent delete after the existing confirm dialog.

### 3.6 `Ctrl+S` (D6)

With autosave writing the real file, today's "download a `.md` copy" duplicates it. Recommended: `Ctrl+S` = save now (flush, status bar `저장됨`), like Notepad; `파일로 내보내기` stays in the File menu without a shortcut. Alternative: keep `Ctrl+S` as export.

### 3.7 What stays in the browser

- IndexedDB: the folder handle only.
- `localStorage`: the session (open tabs by file name, active tab, zoom, theme, panel and status bar state).
- A small recovery cache: if a file write fails (permission revoked, folder moved, disk full), the unsaved document is kept in `localStorage` and the status bar shows `저장 실패`; it is written to the file on the next successful save and then cleared. This is the only note content the browser holds, and only while saving fails.

### 3.8 Edits from outside the app

On window focus and tab switch, compare the file's `lastModified` with the last read/write:
- changed outside and no unsaved edits in the app → reload it silently;
- changed outside and the app also has unsaved edits → confirm dialog: keep the app's version or load the file's.
Files added or deleted in the folder appear / disappear in `Ctrl+O`. An open tab whose file was deleted outside becomes a draft again (saved under its name on the next edit).

### 3.9 Migration

When a notes folder is chosen and old `simplelatex:note:*` entries exist in `localStorage` (only at the same address, so in practice: run once at `localhost:5173`, or import a backup file), offer once to write them all as files. The old entries stay (§3.11, rule 1). The backup export/import in settings keeps working and becomes "write/read all notes in the folder".

### 3.10 UI changes (kept minimal, spec §2)

- First launch / folder not connected: the editor area shows one line and one button: `노트를 저장할 폴더를 선택하세요` + `폴더 선택`.
- Permission lost at launch (if L0 shows a gesture is needed): a thin bar above the editor `노트 폴더에 다시 연결` with one button.
- Settings popover: one new item `노트 폴더: <폴더 이름> 바꾸기…`.
- No other UI.

### 3.11 Rules that keep notes safe (added 2026-12-16 after a review)

These take precedence over §3.1 – §3.10. Each one gets a test.

1. **Migration copies, it never deletes.** A note counts as migrated only when its file was read back, `toText(fromText(fileText)) === toText(doc)`, and no text or math node was dropped. Migrated ids go to `simplelatex:migrated`. Every `simplelatex:note:*` entry stays, unreadable ones and `:broken` included. Removing them is a separate step after the release, on the user's OK. The offer comes back at each launch while notes remain that are not migrated.
2. **An empty file is still the user's file.** Today `workspace.ts` removes "disposable" (empty, untitled) notes at startup, on tab switch, on close and on retry. With files, only a draft that has no file yet is disposable. Once a file exists, only `노트 삭제` removes it. No cleanup at startup.
3. **Check before every write.** Compare `lastModified` and size with the last read or write. If they differ, do not write: keep the app's text in the recovery cache and run the conflict dialog (§3.8). The version not chosen is saved as `<이름> (2).md`, never discarded.
4. **Never write to a file that could not be read.** Decode with `new TextDecoder('utf-8', { fatal: true })`. If decoding or the schema check fails (a CP949 file, for example), do not open it for editing; show the notice `읽을 수 없는 파일입니다`.
5. **Recovery cache.** Write it synchronously before each file write starts, and on `pagehide` / `hidden` for edits still waiting for autosave: document JSON, folder, file name, `lastModified` of the version it is based on. Clear it only after `close()` succeeded for that same content. At launch, reopen each entry as an unsaved tab; if the file changed since, run the conflict dialog. A tab whose file disappeared stays in the cache until it is saved or deleted. This replaces "only while saving fails" in §3.7.
6. **Renaming.** Compare names case-insensitively and NFC-normalised, as Windows does. Remove a file only after its other copy was read back. Without `move()`, a change of case only (`Note` → `note`) goes through a temporary name, because old and new are the same file. Make the test store case-insensitive.
7. **Changing the folder.** Save all tabs to the old folder first; if one write fails, cancel the change. Then close all tabs and open from the new folder. A recovery entry is never written to a folder other than its own.
8. **Backup import** never overwrites a file: same name and same text → skip; same name and different text → write as ` (2)`. Version 1 backups stay importable. `:broken` originals in a backup go to `localStorage` as now. Change the confirm text, which says today that the newer copy wins.
9. **First file name.** The first write of a new note waits until its first line is finished: the caret leaves the first block, or tab switch, window blur, close or `Ctrl+S`. Otherwise a 0.5 s pause after `역학` would fix the name as `역학.md`. Until then the text is in the recovery cache.

## 4. Phases

Adapted on 2026-12-16 for a cloud session, which has no folder picker, no installed PWA and no Korean IME. Those checks go to the user at the gates of `cloud-session.md`. Every phase ends with type check, Vitest and Playwright green.

**L0 — Spike**
- In the cloud: check the File System Access docs again (permission at launch, `move()` on files the user can see, `removeEntry()`, `createWritable()`), and test with Playwright that MathLive re-reads the normalized LaTeX of every entry in `shortcutCatalog.ts`.
- For the user: a standalone page `spike/index.html`, served by `npm run dev` at `/spike/`, with its own manifest so it can be installed. Buttons: choose a folder, write, rename, delete, read `lastModified`, re-open the stored folder after a restart (first without a click, then with one). The page shows the results as one block of text to copy back. It works only in a throwaway subfolder it creates itself, never on existing files.
- The user runs it at Gate 1. Record the results in `docs/spec.md` §6, commit them, then delete `spike/` in L2.
- L1 does not depend on the results. L2 must work either way: rename falls back to write-new-then-remove-old when `move()` is missing or fails, and the reconnect bar covers a permission that needs a click.

**L1 — File format**
- `serialize/toText.ts` (file writer) and `serialize/fromText.ts` (parser), pure functions, with round-trip and malformed-input tests.

**L2 — File store**
- `state/fileStore.ts` behind an interface (list, read, write, rename, delete, stat) with two implementations: the user folder, and the browser's private file system (`navigator.storage.getDirectory()`, same handle API) for Playwright. A dev hook in `window.__simplelatex` injects the test store, so e2e runs without the picker.
- `workspace.ts` switches from `localStorage` notes to the file store: autosave, `Ctrl+O`, rename, delete, recovery cache, external-change check, migration. File access is asynchronous, unlike `localStorage`: writes for one note run one at a time and in order, and closing the window with a write in flight must leave the text in the recovery cache.
- Follow every rule of §3.11. A name collision never overwrites a file.
- First-launch screen, reconnect bar, settings item. While a save is failing, a hidden status bar is shown until the next success (C-08 in `convenience-plan.md`).
- `Ctrl+S` becomes "save now" (D6), so the export tests of F-01, F-09 and D-09 move to the menu command; the same guarantees (a `\command` being typed, the emptied math, the open rename box) then hold for both.

**L3 — PWA**
- `vite.config.ts`: `base` is `/SimpleLaTeX/` when `command === 'build' || isPreview` (`vite preview` runs with `command: 'serve'`); the dev server and the e2e tests stay at `/`.
- Manifest (name, icons, `display: standalone`, `file_handlers` for `.md`), service worker for offline start, updates applied on the next launch with no extra UI. Use `vite-plugin-pwa` if it supports the installed Vite version, otherwise a small hand-written service worker. The service worker is never registered in development.
- `launchQueue`: opening a file outside the notes folder opens it in a tab and saves back to that file.
- GitHub Actions workflow: on a push to `main`, type check, Vitest, build, deploy to GitHub Pages. It has no effect until it is on `main` and Pages is enabled.
- Check the production build with `npm run build` and `npm run preview`: start, offline start, assets under the base path (`http://localhost:4173/SimpleLaTeX/`).

**L4 — Docs and checks**
- `docs/spec.md` §1, §2.6, §3.4–§3.6, §3.9, §7, §8 (storage, DOM contract, file format), both `README`s (install instructions), `docs/manual-checklist.md` (picker, restart, double-click `.md`, external edit, Korean IME in the installed window).

**Release** — at Gate 3, after the user's OK: merge and deploy (`cloud-session.md` §5).

## 5. Risks

| Risk | Mitigation |
|---|---|
| Permission prompt on every launch outside the installed app | Use the installed app (auto-persist); reconnect bar as a fallback |
| Normalized LaTeX reads back differently in MathLive | L0 check over the whole catalog; if an entry fails, write that command raw or add a reverse mapping |
| File written half-way on crash | `createWritable()` writes to a temp file and swaps on `close()` (spec behavior of the API); verify in L0 |
| Sync tools (OneDrive) touching files while open | External-change check (§3.8) |
| Playwright cannot drive the folder picker | Private-file-system store for e2e; real picker in the manual checklist |
| Pages origin differs from `localhost:5173` | One-time migration (§3.9) or backup import |

## 6. Ordering with other work

Fix loop waves 1 and 2, then wave 3 (`convenience-plan.md`), then L0–L4, all on the same working branch. The order matters: the fix loop and L2 both change `workspace.ts` and the note tests.

## 7. Decisions (confirmed by the user, 2026-12-05)

| | Question | Decision |
|---|---|---|
| D1 | Platform | Installed PWA on GitHub Pages + File System Access |
| D2 | Storage model | One notes folder, one file per note |
| D3 | File format | `.md`, one line per paragraph, normalized LaTeX |
| D4 | File name | Fixed at first save from the first line; only `F2` renames |
| D5 | Delete | Move to a `.휴지통` subfolder |
| D6 | `Ctrl+S` | Save now; export stays in the menu without a shortcut |
