# Conventions for the verifier items

Every item names one of the three convention sets below in its `Conventions` line. The sets differ slightly (for example in the window size of a "Fresh start"), so apply the set the item names.

All items assume the Vite dev server (`npm run dev`, http://localhost:5173/), where the dev-only handle `window.__simplelatex` exists.

## Set 1

- App URL: `http://localhost:5173/` (Vite dev server, so the dev-only handle `window.__simplelatex` = `{ editor, notes }` exists; `editor.getJSON()` returns the open note's document).
- "Fresh start" means: run `localStorage.clear()` in the page, reload `http://localhost:5173/`, wait until `#editor .ProseMirror` exists; result: exactly one tab `제목 없음` (active), caret in the empty editor (focused element is `#editor .ProseMirror`), status bar visible, shortcut panel closed, zoom 100%, window 1280x800.
- MathLive fires `input` and `selection-change` late: when typing inside a `math-field`, leave about 30–40 ms between key presses (automation: `page.keyboard.press` with a 35 ms pause).
- Storage keys: `simplelatex:session`, `simplelatex:note:<id>`, `simplelatex:note:<id>:broken`.
- Status bar cells: `[data-status="position"]` (`줄 L, 열 C`), `[data-status="chars"]` (`N자`), `[data-status="mode"]` (`문장 모드` / `수식 모드`, notices appended as ` · <notice>` inside `.notice`), `[data-status="zoom"]` (`N%`), `[data-status="save"]` (`자동 저장됨` / `저장 중…` / `저장 실패`).
- Clipboard reads in automation need the `clipboard-read` permission (`navigator.clipboard.readText()`).

## Set 2

- App URL: `http://localhost:5173/` (dev mode, so `window.__simplelatex` exists: `window.__simplelatex.editor` is the Tiptap editor, `window.__simplelatex.notes.list() / openIds() / activeId()` read note state).
- "Fresh start" means: load `http://localhost:5173/`, run `localStorage.clear()` in the console, reload the page, wait 300 ms. Result: window 1280x800, one active tab `제목 없음`, the caret is in the single empty paragraph of `#editor .ProseMirror`, which has focus; no menu, dialog, popover or panel is open; status bar visible.
- "Seed" steps set localStorage keys to the exact JSON shown (in the DevTools console with `localStorage.setItem(key, value)`) and then reload the page.
- Printable characters are typed as characters (use Shift where the keyboard layout needs it, e.g. `^`, `?`, `_`). Wait at least 30 ms between key presses (MathLive processes input late).
- "Document JSON" means `JSON.stringify(window.__simplelatex.editor.getJSON())`.
- Status bar cells: `[data-status="position"]` (`줄 L, 열 C`), `[data-status="chars"]` (`N자`), `[data-status="mode"]` (`문장 모드` / `수식 모드`, plus ` · <notice>`), `[data-status="zoom"]`, `[data-status="save"]` (`자동 저장됨` / `저장 중…` / `저장 실패`).
- Focus checks read `document.activeElement` (a math field is the `MATH-FIELD` element; text editing is `DIV.ProseMirror`).
- Clipboard checks read `await navigator.clipboard.readText()` (grant clipboard permission). Automated Ctrl+C/X/V do not fire clipboard events; for those, dispatch a synthetic `ClipboardEvent('copy'|'cut'|'paste', {clipboardData: new DataTransfer(), bubbles: true, cancelable: true})` at the innermost focused element (inside a math field, at `mathField.shadowRoot.activeElement`) and read `clipboardData.getData('text/plain')`.
- Downloads: read the anchor's `download` attribute or the saved file name in a real browser (headless Playwright reports non-ASCII file names as `download`).

## Set 3

- "The app URL" is the Vite dev server (`npm run dev`, http://localhost:5173/). Several checks read `window.__simplelatex`, which exists only in the dev server build.
- Storage keys: notes are `simplelatex:note:<id>`, original backups of unreadable notes are `simplelatex:note:<id>:broken`, the session is `simplelatex:session`.
- "Press the keys a, b, c one at a time" means type those printable characters one after another (about 30 ms apart when automated; MathLive processes input late). Characters such as `^`, `_`, `(`, `?` are typed as characters (with Shift where the layout needs it).
- Status bar cells: `.status [data-status="position"]` (줄 N, 열 M), `[data-status="chars"]` (N자), `[data-status="mode"]` (문장 모드 / 수식 모드 plus an optional ` · notice`), `[data-status="zoom"]`, `[data-status="save"]` (자동 저장됨 / 저장 중… / 저장 실패).
- Items marked "manual-only" need a real Chrome on a desktop OS (IME, browser-reserved shortcuts, other applications).
