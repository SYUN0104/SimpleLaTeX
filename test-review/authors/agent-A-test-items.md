# SimpleLaTeX — test and debugging items

Independent review of the repository at `SimpleLaTeX/` (README and feature code only). Every item below is self-contained.

Conventions used in all items:
- App URL: `http://localhost:5181/` (Vite dev server, so the dev-only handle `window.__simplelatex` = `{ editor, notes }` exists; `editor.getJSON()` returns the open note's document).
- "Fresh start" means: run `localStorage.clear()` in the page, reload `http://localhost:5181/`, wait until `#editor .ProseMirror` exists; result: exactly one tab `제목 없음` (active), caret in the empty editor (focused element is `#editor .ProseMirror`), status bar visible, shortcut panel closed, zoom 100%, window 1280x800.
- MathLive fires `input` and `selection-change` late: when typing inside a `math-field`, leave about 30–40 ms between key presses (automation: `page.keyboard.press` with a 35 ms pause).
- Storage keys: `simplelatex:session`, `simplelatex:note:<id>`, `simplelatex:note:<id>:broken`.
- Status bar cells: `[data-status="position"]` (`줄 L, 열 C`), `[data-status="chars"]` (`N자`), `[data-status="mode"]` (`문장 모드` / `수식 모드`, notices appended as ` · <notice>` inside `.notice`), `[data-status="zoom"]` (`N%`), `[data-status="save"]` (`자동 저장됨` / `저장 중…` / `저장 실패`).
- Clipboard reads in automation need the `clipboard-read` permission (`navigator.clipboard.readText()`).

---

## 1. Startup and layout

### T-001 | On a fresh start the app shows exactly one active tab titled 제목 없음 with the caret in the empty editor
- Area: startup / workspace
- Kind: functional
- Source: src/state/workspace.ts:151-177, src/editor/Editor.tsx:20-27, src/editor/noteSwitch.ts:111-135
- Preconditions: localStorage empty; browser not yet on the app.
- Steps:
  1. Load `http://localhost:5181/`.
  2. Wait until `#editor .ProseMirror` exists.
  3. Observe all `.tabs .tab` elements and their `.tab-title` text.
  4. Observe `document.activeElement`.
- Expected: one tab, class `tab on`, title `제목 없음`; the editor has focus.
- Pass/Fail check: `document.querySelectorAll('.tab').length === 1`, `.tab.on .tab-title` text is `제목 없음`, `document.activeElement` is the `.ProseMirror` div.
- Verified in running app: yes - observed pass
- Notes:

### T-002 | On a fresh start the status bar reads 줄 1, 열 1 / 0자 / 문장 모드 / 100% / 자동 저장됨
- Area: status bar
- Kind: functional
- Source: src/shell/StatusBar.tsx:15-43, src/editor/status.ts:15
- Preconditions: Fresh start.
- Steps:
  1. Observe the text of `[data-status="position"]`, `[data-status="chars"]`, `[data-status="mode"]`, `[data-status="zoom"]`, `[data-status="save"]`.
- Expected: `줄 1, 열 1`, `0자`, `문장 모드`, `100%`, `자동 저장됨`.
- Pass/Fail check: exact text match of the five cells.
- Verified in running app: yes - observed pass
- Notes:

### T-003 | On a fresh start only the session key is written to localStorage and no note key exists for the empty note
- Area: persistence
- Kind: persistence
- Source: src/state/workspace.ts:114-123,166-171, src/state/notes.ts:58-59
- Preconditions: Fresh start.
- Steps:
  1. Observe `Object.keys(localStorage)`.
  2. Observe `JSON.parse(localStorage.getItem('simplelatex:session'))`.
- Expected: only `simplelatex:session` exists; it is `{version:1, openTabIds:[<one uuid>], activeTabId:<same uuid>, zoom:100, theme:'system', shortcutPanelOpen:false, statusBarVisible:true}`.
- Pass/Fail check: key list equals `['simplelatex:session']`; session fields equal the values above and `openTabIds[0] === activeTabId`.
- Verified in running app: yes - observed pass
- Notes:

### T-004 | The document title of the browser tab is SimpleLaTeX and the html lang attribute is ko
- Area: index.html
- Kind: functional
- Source: index.html:2,6
- Preconditions: Fresh start.
- Steps:
  1. Observe `document.title`.
  2. Observe `document.documentElement.lang`.
- Expected: `SimpleLaTeX`, `ko`.
- Pass/Fail check: exact values.
- Verified in running app: yes - observed pass
- Notes:

### T-005 | The menu bar shows the three menus 파일, 편집, 보기 in this order
- Area: menu bar
- Kind: functional
- Source: src/commands/commands.ts:113-123, src/shell/MenuBar.tsx:61-94
- Preconditions: Fresh start.
- Steps:
  1. Observe the text of every `.bar .menu` element in DOM order.
- Expected: `파일`, `편집`, `보기`.
- Pass/Fail check: array of texts equals `['파일','편집','보기']`.
- Verified in running app: yes - observed pass
- Notes:

### T-006 | The three center icons of the menu bar have tooltips naming inline math, block math and copy-all with their shortcuts
- Area: menu bar icons
- Kind: functional
- Source: src/commands/commands.ts:82-92,126,140-142, src/shell/MenuBar.tsx:16-29,95-99
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of `.bar-center .icon` elements in DOM order.
- Expected: `인라인 수식 넣기 (Ctrl+M)`, `블록 수식 넣기 (Ctrl+Shift+M)`, `전체를 LaTeX로 복사 (Ctrl+Shift+C)`.
- Pass/Fail check: exact title strings; `data-command` values `edit.inlineMath`, `edit.blockMath`, `edit.copyLatex`.
- Verified in running app: yes - observed pass
- Notes:

### T-007 | The two right-hand icons of the menu bar have tooltips 단축키 일람 (Ctrl+/) and 설정
- Area: menu bar icons
- Kind: functional
- Source: src/commands/commands.ts:93,98,127, src/shell/MenuBar.tsx:100-104
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of `.bar-right .icon` elements in DOM order.
- Expected: `단축키 일람 (Ctrl+/)`, `설정` (no shortcut in parentheses).
- Pass/Fail check: exact titles; `data-command` values `view.shortcuts`, `app.settings`.
- Verified in running app: yes - observed pass
- Notes:

### T-008 | The new-note plus button at the end of the tab bar has the tooltip 새 노트 (Alt+N)
- Area: tab bar
- Kind: functional
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of `.tab-new`.
- Expected: `새 노트 (Alt+N)`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-009 | The close icon of a tab is hidden on an inactive tab that is not hovered and visible on the active tab and on hover
- Area: tab bar styling
- Kind: functional
- Source: src/styles/app.css:17-18
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Alt+N.
  3. Move the mouse to the center of the editor (away from the tab bar).
  4. Observe `getComputedStyle(document.querySelectorAll('.tab')[0].querySelector('.tab-close')).visibility`.
  5. Observe the same property for `.tab.on .tab-close`.
  6. Move the mouse over the first `.tab`.
  7. Observe the same property for the first tab's `.tab-close`.
- Expected: inactive unhovered: `hidden`; active: `visible`; hovered inactive: `visible`.
- Pass/Fail check: the three computed visibility values in order `hidden`, `visible`, `visible`.
- Verified in running app: yes - observed pass
- Notes:

### T-010 | In dev mode window.__simplelatex exposes the editor and read-only note state
- Area: dev handle (test contract)
- Kind: functional
- Source: src/editor/Editor.tsx:28-30, src/state/workspace.ts:655-659
- Preconditions: Fresh start (dev server).
- Steps:
  1. Observe `typeof window.__simplelatex.editor.getJSON`.
  2. Observe `window.__simplelatex.notes.openIds()` and `window.__simplelatex.notes.activeId()`.
  3. Observe `window.__simplelatex.notes.list()`.
- Expected: `function`; `openIds()` is a one-element array whose element equals `activeId()`; `list()` is `[]` (empty notes are excluded).
- Pass/Fail check: the three values as stated.
- Verified in running app: yes - observed pass
- Notes: A production build (`npm run build`) must not define `window.__simplelatex`.

## 2. Plain text editing

### T-011 | Typing plain text in the editor inserts it and updates the column and character count
- Area: text editing / status bar
- Kind: functional
- Source: src/editor/cursorInfo.ts:9-50, src/state/workspace.ts:297-308
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Observe the editor text and the status cells `position` and `chars`.
- Expected: editor shows `hello`; `줄 1, 열 6`; `5자`.
- Pass/Fail check: `#editor .ProseMirror` textContent `hello`; position `줄 1, 열 6`; chars `5자`.
- Verified in running app: yes - observed pass
- Notes:

### T-012 | Enter in text starts a new paragraph and the status bar line number increases
- Area: text editing
- Kind: functional
- Source: src/editor/Editor.tsx:23, src/editor/cursorInfo.ts:27-40
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d one at a time.
  4. Observe `window.__simplelatex.editor.getJSON()` and the `position` cell.
- Expected: two paragraphs `ab` and `cd`; position `줄 2, 열 3`.
- Pass/Fail check: JSON content has two `paragraph` nodes with texts `ab`, `cd`; position text `줄 2, 열 3`.
- Verified in running app: yes - observed pass
- Notes:

### T-013 | Shift+Enter in text does not insert a line break or a new paragraph
- Area: text editing (no hard break extension)
- Kind: edge case
- Source: src/editor/Editor.tsx:23
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Shift+Enter.
  3. Press the keys c, d one at a time.
  4. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: a single paragraph `abcd` (no break node, no second paragraph).
- Pass/Fail check: JSON has exactly one paragraph with text `abcd`.
- Verified in running app: yes - observed pass
- Notes: Users coming from Notepad may expect Shift+Enter to break the line; confirm this is intended.

### T-014 | Formatting shortcuts such as Ctrl+B have no effect because the editor has no formatting marks
- Area: text editing (minimal schema)
- Kind: functional
- Source: src/editor/Editor.tsx:23
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+B.
  3. Press the keys c, d one at a time.
  4. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: one text node `abcd` with no `marks`.
- Pass/Fail check: no `marks` property anywhere in the JSON.
- Verified in running app: yes - observed pass
- Notes:

### T-015 | Pressing Tab in the text editor moves the focus out of the editor so subsequently typed characters are lost
- Area: text editing / focus
- Kind: suspected bug
- Source: src/editor/Editor.tsx:23 (no Tab handling), src/commands/keymap.ts:33-47
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Tab.
  3. Observe `document.activeElement`.
  4. Press the keys c, d one at a time.
  5. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: (by a Notepad-like design) focus stays in the editor (Tab inserted or ignored) and `cd` is typed.
- Pass/Fail check: PASS if `document.activeElement` is still `.ProseMirror` and the text is `abcd` (or `ab\tcd`); FAIL if focus moved (e.g., to `BODY`) and the text is `ab`.
- Verified in running app: yes - observed FAIL: focus moved to BODY and `cd` was lost (document stayed `ab`).
- Notes: Nothing in the app handles Tab in text; the browser moves focus. Typing after an accidental Tab silently goes nowhere.

### T-016 | Esc pressed in the text editor does nothing
- Area: text editing
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:343 (Esc handled only inside math)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Escape.
  3. Press the keys c, d one at a time.
  4. Observe the editor text and the focused element.
- Expected: text `abcd`, editor still focused.
- Pass/Fail check: textContent `abcd`; activeElement `.ProseMirror`.
- Verified in running app: yes - observed pass
- Notes:

### T-017 | Home moves the caret to the line start even when the caret is right after an inline math node at the end of the paragraph
- Area: text editing / caret around math
- Kind: suspected bug
- Source: src/editor/nodes/mathNodeView.ts:209-211 (contentEditable=false span with shadow DOM), src/editor/nodes/mathKeymap.ts:99-140
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Wait 100 ms.
  6. Press Home.
  7. Observe `window.__simplelatex.editor.state.selection.from`.
- Expected: selection.from is 1 (start of the paragraph).
- Pass/Fail check: PASS if `selection.from === 1`; FAIL if it stays at 4.
- Verified in running app: yes - observed FAIL: selection stayed at 4 (after the math); Home did nothing. With text after the math (e.g. `ab`,math,`cd`) Home works.
- Notes: The browser's native line navigation seems unable to cross a trailing non-editable inline node. Recheck in headed Chrome.

### T-018 | Pasting multi-line plain text creates one paragraph per line
- Area: paste
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:50-52 (non-internal paste falls through to ProseMirror default)
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` ClipboardEvent whose clipboardData has `text/plain` = `line1\nline2` (no other types).
  2. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: two paragraphs `line1` and `line2`.
- Pass/Fail check: JSON paragraphs texts `['line1','line2']`.
- Verified in running app: yes - observed pass
- Notes: Manually: copy two lines from a text editor and press Ctrl+V.

### T-019 | Pasting plain text containing $x$ keeps it as literal text and does not create math
- Area: paste
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:50-52
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` ClipboardEvent with `text/plain` = `plain $y$ text`.
  2. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: one text node `plain $y$ text`, no `mathInline` node.
- Pass/Fail check: JSON contains no `mathInline`.
- Verified in running app: yes - observed pass
- Notes:

### T-020 | Pasting HTML keeps only plain paragraphs and text, drops formatting, and turns span.math-inline[data-latex] into inline math
- Area: paste (HTML parse rules)
- Kind: edge case
- Source: src/editor/nodes/mathInline.ts:11-23, src/editor/nodes/mathBlock.ts:10-22
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` ClipboardEvent with `text/html` = `<p>pre <b>bold</b> <span class="math-inline" data-latex="x^2"></span></p><h1>Head</h1>` and `text/plain` = `pre bold x^2 Head`.
  2. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: paragraph 1 = text `pre bold ` + mathInline latex `x^2`; paragraph 2 = text `Head`; no marks.
- Pass/Fail check: JSON matches the structure above.
- Verified in running app: yes - observed pass
- Notes: Also try `<div class="math-block" data-latex="a=b"></div>` → a mathBlock node.

### T-021 | Ctrl+Z undoes typed text in the text editor
- Area: undo/redo (text)
- Kind: functional
- Source: src/editor/Editor.tsx:23 (UndoRedo), src/commands/commands.ts:44-52
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 600 ms.
  3. Press Ctrl+Z.
  4. Observe the editor text.
- Expected: the editor is empty.
- Pass/Fail check: textContent `''`.
- Verified in running app: yes - observed pass
- Notes:

### T-022 | Ctrl+Y after an undo redoes the typed text in the text editor
- Area: undo/redo (text)
- Kind: functional
- Source: src/editor/Editor.tsx:23 (UndoRedo), src/commands/commands.ts:44-52
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 600 ms.
  3. Press Ctrl+Z.
  4. Press Ctrl+Y.
  5. Observe the editor text.
- Expected: `abc`.
- Pass/Fail check: textContent `abc`.
- Verified in running app: yes - observed pass
- Notes:

### T-023 | Ctrl+Shift+Z redoes in the text editor
- Area: undo/redo (text)
- Kind: functional
- Source: src/editor/Editor.tsx:23 (UndoRedo keymap)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 600 ms.
  3. Press Ctrl+Z.
  4. Press Ctrl+Shift+Z.
  5. Observe the editor text.
- Expected: `abc`.
- Pass/Fail check: textContent `abc`.
- Verified in running app: yes - observed pass
- Notes:

## 3. Status bar

### T-024 | The status bar column counts an emoji as one character (code points, not UTF-16 units)
- Area: status bar
- Kind: edge case
- Source: src/editor/cursorInfo.ts:9-21,42-50
- Preconditions: Fresh start.
- Steps:
  1. Insert the text `a😀b` at the caret (Playwright `keyboard.type('a😀b')` or OS emoji picker).
  2. Observe the `position` and `chars` cells.
- Expected: `줄 1, 열 4` and `3자`.
- Pass/Fail check: exact texts.
- Verified in running app: yes - observed pass
- Notes: Observed: `줄 1, 열 4`; chars was 3.

### T-025 | The status bar character count excludes math content
- Area: status bar
- Kind: functional
- Source: src/editor/cursorInfo.ts:42-50
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, +, y one at a time.
  4. Press Escape.
  5. Observe the `chars` cell.
- Expected: `2자` (only `ab`).
- Pass/Fail check: chars text `2자`.
- Verified in running app: yes - observed pass
- Notes:

### T-026 | The status bar character count does not count the break between paragraphs
- Area: status bar
- Kind: functional
- Source: src/editor/cursorInfo.ts:42-50
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d one at a time.
  4. Observe the `chars` cell.
- Expected: `4자`.
- Pass/Fail check: chars text `4자`.
- Verified in running app: yes - observed pass
- Notes:

### T-027 | The status bar column counts an inline math node as one column
- Area: status bar
- Kind: functional
- Source: src/editor/cursorInfo.ts:9-21
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, +, 1 one at a time.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Observe the `position` cell.
- Expected: `줄 1, 열 6` (a, b, math, c, d → caret before column 6).
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-028 | While an inline math field is being edited the status bar position shows the math node's position
- Area: status bar / math
- Kind: functional
- Source: src/state/workspace.ts:297-308, src/editor/nodes/mathNodeView.ts:142-148
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, space one at a time (space via `Press Space`).
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Observe the `position` cell.
- Expected: `줄 1, 열 5` (the math sits at column 5 regardless of the caret inside it).
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-029 | A block math node counts as one line in the status bar line number
- Area: status bar / block math
- Kind: functional
- Source: src/editor/cursorInfo.ts:23-40
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, i one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key y.
  4. Press Escape.
  5. Observe the `position` cell.
- Expected: `줄 3, 열 1` (paragraph `hi`, block math, new paragraph).
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-030 | With a range selection the status bar shows the position of the selection end
- Area: status bar
- Kind: functional
- Source: src/editor/cursorInfo.ts:23-40
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Home.
  3. Press Shift+ArrowRight.
  4. Press Shift+ArrowRight.
  5. Observe the `position` cell.
- Expected: `줄 1, 열 3`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes: Observed: on line 1 of a two-line note.

### T-031 | After Ctrl+A the status bar shows the end of the last paragraph
- Area: status bar
- Kind: edge case
- Source: src/editor/cursorInfo.ts:27-37
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Enter.
  3. Press the keys w, o, r, l, d one at a time.
  4. Press Ctrl+A.
  5. Observe the `position` cell.
- Expected: `줄 2, 열 6`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-032 | Entering math switches the status bar mode cell to 수식 모드 with the accent color class
- Area: status bar / mode
- Kind: functional
- Source: src/shell/StatusBar.tsx:27-30, src/editor/nodes/mathNodeView.ts:239
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Observe `[data-status="mode"]` text and class list.
  3. Press Escape.
  4. Observe the same cell.
- Expected: `수식 모드` with class `mode-math`; then `문장 모드` without `mode-math`.
- Pass/Fail check: text and `classList.contains('mode-math')` true then false.
- Verified in running app: yes - observed pass
- Notes:

### T-033 | A status bar notice disappears about 2 seconds after it appears
- Area: status bar / notices
- Kind: functional
- Source: src/editor/status.ts:38-43
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+C.
  3. Wait 300 ms.
  4. Observe `[data-status="mode"] .notice`.
  5. Wait 2000 ms.
  6. Observe `[data-status="mode"] .notice`.
- Expected: first ` · 전체를 LaTeX로 복사했습니다`, then no `.notice` element.
- Pass/Fail check: `.notice` exists with that text, then `document.querySelector('[data-status="mode"] .notice') === null`.
- Verified in running app: yes - observed pass
- Notes:

### T-034 | Clicking the zoom cell in the status bar resets the zoom to 100%
- Area: status bar / zoom
- Kind: functional
- Source: src/shell/StatusBar.tsx:31-37
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+=.
  2. Press Ctrl+=.
  3. Observe `[data-status="zoom"]`.
  4. Left-click `[data-status="zoom"]`.
  5. Observe `[data-status="zoom"]` and `#editor` style `font-size`.
- Expected: `120%`, then `100%` and `15px`.
- Pass/Fail check: texts and `document.getElementById('editor').style.fontSize === '15px'`.
- Verified in running app: yes - observed pass
- Notes:

### T-035 | Clicking a status bar cell while editing math keeps the focus and caret in the math field
- Area: status bar / focus
- Kind: interaction
- Source: src/shell/StatusBar.tsx:11-12,19-20
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key z.
  3. Left-click `[data-status="chars"]`.
  4. Press the key 2.
  5. Observe `document.activeElement.tagName` and `document.activeElement.value`.
- Expected: `MATH-FIELD`, value `z2`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: Observed: focus stayed in math after the click.

### T-036 | The save cell shows 저장 중… right after typing and 자동 저장됨 about 500 ms later
- Area: autosave / status bar
- Kind: functional
- Source: src/state/workspace.ts:66,107-111,184-205
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, i one at a time.
  2. Observe `[data-status="save"]` immediately.
  3. Wait 600 ms.
  4. Observe `[data-status="save"]`.
- Expected: `저장 중…` then `자동 저장됨`.
- Pass/Fail check: exact texts in order.
- Verified in running app: yes - observed pass
- Notes:

### T-037 | When localStorage.setItem throws, the save cell shows 저장 실패 with the warn style
- Area: autosave failure
- Kind: robustness
- Source: src/state/storage.ts:17-25, src/state/workspace.ts:219-228, src/shell/StatusBar.tsx:38-40
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, i one at a time.
  2. Wait 600 ms.
  3. Run `Storage.prototype.setItem = function () { throw new DOMException('full','QuotaExceededError'); }`.
  4. Press the key x.
  5. Wait 700 ms.
  6. Observe `[data-status="save"]` text and class.
  7. Observe `localStorage.getItem('simplelatex:note:' + window.__simplelatex.notes.activeId())`.
- Expected: `저장 실패`, class contains `warn`; stored note still contains `hi` (not `hix`).
- Pass/Fail check: text, class, and stored doc text `hi`.
- Verified in running app: yes - observed pass
- Notes:

### T-038 | After a failed save, typing again once storage works clears 저장 실패 and stores the latest text
- Area: autosave failure recovery
- Kind: robustness
- Source: src/state/workspace.ts:230-261
- Preconditions: Fresh start; then keys h, i typed; 600 ms waited; `Storage.prototype.setItem` replaced by a throwing function (keep the original in `window.__orig = Storage.prototype.setItem` before replacing); key x typed; 700 ms waited (save cell shows `저장 실패`).
- Steps:
  1. Run `Storage.prototype.setItem = window.__orig`.
  2. Press the key y.
  3. Wait 700 ms.
  4. Observe `[data-status="save"]`.
  5. Observe the stored note's doc text.
- Expected: `자동 저장됨`; stored text `hixy`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-039 | After storage recovers, the save cell keeps showing 저장 실패 until the next note edit even if another setting is saved successfully
- Area: autosave failure recovery
- Kind: edge case
- Source: src/state/workspace.ts:107-123,193-200
- Preconditions: Fresh start; then keys h, i typed; 600 ms waited; `Storage.prototype.setItem` replaced by a throwing function (keep the original in `window.__orig = Storage.prototype.setItem` before replacing); key x typed; 700 ms waited (save cell shows `저장 실패`).
- Steps:
  1. Run `Storage.prototype.setItem = window.__orig`.
  2. Press Ctrl+=.
  3. Wait 100 ms.
  4. Observe `[data-status="save"]`.
- Expected: (as coded) still `저장 실패`, because only a note save or flush retries failed notes; the session save succeeds.
- Pass/Fail check: text `저장 실패`; `simplelatex:session` zoom is 110.
- Verified in running app: yes - observed pass
- Notes: Debatable UX: the user sees a failure that would be fixed by any edit. Retrying failed notes on any successful session write would clear it. Observed: status stayed `저장 실패`.

### T-040 | The View menu item 상태 표시줄 hides the status bar and the choice survives a reload
- Area: status bar visibility / session
- Kind: persistence
- Source: src/commands/commands.ts:97, src/state/workspace.ts:539-542, src/App.tsx:26
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `보기`.
  2. Left-click `.dd-item[data-command="view.statusBar"]`.
  3. Observe whether `.status` exists.
  4. Reload the page.
  5. Observe whether `.status` exists and `JSON.parse(localStorage['simplelatex:session']).statusBarVisible`.
- Expected: no `.status` before and after reload; session flag `false`.
- Pass/Fail check: `document.querySelector('.status') === null` twice; flag false.
- Verified in running app: yes - observed pass
- Notes:

### T-041 | Choosing 상태 표시줄 again shows the status bar again
- Area: status bar visibility
- Kind: functional
- Source: src/state/workspace.ts:539-542
- Preconditions: Fresh start; status bar hidden via 보기 → 상태 표시줄.
- Steps:
  1. Left-click `.bar .menu` with text `보기`.
  2. Left-click `.dd-item[data-command="view.statusBar"]`.
  3. Observe whether `.status` exists.
- Expected: `.status` is present.
- Pass/Fail check: `document.querySelector('.status') !== null`.
- Verified in running app: yes - observed pass
- Notes:

### T-042 | With the status bar hidden, save failures and notices are not visible anywhere
- Area: status bar visibility (known limitation)
- Kind: edge case
- Source: README.md:97 (Known limitations), src/App.tsx:26
- Preconditions: Fresh start; status bar hidden via 보기 → 상태 표시줄.
- Steps:
  1. Run `Storage.prototype.setItem = function () { throw new Error('full'); }`.
  2. Press the keys a, b one at a time.
  3. Wait 700 ms.
  4. Observe whether any element in the page contains the text `저장 실패`.
- Expected: (documented limitation) no visible indication.
- Pass/Fail check: `document.body.innerText.includes('저장 실패') === false` confirms the limitation is still present.
- Verified in running app: yes - observed pass
- Notes: Documented in README; listed so a regression or a fix is noticed.

## 4. Inline math: insert, exit, delete, navigate

### T-043 | Ctrl+M in text inserts an empty inline math node at the caret and focuses its math field
- Area: inline math insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:27-39,146-151, src/editor/mathlive/setup.ts:66-71
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press Space.
  3. Press Ctrl+M.
  4. Observe `document.activeElement.tagName`, the `mode` cell and `window.__simplelatex.editor.getJSON()`.
- Expected: `MATH-FIELD`; `수식 모드`; paragraph = text `abc ` + mathInline with latex `''`.
- Pass/Fail check: as stated; `#editor .math-inline math-field` exists.
- Verified in running app: yes - observed pass
- Notes:

### T-044 | A key typed immediately after Ctrl+M goes into the new math field and not into the text
- Area: inline math focus timing
- Kind: interaction
- Source: src/editor/mathlive/setup.ts:61-71
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x with no wait in between (0 ms delay).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` and the editor JSON.
- Expected: the math field value is `x`; no text node `x` in the paragraph.
- Pass/Fail check: `document.activeElement.value === 'x'`; JSON has no `text` node.
- Verified in running app: yes - observed pass
- Notes: Guards against the 60 ms focus delay of `mf.focus()`; the code focuses the keyboard sink directly.

### T-045 | Typing inside inline math writes the latex into the document while still editing
- Area: inline math commit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:229,414-435
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, +, b one at a time.
  3. Wait 200 ms.
  4. Observe the editor JSON.
- Expected: mathInline `attrs.latex` is `a+b` while the field still has focus.
- Pass/Fail check: JSON latex `a+b`; activeElement is `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-046 | Esc in inline math exits and places the text caret right after the math
- Area: inline math exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:343-345,470-498
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Observe the editor JSON and the `mode` cell.
- Expected: text `ab`, math `x`, text `cd`; `문장 모드`.
- Pass/Fail check: JSON content order text/math/text with those values.
- Verified in running app: yes - observed pass
- Notes:

### T-047 | Ctrl+M inside inline math exits the math (toggle) and places the caret after it
- Area: inline math exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:343-345
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+M.
  4. Press the key y.
  5. Observe the editor JSON.
- Expected: math `x` followed by text `y`.
- Pass/Fail check: JSON content `[mathInline x, text y]`.
- Verified in running app: yes - observed pass
- Notes:

### T-048 | Enter in inline math exits the math to the text after it instead of adding a line
- Area: inline math exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:356-359
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Enter.
  5. Press the keys c, d one at a time.
  6. Observe the editor JSON.
- Expected: one paragraph: `ab`, math `x`, `cd`.
- Pass/Fail check: exactly one paragraph with that content.
- Verified in running app: yes - observed pass
- Notes:

### T-049 | Ctrl+Enter inside inline math does nothing (no new row, no displaylines)
- Area: inline math keys
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+Enter.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` and focus.
- Expected: value stays `x`; focus stays in the math field.
- Pass/Fail check: value `x` (no `\displaylines`, no `\placeholder`); activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-050 | Alt+Enter inside inline math does nothing
- Area: inline math keys
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Alt+Enter.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value`.
- Expected: `x`, still in math.
- Pass/Fail check: value `x`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-051 | Ctrl+Shift+M inside inline math does nothing
- Area: inline math keys
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:346-347
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+Shift+M.
  4. Observe the editor JSON and focus.
- Expected: document still one paragraph with math `x`; no mathBlock; focus in the math field.
- Pass/Fail check: no `mathBlock` in JSON; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-052 | Esc on a just-inserted empty inline math deletes it and leaves the caret where it was
- Area: empty math cleanup
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:470-479,517-530
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press Escape.
  4. Observe the editor JSON and `position` cell.
- Expected: only text `ab`; `줄 1, 열 3`.
- Pass/Fail check: no mathInline in JSON; position text.
- Verified in running app: yes - observed pass
- Notes:

### T-053 | Backspace in an empty inline math field deletes the math node and returns to the text
- Area: empty math cleanup
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press Backspace.
  4. Observe the editor JSON and focus.
- Expected: only text `ab`; focus on `.ProseMirror`; position `줄 1, 열 3`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-054 | Deleting every character of an inline math and pressing Backspace once more removes the math node
- Area: empty math cleanup
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, y one at a time.
  3. Press Backspace.
  4. Press Backspace.
  5. Observe the editor JSON (math still present with latex `xy`).
  6. Press Backspace.
  7. Observe the editor JSON and focus.
- Expected: after step 4 the node still holds `xy` (empty values are not committed); after step 6 no mathInline, focus in text.
- Pass/Fail check: JSON at both observation points.
- Verified in running app: yes - observed pass
- Notes:

### T-055 | Clicking elsewhere in the editor while an empty inline math has focus deletes the empty math
- Area: empty math cleanup on blur
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:393-406
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Left-click in the editor area well below the text (e.g., at x=600, y=500 of the viewport).
  4. Wait 100 ms.
  5. Observe the editor JSON.
- Expected: no mathInline node remains.
- Pass/Fail check: JSON has only text `ab`.
- Verified in running app: yes - observed pass
- Notes:

### T-056 | Clicking elsewhere after clearing a non-empty inline math deletes the math node
- Area: empty math cleanup on blur
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:298-303,393-406
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Press Ctrl+A.
  5. Press Backspace.
  6. Left-click the editor at x=600, y=500.
  7. Wait 100 ms.
  8. Observe the editor JSON.
- Expected: the math node is gone.
- Pass/Fail check: no mathInline in JSON.
- Verified in running app: yes - observed pass
- Notes:

### T-057 | Math holding only an empty bold placeholder (typed bf) is treated as empty and removed on Esc
- Area: empty math detection
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:28,298-303
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, f one at a time.
  3. Press Escape.
  4. Observe the editor JSON.
- Expected: no mathInline node (the empty `\bm{}` group counts as empty).
- Pass/Fail check: JSON has an empty paragraph.
- Verified in running app: yes - observed pass
- Notes: Observed: copy output was empty and the node was removed.

### T-058 | Math holding only an empty square root placeholder (typed sqrt) is kept on Esc and copies as \sqrt{}
- Area: empty math detection
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:294-303, src/editor/serialize/normalize.ts:124-142
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, q, r, t one at a time.
  3. Press Escape.
  4. Press Ctrl+Shift+C.
  5. Observe the editor JSON and the clipboard text.
- Expected: math node kept with latex `\sqrt{\placeholder{}}`; clipboard `$\sqrt{}$`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-059 | ArrowLeft at the start of an inline math exits to the text before it
- Area: inline math navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key y.
  4. Press ArrowLeft.
  5. Press ArrowLeft.
  6. Press the key z.
  7. Observe the editor JSON.
- Expected: text `abz` then math `y`.
- Pass/Fail check: JSON content `[text 'abz', math 'y']`.
- Verified in running app: yes - observed pass
- Notes:

### T-060 | ArrowRight at the end of an inline math exits to the text after it
- Area: inline math navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key y.
  4. Press ArrowRight.
  5. Press the key z.
  6. Observe the editor JSON.
- Expected: text `ab`, math `y`, text `z`.
- Pass/Fail check: JSON order and values.
- Verified in running app: yes - observed pass
- Notes:

### T-061 | ArrowLeft out of an empty inline math deletes the empty math
- Area: inline math navigation / cleanup
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:230-234,470-479
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press ArrowLeft.
  4. Press the key z.
  5. Observe the editor JSON.
- Expected: only text `abz`, no math node.
- Pass/Fail check: JSON has no mathInline.
- Verified in running app: yes - observed pass
- Notes:

### T-062 | ArrowRight out of an empty inline math deletes the empty math
- Area: inline math navigation / cleanup
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:230-234,470-479
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press ArrowRight.
  4. Press the key z.
  5. Observe the editor JSON.
- Expected: only text `abz`, no math node.
- Pass/Fail check: JSON has no mathInline.
- Verified in running app: yes - observed pass
- Notes:

### T-063 | ArrowUp inside an inline math exits to the text before the math
- Area: inline math navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key y.
  4. Press ArrowUp.
  5. Press the key Z.
  6. Observe the editor JSON.
- Expected: text `abZ` then math `y`.
- Pass/Fail check: JSON order.
- Verified in running app: yes - observed pass
- Notes:

### T-064 | ArrowDown inside an inline math exits to the text after the math
- Area: inline math navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key y.
  4. Press ArrowDown.
  5. Press the key Z.
  6. Observe the editor JSON.
- Expected: text `ab`, math `y`, then text `Z`.
- Pass/Fail check: JSON order.
- Verified in running app: yes - observed pass
- Notes:

### T-065 | ArrowLeft from text right after an inline math enters the math with the caret at its end
- Area: entering math from text
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:99-140
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press ArrowLeft.
  6. Press the key z.
  7. Observe the editor JSON.
- Expected: math latex `xz` (entered at the end); focus in the math field.
- Pass/Fail check: JSON latex `xz`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-066 | ArrowRight from text right before an inline math enters the math with the caret at its start
- Area: entering math from text
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:121,125-127
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowLeft (caret to the start inside the math).
  5. Press ArrowLeft (exits before the math; caret between `b` and the math).
  6. Wait 100 ms.
  7. Press ArrowRight.
  8. Press the key z.
  9. Observe the editor JSON.
- Expected: math latex `zx`; text `ab` unchanged.
- Pass/Fail check: JSON `[text 'ab', math 'zx']`.
- Verified in running app: yes - observed pass
- Notes: Home/Ctrl+Home are unreliable for reaching the position before a math node when the paragraph starts or ends with math, so the caret is placed by exiting the math backwards.

### T-067 | Backspace from text right after an inline math enters the math instead of deleting it
- Area: entering math from text
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:120,128-130
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Backspace.
  6. Observe the editor JSON and focus.
- Expected: math `x` still present; focus in the math field (caret at its end).
- Pass/Fail check: JSON latex `x`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-068 | Delete from text right before an inline math enters the math at its start
- Area: entering math from text
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:121,125-127
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowLeft.
  5. Press ArrowLeft.
  6. Wait 100 ms.
  7. Press Delete.
  8. Press the key z.
  9. Observe the editor JSON.
- Expected: math latex `zx`, focus in math; nothing deleted.
- Pass/Fail check: JSON `[text 'ab', math 'zx']`.
- Verified in running app: yes - observed pass
- Notes:

### T-069 | Shift+ArrowLeft from text after an inline math extends the text selection over the math instead of entering it
- Area: entering math from text
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:103-104
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Press Shift+ArrowLeft three times (three separate key presses).
  7. Observe `window.__simplelatex.editor.state.selection` from/to and focus.
- Expected: focus stays on `.ProseMirror`; selection spans the math and `cd` (to - from = 3).
- Pass/Fail check: activeElement `.ProseMirror`; `to - from === 3`.
- Verified in running app: yes - observed pass
- Notes: Observed: from 3 to 6.

### T-070 | Left-clicking on a rendered inline math enters it for editing
- Area: inline math mouse
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:559-561 (stopEvent), MathLive focus
- Preconditions: Fresh start.
- Steps:
  1. Press the keys f, i, r, s, t one at a time.
  2. Press Ctrl+M.
  3. Press the keys q, +, r one at a time.
  4. Press Escape.
  5. Left-click near the right edge inside `#editor .math-inline math-field`.
  6. Wait 200 ms.
  7. Observe focus and the `mode` cell.
- Expected: `MATH-FIELD` focused, `수식 모드`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-071 | Ctrl+M with a text selection inserts the math at the selection end and leaves the selected text unchanged
- Area: inline math insert
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:18-39
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Shift+Home.
  3. Press Ctrl+M.
  4. Press the key x.
  5. Press Escape.
  6. Observe the editor JSON.
- Expected: text `hello` followed by math `x` (selection not replaced, not converted).
- Pass/Fail check: JSON `[text 'hello', math 'x']`.
- Verified in running app: yes - observed pass
- Notes: A user might expect the selected text to become the math content; confirm intended.

### T-072 | Ctrl+M after Ctrl+A inserts the math at the end of the last paragraph
- Area: inline math insert
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:18-24
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Enter.
  3. Press the keys w, o, r, l, d one at a time.
  4. Press Ctrl+A.
  5. Press Ctrl+M.
  6. Press the key x.
  7. Press Escape.
  8. Observe the editor JSON.
- Expected: paragraphs `hello` and `world`+math `x`; nothing deleted.
- Pass/Fail check: JSON as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-073 | Two inline math nodes typed back to back stay two nodes and copy as $a$ $b$ with a space
- Area: adjacent math
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:40-46
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key a.
  3. Press Escape.
  4. Press Ctrl+M.
  5. Press the key b.
  6. Press Escape.
  7. Press Ctrl+Shift+C.
  8. Observe the clipboard text.
- Expected: `$a$ $b$`.
- Pass/Fail check: exact clipboard text.
- Verified in running app: yes - observed pass
- Notes: Observed: `$x$ $y$` variant.

### T-074 | Clicking the inline-math icon in the menu bar while editing math exits the math
- Area: menu icon / math
- Kind: interaction
- Source: src/commands/commands.ts:54-64, src/shell/MenuBar.tsx:16-29,95-99
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys q, +, r one at a time.
  3. Left-click `.icon[data-command="edit.inlineMath"]`.
  4. Observe focus, `mode`, the editor JSON.
- Expected: focus on `.ProseMirror`, `문장 모드`, math `q+r` kept, caret after the math.
- Pass/Fail check: as stated; position `줄 1, 열 2`.
- Verified in running app: yes - observed pass
- Notes:

### T-075 | Clicking the inline-math icon from text inserts and focuses a new inline math
- Area: menu icon
- Kind: functional
- Source: src/commands/commands.ts:54-64
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.icon[data-command="edit.inlineMath"]`.
  3. Press the key x.
  4. Observe focus and the editor JSON.
- Expected: `MATH-FIELD` focused, JSON text `ab` + math `x`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-076 | Clicking the block-math icon while editing inline math does nothing
- Area: menu icon / math
- Kind: edge case
- Source: src/commands/commands.ts:58-61
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click `.icon[data-command="edit.blockMath"]`.
  4. Observe focus and the editor JSON.
- Expected: still in the math field; no mathBlock.
- Pass/Fail check: activeElement `MATH-FIELD`; no `mathBlock`.
- Verified in running app: yes - observed pass
- Notes:

### T-077 | 편집 → 인라인 수식 넣기 from the menu inserts inline math at the caret
- Area: Edit menu
- Kind: functional
- Source: src/commands/commands.ts:82,115-118, src/shell/MenuBar.tsx:62-94
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `편집`.
  3. Left-click `.dd-item[data-command="edit.inlineMath"]`.
  4. Press the key x.
  5. Observe the editor JSON and whether `.dd` exists.
- Expected: text `ab` + math `x`; dropdown closed.
- Pass/Fail check: JSON and `document.querySelector('.dd') === null`.
- Verified in running app: yes - observed pass
- Notes:

### T-078 | The math field editing an inline math has an accent outline and wash background only while focused
- Area: math styling
- Kind: functional
- Source: src/styles/app.css:71-86
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Observe `getComputedStyle(document.querySelector('.math-inline math-field')).outlineStyle`.
  4. Press Escape.
  5. Observe the same property.
- Expected: `solid` while focused; `none` after exit.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-079 | The MathLive virtual keyboard toggle and menu toggle are not visible in the math field
- Area: math styling / MathLive options
- Kind: functional
- Source: src/styles/app.css:87-88, src/editor/mathlive/setup.ts:17-22
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Observe the computed `display` of `math-field` shadow parts `virtual-keyboard-toggle` and `menu-toggle` (`mf.shadowRoot.querySelector('[part=virtual-keyboard-toggle]')`).
  4. Right-click inside the math field.
- Expected: both parts `display: none`; no MathLive context menu appears on right-click (menuItems is empty).
- Pass/Fail check: computed display `none`; no `.ui-menu` / menu popup element added to the document after the right-click.
- Verified in running app: yes - observed pass
- Notes:

## 5. LaTeX command mode inside math (typing a backslash)

### T-080 | Typing \alpha then Esc completes the command and stays in the math field
- Area: MathLive latex mode
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h, a one at a time.
  3. Press Escape.
  4. Observe focus and the editor JSON.
- Expected: still in the math field; latex `\alpha`.
- Pass/Fail check: activeElement `MATH-FIELD`; JSON latex `\alpha`.
- Verified in running app: yes - observed pass
- Notes:

### T-081 | A second Esc after completing a \command exits the math to the text
- Area: MathLive latex mode
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:339-345
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h, a one at a time.
  3. Press Escape.
  4. Press Escape.
  5. Observe focus and the `position` cell.
- Expected: focus on `.ProseMirror`; `줄 1, 열 2`; math `\alpha` kept.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-082 | Typing \alpha then Enter completes the command and stays in the math field
- Area: MathLive latex mode
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h, a one at a time.
  3. Press Enter.
  4. Observe focus and the editor JSON.
- Expected: still in math; latex `\alpha`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-083 | Typing \alpha then Ctrl+M completes the command and exits the math in one step
- Area: MathLive latex mode
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:342-345,470-474,505-508
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h, a one at a time.
  3. Press Ctrl+M.
  4. Observe focus and the editor JSON.
- Expected: focus in text; math latex `\alpha` (not lost, not empty).
- Pass/Fail check: JSON latex `\alpha`; activeElement `.ProseMirror`.
- Verified in running app: yes - observed pass
- Notes:

### T-084 | Backspace while typing a \command deletes typed characters one by one and only removes the math when it is truly empty
- Area: MathLive latex mode
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:339-355
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l one at a time.
  3. Press Backspace.
  4. Observe focus (still `MATH-FIELD`).
  5. Press Backspace.
  6. Press Backspace.
  7. Observe focus (still `MATH-FIELD`, field empty).
  8. Press Backspace.
  9. Observe the editor JSON and focus.
- Expected: math survives the first three Backspaces; the fourth removes the empty math and focus returns to text.
- Pass/Fail check: observations as stated; final JSON has an empty paragraph.
- Verified in running app: yes - observed pass
- Notes: Observed: final state: empty paragraph, text focus.

### T-085 | Clicking away while typing a \command completes it instead of losing the typed characters
- Area: MathLive latex mode / blur
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:393-400,505-508
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys \, b, e, t, a one at a time.
  4. Left-click the editor at x=600, y=500.
  5. Wait 100 ms.
  6. Observe the editor JSON.
- Expected: math latex `\beta` remains.
- Pass/Fail check: JSON latex `\beta`.
- Verified in running app: yes - observed pass
- Notes:

### T-086 | Switching tabs while typing a \command completes it and saves it in the left note
- Area: MathLive latex mode / note switch
- Kind: interaction
- Source: src/state/workspace.ts:363-368, src/editor/nodes/mathNodeView.ts:510-514
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Alt+N.
  3. Left-click the first `.tab`.
  4. Press End.
  5. Press Ctrl+M.
  6. Press the keys \, g, a, m, m, a one at a time.
  7. Left-click the second `.tab`.
  8. Left-click the first `.tab`.
  9. Observe the editor JSON.
- Expected: first note has text `ab` + math `\gamma`.
- Pass/Fail check: JSON latex `\gamma`.
- Verified in running app: yes - observed pass
- Notes:

### T-087 | A \command unknown to KaTeX triggers the 수식 1개에 알 수 없는 명령이 있습니다 warning on copy-all
- Area: KaTeX validation
- Kind: functional
- Source: src/editor/serialize/validate.ts:23-28, src/commands/exportCommands.ts:21-39
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Escape.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard text and `[data-status="mode"] .notice`.
- Expected: clipboard `$\foo$`; notice ` · 수식 1개에 알 수 없는 명령이 있습니다`; the success notice is not shown.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-088 | Home moves the caret to the line start when the paragraph begins with an inline math node
- Area: text editing / caret around math
- Kind: suspected bug
- Source: src/editor/nodes/mathNodeView.ts:209-211, src/editor/nodes/mathKeymap.ts:99-140
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Escape.
  4. Press the keys c, d one at a time.
  5. Wait 150 ms.
  6. Press Home.
  7. Wait 150 ms.
  8. Observe `window.__simplelatex.editor.state.selection.from`.
- Expected: 1 (before the math) — or at least a position before `c` (2).
- Pass/Fail check: PASS if `selection.from` is 1 or 2; FAIL if it stays 4.
- Verified in running app: yes - observed FAIL: selection stayed at 4; Ctrl+Home also left it at 4 in one run (DOM selection unchanged).
- Notes: Native caret movement does not cross the leading non-editable math. The only way to reach the line start is ArrowLeft into the math and ArrowLeft again to exit before it.

## 6. Inline shortcuts inside math (typed in English input mode)

### T-089 | Typing 1/2 inside math creates the fraction \frac12 and it copies as $\frac12$
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:35 (MathLive default `/` keybinding)
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 1, /, 2 one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field value `\frac12`; clipboard `$\frac12$`.
- Pass/Fail check: `document.activeElement.value === '\\frac12'` before Esc; clipboard text `$\frac12$`.
- Verified in running app: yes - observed pass
- Notes: 

### T-090 | Typing / alone inside empty math creates an empty fraction with two placeholders
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:35
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key /.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\frac{\placeholder{}}{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-091 | Typing x^2+y inside math keeps only 2 in the superscript and puts +y on the baseline
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:36 (MathLive smart superscript)
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, ^, 2, +, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x^2+y`.
- Pass/Fail check: field value `x^2+y` (not `x^{2+y}`).
- Verified in running app: yes - observed pass
- Notes: Observed indirectly: after `x^2` the caret was already at the end of the field (ArrowRight left the math).

### T-092 | Typing e^x inside math produces e^{x}
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:36
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, ^, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `e^{x}`.
- Pass/Fail check: field value `e^{x}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-093 | Typing x_1 inside math produces the subscript x_1
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:36
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, _, 1 one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x_1`.
- Pass/Fail check: field value `x_1`.
- Verified in running app: yes - observed pass
- Notes: 

### T-094 | Typing sqrt inside math produces a square root with an empty placeholder
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:37
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, q, r, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sqrt{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-095 | Typing sqrt then 2 inside math puts 2 under the root
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:37
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, q, r, t one at a time (about 35 ms apart).
  3. Press the key 2.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sqrt2` (MathLive serializes a single-character radicand without braces; renders the same as `\sqrt{2}`).
- Pass/Fail check: field value `\sqrt2` or `\sqrt{2}`.
- Verified in running app: yes - observed pass
- Notes: Observed: `\sqrt2`.

### T-096 | Typing cbrt inside math produces a cube root
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:38
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, b, r, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sqrt[3]{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-097 | Typing nthroot inside math produces a root with an index placeholder
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:39
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, t, h, r, o, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sqrt[\placeholder{}]{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-098 | Typing ( inside math produces auto-sized parentheses \left(\right)
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key (.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left(\right)`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-099 | Typing [ inside math produces auto-sized brackets \left\lbrack\right\rbrack
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key [.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\lbrack\right\rbrack`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-100 | Typing { inside math produces auto-sized braces \left\lbrace\right\rbrace
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key {.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\lbrace\right\rbrace`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-101 | Typing abs inside math produces absolute value bars around a placeholder
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:11
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: `\left|\placeholder{}\right|`; clipboard `$\left|\right|$`.
- Pass/Fail check: field value and clipboard text as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-102 | Typing norm inside math produces double norm bars around a placeholder
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:12
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, o, r, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\|\placeholder{}\right\|`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-103 | Typing pmat inside math produces a 2x2 pmatrix of placeholders
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:13
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, m, a, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}`; clipboard `$\begin{pmatrix} & \\  & \end{pmatrix}$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-104 | Typing bmat inside math produces a 2x2 bmatrix of placeholders
- Area: inline shortcuts / structure
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:14
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, m, a, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-105 | Typing sin inside math produces the function \sin
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sin`.
- Pass/Fail check: field value exactly `\sin`.
- Verified in running app: yes - observed pass
- Notes: 

### T-106 | Typing cos inside math produces \cos
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, o, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\cos`.
- Pass/Fail check: field value exactly `\cos`.
- Verified in running app: yes - observed pass
- Notes: 

### T-107 | Typing tan inside math produces \tan
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, a, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\tan`.
- Pass/Fail check: field value exactly `\tan`.
- Verified in running app: yes - observed pass
- Notes: 

### T-108 | Typing cot inside math produces \cot
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\cot`.
- Pass/Fail check: field value exactly `\cot`.
- Verified in running app: yes - observed pass
- Notes: 

### T-109 | Typing sec inside math produces \sec
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, e, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sec`.
- Pass/Fail check: field value exactly `\sec`.
- Verified in running app: yes - observed pass
- Notes: 

### T-110 | Typing csc inside math produces \csc
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, s, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\csc`.
- Pass/Fail check: field value exactly `\csc`.
- Verified in running app: yes - observed pass
- Notes: 

### T-111 | Typing arcsin inside math produces \arcsin
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\arcsin`.
- Pass/Fail check: field value exactly `\arcsin`.
- Verified in running app: yes - observed pass
- Notes: 

### T-112 | Typing arccos inside math produces \arccos
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\arccos`.
- Pass/Fail check: field value exactly `\arccos`.
- Verified in running app: yes - observed pass
- Notes: 

### T-113 | Typing arctan inside math produces \arctan
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, t, a, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\arctan`.
- Pass/Fail check: field value exactly `\arctan`.
- Verified in running app: yes - observed pass
- Notes: 

### T-114 | Typing arcsec inside math produces \operatorname{arcsec}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, e, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcsec}`.
- Pass/Fail check: field value exactly `\operatorname{arcsec}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-115 | Typing arccsc inside math produces \operatorname{arccsc}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, s, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccsc}`.
- Pass/Fail check: field value exactly `\operatorname{arccsc}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-116 | Typing arccot inside math produces \operatorname{arccot}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:17
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccot}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-117 | Typing sinh inside math produces \sinh
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sinh`.
- Pass/Fail check: field value exactly `\sinh`.
- Verified in running app: yes - observed pass
- Notes: 

### T-118 | Typing cosh inside math produces \cosh
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, o, s, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\cosh`.
- Pass/Fail check: field value exactly `\cosh`.
- Verified in running app: yes - observed pass
- Notes: 

### T-119 | Typing tanh inside math produces \tanh
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, a, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\tanh`.
- Pass/Fail check: field value exactly `\tanh`.
- Verified in running app: yes - observed pass
- Notes: 

### T-120 | Typing coth inside math produces \coth
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, o, t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\coth`.
- Pass/Fail check: field value exactly `\coth`.
- Verified in running app: yes - observed pass
- Notes: 

### T-121 | Typing sech inside math produces \operatorname{sech}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, e, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{sech}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-122 | Typing csch inside math produces \operatorname{csch}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:18
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, s, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{csch}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-123 | Typing arsinh inside math produces \operatorname{arsinh}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, s, i, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arsinh}`.
- Pass/Fail check: field value exactly `\operatorname{arsinh}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-124 | Typing arcosh inside math produces \operatorname{arcosh}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, o, s, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcosh}`.
- Pass/Fail check: field value exactly `\operatorname{arcosh}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-125 | Typing artanh inside math produces \operatorname{artanh}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, t, a, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{artanh}`.
- Pass/Fail check: field value exactly `\operatorname{artanh}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-126 | Typing arcsech inside math produces \operatorname{arcsech}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, e, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcsech}`.
- Pass/Fail check: field value exactly `\operatorname{arcsech}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-127 | Typing arccsch inside math produces \operatorname{arccsch}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, s, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccsch}`.
- Pass/Fail check: field value exactly `\operatorname{arccsch}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-128 | Typing arcsinh inside math produces \operatorname{arcsinh} even though arcsin converts first
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:19
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, i, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcsinh}`.
- Pass/Fail check: field value exactly that string (not `\arcsin h`).
- Verified in running app: yes - observed pass
- Notes: 

### T-129 | Typing arccosh inside math produces \operatorname{arccosh}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, s, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccosh}`.
- Pass/Fail check: field value exactly `\operatorname{arccosh}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-130 | Typing arctanh inside math produces \operatorname{arctanh}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, t, a, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arctanh}`.
- Pass/Fail check: field value exactly `\operatorname{arctanh}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-131 | Typing arcoth inside math produces \operatorname{arcoth}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:20
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, o, t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcoth}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-132 | Typing arccoth inside math produces \operatorname{arccoth}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:21
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccoth}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-133 | Typing exp inside math produces \exp
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, x, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\exp`.
- Pass/Fail check: field value exactly `\exp`.
- Verified in running app: yes - observed pass
- Notes: 

### T-134 | Typing ln inside math produces \ln
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ln`.
- Pass/Fail check: field value exactly `\ln`.
- Verified in running app: yes - observed pass
- Notes: 

### T-135 | Typing lg inside math produces \lg
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\lg`.
- Pass/Fail check: field value exactly `\lg`.
- Verified in running app: yes - observed pass
- Notes: 

### T-136 | Typing log inside math produces plain \log without a subscript placeholder
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:22
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, o, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\log`.
- Pass/Fail check: field value exactly `\log` (MathLive's default would be `\log_{\placeholder{}}`).
- Verified in running app: yes - observed pass
- Notes: 

### T-137 | Typing lim inside math produces \lim with a subscript x→a placeholder pair and copies as $\lim_{\to}$
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:52
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `\lim_{\placeholder{}\to\placeholder{}}`; clipboard `$\lim_{\to}$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-138 | Typing liminf inside math produces \liminf as listed in the shortcut panel
- Area: inline shortcuts / functions
- Kind: suspected bug
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/shortcuts.ts:24
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m, i, n, f one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\liminf` (or `\liminf_{...}`), as the panel row 극한 lists `liminf`.
- Pass/Fail check: PASS if the value starts with `\liminf`; FAIL if it is `\lim_{\inf\to\placeholder{}}`.
- Verified in running app: yes - observed FAIL: value was `\lim_{\inf\to\placeholder{}}` (lim converts first, then inf converts inside its subscript)
- Notes: The catalog promises `liminf` but the `lim` prefix converts before the longer trigger can complete.

### T-139 | Typing limsup inside math produces \limsup as listed in the shortcut panel
- Area: inline shortcuts / functions
- Kind: suspected bug
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/shortcuts.ts:23
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m, s, u, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\limsup`.
- Pass/Fail check: PASS if the value starts with `\limsup`; FAIL if it is `\lim_{\sup\to\placeholder{}}`.
- Verified in running app: yes - observed FAIL: value was `\lim_{\sup\to\placeholder{}}`
- Notes: Same prefix problem as liminf.

### T-140 | Typing max inside math produces \max
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:53
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, a, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\max`.
- Pass/Fail check: field value exactly `\max`.
- Verified in running app: yes - observed pass
- Notes: 

### T-141 | Typing min inside math produces \min
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:53
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\min`.
- Pass/Fail check: field value exactly `\min`.
- Verified in running app: yes - observed pass
- Notes: 

### T-142 | Typing argmax inside math produces an arg max operator with a subscript placeholder and copies without a KaTeX warning
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/serialize/normalize.ts:144-162
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, g, m, a, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}`; clipboard `$\operatorname*{\mathrm{arg~max}}_{}$`; notice is the success notice, not the unknown-command warning.
- Pass/Fail check: field value, clipboard, and `[data-status="mode"] .notice` text ` · 전체를 LaTeX로 복사했습니다`.
- Verified in running app: yes - observed pass
- Notes: normalize only rewrites `\operatorname{\mathrm{..}}`, not the starred form; confirm KaTeX accepts it. Observed: value and clipboard; notice not checked.

### T-143 | Typing sup inside math produces \sup and not \supset
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:23
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, u, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sup`.
- Pass/Fail check: field value exactly `\sup`.
- Verified in running app: yes - observed pass
- Notes: 

### T-144 | Typing inf inside math produces \inf
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:24
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, f one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\inf`.
- Pass/Fail check: field value `\inf`.
- Verified in running app: yes - observed pass
- Notes: 

### T-145 | Typing det inside math produces \det
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:55
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\det`.
- Pass/Fail check: field value `\det`.
- Verified in running app: yes - observed pass
- Notes: 

### T-146 | Typing tr inside empty math produces \operatorname{tr}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:25
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{tr}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-147 | Typing str inside math does not convert the trailing tr because it follows a letter
- Area: inline shortcuts / context rules
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:5-6,25
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, t, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `str` (plain letters).
- Pass/Fail check: field value `str` with no `\operatorname`.
- Verified in running app: yes - observed pass
- Notes: 

### T-148 | Typing rank inside math produces \operatorname{rank}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:26
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, a, n, k one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{rank}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-149 | Typing dim inside math produces \dim
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:27
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, i, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\dim`.
- Pass/Fail check: field value exactly `\dim`.
- Verified in running app: yes - observed pass
- Notes: 

### T-150 | Typing ker inside math produces \ker
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:28
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, e, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ker`.
- Pass/Fail check: field value exactly `\ker`.
- Verified in running app: yes - observed pass
- Notes: 

### T-151 | Typing gcd inside math produces \gcd
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:57
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys g, c, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\gcd`.
- Pass/Fail check: field value exactly `\gcd`.
- Verified in running app: yes - observed pass
- Notes: 

### T-152 | Typing lcm inside math produces \operatorname{lcm}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:57
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, c, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{lcm}`.
- Pass/Fail check: field value exactly `\operatorname{lcm}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-153 | Typing mod inside math produces \bmod followed by a placeholder and copies as $\bmod$
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:57
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, o, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `\bmod\placeholder{}`; clipboard `$\bmod$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-154 | Typing Re inside math produces \operatorname{Re}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:58
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys R, e one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{Re}`.
- Pass/Fail check: field value exactly `\operatorname{Re}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-155 | Typing Im inside math produces \operatorname{Im}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:58
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys I, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{Im}`.
- Pass/Fail check: field value exactly `\operatorname{Im}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-156 | Typing arg inside math produces \arg
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:58
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\arg`.
- Pass/Fail check: field value exactly `\arg`.
- Verified in running app: yes - observed pass
- Notes: 

### T-157 | Typing erf inside math produces \operatorname{erf}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:59
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, r, f one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{erf}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-158 | Typing erfc inside math produces \operatorname{erfc}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:59
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, r, f, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{erfc}`.
- Pass/Fail check: field value exactly `\operatorname{erfc}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-159 | Typing sgn inside math produces \operatorname{sgn}
- Area: inline shortcuts / functions
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:29
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, g, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{sgn}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-160 | Typing alpha inside math produces \alpha
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:63
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\alpha`.
- Pass/Fail check: field value exactly `\alpha`.
- Verified in running app: yes - observed pass
- Notes: 

### T-161 | Typing beta inside math produces \beta
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:64
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\beta`.
- Pass/Fail check: field value exactly `\beta`.
- Verified in running app: yes - observed pass
- Notes: 

### T-162 | Typing gamma inside math produces \gamma
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:65
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys g, a, m, m, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\gamma`.
- Pass/Fail check: field value exactly `\gamma`.
- Verified in running app: yes - observed pass
- Notes: 

### T-163 | Typing delta inside math produces \delta
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:66
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, l, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\delta`.
- Pass/Fail check: field value exactly `\delta`.
- Verified in running app: yes - observed pass
- Notes: 

### T-164 | Typing epsilon inside math produces \epsilon
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:67
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, p, s, i, l, o, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\epsilon`.
- Pass/Fail check: field value exactly `\epsilon`.
- Verified in running app: yes - observed pass
- Notes: 

### T-165 | Typing zeta inside math produces \zeta
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:68
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys z, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\zeta`.
- Pass/Fail check: field value exactly `\zeta`.
- Verified in running app: yes - observed pass
- Notes: 

### T-166 | Typing eta inside math produces \eta
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:69
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\eta`.
- Pass/Fail check: field value exactly `\eta`.
- Verified in running app: yes - observed pass
- Notes: 

### T-167 | Typing theta inside math produces \theta
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:70
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\theta`.
- Pass/Fail check: field value exactly `\theta`.
- Verified in running app: yes - observed pass
- Notes: 

### T-168 | Typing iota inside math produces \iota
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:71
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, o, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\iota`.
- Pass/Fail check: field value exactly `\iota`.
- Verified in running app: yes - observed pass
- Notes: 

### T-169 | Typing kappa inside math produces \kappa
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:72
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, a, p, p, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\kappa`.
- Pass/Fail check: field value exactly `\kappa`.
- Verified in running app: yes - observed pass
- Notes: 

### T-170 | Typing lambda inside math produces \lambda
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:73
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, a, m, b, d, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\lambda`.
- Pass/Fail check: field value exactly `\lambda`.
- Verified in running app: yes - observed pass
- Notes: 

### T-171 | Typing mu inside math produces \mu
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:74
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, u one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mu`.
- Pass/Fail check: field value exactly `\mu`.
- Verified in running app: yes - observed pass
- Notes: 

### T-172 | Typing nu inside math produces \nu
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:75
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, u one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nu`.
- Pass/Fail check: field value exactly `\nu`.
- Verified in running app: yes - observed pass
- Notes: 

### T-173 | Typing xi inside math produces \xi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:76
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\xi`.
- Pass/Fail check: field value exactly `\xi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-174 | Typing pi inside math produces \pi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:77
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\pi`.
- Pass/Fail check: field value exactly `\pi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-175 | Typing rho inside math produces \rho
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:78
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, h, o one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\rho`.
- Pass/Fail check: field value exactly `\rho`.
- Verified in running app: yes - observed pass
- Notes: 

### T-176 | Typing sigma inside math produces \sigma
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:79
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, g, m, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sigma`.
- Pass/Fail check: field value exactly `\sigma`.
- Verified in running app: yes - observed pass
- Notes: 

### T-177 | Typing tau inside math produces \tau
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:80
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, a, u one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\tau`.
- Pass/Fail check: field value exactly `\tau`.
- Verified in running app: yes - observed pass
- Notes: 

### T-178 | Typing upsilon inside math produces \upsilon
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:81
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys u, p, s, i, l, o, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\upsilon`.
- Pass/Fail check: field value exactly `\upsilon`.
- Verified in running app: yes - observed pass
- Notes: 

### T-179 | Typing phi inside math produces \phi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:82
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, h, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\phi`.
- Pass/Fail check: field value exactly `\phi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-180 | Typing chi inside math produces \chi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:83
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, h, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\chi`.
- Pass/Fail check: field value exactly `\chi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-181 | Typing psi inside math produces \psi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:84
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, s, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\psi`.
- Pass/Fail check: field value exactly `\psi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-182 | Typing omega inside math produces \omega
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:85
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, m, e, g, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\omega`.
- Pass/Fail check: field value exactly `\omega`.
- Verified in running app: yes - observed pass
- Notes: 

### T-183 | Typing Omega inside math produces the capital \Omega
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:95
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys O, m, e, g, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Omega`.
- Pass/Fail check: field value exactly `\Omega`.
- Verified in running app: yes - observed pass
- Notes: 

### T-184 | Typing Gamma inside math produces \Gamma
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:86
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys G, a, m, m, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Gamma`.
- Pass/Fail check: field value exactly `\Gamma`.
- Verified in running app: yes - observed pass
- Notes: 

### T-185 | Typing Delta inside math produces \Delta
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:87
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys D, e, l, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Delta`.
- Pass/Fail check: field value exactly `\Delta`.
- Verified in running app: yes - observed pass
- Notes: 

### T-186 | Typing Theta inside math produces \Theta
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys T, h, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Theta`.
- Pass/Fail check: field value exactly `\Theta`.
- Verified in running app: yes - observed pass
- Notes: 

### T-187 | Typing Lambda inside math produces \Lambda
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:89
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys L, a, m, b, d, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Lambda`.
- Pass/Fail check: field value exactly `\Lambda`.
- Verified in running app: yes - observed pass
- Notes: 

### T-188 | Typing Xi inside math produces \Xi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys X, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Xi`.
- Pass/Fail check: field value exactly `\Xi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-189 | Typing Pi inside math produces \Pi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:91
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys P, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Pi`.
- Pass/Fail check: field value exactly `\Pi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-190 | Typing Sigma inside math produces \Sigma
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys S, i, g, m, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Sigma`.
- Pass/Fail check: field value exactly `\Sigma`.
- Verified in running app: yes - observed pass
- Notes: 

### T-191 | Typing Phi inside math produces \Phi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:93
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys P, h, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Phi`.
- Pass/Fail check: field value exactly `\Phi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-192 | Typing Psi inside math produces \Psi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:94
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys P, s, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Psi`.
- Pass/Fail check: field value exactly `\Psi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-193 | Typing varepsilon inside math produces \varepsilon
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:96
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, a, r, e, p, s, i, l, o, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\varepsilon`.
- Pass/Fail check: field value exactly `\varepsilon`.
- Verified in running app: yes - observed pass
- Notes: 

### T-194 | Typing vartheta inside math produces \vartheta
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:97
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, a, r, t, h, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\vartheta`.
- Pass/Fail check: field value exactly `\vartheta`.
- Verified in running app: yes - observed pass
- Notes: 

### T-195 | Typing varphi inside math produces \varphi
- Area: inline shortcuts / Greek letters
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:98
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, a, r, p, h, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\varphi`.
- Pass/Fail check: field value exactly `\varphi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-196 | Typing pin inside math converts pi and leaves n as a separate letter
- Area: inline shortcuts / context rules
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:72-73
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\pi n` (the `in` shortcut does not fire after the letter i).
- Pass/Fail check: field value `\pi n`.
- Verified in running app: yes - observed pass
- Notes: 

### T-197 | Typing sum inside math produces \sum with lower and upper limit placeholders and copies as $\sum_{}^{}$
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:101
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, u, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `\sum_{\placeholder{}}^{\placeholder{}}`; clipboard `$\sum_{}^{}$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-198 | Typing prod inside math produces \prod with limit placeholders
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:102
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\prod_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-199 | Typing int inside math produces a plain \int without limit placeholders
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:32
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\int`.
- Pass/Fail check: field value exactly `\int`.
- Verified in running app: yes - observed pass
- Notes: 

### T-200 | Typing mint inside math gives \min t and does not convert int after a letter
- Area: inline shortcuts / context rules
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:5-6,32
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\min t`.
- Pass/Fail check: field value `\min t` (no `\int`).
- Verified in running app: yes - observed pass
- Notes: 

### T-201 | Typing defint inside math produces \int with lower and upper limit placeholders
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:104
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, f, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\int_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-202 | Typing oint inside math produces \oint
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:33
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\oint`.
- Pass/Fail check: field value exactly `\oint`.
- Verified in running app: yes - observed pass
- Notes: 

### T-203 | Typing iint inside math produces \iint
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:34
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\iint`.
- Pass/Fail check: field value exactly `\iint`.
- Verified in running app: yes - observed pass
- Notes: 

### T-204 | Typing iiint inside math produces \iiint
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:35
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\iiint`.
- Pass/Fail check: field value exactly `\iiint`.
- Verified in running app: yes - observed pass
- Notes: 

### T-205 | Typing dv inside math produces the derivative fraction d□/d□ with upright d
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:36
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, v one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `\frac{\mathrm{d}\placeholder{}}{\mathrm{d}\placeholder{}}`; clipboard `$\frac{\mathrm{d}}{\mathrm{d}}$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-206 | Typing pdv inside math produces the partial derivative fraction ∂□/∂□
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:37
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, d, v one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\frac{\partial\placeholder{}}{\partial\placeholder{}}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-207 | Typing partial inside math produces \partial
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:38, src/editor/mathlive/shortcutCatalog.ts:108
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, a, r, t, i, a, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\partial`.
- Pass/Fail check: field value exactly `\partial`.
- Verified in running app: yes - observed pass
- Notes: 

### T-208 | Typing del inside math produces \partial
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:38, src/editor/mathlive/shortcutCatalog.ts:108
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\partial`.
- Pass/Fail check: field value exactly `\partial`.
- Verified in running app: yes - observed pass
- Notes: 

### T-209 | Typing nabla inside math produces \nabla
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:109
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, a, b, l, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla`.
- Pass/Fail check: field value exactly `\nabla`.
- Verified in running app: yes - observed pass
- Notes: 

### T-210 | Typing grad inside math produces \nabla
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:109
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys g, r, a, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla`.
- Pass/Fail check: field value exactly `\nabla`.
- Verified in running app: yes - observed pass
- Notes: 

### T-211 | Typing div inside math produces divergence \nabla\cdot
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:39
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, i, v one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla\cdot`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-212 | Typing curl inside math produces \nabla\times
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:40
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, u, r, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla\times`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-213 | Typing lap inside math produces the Laplacian \nabla^{2}
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:41
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, a, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla^{2}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-214 | Typing oo inside math produces \infty
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:113
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, o one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\infty`.
- Pass/Fail check: field value exactly `\infty`.
- Verified in running app: yes - observed pass
- Notes: 

### T-215 | Typing infty inside math produces \infty
- Area: inline shortcuts / calculus
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:113
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, f, t, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\infty`.
- Pass/Fail check: field value exactly `\infty`.
- Verified in running app: yes - observed pass
- Notes: 

### T-216 | Typing vec inside math produces \vec with an empty placeholder
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:44
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `\vec{\placeholder{}}`; clipboard `$\vec{}$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-217 | Typing hat inside math produces \hat with an empty placeholder
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:46
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, a, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\hat{\placeholder{}}`.
- Pass/Fail check: field value exactly `\hat{\placeholder{}}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-218 | Typing dot inside math produces \dot with an empty placeholder
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\dot{\placeholder{}}`.
- Pass/Fail check: field value exactly `\dot{\placeholder{}}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-219 | Typing ddot inside math produces \ddot with an empty placeholder
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, d, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ddot{\placeholder{}}`.
- Pass/Fail check: field value exactly `\ddot{\placeholder{}}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-220 | Typing bar inside math produces \bar with an empty placeholder
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, a, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\bar{\placeholder{}}`.
- Pass/Fail check: field value exactly `\bar{\placeholder{}}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-221 | Typing tilde inside math produces \tilde with an empty placeholder
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, i, l, d, e one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\tilde{\placeholder{}}`.
- Pass/Fail check: field value exactly `\tilde{\placeholder{}}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-222 | Typing vec a = b inside math exits the accent before = so the result is \vec{a}=b
- Area: inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:39-51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, a, =, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\vec{a}=b`.
- Pass/Fail check: field value exactly `\vec{a}=b`.
- Verified in running app: yes - observed pass
- Notes: 

### T-223 | Typing vec F / m inside math makes the whole accent the numerator: \frac{\vec{F}}{m}
- Area: inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:45-47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, /, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\frac{\vec{F}}{m}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-224 | Typing dot theta inside math keeps letters inside the accent so the result is \dot{\theta}
- Area: inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:3-8,42
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, o, t, t, h, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\dot{\theta}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-225 | Typing vec F times B inside math moves the converted \times out of the accent: \vec{F}\times B
- Area: inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:53-74
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, t, i, m, e, s, B one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\vec{F}\times B`.
- Pass/Fail check: field value exactly that string (not `\vec{F\times B}`).
- Verified in running app: yes - observed pass
- Notes: 

### T-226 | Typing vec F, Backspace, 2 inside math keeps the digit inside the emptied accent: \vec{2}
- Area: inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:30-37
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Press the key 2.
  5. Wait 200 ms.
  6. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\vec{2}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-227 | Typing vec a + inside math (operator typed as a symbol) exits the accent before +
- Area: inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, a, + one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\vec{a}+`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-228 | Typing bf then F inside math gives bold \mathbf{F}
- Area: inline shortcuts / styled placeholders
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:14-17,38-66, src/editor/mathlive/shortcuts.ts:45
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, f one at a time (about 35 ms apart).
  3. Press the key F.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbf{F}`.
- Pass/Fail check: field value exactly that string (not plain `F`).
- Verified in running app: yes - observed pass
- Notes: 

### T-229 | After bf F, the next letter typed inside math is not bold: \mathbf{F}x
- Area: inline shortcuts / styled placeholders
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, f one at a time (about 35 ms apart).
  3. Press the key F.
  4. Press the key x.
  5. Wait 200 ms.
  6. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbf{F}x`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-230 | Typing rm then N inside math gives upright \mathrm{N}
- Area: inline shortcuts / styled placeholders
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:16,58-64, src/editor/mathlive/shortcuts.ts:59
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, m one at a time (about 35 ms apart).
  3. Press the key N.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathrm{N}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-231 | After rm N, further letters inside math stay upright: \mathrm{Ns}
- Area: inline shortcuts / styled placeholders
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:63-65
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, m one at a time (about 35 ms apart).
  3. Press the key N.
  4. Press the key s.
  5. Wait 200 ms.
  6. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathrm{Ns}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-232 | Typing rm then kg inside math gives an upright unit (observed \operatorname{kg} instead of \mathrm{kg})
- Area: inline shortcuts / styled placeholders
- Kind: edge case
- Source: src/editor/mathlive/styledPlaceholder.ts:16,58-65, src/editor/mathlive/shortcuts.ts:59,75-76
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, m one at a time (about 35 ms apart).
  3. Press the keys k, g one at a time (about 35 ms apart).
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
  6. Press Escape.
  7. Press Ctrl+Shift+C.
  8. Observe the clipboard text.
- Expected: an upright `kg`; per the styled placeholder design `\mathrm{kg}`.
- Pass/Fail check: PASS if the field value is `\mathrm{kg}`; FAIL otherwise.
- Verified in running app: yes - observed FAIL: value was `\operatorname{kg}` instead of `\mathrm{kg}` (the kg unit shortcut fired inside the rm placeholder)
- Notes: 

### T-233 | Typing x_ then rm then max inside math converts max to \max inside the subscript
- Area: inline shortcuts / styled placeholders
- Kind: edge case
- Source: src/editor/mathlive/styledPlaceholder.ts:33,63-64, src/editor/mathlive/shortcutCatalog.ts:36,53
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, _ one at a time (about 35 ms apart).
  3. Press the keys r, m one at a time (about 35 ms apart).
  4. Press the keys m, a, x one at a time (about 35 ms apart).
  5. Wait 200 ms.
  6. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: an upright `max` in the subscript: `x_{\max}` or `x_{\mathrm{max}}` (both render upright).
- Pass/Fail check: field value is `x_{\max}` or `x_{\mathrm{max}}`.
- Verified in running app: yes - observed pass
- Notes: Users who want an upright `max` label in a subscript get the operator `\max` instead; acceptable visually. Observed `x_{\max}`: the rm group disappears because max converts.

### T-234 | Typing cross inside math produces \times
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, r, o, s, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\times`.
- Pass/Fail check: field value exactly `\times`.
- Verified in running app: yes - observed pass
- Notes: 

### T-235 | Typing times inside math produces \times
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:51, src/editor/mathlive/shortcutCatalog.ts:134
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, i, m, e, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\times`.
- Pass/Fail check: field value exactly `\times`.
- Verified in running app: yes - observed pass
- Notes: 

### T-236 | Typing * inside math produces \cdot
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:134
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key *.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\cdot`.
- Pass/Fail check: field value `\cdot`.
- Verified in running app: yes - observed pass
- Notes: 

### T-237 | Typing ket inside math produces |□⟩
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:52
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, e, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left|\placeholder{}\right\rangle`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-238 | Typing bra inside math produces ⟨□|
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:53
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, r, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\langle\placeholder{}\right|`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-239 | Typing braket inside math produces ⟨□|□⟩ as listed in the shortcut panel
- Area: inline shortcuts / physics
- Kind: suspected bug
- Source: src/editor/mathlive/shortcuts.ts:54, src/editor/mathlive/shortcutCatalog.ts:126
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, r, a, k, e, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle`.
- Pass/Fail check: PASS if the value equals that string; FAIL otherwise.
- Verified in running app: yes - observed FAIL: value was `\left\langle\left|\placeholder{}\right\rangle\right|` (bra converts after 3 letters, then ket converts inside it)
- Notes: The trigger `braket` can never complete because its prefix `bra` is itself a shortcut.

### T-240 | Typing avg inside math produces ⟨□⟩
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:55
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, v, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\langle\placeholder{}\right\rangle`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-241 | Typing dag inside math produces the dagger superscript ^{\dagger}
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:56
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, a, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `^{\dagger}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-242 | Typing hbar inside math produces \hbar
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:57
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, b, a, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\hbar`.
- Pass/Fail check: field value exactly `\hbar`.
- Verified in running app: yes - observed pass
- Notes: 

### T-243 | Typing ell inside math produces \ell
- Area: inline shortcuts / physics
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:58
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, l, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ell`.
- Pass/Fail check: field value exactly `\ell`.
- Verified in running app: yes - observed pass
- Notes: 

### T-244 | Typing +- inside math produces \pm
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:135
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys +, - one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\pm`.
- Pass/Fail check: field value `\pm`.
- Verified in running app: yes - observed pass
- Notes: 

### T-245 | Typing a-+b inside math produces a\mp b
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:62
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, -, +, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `a\mp b`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-246 | Typing <= inside math produces \le
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, = one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\le`.
- Pass/Fail check: field value exactly `\le`.
- Verified in running app: yes - observed pass
- Notes: 

### T-247 | Typing >= inside math produces \ge
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, = one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ge`.
- Pass/Fail check: field value exactly `\ge`.
- Verified in running app: yes - observed pass
- Notes: 

### T-248 | Typing != inside math produces \ne
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys !, = one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ne`.
- Pass/Fail check: field value exactly `\ne`.
- Verified in running app: yes - observed pass
- Notes: 

### T-249 | Typing -> inside math produces \to
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, > one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\to`.
- Pass/Fail check: field value exactly `\to`.
- Verified in running app: yes - observed pass
- Notes: 

### T-250 | Typing => inside math produces \Rightarrow
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys =, > one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Rightarrow`.
- Pass/Fail check: field value exactly `\Rightarrow`.
- Verified in running app: yes - observed pass
- Notes: 

### T-251 | Typing <=> inside math produces \iff
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, =, > one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\iff`.
- Pass/Fail check: field value exactly `\iff`.
- Verified in running app: yes - observed pass
- Notes: 

### T-252 | Typing ~~ inside math produces \approx
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:139
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys ~, ~ one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\approx`.
- Pass/Fail check: field value exactly `\approx`.
- Verified in running app: yes - observed pass
- Notes: 

### T-253 | Typing -= inside math produces \equiv
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:139
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, = one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\equiv`.
- Pass/Fail check: field value exactly `\equiv`.
- Verified in running app: yes - observed pass
- Notes: 

### T-254 | Typing approx inside math produces \approx
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:63
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, p, p, r, o, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\approx`.
- Pass/Fail check: field value exactly `\approx`.
- Verified in running app: yes - observed pass
- Notes: 

### T-255 | Typing sim inside math produces \sim
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:64
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sim`.
- Pass/Fail check: field value exactly `\sim`.
- Verified in running app: yes - observed pass
- Notes: 

### T-256 | Typing propto inside math produces \propto
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:65
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, p, t, o one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\propto`.
- Pass/Fail check: field value exactly `\propto`.
- Verified in running app: yes - observed pass
- Notes: 

### T-257 | Typing prop inside math produces \propto
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:65, src/editor/mathlive/shortcutCatalog.ts:142
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\propto`.
- Pass/Fail check: field value exactly `\propto`.
- Verified in running app: yes - observed pass
- Notes: 

### T-258 | Typing x>>y inside math produces x\gg y
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:66
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, >, >, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x\gg y`.
- Pass/Fail check: field value exactly `x\gg y`.
- Verified in running app: yes - observed pass
- Notes: 

### T-259 | Typing x<<y inside math produces x\ll y
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:67
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, <, <, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x\ll y`.
- Pass/Fail check: field value exactly `x\ll y`.
- Verified in running app: yes - observed pass
- Notes: 

### T-260 | Typing perp inside math produces \perp
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:68
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, e, r, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\perp`.
- Pass/Fail check: field value exactly `\perp`.
- Verified in running app: yes - observed pass
- Notes: 

### T-261 | Typing para inside math produces \parallel
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:69
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, a, r, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\parallel`.
- Pass/Fail check: field value exactly `\parallel`.
- Verified in running app: yes - observed pass
- Notes: 

### T-262 | Typing ang inside math produces \angle
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:70
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, n, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\angle`.
- Pass/Fail check: field value exactly `\angle`.
- Verified in running app: yes - observed pass
- Notes: 

### T-263 | Typing :. inside math produces \therefore
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:71, src/editor/mathlive/shortcutCatalog.ts:145
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys :, . one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\therefore`.
- Pass/Fail check: field value exactly `\therefore`.
- Verified in running app: yes - observed pass
- Notes: 

### T-264 | Typing therefore inside math produces \therefore
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:71, src/editor/mathlive/shortcutCatalog.ts:145
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h, e, r, e, f, o, r, e one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\therefore`.
- Pass/Fail check: field value exactly `\therefore`.
- Verified in running app: yes - observed pass
- Notes: 

### T-265 | Typing in inside empty math produces \in
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:73
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\in`.
- Pass/Fail check: field value exactly `\in`.
- Verified in running app: yes - observed pass
- Notes: 

### T-266 | Typing forall inside math produces \forall
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:146
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, o, r, a, l, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\forall`.
- Pass/Fail check: field value exactly `\forall`.
- Verified in running app: yes - observed pass
- Notes: 

### T-267 | Typing exists inside math produces \exists
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:146
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, x, i, s, t, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\exists`.
- Pass/Fail check: field value exactly `\exists`.
- Verified in running app: yes - observed pass
- Notes: 

### T-268 | Typing x in A with spaces inside math produces x ∈ A
- Area: inline shortcuts / context rules
- Kind: suspected bug
- Source: src/editor/mathlive/shortcuts.ts:5-6,72-73
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, Space, i, n, Space, A one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x\in A` (a user typing a set membership with spaces).
- Pass/Fail check: PASS if the value contains `\in`; FAIL if it is `xinA`.
- Verified in running app: yes - observed FAIL: value was `xinA` (spaces are not inserted in math, and `in` right after the letter x does not convert)
- Notes: The `in` rule (not after a letter) blocks the most common use. The space key is swallowed in math mode, so the user has no separator; only `x` → ArrowRight style tricks or `\in` typing work.

### T-269 | Typing NN inside math produces \mathbb{N}
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys N, N one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{N}`.
- Pass/Fail check: field value exactly `\mathbb{N}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-270 | Typing ZZ inside math produces \mathbb{Z}
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys Z, Z one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{Z}`.
- Pass/Fail check: field value exactly `\mathbb{Z}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-271 | Typing QQ inside math produces \mathbb{Q}
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys Q, Q one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{Q}`.
- Pass/Fail check: field value exactly `\mathbb{Q}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-272 | Typing RR inside math produces \mathbb{R}
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys R, R one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{R}`.
- Pass/Fail check: field value exactly `\mathbb{R}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-273 | Typing CC inside math produces \mathbb{C}
- Area: inline shortcuts / relations
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys C, C one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{C}`.
- Pass/Fail check: field value exactly `\mathbb{C}`.
- Verified in running app: yes - observed pass
- Notes: 

### T-274 | Typing 3mm inside math produces the upright unit and copies as $3\mathrm{mm}$
- Area: inline shortcuts / units
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:150, src/editor/serialize/normalize.ts:144-157
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, m, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `3\operatorname{\mathrm{mm}}`; clipboard `$3\mathrm{mm}$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-275 | Typing 5kg inside math produces the upright unit kg
- Area: inline shortcuts / units
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 5, k, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `5\operatorname{\mathrm{kg}}`; clipboard `$5\mathrm{kg}$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-276 | Typing 5cm inside math produces the upright unit cm
- Area: inline shortcuts / units
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 5, c, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `5\operatorname{\mathrm{cm}}`; clipboard `$5\mathrm{cm}$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-277 | Typing 5km inside math produces the upright unit km
- Area: inline shortcuts / units
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 5, k, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `5\operatorname{\mathrm{km}}`; clipboard `$5\mathrm{km}$`.
- Pass/Fail check: field value and clipboard as stated.
- Verified in running app: yes - observed pass
- Notes: 

### T-278 | Typing 3rad inside math produces 3\mathrm{rad}
- Area: inline shortcuts / units
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:76
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, r, a, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `3\mathrm{rad}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-279 | Typing xmm inside math does not convert mm because it does not follow a number
- Area: inline shortcuts / units
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:75, src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, m, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `xmm`.
- Pass/Fail check: field value `xmm`.
- Verified in running app: yes - observed pass
- Notes: 

### T-280 | Typing yrad inside math does not convert rad after a letter
- Area: inline shortcuts / units
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:76
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys y, r, a, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `yrad` (no `\mathrm{rad}`).
- Pass/Fail check: field value has no `\mathrm{rad}`.
- Verified in running app: yes - observed pass
- Notes: Observed: `yrad`.

### T-281 | Typing f'' inside math produces f^{\prime\prime} instead of the KaTeX-unknown \doubleprime
- Area: inline shortcuts / KaTeX compatibility
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:79
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, ', ' one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `f^{\prime\prime}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-282 | Typing a?=b inside math produces a \overset{?}{=} b
- Area: inline shortcuts / KaTeX compatibility
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:82
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, ?, =, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `a\overset{?}{=}b`.
- Pass/Fail check: PASS if the value contains `\overset{?}{=}`.
- Verified in running app: yes - observed FAIL: in headless Chromium the value was `\frac{a}{=b}` (the `?` keystroke was treated as `/`); recheck in real Chrome with a US layout
- Notes: Possibly an automation artefact of how Shift+/ is synthesized; if it reproduces with a real keyboard it is a bug.

### T-283 | Typing a//b inside math produces a literal slash a/b
- Area: inline shortcuts / KaTeX compatibility
- Kind: suspected bug
- Source: src/editor/mathlive/shortcuts.ts:83
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, /, /, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `a/b` (the `//` shortcut is remapped to `/`).
- Pass/Fail check: PASS if the value is `a/b`; FAIL if it contains `\frac`.
- Verified in running app: yes - observed FAIL: value was `\frac{a}{\frac{b}{\placeholder{}}}`
- Notes: `/` is a MathLive keybinding that builds a fraction immediately, so the `//` inline shortcut never sees two slashes. The custom entry is dead.

### T-284 | Typing ch inside math stays the two letters ch because the cosh abbreviation is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ch`.
- Pass/Fail check: field value exactly `ch`.
- Verified in running app: yes - observed pass
- Notes: 

### T-285 | Typing sh inside math stays the letters sh because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `sh`.
- Pass/Fail check: field value exactly `sh`.
- Verified in running app: yes - observed pass
- Notes: 

### T-286 | Typing th inside math stays the letters th because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `th`.
- Pass/Fail check: field value exactly `th`.
- Verified in running app: yes - observed pass
- Notes: 

### T-287 | Typing tg inside math stays the letters tg because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `tg`.
- Pass/Fail check: field value exactly `tg`.
- Verified in running app: yes - observed pass
- Notes: 

### T-288 | Typing ctg inside math stays the letters ctg because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, t, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ctg`.
- Pass/Fail check: field value exactly `ctg`.
- Verified in running app: yes - observed pass
- Notes: 

### T-289 | Typing cth inside math stays the letters cth because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `cth`.
- Pass/Fail check: field value exactly `cth`.
- Verified in running app: yes - observed pass
- Notes: 

### T-290 | Typing ii inside math stays the letters ii because the built-in imaginary-unit shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:89
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ii`.
- Pass/Fail check: field value exactly `ii`.
- Verified in running app: yes - observed pass
- Notes: 

### T-291 | Typing jj inside math stays the letters jj because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:89
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys j, j one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `jj`.
- Pass/Fail check: field value exactly `jj`.
- Verified in running app: yes - observed pass
- Notes: 

### T-292 | Typing ee inside math stays the letters ee because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:89
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, e one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ee`.
- Pass/Fail check: field value exactly `ee`.
- Verified in running app: yes - observed pass
- Notes: 

### T-293 | Typing xx inside math stays the letters xx because the built-in times shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `xx`.
- Pass/Fail check: field value exactly `xx`.
- Verified in running app: yes - observed pass
- Notes: 

### T-294 | Typing vv inside math stays the letters vv because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, v one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `vv`.
- Pass/Fail check: field value exactly `vv`.
- Verified in running app: yes - observed pass
- Notes: 

### T-295 | Typing nn inside math stays the letters nn because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `nn`.
- Pass/Fail check: field value exactly `nn`.
- Verified in running app: yes - observed pass
- Notes: 

### T-296 | Typing uu inside math stays the letters uu because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys u, u one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `uu`.
- Pass/Fail check: field value exactly `uu`.
- Verified in running app: yes - observed pass
- Notes: 

### T-297 | Typing AA inside math stays the letters AA because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys A, A one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `AA`.
- Pass/Fail check: field value exactly `AA`.
- Verified in running app: yes - observed pass
- Notes: 

### T-298 | Typing EE inside math stays the letters EE because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys E, E one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `EE`.
- Pass/Fail check: field value exactly `EE`.
- Verified in running app: yes - observed pass
- Notes: 

### T-299 | Typing dx inside math stays the letters dx because the built-in differential shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:91
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `dx`.
- Pass/Fail check: field value exactly `dx`.
- Verified in running app: yes - observed pass
- Notes: 

### T-300 | Typing dy inside math stays the letters dy because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:91
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `dy`.
- Pass/Fail check: field value exactly `dy`.
- Verified in running app: yes - observed pass
- Notes: 

### T-301 | Typing dt inside math stays the letters dt because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:91
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `dt`.
- Pass/Fail check: field value exactly `dt`.
- Verified in running app: yes - observed pass
- Notes: 

### T-302 | Typing lb inside math stays the letters lb because the built-in unit shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `lb`.
- Pass/Fail check: field value exactly `lb`.
- Verified in running app: yes - observed pass
- Notes: 

### T-303 | Typing mi inside math stays the letters mi because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `mi`.
- Pass/Fail check: field value exactly `mi`.
- Verified in running app: yes - observed pass
- Notes: 

### T-304 | Typing ft inside math stays the letters ft because that built-in shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ft`.
- Pass/Fail check: field value exactly `ft`.
- Verified in running app: yes - observed pass
- Notes: 

### T-305 | Typing inch inside math becomes \in ch because the inch unit is disabled but in still converts
- Area: inline shortcuts / disabled built-ins
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:73,92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: by intent of disabling `inch`: plain letters `inch`; observed `\in ch`.
- Pass/Fail check: Record the value. PASS if `inch`; FAIL if `\in ch`.
- Verified in running app: yes - observed FAIL: value was `\in ch`
- Notes: Removing `inch` lets the shorter `in` fire; harmless for most users but surprising.

### T-306 | Typing :: inside math stays two colons because the \Colon shortcut is disabled
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:93,95
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys :, : one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `::`.
- Pass/Fail check: field value `::`.
- Verified in running app: yes - observed pass
- Notes: 

### T-307 | Typing >->> inside math does not produce \twoheadrightarrowtail
- Area: inline shortcuts / disabled built-ins
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:94
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, -, >, > one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: no `\twoheadrightarrowtail` in the value (e.g. `\gt\to\gt` style output).
- Pass/Fail check: field value does not contain `twoheadrightarrowtail`.
- Verified in running app: yes - observed pass
- Notes: Observed: value `>\twoheadrightarrow`.

### T-308 | Typing 2e3 inside math is converted about one second later to 2\times10^{3}
- Area: inline shortcuts / MathLive default
- Kind: edge case
- Source: src/editor/mathlive/shortcutBackspace.ts:17,37-38 (MathLive auto exponent)
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 2, e, 3 one at a time (about 35 ms apart).
  3. Wait 1300 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `2\times10^{3}` after ~1 s (immediately after typing it is `2e3`).
- Pass/Fail check: field value after the 1300 ms wait.
- Verified in running app: yes - observed pass
- Notes: 

### T-309 | Backspace right after the unit shortcut 3km returns to 3k
- Area: inline shortcuts / shortcut Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:12-14,59-93
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, k, m one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `3k`.
- Pass/Fail check: field value exactly `3k`.
- Verified in running app: yes - observed pass
- Notes: 

### T-310 | Typing 3km, Backspace, g inside math gives the unit kg (3\operatorname{\mathrm{kg}})
- Area: inline shortcuts / shortcut Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:14,83-84
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, k, m one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Press the key g.
  5. Wait 200 ms.
  6. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `3\operatorname{\mathrm{kg}}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-311 | Backspace right after the shortcut alpha returns to the letters alph
- Area: inline shortcuts / shortcut Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:12-13,83-84
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `alph`.
- Pass/Fail check: field value `alph`.
- Verified in running app: yes - observed pass
- Notes: 

### T-312 | Backspace right after the shortcut sinh returns to the function \sin
- Area: inline shortcuts / shortcut Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:13,83-84
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, n, h one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sin`.
- Pass/Fail check: field value `\sin`.
- Verified in running app: yes - observed pass
- Notes: 

### T-313 | Backspace right after the shortcut -> returns to a minus sign
- Area: inline shortcuts / shortcut Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:13,83-84
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, > one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `-`.
- Pass/Fail check: field value `-`.
- Verified in running app: yes - observed pass
- Notes: 

### T-314 | Backspace after moving the caret away from and back to a shortcut deletes the whole symbol (default MathLive behavior)
- Area: inline shortcuts / shortcut Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:16,74
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time (about 35 ms apart).
  3. Press ArrowLeft.
  4. Press ArrowRight.
  5. Press Backspace.
  6. Wait 200 ms.
  7. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: empty field `` (\alpha deleted as a whole).
- Pass/Fail check: field value `''`.
- Verified in running app: yes - observed pass
- Notes: 

### T-315 | Backspace after an ordinary letter typed right after a shortcut deletes only that letter
- Area: inline shortcuts / shortcut Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:41-43,75-77
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, k, m, x one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `3\operatorname{\mathrm{km}}`.
- Pass/Fail check: field value exactly that string.
- Verified in running app: yes - observed pass
- Notes: 

### T-316 | Shift+Backspace right after a shortcut does not trigger the partial restore to the typed letters
- Area: inline shortcuts / shortcut Backspace
- Kind: edge case
- Source: src/editor/mathlive/shortcutBackspace.ts:65
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time (about 35 ms apart).
  3. Press Shift+Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: value is not `alph` (the shortcut-Backspace handler ignores Shift).
- Pass/Fail check: field value is not `alph`; record what it is.
- Verified in running app: yes - observed pass
- Notes: Observed: value stayed `\alpha`: Shift+Backspace did nothing at all.

## 7. Korean input inside math

### T-317 | Inserting a Hangul character into math is blocked and the status bar shows 영문으로 전환하세요
- Area: IME guard
- Kind: functional
- Source: src/editor/mathlive/imeGuard.ts:3,10-16, src/editor/nodes/mathNodeView.ts:23,242
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Insert the text `가` at the caret without composition (Playwright `page.keyboard.insertText('가')`).
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` and `[data-status="mode"]`.
- Expected: value stays `x`; mode cell `수식 모드 · 영문으로 전환하세요`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-318 | Typing Korean with a real IME inside math shows the notice when composition starts and inserts nothing
- Area: IME guard
- Kind: manual-only
- Source: src/editor/mathlive/imeGuard.ts:17-19
- Preconditions: Real Chrome on a PC with a Korean IME; Fresh start; Korean input mode off.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press the Korean/English toggle key (한/영) to switch to Korean input.
  4. Press the keys r, k one at a time (composes 가).
  5. Observe the math field and the status bar.
  6. Press the 한/영 key to switch back.
  7. Press the key y.
  8. Observe the math field value.
- Expected: no Hangul appears in the math; notice `영문으로 전환하세요` appears; after switching back `xy`.
- Pass/Fail check: field value `xy`; notice was visible after step 4.
- Verified in running app: no
- Notes: Not reproducible by automation (IME composition).

### T-319 | Ctrl+M exits math even while the Korean IME is active
- Area: shortcut letter mapping
- Kind: manual-only
- Source: src/editor/keys.ts:7-13, src/editor/nodes/mathNodeView.ts:343-345
- Preconditions: Real Chrome with Korean IME; Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press 한/영 to switch to Korean input.
  4. Press Ctrl+M.
  5. Observe focus and the `mode` cell.
- Expected: math exited, `문장 모드`, math `x` kept.
- Pass/Fail check: activeElement `.ProseMirror`; JSON latex `x`.
- Verified in running app: no
- Notes: `e.key` arrives as `Process` or a jamo; the code maps via `e.code` (`KeyM`).

### T-320 | Ctrl+M inserts inline math from text while the Korean IME is active
- Area: shortcut letter mapping
- Kind: manual-only
- Source: src/editor/nodes/mathKeymap.ts:146-151, src/editor/keys.ts:1-13
- Preconditions: Real Chrome with Korean IME; Fresh start; Korean input mode on.
- Steps:
  1. Press the keys d, k (types 아) one at a time.
  2. Press Ctrl+M.
  3. Observe focus and the `mode` cell.
- Expected: an inline math is inserted and focused (`수식 모드`).
- Pass/Fail check: `#editor .math-inline` exists; activeElement `MATH-FIELD`.
- Verified in running app: no
- Notes: Tiptap's `Mod-m` goes through prosemirror-keymap, which only falls back to the physical key in some cases; verify for real.

### T-321 | Ctrl+Z inside math uses the document history even while a Hangul composition is in progress
- Area: undo inside math with IME
- Kind: manual-only
- Source: src/editor/nodes/mathNodeView.ts:331-338
- Preconditions: Real Chrome with Korean IME; Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b one at a time.
  3. Wait 700 ms.
  4. Press 한/영 to switch to Korean.
  5. Press the key r (starts a composition).
  6. Press Ctrl+Z.
  7. Observe the editor JSON.
- Expected: the document's undo runs (the whole math insert is undone); MathLive's own undo is not used.
- Pass/Fail check: JSON has no mathInline (or the previous committed state).
- Verified in running app: no
- Notes:

### T-322 | Alt+N creates a new note even when the Korean IME is active
- Area: global shortcuts with IME
- Kind: manual-only
- Source: src/commands/keymap.ts:35, src/editor/keys.ts:7-13
- Preconditions: Real Chrome with Korean IME on; Fresh start.
- Steps:
  1. Press the keys g, k (types 하) one at a time.
  2. Press Alt+N.
  3. Count `.tab` elements.
- Expected: two tabs; the new one is active.
- Pass/Fail check: `.tab` count 2; `.tab.on .tab-title` is `제목 없음`.
- Verified in running app: no
- Notes:

### T-323 | Ctrl+M on an AZERTY layout uses the M letter key, not the comma on the physical M position
- Area: shortcut letter mapping
- Kind: manual-only
- Source: src/editor/keys.ts:1-13
- Preconditions: Real Chrome with a French AZERTY layout; Fresh start.
- Steps:
  1. Press Ctrl together with the key labeled M on the AZERTY keyboard.
  2. Observe whether an inline math is inserted.
  3. Press Escape.
  4. Press Ctrl together with the key labeled `,` (physical KeyM position).
  5. Observe whether an inline math is inserted.
- Expected: the M key inserts math; the comma key does not.
- Pass/Fail check: `#editor .math-inline` appears only after step 1.
- Verified in running app: no
- Notes:

## 8. Block math

### T-324 | Ctrl+Shift+M in an empty paragraph turns it into block math and focuses the math field
- Area: block math insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:41-75
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Observe the editor JSON, focus and `mode` cell.
- Expected: JSON `[mathBlock latex '', paragraph]`; `MATH-FIELD` focused; `수식 모드`.
- Pass/Fail check: as stated; `#editor .math-block math-field` exists.
- Verified in running app: yes - observed pass
- Notes:

### T-325 | Ctrl+Shift+M at the end of a non-empty paragraph inserts block math after that paragraph
- Area: block math insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:56-58
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key y.
  4. Press Escape.
  5. Observe the editor JSON.
- Expected: `[paragraph 'hello', mathBlock 'y', paragraph '']`.
- Pass/Fail check: JSON as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-326 | Ctrl+Shift+M at the start of a non-empty paragraph inserts block math before that paragraph
- Area: block math insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:59-61
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Home.
  3. Press Ctrl+Shift+M.
  4. Press the key y.
  5. Press Escape.
  6. Observe the editor JSON and the `position` cell.
- Expected: `[mathBlock 'y', paragraph 'hello']`; caret at `줄 2, 열 1`.
- Pass/Fail check: JSON and position as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-327 | Ctrl+Shift+M in the middle of a paragraph splits it and puts the block math between the halves
- Area: block math insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:62-66
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press ArrowLeft.
  3. Press ArrowLeft.
  4. Press Ctrl+Shift+M.
  5. Press the key y.
  6. Press Escape.
  7. Observe the editor JSON.
- Expected: `[paragraph 'hel', mathBlock 'y', paragraph 'lo']`.
- Pass/Fail check: JSON as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-328 | Block math is horizontally centered in the editor
- Area: block math styling
- Kind: functional
- Source: src/styles/app.css:96-97
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Escape.
  4. Observe `getComputedStyle(document.querySelector('.math-block')).textAlign` and the bounding boxes of `.math-block` and its `math-field`.
- Expected: `center`; the math-field's horizontal center is within a few px of the `.math-block` center.
- Pass/Fail check: textAlign `center`; |centerX(field) − centerX(block)| < 3 px.
- Verified in running app: yes - observed pass
- Notes: Observed: offset 0.01 px.

### T-329 | Esc in block math exits to the paragraph after the block
- Area: block math exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:486-489
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Escape.
  4. Press the keys t, x, t one at a time.
  5. Observe the editor JSON.
- Expected: `[mathBlock 'a=b', paragraph 'txt']`.
- Pass/Fail check: JSON as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-330 | Ctrl+M inside block math exits the block to the following paragraph
- Area: block math exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:343-345
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key y.
  3. Press Ctrl+M.
  4. Observe focus and the `position` cell.
- Expected: focus in text, `줄 2, 열 1`; block `y` kept.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-331 | Ctrl+Shift+M inside block math does nothing
- Area: block math keys
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:346-347
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key y.
  3. Press Ctrl+Shift+M.
  4. Observe the editor JSON and focus.
- Expected: exactly one mathBlock; focus still in its math field.
- Pass/Fail check: JSON has one `mathBlock`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-332 | Esc on an empty block math deletes the block and leaves one empty paragraph
- Area: block math cleanup
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:48-55,470-479
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press Escape.
  3. Observe the editor JSON and focus.
- Expected: `[paragraph]` only; focus in the editor text.
- Pass/Fail check: JSON `{"type":"doc","content":[{"type":"paragraph"}]}`.
- Verified in running app: yes - observed pass
- Notes: Observed: via Backspace and via emptying + Esc.

### T-333 | Enter in an empty block math does nothing
- Area: block math rows
- Kind: edge case
- Source: src/editor/mathlive/align.ts:179-182, src/editor/nodes/mathNodeView.ts:360-364
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press Enter.
  3. Wait 100 ms.
  4. Observe `document.activeElement.value` and the editor JSON.
- Expected: field still empty, no `aligned`; focus in math.
- Pass/Fail check: value `''`; JSON mathBlock latex `''`.
- Verified in running app: yes - observed pass
- Notes:

### T-334 | Enter after a=b in block math creates an aligned second line with the caret in its right cell
- Area: block math rows
- Kind: functional
- Source: src/editor/mathlive/align.ts:179-204, src/editor/serialize/aligned.ts:220-228
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Wait 100 ms.
  5. Observe the editor JSON (mathBlock latex).
  6. Press the keys =, c one at a time.
  7. Wait 200 ms.
  8. Observe the mathBlock latex.
- Expected: after Enter `\begin{aligned}a&=b\\&\end{aligned}`; after typing `\begin{aligned}a & =b\\  & =c\end{aligned}` (MathLive spacing).
- Pass/Fail check: both latex strings (whitespace inside cells may differ).
- Verified in running app: yes - observed pass
- Notes:

### T-335 | A two-line aligned block math copies as \begin{aligned} a &=b \\ &=c \end{aligned} inside $$
- Area: block math output
- Kind: functional
- Source: src/editor/serialize/aligned.ts:260-266, src/editor/serialize/toLatex.ts:72-78
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`.
- Pass/Fail check: exact clipboard text.
- Verified in running app: yes - observed pass
- Notes:

### T-336 | Enter then Esc on an empty new line removes the empty line and drops the aligned wrapper
- Area: block math tidy on exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:267-277, src/editor/serialize/aligned.ts:250-258
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press Escape.
  5. Observe the mathBlock latex.
- Expected: `a=b` (single line, no aligned).
- Pass/Fail check: latex exactly `a=b`.
- Verified in running app: yes - observed pass
- Notes:

### T-337 | Pressing Enter twice then Esc in block math collapses back to a single line
- Area: block math tidy on exit
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:250-258
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press Enter.
  5. Press Escape.
  6. Observe the mathBlock latex.
- Expected: `a=b`.
- Pass/Fail check: exact latex.
- Verified in running app: yes - observed pass
- Notes:

### T-338 | Three lines a=b, =c, =d in block math are stored as one aligned with three rows
- Area: block math rows
- Kind: functional
- Source: src/editor/mathlive/align.ts:179-204
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Enter.
  6. Press the keys =, d one at a time.
  7. Wait 200 ms.
  8. Observe the mathBlock latex.
- Expected: `\begin{aligned}a & =b\\  & =c\\  & =d\end{aligned}`.
- Pass/Fail check: three `\\`-separated rows, each with one `&`.
- Verified in running app: yes - observed pass
- Notes:

### T-339 | Enter with the caret in the middle of a line adds an empty line after it without splitting the line
- Area: block math rows
- Kind: edge case
- Source: src/editor/mathlive/align.ts:189-198
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press ArrowLeft.
  4. Press ArrowLeft.
  5. Press Enter.
  6. Press the key x.
  7. Press Escape.
  8. Observe the mathBlock latex.
- Expected: two rows: `a & =b` and ` & x` (first line not split).
- Pass/Fail check: latex `\begin{aligned}a & =b\\  & x\end{aligned}` (spaces may vary).
- Verified in running app: yes - observed pass
- Notes:

### T-340 | A line without a relation operator goes entirely into the right cell
- Area: block math alignment
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:219-224
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, +, b one at a time.
  3. Press Enter.
  4. Press the key c.
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: `$$\begin{aligned} &a+b \\ &c \end{aligned}$$`.
- Pass/Fail check: exact clipboard text.
- Verified in running app: yes - observed pass
- Notes: Observed: stored `\begin{aligned} & a+b\\  & c\end{aligned}`.

### T-341 | A line with \le is aligned at \le when Enter is pressed
- Area: block math alignment
- Kind: functional
- Source: src/editor/serialize/aligned.ts:8-12,197-217
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, <, =, b one at a time.
  3. Press Enter.
  4. Wait 100 ms.
  5. Observe the mathBlock latex.
- Expected: `\begin{aligned}a&\le b\\&\end{aligned}` (split before `\le`).
- Pass/Fail check: the first row's left cell is `a` and the right cell starts with `\le`.
- Verified in running app: yes - observed pass
- Notes:

### T-342 | A line whose first relation is inside braces is not split at that inner relation
- Area: block math alignment
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:197-203
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys s, u, m one at a time (creates `\sum_{□}^{□}`; caret in the lower limit).
  3. Press the keys i, =, 1 one at a time.
  4. Press Tab (to the upper limit).
  5. Press the key n.
  6. Press ArrowRight.
  7. Press the keys x, =, y one at a time.
  8. Press Enter.
  9. Wait 100 ms.
  10. Observe the mathBlock latex.
- Expected: the split is before the top-level `=` of `x=y`, not inside `_{i=1}`.
- Pass/Fail check: left cell contains `\sum_{i=1}^{n}x`, right cell `=y`.
- Verified in running app: yes - observed pass
- Notes: Navigation inside `\sum` placeholders may need adjusting; the point is the depth-aware split. Observed: `\begin{aligned}\sum_{i=1}^{n}x&=y\\&\end{aligned}`.

### T-343 | Backspace on an empty second line deletes the line and puts the caret at the end of the first line
- Area: block math rows
- Kind: functional
- Source: src/editor/mathlive/align.ts:206-225, src/editor/nodes/mathNodeView.ts:348-349,385-391
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press Backspace.
  5. Press the key x.
  6. Press Escape.
  7. Observe the mathBlock latex.
- Expected: `a=bx` (row removed, caret at end of row 1, aligned dropped on exit).
- Pass/Fail check: latex `a=bx`.
- Verified in running app: yes - observed pass
- Notes: Observed: in math: `\begin{aligned}a & =bx\end{aligned}`.

### T-344 | Backspace at the start of a non-empty second line does not merge it with the first line
- Area: block math rows (known limitation)
- Kind: edge case
- Source: README.md:96 (Known limitations), src/editor/mathlive/align.ts:206-225
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowLeft.
  6. Press ArrowLeft.
  7. Press Backspace.
  8. Wait 200 ms.
  9. Observe the mathBlock latex.
- Expected: (documented limitation) still two rows; no merge.
- Pass/Fail check: latex still contains `\\` between rows.
- Verified in running app: yes - observed pass
- Notes: Listed so a future fix or regression is noticed. Observed: limitation confirmed: no merge.

### T-345 | End inside a multi-line block math jumps to the end of the last line instead of the current line
- Area: block math navigation (known limitation)
- Kind: edge case
- Source: README.md:96 (Known limitations)
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowUp.
  6. Press End.
  7. Press the key z.
  8. Press Escape.
  9. Observe the mathBlock latex.
- Expected: (documented limitation) `z` lands at the end of line 2 (`=cz`).
- Pass/Fail check: latex contains `=cz`.
- Verified in running app: yes - observed pass
- Notes: Observed: limitation confirmed: `=cz`.

### T-346 | Home on the third line of a multi-line block math jumps to the start of the whole formula instead of the start of that line
- Area: block math navigation
- Kind: edge case
- Source: src/editor/mathlive/align.ts:112-125,151-167
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Enter.
  6. Press the keys =, d one at a time.
  7. Press Home.
  8. Press ArrowUp.
  9. Observe focus and the editor JSON.
- Expected: (as observed) Home goes to the very start of the field (row 1), so ArrowUp leaves the math upward and inserts an empty paragraph before the block.
- Pass/Fail check: activeElement `.ProseMirror`; JSON starts with an empty paragraph.
- Verified in running app: yes - observed pass
- Notes: A user on row 3 pressing Home probably expects the start of row 3. The ArrowUp exit also logged an uncaught TypeError from MathLive in the console.

### T-347 | ArrowUp at the start of the second line's right cell moves the caret to the first line
- Area: block math navigation
- Kind: functional
- Source: src/editor/mathlive/align.ts:145-167, src/editor/nodes/mathNodeView.ts:373-383
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the key =.
  5. Press ArrowLeft (caret at the start of row 2's right cell).
  6. Press ArrowUp.
  7. Press the key q.
  8. Wait 200 ms.
  9. Observe the mathBlock latex.
- Expected: `q` is inserted in row 1 (start of its right cell: `a & q=b`).
- Pass/Fail check: row 1 contains `q`; row 2 is `=` unchanged.
- Verified in running app: yes - observed pass
- Notes: Observed: `a & q=b` / `=`.

### T-348 | ArrowDown from an empty first-row cell moves to the end of the same cell on the next row
- Area: block math navigation
- Kind: edge case
- Source: src/editor/mathlive/align.ts:145-167
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Escape.
  6. Press ArrowUp (enters the block at its end).
  7. Press ArrowUp (row 1).
  8. Press ArrowDown.
  9. Press the key z.
  10. Press Escape.
  11. Observe the mathBlock latex.
- Expected: `z` lands on row 2.
- Pass/Fail check: row 2 contains `z`.
- Verified in running app: yes - observed pass
- Notes: Exercises the `first`-atom path of moveToAdjacentRow; exact caret position may vary with MathLive's own ↑/↓. Observed: `z` landed at the end of row 2: `=cz`.

### T-349 | ArrowRight at the end of the last line of a multi-line block math exits after the block
- Area: block math navigation
- Kind: functional
- Source: src/editor/mathlive/align.ts:127-143, src/editor/nodes/mathNodeView.ts:374-380
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowRight.
  6. Observe focus and `position`.
- Expected: focus in text, `줄 2, 열 1`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-350 | ArrowLeft at the start of the first line of a multi-line block math exits before the block, creating a paragraph when needed
- Area: block math navigation
- Kind: functional
- Source: src/editor/mathlive/align.ts:131-143, src/editor/nodes/mathNodeView.ts:490-495
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowUp.
  6. Press ArrowLeft four times (four separate key presses).
  7. Observe the editor JSON and focus.
- Expected: an empty paragraph is inserted before the block; caret in it.
- Pass/Fail check: JSON starts with an empty `paragraph` followed by the `mathBlock`; activeElement `.ProseMirror`; position `줄 1, 열 1`.
- Verified in running app: yes - observed pass
- Notes:

### T-351 | ArrowDown on the last line of block math exits to the paragraph after it
- Area: block math navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowDown.
  6. Observe focus and `position`.
- Expected: focus in text, `줄 2, 열 1`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-352 | ArrowUp in a block math that is the first block exits upward without a console error
- Area: block math navigation
- Kind: suspected bug
- Source: src/editor/nodes/mathNodeView.ts:230-234,490-495
- Preconditions: Fresh start; a listener collecting `pageerror` / console errors is attached (or DevTools console open).
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key y.
  3. Press ArrowUp.
  4. Observe the editor JSON, focus and the console.
- Expected: an empty paragraph is created before the block, caret in it, and no error is logged.
- Pass/Fail check: JSON `[paragraph, mathBlock 'y', paragraph]`; console has no uncaught error.
- Verified in running app: yes - observed FAIL: navigation worked but an uncaught `TypeError: Cannot read properties of undefined (reading 'host')` was thrown from MathLive `_Model.announce` ← `handleDeadEnd` ← `moveUpward`.
- Notes: Only when a paragraph must be inserted before the block (no error if a paragraph already precedes it). Likely the move-out handler re-renders the node while MathLive is still announcing on the old field.

### T-353 | ArrowUp in a block math with a paragraph above moves the caret to the end of that paragraph
- Area: block math navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:490-492
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, o, p one at a time.
  2. Press Enter.
  3. Press Ctrl+Shift+M.
  4. Press the key y.
  5. Press ArrowUp.
  6. Press the key Z.
  7. Observe the editor JSON.
- Expected: `[paragraph 'topZ', mathBlock 'y', paragraph '']`; no console error.
- Pass/Fail check: JSON as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-354 | Ctrl+Enter inside block math does nothing
- Area: block math keys
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key a.
  3. Press Ctrl+Enter.
  4. Press Escape.
  5. Observe the mathBlock latex.
- Expected: `a` (no extra row).
- Pass/Fail check: latex `a`.
- Verified in running app: yes - observed pass
- Notes:

### T-355 | Deleting all content of a block math with Backspace and one more Backspace removes the block
- Area: block math cleanup
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, b one at a time.
  3. Press Backspace.
  4. Press Backspace.
  5. Press Backspace.
  6. Observe the editor JSON and focus.
- Expected: `[paragraph]` only, focus in text.
- Pass/Fail check: JSON with one empty paragraph.
- Verified in running app: yes - observed pass
- Notes:

### T-356 | Backspace at the start of the paragraph right after a block math enters the block at its end
- Area: entering block math from text
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:112-130
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, b one at a time.
  3. Press Escape.
  4. Press Backspace.
  5. Observe focus and the editor JSON.
- Expected: focus in the block's math field; block `ab` intact.
- Pass/Fail check: activeElement `MATH-FIELD`; latex `ab`.
- Verified in running app: yes - observed pass
- Notes:

### T-357 | Delete at the end of the paragraph right before a block math enters the block at its start
- Area: entering block math from text
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:116-127
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, o, p one at a time.
  2. Press Enter.
  3. Press Ctrl+Shift+M.
  4. Press the key q.
  5. Press Escape.
  6. Press ArrowUp (enters block at end).
  7. Press ArrowUp (exits to end of `top`).
  8. Press Delete.
  9. Press the key z.
  10. Observe the mathBlock latex.
- Expected: `zq`.
- Pass/Fail check: latex `zq`.
- Verified in running app: yes - observed pass
- Notes:

### T-358 | ArrowDown on the last line of the paragraph above a block math enters the block at its start
- Area: entering block math from text
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:131-132
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, o, p one at a time.
  2. Press Enter.
  3. Press Ctrl+Shift+M.
  4. Press the key q.
  5. Press Escape.
  6. Press ArrowUp.
  7. Press ArrowUp.
  8. Press ArrowDown.
  9. Press the key z.
  10. Observe the mathBlock latex.
- Expected: `zq`.
- Pass/Fail check: latex `zq`.
- Verified in running app: yes - observed pass
- Notes:

### T-359 | ArrowUp on the first line of the paragraph below a block math enters the block at its end
- Area: entering block math from text
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:133-134
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key q.
  3. Press Escape.
  4. Press ArrowUp.
  5. Press the key z.
  6. Observe the mathBlock latex and focus.
- Expected: latex `qz`, focus in the math field.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: Observed: entered at end.

### T-360 | Clearing a block math with Ctrl+A and Backspace keeps the old latex in the document until exit, then Esc deletes the block
- Area: block math commit rules
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:408-419
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys c, =, d one at a time.
  3. Press Ctrl+A.
  4. Press Backspace.
  5. Observe the mathBlock latex in the editor JSON.
  6. Press Escape.
  7. Observe the editor JSON.
- Expected: step 5 latex still `c=d`; step 7 no mathBlock.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-361 | Clicking the block-math icon in the menu bar from text inserts block math
- Area: menu icon
- Kind: functional
- Source: src/commands/commands.ts:83,126, src/shell/MenuBar.tsx:16-29,95-99
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="edit.blockMath"]`.
  2. Press the key y.
  3. Observe the editor JSON and focus.
- Expected: `[mathBlock 'y', paragraph]`; focus in math.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-362 | A note whose first block is block math gets the math latex as its auto title
- Area: auto title
- Kind: functional
- Source: src/state/notes.ts:21-29,36-47
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys E, =, m, c, ^, 2 one at a time.
  3. Press Escape.
  4. Observe `.tab.on .tab-title`.
- Expected: `E=mc^2`.
- Pass/Fail check: exact title.
- Verified in running app: yes - observed pass
- Notes:

### T-363 | The auto title of a multi-line block math uses the exported aligned form and is cut at 40 characters
- Area: auto title
- Kind: edge case
- Source: src/state/notes.ts:21,36-47, src/editor/serialize/normalize.ts:256-260
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Escape.
  6. Observe `.tab.on .tab-title` and its `title` attribute.
- Expected: `\begin{aligned} a &=b \\ &=c \end{aligned}` cut to its first 40 code points: `\begin{aligned} a &=b \\ &=c \end{aligne`.
- Pass/Fail check: title equals `\begin{aligned} a &=b \\ &=c \end{aligne`.
- Verified in running app: yes - observed pass
- Notes: A LaTeX environment header as a tab title is not very readable; consider whether the title should strip `\begin{aligned}`.

## 9. Undo and redo with math

### T-364 | One Ctrl+Z after inserting and filling an inline math removes the whole math in a single step
- Area: undo grouping
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:32-46,318-322
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Wait 600 ms.
  3. Press Ctrl+M.
  4. Press the keys x, +, 1 one at a time.
  5. Press Escape.
  6. Wait 100 ms.
  7. Press Ctrl+Z.
  8. Observe the editor JSON.
- Expected: only text `ab ` remains (never a state with an empty math).
- Pass/Fail check: JSON `[text 'ab ']`.
- Verified in running app: yes - observed pass
- Notes: Without the 600 ms wait ProseMirror merges the earlier typing into the same undo step.

### T-365 | Ctrl+Shift+Z after undoing a math insertion brings the filled math back
- Area: undo/redo
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:332-337
- Preconditions: Fresh start; then keys a, b, Space typed; 600 ms wait; Ctrl+M; keys x, +, 1; Escape; Ctrl+Z (document is `ab `).
- Steps:
  1. Press Ctrl+Shift+Z.
  2. Observe the editor JSON.
- Expected: text `ab ` + math `x+1`.
- Pass/Fail check: JSON as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-366 | Ctrl+Z inside a math field undoes in the document history and leaves the math when the node disappears
- Area: undo inside math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:331-338,441-467
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Wait 600 ms.
  3. Press Ctrl+M.
  4. Press the keys a, b, c one at a time.
  5. Wait 700 ms.
  6. Press Ctrl+Z.
  7. Observe the editor JSON, focus and `mode`.
- Expected: the math insert is undone: JSON text `ab`; focus in text; `문장 모드`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-367 | Ctrl+Z inside a math field after selecting all and deleting restores the last committed value
- Area: undo inside math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:443-449
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b, c one at a time.
  3. Wait 300 ms.
  4. Press Ctrl+A.
  5. Press Backspace.
  6. Press Ctrl+Z.
  7. Observe `document.activeElement.value` and focus.
- Expected: value `abc`, still in the math field with the caret at its end.
- Pass/Fail check: value `abc`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-368 | Ctrl+Y inside a math field redoes using the document history
- Area: redo inside math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:334-336
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key a.
  3. Wait 700 ms.
  4. Press the key b.
  5. Wait 700 ms.
  6. Press Ctrl+Z.
  7. Observe the math field value.
  8. Press Ctrl+Y.
  9. Observe the math field value.
- Expected: `a` after undo (if the node survives), `ab` after redo.
- Pass/Fail check: values as stated (if the undo removed the node entirely, record that instead).
- Verified in running app: yes - observed pass
- Notes: Observed: final value after redo `ab`; intermediate value not recorded.

### T-369 | Undoing the deletion of a non-empty inline math restores it with its content, not as an empty math
- Area: undo after delete
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:408-419,517-530
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Wait 700 ms.
  3. Press Ctrl+M.
  4. Press the keys x, y one at a time.
  5. Wait 700 ms.
  6. Press Escape.
  7. Wait 700 ms.
  8. Press ArrowLeft (enter the math at its end).
  9. Press Backspace.
  10. Press Backspace.
  11. Wait 700 ms.
  12. Press Backspace (removes the empty math).
  13. Wait 700 ms.
  14. Press Ctrl+Z.
  15. Observe the editor JSON.
- Expected: text `ab` + math `xy`.
- Pass/Fail check: JSON latex `xy`.
- Verified in running app: yes - observed pass
- Notes:

### T-370 | Undoing after a filled block math was emptied and removed restores the block with its last content
- Area: undo after delete
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:318-322,408-419
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys c, =, d one at a time.
  3. Wait 700 ms.
  4. Press Ctrl+A.
  5. Press Backspace.
  6. Wait 700 ms.
  7. Press Escape.
  8. Wait 700 ms.
  9. Press Ctrl+Z.
  10. Observe the editor JSON.
- Expected: `[mathBlock 'c=d', paragraph]`.
- Pass/Fail check: JSON as stated.
- Verified in running app: yes - observed pass
- Notes: When the same keys are pressed quickly (<500 ms apart) the first Ctrl+Z jumps straight back to before the block was inserted, because prosemirror-history merges by time; this is expected grouping but worth knowing. Observed: a second Ctrl+Z returns to the empty document.

### T-371 | After Enter then Esc in block math one Ctrl+Z returns to the state before the Enter
- Area: undo grouping (row edits)
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:194-200,258-277,414-435
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Wait 600 ms.
  4. Press Enter.
  5. Press Escape.
  6. Wait 100 ms.
  7. Press Ctrl+Z.
  8. Observe the mathBlock latex.
- Expected: `a=b`.
- Pass/Fail check: latex exactly `a=b`.
- Verified in running app: yes - observed pass
- Notes:

### T-372 | 편집 → 실행 취소 from the menu undoes like Ctrl+Z
- Area: Edit menu undo
- Kind: functional
- Source: src/commands/commands.ts:44-52,80
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 600 ms.
  3. Left-click `.bar .menu` with text `편집`.
  4. Left-click `.dd-item[data-command="edit.undo"]`.
  5. Observe the editor text and focus.
- Expected: editor empty; focus on `.ProseMirror`.
- Pass/Fail check: textContent `''`; activeElement `.ProseMirror`.
- Verified in running app: yes - observed pass
- Notes:

### T-373 | 편집 → 다시 실행 from the menu redoes like Ctrl+Y
- Area: Edit menu redo
- Kind: functional
- Source: src/commands/commands.ts:44-52,81
- Preconditions: Fresh start; keys a, b, c typed; 600 ms waited; Ctrl+Z pressed (editor empty).
- Steps:
  1. Left-click `.bar .menu` with text `편집`.
  2. Left-click `.dd-item[data-command="edit.redo"]`.
  3. Observe the editor text.
- Expected: `abc`.
- Pass/Fail check: textContent `abc`.
- Verified in running app: yes - observed pass
- Notes:

### T-374 | 편집 → 실행 취소 while editing math undoes through the math path and keeps the math focused when the node survives
- Area: Edit menu undo in math
- Kind: interaction
- Source: src/commands/commands.ts:44-46, src/editor/nodes/mathNodeView.ts:157-163,441-467
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b, c one at a time.
  3. Wait 300 ms.
  4. Press Ctrl+A.
  5. Press Backspace.
  6. Left-click `.bar .menu` with text `편집`.
  7. Left-click `.dd-item[data-command="edit.undo"]`.
  8. Observe focus and `document.activeElement.value`.
- Expected: `MATH-FIELD` still focused with value `abc` (menu clicks do not steal focus).
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-375 | Undo history is kept per note across tab switches
- Area: per-note history
- Kind: interaction
- Source: src/editor/noteSwitch.ts:1-2,111-135
- Preconditions: Fresh start.
- Steps:
  1. Press the keys o, n, e one at a time.
  2. Wait 600 ms.
  3. Press Alt+N.
  4. Press the keys t, w, o one at a time.
  5. Wait 600 ms.
  6. Left-click the first `.tab`.
  7. Press Ctrl+Z.
  8. Observe the editor text.
  9. Left-click the second `.tab`.
  10. Observe the editor text.
  11. Left-click the first `.tab`.
  12. Press Ctrl+Y.
  13. Observe the editor text.
- Expected: first note empty after undo; second note still `two`; first note `one` after redo.
- Pass/Fail check: texts `''`, `two`, `one`.
- Verified in running app: yes - observed pass
- Notes:

### T-376 | Closing a tab and reopening the note starts with an empty undo history
- Area: per-note history
- Kind: edge case
- Source: src/editor/noteSwitch.ts:42-46, src/state/workspace.ts:405-415
- Preconditions: Fresh start.
- Steps:
  1. Press the keys o, n, e one at a time.
  2. Wait 600 ms.
  3. Press Alt+N.
  4. Press the keys t, w, o one at a time.
  5. Left-click the first `.tab`.
  6. Left-click `.tab.on .tab-close`.
  7. Press Ctrl+O.
  8. Left-click `.open-item` whose `.open-title` is `one`.
  9. Press Ctrl+Z.
  10. Observe the editor text.
- Expected: still `one` (nothing to undo).
- Pass/Fail check: textContent `one`.
- Verified in running app: yes - observed pass
- Notes:

### T-377 | Quick typing followed by a math insert within 500 ms is undone together in one Ctrl+Z
- Area: undo grouping
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:32-46 (prosemirror-history newGroupDelay)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M immediately (under 500 ms after b).
  3. Press the key x.
  4. Press Escape.
  5. Wait 100 ms.
  6. Press Ctrl+Z.
  7. Observe the editor JSON.
- Expected: (as coded) the text `ab` and the math disappear together (one undo group).
- Pass/Fail check: record the JSON; empty paragraph means both were grouped.
- Verified in running app: yes - observed pass
- Notes: Informational; decide whether this is acceptable. Observed: both removed by one Ctrl+Z.

## 10. Copy all as LaTeX (Ctrl+Shift+C) and output format

### T-378 | Ctrl+Shift+C copies text with $...$ math to the clipboard and shows 전체를 LaTeX로 복사했습니다
- Area: copy all
- Kind: functional
- Source: src/commands/exportCommands.ts:21-39, src/editor/serialize/toLatex.ts:23-89
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the keys a, b, c, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press ArrowRight.
  5. Press the keys +, y one at a time.
  6. Press Ctrl+Shift+C.
  7. Wait 150 ms.
  8. Observe the clipboard text and the `mode` cell.
- Expected: clipboard `abc $x^2$+y`; mode cell ends with ` · 전체를 LaTeX로 복사했습니다`.
- Pass/Fail check: exact clipboard text; notice text.
- Verified in running app: yes - observed pass
- Notes: The README example: `원의 방정식은 ` + `x^2+y^2=r^2` → `원의 방정식은 $x^2+y^2=r^2$`.

### T-379 | Copy all separates paragraphs with one blank line
- Area: output format
- Kind: functional
- Source: src/editor/serialize/toLatex.ts:86-89
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d one at a time.
  4. Press Ctrl+Shift+C.
  5. Observe the clipboard text.
- Expected: `ab\n\ncd`.
- Pass/Fail check: exact clipboard string with two newline characters.
- Verified in running app: yes - observed pass
- Notes:

### T-380 | Copy all drops empty paragraphs and paragraphs containing only spaces
- Area: output format
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:60-71
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press Enter.
  4. Press Space.
  5. Press Space.
  6. Press Enter.
  7. Press the keys c, d one at a time.
  8. Press Ctrl+Shift+C.
  9. Observe the clipboard text.
- Expected: `ab\n\ncd`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-381 | Copy all on an empty note writes an empty string and still shows the success notice
- Area: copy all
- Kind: edge case
- Source: src/commands/exportCommands.ts:21-39
- Preconditions: Fresh start; write `seed` to the clipboard first.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Wait 150 ms.
  3. Observe the clipboard text and the notice.
- Expected: clipboard `''`; notice `전체를 LaTeX로 복사했습니다`.
- Pass/Fail check: clipboard empty string; notice text.
- Verified in running app: yes - observed pass
- Notes: The clipboard read back as an empty string.

### T-382 | A dollar sign in text is escaped as \$ in the copied LaTeX
- Area: output escaping
- Kind: functional
- Source: src/editor/serialize/toLatex.ts:47-51
- Preconditions: Fresh start.
- Steps:
  1. Press the keys c, o, s, t, s, Space, $, 5 one at a time.
  2. Press Ctrl+Shift+C.
  3. Observe the clipboard text.
- Expected: `costs \$5`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-383 | A backslash at the end of text right before inline math is doubled so it does not escape the opening $
- Area: output escaping
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:47-51
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, \ one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Observe the clipboard text.
- Expected: `a\\$x$` (two backslashes, then `$x$`).
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-384 | A backslash right before a literal dollar in text is doubled and the dollar escaped
- Area: output escaping
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:49-51
- Preconditions: Fresh start.
- Steps:
  1. Press the keys \, $, z one at a time.
  2. Press Ctrl+Shift+C.
  3. Observe the clipboard text.
- Expected: `\\\$z` (backslash run doubled to two, then `\$`).
- Pass/Fail check: exact string of 5 characters `\`,`\`,`\`,`$`,`z`.
- Verified in running app: yes - observed pass
- Notes:

### T-385 | A block math copies as $$...$$ on its own paragraph
- Area: output format
- Kind: functional
- Source: src/editor/serialize/toLatex.ts:72-78
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key y.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Observe the clipboard text.
- Expected: `hello\n\n$$y$$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-386 | Copy all while a math field is focused includes the latest typed value
- Area: copy all with focused math
- Kind: interaction
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts:110-117
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, +, b one at a time with no extra wait.
  3. Press Ctrl+Shift+C immediately.
  4. Observe the clipboard text and focus.
- Expected: `$a+b$`; focus still in the math field.
- Pass/Fail check: clipboard `$a+b$`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-387 | Copy all while a focused math field has been emptied omits that math from the output
- Area: copy all with focused math
- Kind: edge case
- Source: src/commands/exportCommands.ts:12-19, src/editor/serialize/toLatex.ts:17-20
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Backspace (enters math).
  6. Press Backspace (empties the field).
  7. Press Ctrl+Shift+C.
  8. Observe the clipboard text and the editor JSON.
- Expected: clipboard `ab`; the JSON still holds math `x` (not dispatched).
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-388 | Copy all while a \command is still being typed in math includes that command in the copied text
- Area: copy all with latex mode
- Kind: suspected bug
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts:298-316
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, + one at a time.
  3. Press the keys \, b, e, t, a one at a time.
  4. Press Ctrl+Shift+C.
  5. Observe the clipboard text.
- Expected: clipboard `$a+\beta$`, the same as what is on screen.
- Pass/Fail check: PASS if the clipboard is `$a+\beta$`; FAIL if the `\beta` is missing (for example `$a+$`).
- Verified in running app: yes - observed FAIL: the clipboard was `$a+$`; the \beta still being typed was missing
- Notes: `copyAllAsLatex` calls only `commitFocusedMath`, not `completeFocusedLatex` (exportBackup does both). Possible inconsistency.

### T-389 | The copy-all icon in the menu bar copies the whole note like Ctrl+Shift+C
- Area: copy all icon
- Kind: functional
- Source: src/commands/commands.ts:84-92,126
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.icon[data-command="edit.copyLatex"]`.
  3. Wait 150 ms.
  4. Observe the clipboard text and focus.
- Expected: `ab`; focus remains in the editor.
- Pass/Fail check: clipboard and activeElement `.ProseMirror`.
- Verified in running app: yes - observed pass
- Notes:

### T-390 | 편집 → 전체를 LaTeX로 복사 from the menu copies the whole note
- Area: Edit menu
- Kind: functional
- Source: src/commands/commands.ts:84-92,117
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `편집`.
  3. Left-click `.dd-item[data-command="edit.copyLatex"]`.
  4. Wait 150 ms.
  5. Observe the clipboard text.
- Expected: `ab`.
- Pass/Fail check: exact clipboard.
- Verified in running app: yes - observed pass
- Notes:

### T-391 | When writing to the clipboard fails, copy all shows 복사하지 못했습니다
- Area: copy all failure
- Kind: robustness
- Source: src/commands/exportCommands.ts:27-38
- Preconditions: Fresh start.
- Steps:
  1. Run `navigator.clipboard.writeText = () => Promise.reject(new Error('denied'))`.
  2. Press the keys a, b one at a time.
  3. Press Ctrl+Shift+C.
  4. Wait 150 ms.
  5. Observe the `mode` cell.
- Expected: ` · 복사하지 못했습니다`.
- Pass/Fail check: notice text.
- Verified in running app: yes - observed pass
- Notes: Real-world trigger: clipboard permission denied in the browser.

### T-392 | Holding Ctrl+Shift+C (key repeat) copies only once
- Area: global keymap repeat
- Kind: edge case
- Source: src/commands/keymap.ts:11,66
- Preconditions: Fresh start; `navigator.clipboard.writeText` wrapped to count calls (`window.__n=0; const o=navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText=(t)=>{window.__n++; return o(t);}`).
- Steps:
  1. Press the keys a, b one at a time.
  2. Dispatch on `window` a keydown KeyboardEvent `{key:'C', code:'KeyC', ctrlKey:true, shiftKey:true, repeat:false}`.
  3. Dispatch the same event twice more with `repeat:true`.
  4. Observe `window.__n`.
- Expected: 1.
- Pass/Fail check: `window.__n === 1`.
- Verified in running app: yes - observed pass
- Notes: Manually: hold Ctrl+Shift+C for a second; only one notice.

## 11. LaTeX normalization on output (notes prepared through localStorage)

All items in this section load a prepared note through localStorage, so the stored LaTeX can contain forms that are hard to type.

### T-393 | A trailing \\ line break inside inline math is removed from the copied output
- Area: normalize
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:239-250
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `a\\` (a, backslash, backslash), and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$a$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-394 | \degree in math is output as ^{\circ}
- Area: normalize
- Kind: functional
- Source: src/editor/serialize/normalize.ts:202-208
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `x\degree`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$x^{\circ}$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-395 | \degree right after a superscript is output as {}^{\circ} so the superscripts do not collide
- Area: normalize
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:37-49,202-208
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `x^2\degree`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$x^2{}^{\circ}$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-396 | \doubleprime is output as ^{\prime\prime}
- Area: normalize
- Kind: functional
- Source: src/editor/serialize/normalize.ts:210-217
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `f\doubleprime`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$f^{\prime\prime}$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-397 | \differentialD is output as \mathrm{d}
- Area: normalize
- Kind: functional
- Source: src/editor/serialize/normalize.ts:6-14,219-224
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\differentialD x`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\mathrm{d} x$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-398 | \exponentialE is output as \mathrm{e}
- Area: normalize
- Kind: functional
- Source: src/editor/serialize/normalize.ts:6-14
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\exponentialE^{x}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\mathrm{e}^{x}$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-399 | \imaginaryI is output as \mathrm{i}
- Area: normalize
- Kind: functional
- Source: src/editor/serialize/normalize.ts:6-14
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\imaginaryI`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\mathrm{i}$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-400 | \questeq is output as \overset{?}{=}
- Area: normalize
- Kind: functional
- Source: src/editor/serialize/normalize.ts:11
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `a\questeq b`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$a\overset{?}{=} b$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-401 | \mleft and \mright are output as \left and \right
- Area: normalize
- Kind: functional
- Source: src/editor/serialize/normalize.ts:12-13
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\mleft(x\mright)`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\left(x\right)$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-402 | \unicode{"41} is output as the character A
- Area: normalize
- Kind: functional
- Source: src/editor/serialize/normalize.ts:59-72,178-200
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\unicode{"41}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$A$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-403 | \unicode for a LaTeX special character such as $ is left unchanged and triggers the unknown-command warning
- Area: normalize
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:67-68
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\unicode{"24}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Wait 150 ms.
  3. Observe the clipboard text and the notice.
- Expected: `$\unicode{"24}$`; notice `수식 1개에 알 수 없는 명령이 있습니다` (KaTeX lacks `\unicode`).
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-404 | \error{2} right after ^ is unwrapped to a braced group {2} on output
- Area: normalize
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:164-176
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `x^\error{2}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$x^{2}$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-405 | A standalone \error{q} is unwrapped to q on output
- Area: normalize
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:164-176
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\error{q}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$q$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-406 | A trailing control space (backslash space) is removed with its backslash on output
- Area: normalize
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:87-102
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `a\ ` (a, backslash, space), and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$a$`.
- Pass/Fail check: exact string (not `$a\$`, not `$a\ $`).
- Verified in running app: yes - observed pass
- Notes:

### T-407 | A math whose latex is only \placeholder{} is omitted from the output
- Area: normalize
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:124-142, src/editor/serialize/toLatex.ts:16-20
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\placeholder{}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `` (empty).
- Pass/Fail check: clipboard empty string.
- Verified in running app: yes - observed pass
- Notes:

### T-408 | A filled placeholder after ^ keeps its braces: x^\placeholder{y} becomes x^{y}
- Area: normalize
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:136-139
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `x^\placeholder{y}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$x^{y}$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-409 | A placeholder holding a letter right after a control word gets a separating space: \alpha\placeholder{b} becomes \alpha b
- Area: normalize
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:79-85
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\alpha\placeholder{b}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\alpha b$` (not `$\alphab$`).
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-410 | \operatorname{\mathrm{kg}} is output as \mathrm{kg}
- Area: normalize
- Kind: functional
- Source: src/editor/serialize/normalize.ts:144-162
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\operatorname{\mathrm{kg}}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\mathrm{kg}$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-411 | An aligned with one real line and one empty line is output as the single line without aligned
- Area: normalize / aligned tidy
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:250-258, src/editor/serialize/normalize.ts:256-260
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}a&=b\\&\end{aligned}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$a=b$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-412 | An aligned with only empty cells is treated as empty and omitted from the output
- Area: normalize / aligned tidy
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:250-258
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}&\end{aligned}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `` (empty).
- Pass/Fail check: clipboard empty.
- Verified in running app: yes - observed pass
- Notes: When the note is opened, an aligned-only-empty math that is not being edited is also a candidate for the stray-empty-math cleanup after undo.

### T-413 | An aligned stored without & markers is realigned at the first relation of each line on output
- Area: normalize / aligned tidy
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:154-171,245-258
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}a=b\\c=d\end{aligned}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\begin{aligned} a &=b \\ c &=d \end{aligned}$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-414 | An aligned with \\[2pt] row spacing is split correctly into rows on output
- Area: normalize / aligned parse
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:114-138
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}a&=b\\[2pt]&=c\end{aligned}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\begin{aligned} a &=b \\ &=c \end{aligned}$` (the `[2pt]` gap is dropped, rows kept).
- Pass/Fail check: exact string; record if `[2pt]` survives instead.
- Verified in running app: yes - observed pass
- Notes: The row gap is skipped by splitTop and not re-emitted; confirm dropping it is acceptable.

### T-415 | A latex value that only looks like aligned (aligned followed by more math) is not treated as aligned
- Area: normalize / aligned parse
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-165, src/editor/mathlive/align.ts:42-48
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}a&=b\end{aligned}+c`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\begin{aligned}a&=b\end{aligned}+c$` unchanged.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

## 12. Copy, cut and paste of a selection (Ctrl+C / Ctrl+X / Ctrl+V)

### T-416 | Ctrl+C on a text selection puts Markdown+LaTeX in text/plain and the slice JSON in the internal type, with no text/html
- Area: selection copy
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:14-39
- Preconditions: Fresh start.
- Steps:
  1. Press the keys p, r, i, c, e, Space, $, 5, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press ArrowRight.
  5. Press the keys Space, e, n, d one at a time.
  6. Press Ctrl+A.
  7. Press Ctrl+C (automation: dispatch a `copy` ClipboardEvent with a fresh DataTransfer on `#editor .ProseMirror`).
  8. Observe `text/plain`, `application/x-simplelatex+json` and `text/html` of the clipboard data.
- Expected: text/plain `price \$5 $x^2$ end`; internal type holds a Slice JSON with a mathInline `x^2`; text/html empty.
- Pass/Fail check: as stated; the event was default-prevented.
- Verified in running app: yes - observed pass
- Notes: Automated Ctrl+C does not fire copy events; use a synthetic ClipboardEvent or real Chrome.

### T-417 | Ctrl+C on a partial selection that includes an inline math copies only the selected part with the math as $...$
- Area: selection copy
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:24-34, src/editor/serialize/toLatex.ts:91-94
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press ArrowRight.
  5. Press the keys Space, e, n, d one at a time.
  6. Press Shift+ArrowLeft six times (six separate key presses).
  7. Press Ctrl+C (synthetic `copy` event in automation).
  8. Observe text/plain.
- Expected: ` $x^2$ end`.
- Pass/Fail check: exact string (leading space kept).
- Verified in running app: yes - observed pass
- Notes:

### T-418 | Ctrl+C with an empty selection in text does not overwrite the clipboard
- Area: selection copy
- Kind: edge case
- Source: src/editor/serialize/clipboard.ts:24-27
- Preconditions: Fresh start; clipboard holds `seed`.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+C (real Chrome) or dispatch a `copy` event (automation).
  3. Observe the clipboard (real) or whether the event was default-prevented (automation).
- Expected: clipboard still `seed`; synthetic event not prevented.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-419 | Ctrl+C of a selection containing math unknown to KaTeX shows the unknown-command warning
- Area: selection copy / validation
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Escape.
  4. Press Escape.
  5. Press Ctrl+A.
  6. Press Ctrl+C (synthetic `copy` event in automation).
  7. Observe the notice.
- Expected: ` · 수식 1개에 알 수 없는 명령이 있습니다`.
- Pass/Fail check: notice text.
- Verified in running app: yes - observed pass
- Notes:

### T-420 | Ctrl+X cuts the selection, puts the LaTeX on the clipboard and removes it from the document
- Area: selection cut
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:35-37
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press ArrowRight.
  5. Press the keys Space, e, n, d one at a time.
  6. Press Shift+ArrowLeft six times.
  7. Press Ctrl+X (synthetic `cut` event in automation).
  8. Observe text/plain and the editor JSON.
- Expected: text/plain ` $x^2$ end`; document text `ab`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-421 | Pasting content copied inside the app restores math nodes as math
- Area: internal paste
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:50-76
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press ArrowRight.
  5. Press the keys Space, e, n, d one at a time.
  6. Press Shift+ArrowLeft six times (six separate key presses).
  7. Press Ctrl+X (automation: dispatch a `cut` ClipboardEvent on `#editor .ProseMirror` and keep its `application/x-simplelatex+json` data).
  8. Press Home.
  9. Press Ctrl+V (automation: dispatch a `paste` event whose clipboardData has `application/x-simplelatex+json` = the kept data and `text/plain` = `ignored`).
  10. Press Ctrl+Shift+C.
  11. Observe the clipboard text.
- Expected: ` $x^2$ endab` — the math comes back as math; `ignored` is not inserted.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-422 | Pasting with a malformed internal JSON falls back to the plain-text part
- Area: internal paste robustness
- Kind: robustness
- Source: src/editor/serialize/clipboard.ts:51-55,73-75
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` event with `application/x-simplelatex+json` = `{bad json` and `text/plain` = `fallback`.
  2. Observe the editor JSON.
- Expected: text `fallback` inserted; no error.
- Pass/Fail check: JSON text contains `fallback`; no page error.
- Verified in running app: yes - observed pass
- Notes:

### T-423 | Pasting an internal slice whose math latex is not a string is rejected and falls back to plain text
- Area: internal paste robustness
- Kind: robustness
- Source: src/editor/serialize/clipboard.ts:58-68
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` event with `application/x-simplelatex+json` = `{"content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":5}}]}],"openStart":1,"openEnd":1}` and `text/plain` = `plain`.
  2. Observe the editor JSON.
- Expected: `plain` inserted; no math node with a numeric latex.
- Pass/Fail check: JSON has no mathInline; text `plain`.
- Verified in running app: yes - observed pass
- Notes:

### T-424 | Pasting an internal slice with an unknown node type falls back to plain text
- Area: internal paste robustness
- Kind: robustness
- Source: src/editor/serialize/clipboard.ts:56,73-75
- Preconditions: Fresh start.
- Steps:
  1. Dispatch a `paste` event with `application/x-simplelatex+json` = `{"content":[{"type":"heading","content":[{"type":"text","text":"H"}]}]}` and `text/plain` = `plain`.
  2. Observe the editor JSON.
- Expected: `plain` inserted, no exception.
- Pass/Fail check: JSON text `plain`; no page error.
- Verified in running app: yes - observed pass
- Notes:

### T-425 | Ctrl+C inside an inline math field copies the selection as $...$ text
- Area: math field copy
- Kind: functional
- Source: src/editor/mathlive/setup.ts:28-34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, + one at a time.
  3. Press the keys \, f, o, o one at a time.
  4. Press Escape.
  5. Press Ctrl+A.
  6. Press Ctrl+C (automation: dispatch a composed `copy` ClipboardEvent on the field's shadow `[part=keyboard-sink]`).
  7. Observe text/plain and the notice.
- Expected: text/plain `$a+\foo$`; notice `수식 1개에 알 수 없는 명령이 있습니다`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: MathLive also writes `application/x-latex` and `application/json+mathlive`.

### T-426 | Ctrl+C inside a block math field copies as $$...$$
- Area: math field copy
- Kind: functional
- Source: src/editor/mathlive/setup.ts:29-34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys c, =, d one at a time.
  3. Press Ctrl+A.
  4. Press Ctrl+C (synthetic composed `copy` event on the keyboard sink in automation).
  5. Observe text/plain.
- Expected: `$$c=d$$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-427 | Ctrl+C of part of a block math copies only the selected part wrapped in $$
- Area: math field copy
- Kind: edge case
- Source: src/editor/mathlive/setup.ts:29-34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys c, =, d one at a time.
  3. Press Home.
  4. Press Shift+ArrowRight.
  5. Press Ctrl+C (synthetic event in automation).
  6. Observe text/plain.
- Expected: `$$c$$`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:

### T-428 | Pasting text copied from SimpleLaTeX into another app keeps the $...$ LaTeX
- Area: interop
- Kind: manual-only
- Source: src/editor/serialize/clipboard.ts:14-18,32
- Preconditions: Real Chrome; Fresh start; Obsidian or Notion open.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Switch to the other app.
  7. Left-click inside a note in that app.
  8. Press Ctrl+V.
  9. Observe the pasted text and its rendering.
- Expected: `ab $x^2$` is pasted and rendered as math (no HTML version that would lose the math).
- Pass/Fail check: the other app shows rendered x².
- Verified in running app: no
- Notes: Not automatable (other application).

## 13. Export to a Markdown file (Ctrl+S)

### T-429 | Ctrl+S downloads the note as <title>.md with the LaTeX text and one trailing newline
- Area: export .md
- Kind: functional
- Source: src/commands/commands.ts:70-78, src/commands/exportCommands.ts:41-62
- Preconditions: Fresh start.
- Steps:
  1. Press the keys n, o, t, e, Space, A one at a time.
  2. Press Ctrl+S.
  3. Observe the download's file name (the `download` attribute of the created `<a>`) and content.
- Expected: file name `note A.md`; content `note A\n`; no browser "Save page" dialog.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-430 | Ctrl+S on an empty note downloads 제목 없음.md containing only a newline
- Area: export .md
- Kind: edge case
- Source: src/state/notes.ts:61-65, src/commands/exportCommands.ts:45-50
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+S.
  2. Observe the `<a>` download attribute and the file content.
- Expected: `제목 없음.md`; content `\n`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: The anchor's `download` was `제목 없음.md`; headless Playwright reports non-ASCII names as `download`. To read the anchor name in automation, wrap `HTMLAnchorElement.prototype.click` and record `this.download`.

### T-431 | Characters not allowed in file names are replaced by _ in the exported file name
- Area: export .md
- Kind: edge case
- Source: src/state/notes.ts:61-65
- Preconditions: Fresh start.
- Steps:
  1. Press the keys x, y one at a time.
  2. Press F2.
  3. Press the keys a, /, b, :, c, *, d, ?, ", e, <, f, >, g, |, h, \, i one at a time.
  4. Press Enter.
  5. Press Ctrl+S.
  6. Observe the download file name.
- Expected: `a_b_c_d__e_f_g_h_i.md`.
- Pass/Fail check: exact file name.
- Verified in running app: yes - observed pass
- Notes:

### T-432 | Ctrl+S while editing math includes the math and names the file after the committed auto title
- Area: export .md with focused math
- Kind: interaction
- Source: src/commands/exportCommands.ts:41-50
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys E, =, m, c, ^, 2 one at a time.
  3. Press Ctrl+S immediately.
  4. Observe the file name and content.
- Expected: file `E=mc^2.md`; content `$E=mc^2$\n`; focus still in the math field.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-433 | Ctrl+S of a note with math unknown to KaTeX still downloads and shows the warning
- Area: export .md validation
- Kind: functional
- Source: src/commands/exportCommands.ts:45-50
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Escape.
  4. Press Escape.
  5. Press Ctrl+S.
  6. Observe the download and the notice.
- Expected: the auto title is `\foo` and `\` is replaced, so the file is `_foo.md`; content `$\foo$\n`; notice `수식 1개에 알 수 없는 명령이 있습니다`.
- Pass/Fail check: file name `_foo.md`; content; notice text.
- Verified in running app: yes - observed pass
- Notes:

### T-434 | 파일 → 파일로 내보내기 from the menu downloads the .md file
- Area: File menu
- Kind: functional
- Source: src/commands/commands.ts:70-78,114
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.export"]`.
  4. Observe the download.
- Expected: `ab.md` with content `ab\n`.
- Pass/Fail check: file name and content.
- Verified in running app: yes - observed pass
- Notes:

### T-435 | Holding Ctrl+S (key repeat) downloads only one file
- Area: global keymap repeat
- Kind: edge case
- Source: src/commands/keymap.ts:11,66
- Preconditions: Fresh start; `HTMLAnchorElement.prototype.click` wrapped to count calls in `window.__n`.
- Steps:
  1. Press the keys a, b one at a time.
  2. Dispatch on `window` a keydown `{key:'s', code:'KeyS', ctrlKey:true, repeat:false}`.
  3. Dispatch the same with `repeat:true` twice.
  4. Observe `window.__n`.
- Expected: 1.
- Pass/Fail check: `window.__n === 1`.
- Verified in running app: yes - observed pass
- Notes: Manually: hold Ctrl+S; the browser should show one download.

### T-436 | Ctrl+S pressed while the rename box is open exports with the old title
- Area: export during rename
- Kind: edge case
- Source: src/commands/keymap.ts:54-67, src/state/workspace.ts:495-497
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 600 ms.
  3. Press F2.
  4. Press the keys N, e, w, N, a, m, e one at a time.
  5. Press Ctrl+S.
  6. Observe the download name and whether `.tab-rename` is still present.
- Expected: (as coded) `abc.md`; the rename box stays open with `NewName`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: A user might expect the typed name; consider committing the rename first.

### T-437 | Ctrl+S while a \command is still being typed in math includes that command in the exported file
- Area: export .md with latex mode
- Kind: suspected bug
- Source: src/commands/exportCommands.ts:12-19, src/commands/commands.ts:70-78 (no completeFocusedLatex call, unlike src/state/workspace.ts:569)
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, + one at a time.
  3. Press the keys \, b, e, t, a one at a time.
  4. Press Ctrl+S.
  5. Observe the downloaded file name and content.
- Expected: content `$a+\beta$\n`, matching what is on screen.
- Pass/Fail check: PASS if the file content contains `\beta`; FAIL otherwise.
- Verified in running app: yes - observed FAIL: the file content was `$a+$` followed by a newline; `\beta` was missing
- Notes:

## 14. Tabs and notes

### T-438 | Alt+N opens a new 제목 없음 tab, selects it and puts the caret in its empty editor
- Area: tabs / new note
- Kind: functional
- Source: src/state/workspace.ts:389-399, src/commands/commands.ts:67
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Alt+N.
  3. Observe `.tab` titles, `.tab.on`, the editor text and the focused element.
- Expected: two tabs `ab`, `제목 없음`; the second is `.on`; the editor is empty and focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-439 | Clicking the + button at the end of the tab bar opens a new note tab
- Area: tabs / new note
- Kind: functional
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.tab-new`.
  3. Observe the tabs and the focused element.
- Expected: tabs `ab`, `*제목 없음`; the editor is focused (the click does not take focus away).
- Pass/Fail check: tab count 2; activeElement is `.ProseMirror`.
- Verified in running app: yes - observed pass
- Notes: The + button's tooltip is `새 노트 (Alt+N)`.

### T-440 | A new note tab is inserted immediately to the right of the current tab, not at the end
- Area: tabs / order
- Kind: functional
- Source: src/state/workspace.ts:388-391
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Left-click the first `.tab` (title `A`).
  5. Press Alt+N.
  6. Press the key C.
  7. Observe the tab titles in order.
- Expected: `A`, `C`, `B`.
- Pass/Fail check: exact order.
- Verified in running app: yes - observed pass
- Notes:

### T-441 | 파일 → 새 노트 from the menu opens a new note tab
- Area: File menu
- Kind: functional
- Source: src/commands/commands.ts:67,114
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.new"]`.
  4. Observe the tabs.
- Expected: tabs `ab`, `*제목 없음`; the dropdown is closed.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-442 | The tab title follows the first line of the note as it is typed
- Area: auto title
- Kind: functional
- Source: src/state/workspace.ts:279-291, src/state/notes.ts:36-47
- Preconditions: Fresh start.
- Steps:
  1. Press the keys H, i one at a time.
  2. Observe `.tab.on .tab-title`.
  3. Press Enter.
  4. Press the keys t, w, o one at a time.
  5. Observe `.tab.on .tab-title`.
- Expected: `Hi` both times.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-443 | The auto title skips empty and blank leading lines
- Area: auto title
- Kind: edge case
- Source: src/state/notes.ts:41-46
- Preconditions: Fresh start.
- Steps:
  1. Press Enter.
  2. Press Space.
  3. Press Space.
  4. Press Enter.
  5. Press the keys x, y one at a time.
  6. Observe `.tab.on .tab-title`.
- Expected: `xy`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-444 | The auto title collapses runs of spaces and trims both ends
- Area: auto title
- Kind: edge case
- Source: src/state/notes.ts:43
- Preconditions: Fresh start.
- Steps:
  1. Press Space.
  2. Press the key a.
  3. Press Space three times.
  4. Press the key b.
  5. Press Space.
  6. Observe `.tab.on .tab-title`.
- Expected: `a b`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-445 | Inline math in the first line appears in the auto title as its LaTeX
- Area: auto title
- Kind: functional
- Source: src/state/notes.ts:21-29
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press Escape.
  5. Wait 600 ms.
  6. Observe `.tab.on .tab-title`.
- Expected: `a x^2`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-446 | A note that starts with block math is titled with that formula's LaTeX
- Area: auto title
- Kind: functional
- Source: src/state/notes.ts:25
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Escape.
  4. Observe `.tab.on .tab-title`.
- Expected: `a=b`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-447 | The auto title is cut to 40 characters and the trailing space left by the cut is removed
- Area: auto title
- Kind: edge case
- Source: src/state/notes.ts:17,44
- Preconditions: Fresh start.
- Steps:
  1. Type 39 characters `a` key by key (39 presses of the key a).
  2. Press Space.
  3. Press the keys b, c one at a time.
  4. Observe `.tab.on .tab-title` and its length.
- Expected: 39 `a` characters (the 40th character, a space, is trimmed).
- Pass/Fail check: title length 39, no trailing space.
- Verified in running app: yes - observed pass
- Notes:

### T-448 | Hovering a tab shows its full title as a tooltip
- Area: tabs
- Kind: functional
- Source: src/shell/TabBar.tsx:96
- Preconditions: Fresh start.
- Steps:
  1. Press the keys l, o, n, g, Space, t, i, t, l, e one at a time.
  2. Observe the `title` attribute of `.tab.on`.
- Expected: `long title`.
- Pass/Fail check: attribute equals the tab title.
- Verified in running app: yes - observed pass
- Notes:

### T-449 | Clicking an inactive tab shows that note's content and focuses the editor
- Area: tabs / switch
- Kind: functional
- Source: src/state/workspace.ts:371-386
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Left-click the first `.tab`.
  5. Observe the editor text, `.tab.on` and the focused element.
- Expected: editor text `A`; first tab `.on`; `.ProseMirror` focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-450 | The caret position is restored when returning to a tab
- Area: tabs / switch
- Kind: functional
- Source: src/editor/noteSwitch.ts:117-130 (per-note EditorState)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, d one at a time.
  2. Press ArrowLeft.
  3. Press ArrowLeft.
  4. Press Alt+N.
  5. Left-click the first `.tab`.
  6. Press the key X.
  7. Observe the editor text.
- Expected: `abXcd`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-451 | Switching tabs while editing math commits the math value to the left note
- Area: tabs / switch with math
- Kind: interaction
- Source: src/state/workspace.ts:363-368
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press Ctrl+M.
  4. Press the keys y, +, 1 one at a time.
  5. Left-click the first `.tab`.
  6. Left-click the second `.tab`.
  7. Press Ctrl+Shift+C.
  8. Observe the clipboard text.
- Expected: `$y+1$`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-452 | Switching tabs away from an empty math field deletes that math node
- Area: tabs / switch with math
- Kind: edge case
- Source: src/state/workspace.ts:363-368
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press Alt+N.
  4. Left-click the first `.tab`.
  5. Observe the editor JSON.
- Expected: one paragraph `ab` with no mathInline node.
- Pass/Fail check: no `mathInline` in JSON.
- Verified in running app: yes - observed pass
- Notes:

### T-453 | Pressing on the tab bar while editing math does not take the focus out of the math field
- Area: tabs / focus
- Kind: interaction
- Source: src/shell/TabBar.tsx:18-23,84
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click an empty spot of `.tabs` right of `.tab-new`.
  4. Press the key y.
  5. Observe the focused element and the math value.
- Expected: `MATH-FIELD` focused; math `xy`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-454 | Clicking the active tab keeps the current note and returns focus to the editor
- Area: tabs
- Kind: edge case
- Source: src/state/workspace.ts:380-383
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `[data-status="position"]`.
  3. Left-click `.tab.on`.
  4. Press the key c.
  5. Observe the editor text.
- Expected: `abc`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-455 | Closing the active tab with its X selects the tab to its right
- Area: tabs / close
- Kind: functional
- Source: src/state/workspace.ts:418-436
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Press Alt+N.
  5. Press the key C.
  6. Left-click the second `.tab` (title `B`).
  7. Left-click `.tab.on .tab-close`.
  8. Observe the tabs and the editor text.
- Expected: tabs `A`, `*C`; editor `C`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-456 | Closing the active rightmost tab selects the tab to its left
- Area: tabs / close
- Kind: functional
- Source: src/state/workspace.ts:422
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Left-click `.tab.on .tab-close`.
  5. Observe the tabs.
- Expected: `*A`.
- Pass/Fail check: one tab, title `A`, active.
- Verified in running app: yes - observed pass
- Notes:

### T-457 | Closing the last remaining tab opens a fresh empty note tab
- Area: tabs / close
- Kind: edge case
- Source: src/state/workspace.ts:427-431
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Left-click `.tab.on .tab-close`.
  3. Observe the tabs and the editor.
- Expected: one tab `*제목 없음`; empty editor; the note `A` stays in storage.
- Pass/Fail check: tab title; storage still has a note with title `A`.
- Verified in running app: yes - observed pass
- Notes:

### T-458 | Closing an inactive tab leaves the selected tab and its content unchanged
- Area: tabs / close
- Kind: functional
- Source: src/shell/TabBar.tsx:106-114, src/state/workspace.ts:439-442
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Move the mouse over the first `.tab` (title `A`).
  5. Left-click the `.tab-close` of that tab.
  6. Press the key C.
  7. Observe the tabs and the editor text.
- Expected: tabs `*BC`; editor `BC`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-459 | Closing a tab keeps the note; it can be reopened from the open-note list
- Area: tabs / close
- Kind: functional
- Source: src/state/workspace.ts:438-442
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Move the mouse over the first `.tab`.
  5. Left-click the `.tab-close` of that tab.
  6. Press Ctrl+O.
  7. Observe the `.open-title` list.
  8. Left-click the `.open-item` with title `A`.
  9. Observe the tabs.
- Expected: list `B`, `A`; after clicking, tabs `B`, `*A` (inserted right of the current tab).
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-460 | Closing an empty, never-renamed note tab removes it from storage
- Area: tabs / close / storage
- Kind: persistence
- Source: src/state/workspace.ts:405-415, src/state/notes.ts:59
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Wait 600 ms.
  5. Press Backspace.
  6. Wait 600 ms.
  7. Left-click `.tab.on .tab-close`.
  8. Observe localStorage keys starting `simplelatex:note:` and the Ctrl+O list.
- Expected: only the note `A` remains in storage and in the list.
- Pass/Fail check: one note key.
- Verified in running app: yes - observed pass
- Notes:

### T-461 | Each tab keeps its own scroll position
- Area: tabs / switch
- Kind: functional
- Source: src/editor/noteSwitch.ts:15,119,132
- Preconditions: Fresh start; viewport 1280×800.
- Steps:
  1. Press Enter 60 times (60 presses).
  2. Press the key z.
  3. Observe `#editor` scrollTop (non-zero).
  4. Press Alt+N.
  5. Left-click the first `.tab`.
  6. Observe `#editor` scrollTop.
- Expected: the same non-zero scrollTop as in step 3.
- Pass/Fail check: values equal (±2 px).
- Verified in running app: yes - observed pass
- Notes: The scroll container is the element that scrolls the editor; check `.ProseMirror`'s scrolling parent.

### T-462 | When tabs overflow the tab bar, the selected tab is scrolled into view
- Area: tabs / overflow
- Kind: functional
- Source: src/shell/TabBar.tsx:77-80
- Preconditions: Fresh start; viewport 800×600.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Press Alt+N.
  5. Press the key C.
  6. Press Alt+N.
  7. Press the key D.
  8. Press Alt+N.
  9. Press the key E.
  10. Press Alt+N.
  11. Press the key F.
  12. Press Alt+N.
  13. Press the key G.
  14. Press Alt+N.
  15. Press the key H.
  16. Press Alt+N.
  17. Press the key I.
  18. Press Alt+N.
  19. Press the key J.
  20. Press Alt+N.
  21. Press the key K.
  22. Press Alt+N.
  23. Press the key L.
  24. Scroll `.tabs` back to its start (automation: set `scrollLeft = 0`; manually: scroll the tab bar horizontally).
  25. Observe that the tab `K` is outside the visible area of `.tabs`.
  26. Press Ctrl+O.
  27. Press ArrowDown (selects `K`, the second most recent note).
  28. Press Enter.
  29. Observe the bounding box of `.tab.on` against `.tabs`.
- Expected: `K` becomes the active tab and is scrolled fully into the visible area of `.tabs`.
- Pass/Fail check: tab rect within the tab bar rect.
- Verified in running app: yes - observed pass
- Notes:

### T-463 | Holding Alt+N (key repeat) creates only one new note
- Area: global keymap repeat
- Kind: edge case
- Source: src/commands/keymap.ts:11,66
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Dispatch on `window` a keydown `{key:'n', code:'KeyN', altKey:true, repeat:false}`.
  3. Dispatch the same with `repeat:true` twice.
  4. Observe the tab count.
- Expected: 2 tabs.
- Pass/Fail check: tab count 2.
- Verified in running app: yes - observed pass
- Notes: Manually: hold Alt+N for a second.

### T-464 | Ctrl+N, Ctrl+T and Ctrl+W act on the browser, not on notes
- Area: browser-reserved keys
- Kind: manual-only
- Source: src/commands/keymap.ts:35 (Alt+N is used because Ctrl+N cannot be intercepted)
- Preconditions: Real Chrome; app open in a normal tab; Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+T.
  3. Observe: Chrome opens a new browser tab; close it and return.
  4. Press Ctrl+N.
  5. Observe: Chrome opens a new window; close it.
  6. Observe the app's tab bar.
- Expected: the app's tabs are unchanged (still one tab `ab`) and the text is kept; Ctrl+W would close the browser tab (do not press it unless the note is saved).
- Pass/Fail check: tab bar unchanged; text intact.
- Verified in running app: no
- Notes: Browser-reserved shortcuts cannot be intercepted by pages or reproduced by automation.

### T-465 | Two browser tabs of the app open at the same time overwrite each other's saves
- Area: multi-instance
- Kind: manual-only
- Source: README.md:98 (Known limitations), src/state/workspace.ts:311-341 (no storage event handling)
- Preconditions: Real Chrome; Fresh start in tab 1.
- Steps:
  1. In tab 1, press the keys o, n, e one at a time.
  2. Open http://localhost:5181/ in a second browser tab (tab 2).
  3. In tab 2, left-click the end of the text in the editor.
  4. Press the keys t, w, o one at a time.
  5. Wait 1 s.
  6. Left-click browser tab 1.
  7. Left-click the end of the text in the editor.
  8. Press the key X.
  9. Wait 1 s.
  10. Reload tab 2.
  11. Observe the note text in tab 2.
- Expected: no edit is lost silently: either both edits survive or the user is warned. (As coded, the last writer wins: tab 2 shows `oneX` and `two` is gone without a warning.)
- Pass/Fail check: FAIL if tab 2 shows `oneX` without `two` and no warning was shown.
- Verified in running app: no
- Notes: The code never listens for `storage` events; last writer wins.

## 15. Renaming a note

### T-466 | F2 opens a rename box on the active tab with the whole title selected
- Area: rename
- Kind: functional
- Source: src/shell/TabBar.tsx:26-36, src/state/workspace.ts:501-505
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press F2.
  3. Observe `.tab.on .tab-rename`: its value, selectionStart, selectionEnd, selectionDirection, and the focused element.
- Expected: value `abc`; selection 0–3; direction `backward`; the input is focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: The backward selection keeps the start of a long title visible.

### T-467 | Enter in the rename box saves the new title and returns focus to the editor
- Area: rename
- Kind: functional
- Source: src/shell/TabBar.tsx:51-55, src/state/workspace.ts:510-528
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press F2.
  3. Press the keys M, y one at a time.
  4. Press Enter.
  5. Press the key d.
  6. Observe the tab title, the editor text and the stored note.
- Expected: title `My`; editor `abcd`; stored `title:"My"`, `titleEdited:true`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-468 | A renamed title no longer follows the note's first line
- Area: rename
- Kind: functional
- Source: src/state/workspace.ts:283-289
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press F2.
  3. Press the keys M, y one at a time.
  4. Press Enter.
  5. Press Home.
  6. Press the keys z, z one at a time.
  7. Observe the tab title.
- Expected: `My`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-469 | The rename collapses inner whitespace runs and trims both ends
- Area: rename
- Kind: edge case
- Source: src/state/workspace.ts:514
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press F2.
  3. Press Space.
  4. Press the keys x one time.
  5. Press Space three times.
  6. Press the key y.
  7. Press Space.
  8. Press Enter.
  9. Observe the tab title.
- Expected: `x y`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-470 | Esc in the rename box cancels and keeps the old title
- Area: rename
- Kind: functional
- Source: src/shell/TabBar.tsx:56-58
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press F2.
  3. Press the keys Z, Z one at a time.
  4. Press Escape.
  5. Observe the tab title and the focused element.
- Expected: title `ab`; editor focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-471 | Renaming to an empty value restores the automatic title
- Area: rename
- Kind: edge case
- Source: src/state/workspace.ts:519-521
- Preconditions: Fresh start; the note was renamed to `My` (keys: a, b; F2; M, y; Enter).
- Steps:
  1. Press F2.
  2. Press Backspace.
  3. Press Enter.
  4. Observe the tab title and stored `titleEdited`.
- Expected: title `ab`; `titleEdited:false`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-472 | Renaming to the same text as the current auto title pins it as a manual title
- Area: rename
- Kind: suspected bug
- Source: src/state/workspace.ts:514-518
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press F2.
  3. Press End.
  4. Press Backspace.
  5. Press the key b.
  6. Press Enter.
  7. Press Home.
  8. Press the key z.
  9. Observe the tab title.
- Expected: the user confirmed the name `ab` explicitly, so the title stays `ab`.
- Pass/Fail check: PASS if title `ab`; FAIL if it becomes `zab`.
- Verified in running app: yes - observed FAIL: the title changed to `zab`; renaming to the identical text is treated as a cancel and the title stays automatic
- Notes:

### T-473 | Double-clicking the active tab opens the rename box
- Area: rename
- Kind: functional
- Source: src/shell/TabBar.tsx:101-103
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Double-click `.tab.on .tab-title`.
  3. Observe whether `.tab.on .tab-rename` exists and is focused.
- Expected: the rename box is shown and focused with `ab` selected.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-474 | Double-clicking an inactive tab switches to it and opens its rename box
- Area: rename
- Kind: interaction
- Source: src/shell/TabBar.tsx:97-103
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Double-click the first `.tab` (title `A`).
  5. Observe `.tab.on` and `.tab-rename`.
- Expected: first tab active; its rename box shows `A`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-475 | 파일 → 이름 바꾸기 from the menu opens the rename box
- Area: File menu
- Kind: functional
- Source: src/commands/commands.ts:69,114
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.rename"]`.
  4. Observe `.tab-rename` and the focused element.
- Expected: rename box shown and focused, value `ab`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-476 | Clicking into the editor while renaming commits the typed name
- Area: rename
- Kind: interaction
- Source: src/shell/TabBar.tsx:61-65
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press F2.
  3. Press the keys N, N one at a time.
  4. Left-click inside `#editor .ProseMirror` after the text.
  5. Observe the tab title.
- Expected: `NN`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-477 | Clicking another tab while renaming commits the name and switches tabs
- Area: rename
- Kind: interaction
- Source: src/shell/TabBar.tsx:18-23
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Press F2.
  5. Press the keys N, N one at a time.
  6. Left-click the first `.tab`.
  7. Observe the tab titles and `.tab.on`.
- Expected: titles `*A`, `NN`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-478 | Alt+N while renaming commits the name and opens a new note
- Area: rename / global keys
- Kind: interaction
- Source: src/commands/keymap.ts:35, src/shell/TabBar.tsx:61-65
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press F2.
  3. Press the keys N, N one at a time.
  4. Press Alt+N.
  5. Observe the tabs.
- Expected: `NN`, `*제목 없음`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-479 | Ctrl+O while renaming keeps the rename box focused, and opening a note commits the name
- Area: rename / open dialog
- Kind: interaction
- Source: src/shell/OpenNoteDialog.tsx:20-25
- Preconditions: Fresh start; one other saved but closed note `Z` (keys: Z; Alt+N; then close the `Z` tab with its X).
- Steps:
  1. Press the key A.
  2. Press F2.
  3. Press the keys N, N one at a time.
  4. Press Ctrl+O.
  5. Observe the focused element (`.tab-rename`).
  6. Left-click the `.open-item` titled `Z`.
  7. Observe the tabs.
- Expected: step 5 the rename box is still focused; step 7 tabs `NN`, `*Z`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-480 | An empty note that was renamed is kept and listed in the open-note dialog
- Area: rename / storage
- Kind: persistence
- Source: src/state/notes.ts:59
- Preconditions: Fresh start.
- Steps:
  1. Press F2.
  2. Press the keys E, m, p, t, y one at a time.
  3. Press Enter.
  4. Press Alt+N.
  5. Press Ctrl+O.
  6. Observe the `.open-title` list.
- Expected: contains `Empty`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-481 | Switching to another window while renaming does not commit or close the rename box
- Area: rename
- Kind: manual-only
- Source: src/shell/TabBar.tsx:62-65
- Preconditions: Real Chrome; Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press F2.
  3. Press the keys N, N one at a time.
  4. Press Alt+Tab to switch to another application.
  5. Press Alt+Tab to come back.
  6. Observe the tab.
- Expected: the rename box is still open, focused, with `NN`.
- Pass/Fail check: as stated.
- Verified in running app: no
- Notes: Window focus loss is not reproducible headless.

### T-482 | Enter that confirms a Korean IME composition in the rename box does not commit the rename
- Area: rename / IME
- Kind: manual-only
- Source: src/shell/TabBar.tsx:52
- Preconditions: Real Chrome; Korean IME; Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press F2.
  3. Press the 한/영 key to switch the IME to Korean.
  4. Press the keys g, k, s one at a time (composing 한).
  5. Press Enter once.
  6. Observe the rename box.
  7. Press Enter again.
  8. Observe the tab title.
- Expected: after step 5 the box is still open with `한`; after step 7 the title is `한`.
- Pass/Fail check: as stated.
- Verified in running app: no
- Notes:

## 16. Open-note dialog (Ctrl+O)

### T-483 | Ctrl+O lists saved notes with the most recently edited first and the first item selected
- Area: open dialog
- Kind: functional
- Source: src/state/workspace.ts:444-450, src/shell/OpenNoteDialog.tsx:14-16
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Left-click the first `.tab`.
  5. Press the key 2.
  6. Press Ctrl+O.
  7. Observe `.open-title` texts in order and which `.open-item` has `.sel`.
- Expected: `A2`, `B`; the first item has `.sel`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-484 | With no saved notes the dialog shows 저장된 노트가 없습니다
- Area: open dialog
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:70-71
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+O.
  2. Observe `.open-empty`.
- Expected: `저장된 노트가 없습니다`.
- Pass/Fail check: text.
- Verified in running app: yes - observed pass
- Notes:

### T-485 | Enter in an empty open-note dialog just closes it
- Area: open dialog
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:39-41
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+O.
  2. Press Enter.
  3. Press the key a.
  4. Observe `.open-dialog` and the editor text.
- Expected: dialog gone; editor `a` (no new paragraph).
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-486 | A note edited today shows its time as 오늘 HH:MM
- Area: open dialog / time
- Kind: functional
- Source: src/state/notes.ts:70-74
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Ctrl+O.
  3. Observe `.open-time` of the item.
- Expected: `오늘 ` + current local hour and minute, both two digits.
- Pass/Fail check: matches `^오늘 \d{2}:\d{2}$` and the current time.
- Verified in running app: yes - observed pass
- Notes:

### T-487 | A note edited on another day shows M월 D일
- Area: open dialog / time
- Kind: functional
- Source: src/state/notes.ts:75
- Preconditions: Storage holds note `n1` (title `Old`, titleEdited true, a doc with text `x`, `updatedAt` = local 2026-03-07 10:00 as ms) and a session opening only another note or none; reloaded.
- Steps:
  1. Press Ctrl+O.
  2. Observe the `.open-time` of `Old`.
- Expected: `3월 7일`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-488 | A note edited in an earlier year shows the year in the open-note list
- Area: open dialog / time
- Kind: suspected bug
- Source: src/state/notes.ts:70-76
- Preconditions: Storage holds a note `Old` with `updatedAt` = 1700000000000 (2023-11-14); reloaded.
- Steps:
  1. Press Ctrl+O.
  2. Observe the `.open-time` of `Old`.
- Expected: the date includes the year (e.g. `2023년 11월 14일`) so it cannot be confused with this year.
- Pass/Fail check: PASS if a year is shown; FAIL if only `11월 14일`.
- Verified in running app: yes - observed FAIL: shown as `11월 14일` without a year
- Notes:

### T-489 | ArrowDown and ArrowUp move the selection in the dialog and stop at the ends
- Area: open dialog / keys
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:37-38
- Preconditions: Fresh start; three saved notes A, B, C (keys: A; Alt+N; B; Alt+N; C).
- Steps:
  1. Press Ctrl+O.
  2. Press ArrowUp.
  3. Observe the index of `.open-item.sel`.
  4. Press ArrowDown three times.
  5. Observe the index of `.open-item.sel`.
  6. Press ArrowUp.
  7. Observe the index of `.open-item.sel`.
- Expected: 0, 2, 1.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-490 | Enter in the dialog switches to the selected note's tab when it is already open
- Area: open dialog
- Kind: functional
- Source: src/state/workspace.ts:464-470
- Preconditions: Fresh start; tabs A and B open, B active (keys: A; Alt+N; B).
- Steps:
  1. Press Ctrl+O.
  2. Press ArrowDown.
  3. Press Enter.
  4. Observe the tabs and the dialog.
- Expected: tabs `*A`, `B` (no duplicate tab); dialog closed.
- Pass/Fail check: two tabs; A active.
- Verified in running app: yes - observed pass
- Notes:

### T-491 | Clicking an item in the dialog opens that note
- Area: open dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:81
- Preconditions: Fresh start; tabs A and B, B active.
- Steps:
  1. Press Ctrl+O.
  2. Left-click the `.open-item` with title `A`.
  3. Observe the tabs and the focused element.
- Expected: A active; editor focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-492 | Esc closes the dialog and the next key types into the editor
- Area: open dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:20-25,42
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+O.
  3. Press Escape.
  4. Press the key b.
  5. Observe the dialog and the editor text.
- Expected: dialog gone; `ab`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-493 | Ctrl+O pressed again closes the open-note dialog
- Area: open dialog
- Kind: functional
- Source: src/commands/commands.ts:68
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+O.
  2. Press Ctrl+O.
  3. Observe `.open-dialog`.
- Expected: absent.
- Pass/Fail check: no `.open-dialog`.
- Verified in running app: yes - observed pass
- Notes:

### T-494 | Clicking outside the dialog closes it
- Area: open dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:49-51
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+O.
  3. Left-click inside `#editor .ProseMirror`.
  4. Observe `.open-dialog`.
- Expected: absent.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-495 | Letter keys, Backspace and Ctrl+V/Ctrl+Z are blocked from the editor while the dialog is open
- Area: open dialog / key blocking
- Kind: robustness
- Source: src/shell/OpenNoteDialog.tsx:28-35,43-47
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+O.
  3. Press the keys x, y one at a time.
  4. Press Backspace.
  5. Press Ctrl+Z.
  6. Press Escape.
  7. Observe the editor text.
- Expected: `ab`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-496 | Opening the dialog from math and pressing Esc returns to the same math field
- Area: open dialog / math
- Kind: interaction
- Source: src/shell/OpenNoteDialog.tsx:10-11,20-25
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+O.
  4. Press Escape.
  5. Press the key y.
  6. Observe the dialog, the focused element and the math value.
- Expected: dialog gone; `MATH-FIELD` focused; math `xy` (Esc did not exit the math).
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-497 | Alt+N while the dialog is open closes it and opens a new note
- Area: open dialog / global keys
- Kind: interaction
- Source: src/commands/commands.ts:133-137
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+O.
  3. Press Alt+N.
  4. Observe the dialog and the tabs.
- Expected: dialog gone; tabs `a`, `*제목 없음`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-498 | The current note appears in the list with its latest title even before autosave runs
- Area: open dialog
- Kind: interaction
- Source: src/state/workspace.ts:452-461
- Preconditions: Fresh start.
- Steps:
  1. Press the keys q, w one at a time.
  2. Press Ctrl+O immediately (within 500 ms).
  3. Observe `.open-title`.
- Expected: `qw`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-499 | Empty notes are not listed in the open-note dialog
- Area: open dialog
- Kind: edge case
- Source: src/state/workspace.ts:444-450
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press Ctrl+O.
  4. Observe the `.open-title` list.
- Expected: only `A` (the open empty note is not listed).
- Pass/Fail check: one item.
- Verified in running app: yes - observed pass
- Notes:

### T-500 | 파일 → 노트 열기 from the menu opens the dialog
- Area: File menu
- Kind: functional
- Source: src/commands/commands.ts:68,114
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.open"]`.
  4. Observe `.open-dialog`.
- Expected: shown with item `a`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-501 | Ctrl+O while the settings popover is open closes it and opens the open-note dialog
- Area: open dialog / settings
- Kind: interaction
- Source: src/state/workspace.ts:452-461
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Press Ctrl+O.
  3. Observe `.settings` and `.open-dialog`.
- Expected: the settings popover closes and the open-note dialog opens.
- Pass/Fail check: `.settings` absent and `.open-dialog` present.
- Verified in running app: yes - observed pass
- Notes:

### T-502 | The selected item scrolls into view in a long list
- Area: open dialog
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:64-66
- Preconditions: Storage seeded with 40 notes (titles `N01`…`N40`, increasing updatedAt); reloaded.
- Steps:
  1. Press Ctrl+O.
  2. Press ArrowDown 39 times.
  3. Observe whether `.open-item.sel` is inside the visible area of `.open-dialog`.
- Expected: visible (the last item `N01`).
- Pass/Fail check: item rect within dialog rect.
- Verified in running app: yes - observed pass
- Notes:

### T-503 | Starting a Korean IME composition while the open-note dialog is shown closes it
- Area: open dialog / IME
- Kind: manual-only
- Source: src/shell/OpenNoteDialog.tsx:52-53
- Preconditions: Real Chrome; Korean IME on; Fresh start; one saved note.
- Steps:
  1. Press Ctrl+O.
  2. Press the key g (starting composition of ㅎ).
  3. Observe the dialog and the editor.
- Expected: the dialog closes; the composed character goes to the editor where the caret was (nothing typed into a hidden spot).
- Pass/Fail check: as stated.
- Verified in running app: no
- Notes:

## 17. Deleting a note

### T-504 | 파일 → 노트 삭제 asks for confirmation with the note title
- Area: delete note
- Kind: functional
- Source: src/state/workspace.ts:477-481
- Preconditions: Fresh start; a dialog handler records `dialog.message()` and dismisses.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.delete"]`.
  4. Observe the confirm message.
- Expected: `"ab" 노트를 영구 삭제할까요? 되돌릴 수 없습니다.`
- Pass/Fail check: exact message.
- Verified in running app: yes - observed pass
- Notes:

### T-505 | Cancelling the delete confirmation keeps the note and returns focus to the editor
- Area: delete note
- Kind: functional
- Source: src/state/workspace.ts:481-484
- Preconditions: Fresh start; dialogs dismissed automatically.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.delete"]`.
  4. Press the key c.
  5. Observe the tabs and the editor text.
- Expected: tab `abc`; editor `abc`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-506 | Confirming the delete removes the note from storage and closes its tab
- Area: delete note
- Kind: functional
- Source: src/state/workspace.ts:485-492
- Preconditions: Fresh start; dialogs accepted automatically.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Wait 600 ms.
  5. Left-click `.bar .menu` with text `파일`.
  6. Left-click `.dd-item[data-command="note.delete"]`.
  7. Observe the tabs, storage keys and the Ctrl+O list.
- Expected: tabs `*A`; no stored note with title `B`; the list does not contain `B`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-507 | Deleting the only open note leaves a fresh empty tab
- Area: delete note
- Kind: edge case
- Source: src/state/workspace.ts:427-431
- Preconditions: Fresh start; dialogs accepted.
- Steps:
  1. Press the key A.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.delete"]`.
  4. Observe the tabs and storage.
- Expected: one tab `*제목 없음`; no note keys in storage.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-508 | Deleting a note also removes its preserved unreadable original
- Area: delete note / storage
- Kind: persistence
- Source: src/state/workspace.ts:488
- Preconditions: Storage holds `simplelatex:note:n1` with a valid note `t` and `simplelatex:note:n1:broken` = `{broken`; session opens n1; reloaded; dialogs accepted.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Left-click `.dd-item[data-command="note.delete"]`.
  3. Observe localStorage keys.
- Expected: neither `simplelatex:note:n1` nor `simplelatex:note:n1:broken` exists.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-509 | Deleting a note while editing math in it does not leave the math or the note behind
- Area: delete note / math
- Kind: interaction
- Source: src/state/workspace.ts:485-492
- Preconditions: Fresh start; dialogs accepted.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press Ctrl+M.
  4. Press the key x.
  5. Left-click `.bar .menu` with text `파일`.
  6. Left-click `.dd-item[data-command="note.delete"]`.
  7. Wait 600 ms.
  8. Observe the tabs, storage and page errors.
- Expected: tabs `*A`; only note A in storage; no errors.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

## 18. Zoom

### T-510 | Ctrl+= zooms the editor to 110% and the editor font grows to 16.5px
- Area: zoom
- Kind: functional
- Source: src/state/zoom.ts:16-22, src/commands/keymap.ts:26-27
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+=.
  2. Observe the `zoom` cell and the computed font-size of `#editor .ProseMirror`.
- Expected: `110%`; `16.5px`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-511 | Ctrl+- zooms out to 90% and the editor font shrinks to 13.5px
- Area: zoom
- Kind: functional
- Source: src/state/zoom.ts:16-22, src/commands/keymap.ts:28-29
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+-.
  2. Observe the `zoom` cell and the editor font-size.
- Expected: `90%`; `13.5px`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-512 | Ctrl+0 resets the zoom to 100%
- Area: zoom
- Kind: functional
- Source: src/state/zoom.ts:17
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+=.
  2. Press Ctrl+=.
  3. Press Ctrl+0.
  4. Observe the `zoom` cell.
- Expected: `100%`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-513 | Zooming in stops at 300%
- Area: zoom limits
- Kind: edge case
- Source: src/state/zoom.ts:4,11-14
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+= 21 times (21 separate presses).
  2. Observe the `zoom` cell and the editor font-size.
- Expected: `300%`; `45px`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-514 | Zooming out stops at 50%
- Area: zoom limits
- Kind: edge case
- Source: src/state/zoom.ts:3
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+- 6 times.
  2. Observe the `zoom` cell.
- Expected: `50%`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-515 | Ctrl+Shift+= (Ctrl++ on US layouts) also zooms in
- Area: zoom keys
- Kind: functional
- Source: src/commands/keymap.ts:26-27
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+=.
  2. Observe the `zoom` cell.
- Expected: `110%`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-516 | Ctrl+Numpad+ and Ctrl+Numpad- zoom in and out, and Ctrl+Numpad0 resets
- Area: zoom keys
- Kind: functional
- Source: src/commands/keymap.ts:26-31
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+NumpadAdd.
  2. Observe the `zoom` cell.
  3. Press Ctrl+NumpadSubtract twice.
  4. Observe the `zoom` cell.
  5. Press Ctrl+Numpad0.
  6. Observe the `zoom` cell.
- Expected: `110%`, `90%`, `100%`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-517 | One Ctrl+mouse-wheel notch up zooms in by one step instead of zooming the browser page
- Area: zoom wheel
- Kind: functional
- Source: src/commands/keymap.ts:72-81
- Preconditions: Fresh start; pointer over the editor.
- Steps:
  1. Hold Ctrl.
  2. Scroll the mouse wheel one notch up (automation: `page.mouse.wheel(0, -100)` with Control held).
  3. Release Ctrl.
  4. Observe the `zoom` cell and `window.devicePixelRatio` (unchanged).
- Expected: `110%`; the browser page zoom is unchanged.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-518 | Small Ctrl+wheel deltas (touchpad) are accumulated to one step of 50 px
- Area: zoom wheel
- Kind: edge case
- Source: src/commands/keymap.ts:50,77-78
- Preconditions: Fresh start.
- Steps:
  1. Hold Ctrl.
  2. Wheel by deltaY +30.
  3. Observe the `zoom` cell.
  4. Wheel by deltaY +30 within 300 ms.
  5. Release Ctrl.
  6. Observe the `zoom` cell.
- Expected: step 3 `100%`; step 6 `90%`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: The accumulated sum resets after 300 ms without wheel events.

### T-519 | Ctrl+wheel deltas separated by more than 300 ms are not added together
- Area: zoom wheel
- Kind: edge case
- Source: src/commands/keymap.ts:75-76
- Preconditions: Fresh start.
- Steps:
  1. Hold Ctrl.
  2. Wheel by deltaY +30.
  3. Wait 400 ms.
  4. Wheel by deltaY +30.
  5. Release Ctrl.
  6. Observe the `zoom` cell.
- Expected: `100%`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-520 | The zoom level is restored after a reload
- Area: zoom persistence
- Kind: persistence
- Source: src/state/session.ts:48, src/state/workspace.ts:159
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+= three times.
  2. Wait 600 ms.
  3. Reload the page.
  4. Observe the `zoom` cell and the editor font-size.
- Expected: `130%`; `19.5px`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-521 | Zoom changes only the editor area, not the tab bar, menu bar or status bar
- Area: zoom scope
- Kind: functional
- Source: src/state/zoom.ts:21-22
- Preconditions: Fresh start.
- Steps:
  1. Observe the computed font-size of `.tab-title`, `.bar .menu` and `[data-status="zoom"]`.
  2. Press Ctrl+= five times.
  3. Observe the same three font-sizes.
- Expected: unchanged.
- Pass/Fail check: values equal before and after.
- Verified in running app: yes - observed pass
- Notes:

### T-522 | Zoom also scales the rendered math in the editor
- Area: zoom scope
- Kind: functional
- Source: src/state/zoom.ts:21-22, src/styles/app.css:67,73
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Escape.
  4. Observe the height of `.math-inline math-field`.
  5. Press Ctrl+= five times.
  6. Observe the height again.
- Expected: about 1.5× larger.
- Pass/Fail check: ratio between 1.3 and 1.7.
- Verified in running app: yes - observed pass
- Notes:

### T-523 | Zooming while editing math keeps the focus in the math field
- Area: zoom / math
- Kind: interaction
- Source: src/commands/keymap.ts:64-67, src/state/workspace.ts:532-537
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+=.
  4. Press the key y.
  5. Observe the `zoom` cell, the focused element and the math value.
- Expected: `110%`; `MATH-FIELD`; `xy`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-524 | 보기 → 확대, 축소 and 원래 크기 in the menu change the zoom
- Area: View menu
- Kind: functional
- Source: src/commands/commands.ts:94-96,121
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `보기`.
  2. Left-click `.dd-item[data-command="view.zoomIn"]`.
  3. Observe the `zoom` cell.
  4. Left-click `.bar .menu` with text `보기`.
  5. Left-click `.dd-item[data-command="view.zoomOut"]`.
  6. Left-click `.bar .menu` with text `보기`.
  7. Left-click `.dd-item[data-command="view.zoomOut"]`.
  8. Observe the `zoom` cell.
  9. Left-click `.bar .menu` with text `보기`.
  10. Left-click `.dd-item[data-command="view.zoomReset"]`.
  11. Observe the `zoom` cell.
- Expected: `110%`, `90%`, `100%`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-525 | Holding Ctrl+= (key repeat) keeps zooming in
- Area: zoom keys repeat
- Kind: edge case
- Source: src/commands/keymap.ts:11,66
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `window` a keydown `{key:'=', code:'Equal', ctrlKey:true, repeat:false}`.
  2. Dispatch the same with `repeat:true` twice.
  3. Observe the `zoom` cell.
- Expected: `130%`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-526 | Ctrl+= is default-prevented so the browser page zoom does not change
- Area: zoom keys
- Kind: functional
- Source: src/commands/keymap.ts:64
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a cancelable bubbling keydown `{key:'=', code:'Equal', ctrlKey:true}`.
  2. Observe the event's `defaultPrevented`.
- Expected: `true`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: In real Chrome, check that the page zoom indicator in the address bar does not appear.

## 19. Shortcut panel (Ctrl+/)

### T-527 | Ctrl+/ opens the shortcut panel on the right without taking the focus from the editor
- Area: shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:61-62,92-94, src/commands/commands.ts:93
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+/.
  3. Press the key b.
  4. Observe `.keys`, its position relative to `#editor`, and the editor text.
- Expected: `.keys` shown to the right of the editor; editor `ab`.
- Pass/Fail check: `.keys` left edge ≥ editor right edge; text `ab`.
- Verified in running app: yes - observed pass
- Notes:

### T-528 | The shortcut panel lists 121 rows in 10 groups in a fixed order
- Area: shortcut panel content
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:40-54
- Preconditions: Fresh start; panel open (Ctrl+/).
- Steps:
  1. Observe the number of `.keys-row` elements.
  2. Observe the texts of `.keys h3` in order.
- Expected: 121 rows; groups `모드`, `파일·편집`, `보기`, `구조`, `함수`, `그리스 문자`, `미적분·벡터해석`, `물리 표기`, `관계·연산 기호`, `단위`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-529 | The 모드 group lists inline math, block math, exit math and add line in block math with their keys
- Area: shortcut panel content
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:15-18,42-46
- Preconditions: Fresh start; panel open.
- Steps:
  1. Observe the label and `kbd` texts of each `.keys-row[data-group="모드"]`.
- Expected: `인라인 수식` Ctrl+M; `블록 수식` Ctrl+Shift+M; `수식에서 나가기` Esc; `블록 수식에서 줄 추가` Enter.
- Pass/Fail check: exact rows in order.
- Verified in running app: yes - observed pass
- Notes:

### T-530 | The 파일·편집 group lists the menu shortcuts plus 선택 영역을 LaTeX로 복사 Ctrl+C
- Area: shortcut panel content
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:21-24,47
- Preconditions: Fresh start; panel open.
- Steps:
  1. Observe the label and `kbd` texts of each `.keys-row[data-group="파일·편집"]`.
- Expected: 새 노트 Alt+N; 노트 열기 Ctrl+O; 이름 바꾸기 F2; 파일로 내보내기 Ctrl+S; 실행 취소 Ctrl+Z; 다시 실행 Ctrl+Y; 전체를 LaTeX로 복사 Ctrl+Shift+C; 선택 영역을 LaTeX로 복사 Ctrl+C (노트 삭제 has no key and is not listed).
- Pass/Fail check: exact rows in order.
- Verified in running app: yes - observed pass
- Notes:

### T-531 | The 보기 group lists 단축키 일람, 확대, 축소, 원래 크기 and 확대·축소 Ctrl+휠
- Area: shortcut panel content
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:23,48
- Preconditions: Fresh start; panel open.
- Steps:
  1. Observe the rows of `.keys-row[data-group="보기"]`.
- Expected: 단축키 일람 Ctrl+/; 확대 Ctrl++; 축소 Ctrl+-; 원래 크기 Ctrl+0; 확대·축소 Ctrl+휠 (상태 표시줄 has no key and is not listed).
- Pass/Fail check: exact rows.
- Verified in running app: yes - observed pass
- Notes:

### T-532 | The search box shows the placeholder sqrt
- Area: shortcut panel search
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:107
- Preconditions: Fresh start; panel open.
- Steps:
  1. Observe the `placeholder` of `.keys input`.
- Expected: `sqrt`.
- Pass/Fail check: exact.
- Verified in running app: yes - observed pass
- Notes:

### T-533 | Typing in the search box filters rows by name or key text, ignoring case
- Area: shortcut panel search
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:56-59,86-87
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Press the keys S, Q, R, T one at a time (with Shift).
  3. Observe the `.keys-row` texts.
- Expected: only rows whose name or keys contain `sqrt` (e.g. the square-root row); headings of groups with no matching rows are hidden.
- Pass/Fail check: every visible row contains `sqrt` case-insensitively; only the groups with matches have `h3`.
- Verified in running app: yes - observed pass
- Notes:

### T-534 | Searching ctrl+s finds the three rows whose keys contain that text
- Area: shortcut panel search
- Kind: edge case
- Source: src/shell/ShortcutPanel.tsx:57-58
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Press the keys c, t, r, l, +, s one at a time.
  3. Observe the row count and labels.
- Expected: 3 rows: 파일로 내보내기 (Ctrl+S), 블록 수식 (Ctrl+Shift+M), 전체를 LaTeX로 복사 (Ctrl+Shift+C).
- Pass/Fail check: count 3.
- Verified in running app: yes - observed pass
- Notes:

### T-535 | Searching a group heading such as 그리스 finds no rows and shows 찾는 단축키가 없습니다
- Area: shortcut panel search
- Kind: edge case
- Source: src/shell/ShortcutPanel.tsx:57-58,127,144
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Type `그리스` (insertText in automation; IME in real Chrome).
  3. Observe `.keys-row` count and `.keys-empty`.
- Expected: 0 rows; `찾는 단축키가 없습니다`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: Group names are not searched; users may expect them to be.

### T-536 | Leading and trailing spaces in the search query are ignored
- Area: shortcut panel search
- Kind: edge case
- Source: src/shell/ShortcutPanel.tsx:86
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Press Space.
  3. Press the keys s, q, r, t one at a time.
  4. Press Space.
  5. Observe the row count.
- Expected: same count as for `sqrt`.
- Pass/Fail check: counts equal.
- Verified in running app: yes - observed pass
- Notes:

### T-537 | Esc in the search box clears the query first and a second Esc returns focus to the editor
- Area: shortcut panel search
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:116-122
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press the key a (in the editor).
  2. Left-click `.keys input`.
  3. Press the keys s, q one at a time.
  4. Press Escape.
  5. Observe the input value and the focused element.
  6. Press Escape.
  7. Press the key b.
  8. Observe the focused element and editor text.
- Expected: step 5 value `` and input focused; step 8 editor focused, text `ab`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-538 | Clicking the search box while editing math and pressing Esc returns to the same math field
- Area: shortcut panel / math
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx:68-76,112-115
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click `.keys input`.
  4. Press Escape.
  5. Press the key y.
  6. Observe the focused element and math value.
- Expected: `MATH-FIELD`; `xy`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-539 | F2 in the search box does not start renaming the note
- Area: shortcut panel / keys
- Kind: edge case
- Source: src/commands/keymap.ts:36
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press F2.
  4. Observe `.tab-rename` and the focused element.
- Expected: no rename box; search input still focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-540 | Ctrl+/ in the search box closes the panel and returns focus to the editor
- Area: shortcut panel / keys
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx:78-84
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press Ctrl+/.
  4. Press the key b.
  5. Observe `.keys` and the editor text.
- Expected: panel gone; `ab`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-541 | Ctrl+S in the search box neither exports the note nor opens the browser save dialog
- Area: shortcut panel / keys
- Kind: edge case
- Source: src/commands/keymap.ts:59-63
- Preconditions: Fresh start; panel open; `HTMLAnchorElement.prototype.click` wrapped to count calls.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press Ctrl+S.
  4. Observe the click count and whether the keydown was default-prevented.
- Expected: no download; default prevented (no Save Page dialog in real Chrome).
- Pass/Fail check: count 0.
- Verified in running app: yes - observed pass
- Notes:

### T-542 | Ctrl+Shift+C in the search box neither copies the note nor opens the inspector
- Area: shortcut panel / keys
- Kind: edge case
- Source: src/commands/keymap.ts:59-63
- Preconditions: Fresh start; panel open; clipboard holds `seed`.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press Ctrl+Shift+C.
  4. Wait 150 ms.
  5. Observe the clipboard and the `mode` cell.
- Expected: clipboard `seed`; no notice.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: In real Chrome also check DevTools element picker does not open.

### T-543 | Ctrl+O from the search box opens the open-note dialog and keeps the search box focused
- Area: shortcut panel / keys
- Kind: interaction
- Source: src/commands/keymap.ts:17-24, src/shell/OpenNoteDialog.tsx:20-25
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press Ctrl+O.
  4. Observe `.open-dialog` and the focused element.
- Expected: dialog shown; `.keys input` focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-544 | Alt+N from the search box creates a new note
- Area: shortcut panel / keys
- Kind: interaction
- Source: src/commands/keymap.ts:17-24
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press Alt+N.
  4. Observe the tabs.
- Expected: `a`, `*제목 없음`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-545 | Ctrl+= from the search box zooms the editor
- Area: shortcut panel / keys
- Kind: interaction
- Source: src/commands/keymap.ts:17-24
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Press Ctrl+=.
  3. Observe the `zoom` cell and the focused element.
- Expected: `110%`; search input still focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-546 | The X button in the panel header closes the panel
- Area: shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:100
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys-close`.
  2. Observe `.keys`.
- Expected: absent.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-547 | The keyboard icon in the menu bar toggles the panel
- Area: shortcut panel
- Kind: functional
- Source: src/commands/commands.ts:127
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="view.shortcuts"]`.
  2. Observe `.keys`.
  3. Left-click `.icon[data-command="view.shortcuts"]`.
  4. Observe `.keys`.
- Expected: shown, then absent.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-548 | 보기 → 단축키 일람 in the menu toggles the panel
- Area: View menu
- Kind: functional
- Source: src/commands/commands.ts:93,121
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `보기`.
  2. Left-click `.dd-item[data-command="view.shortcuts"]`.
  3. Observe `.keys`.
- Expected: shown.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-549 | Whether the panel is open is restored after a reload
- Area: shortcut panel persistence
- Kind: persistence
- Source: src/state/session.ts:50, src/state/workspace.ts:161
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+/.
  2. Wait 600 ms.
  3. Reload the page.
  4. Observe `.keys`.
- Expected: shown.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-550 | The search query is cleared when the panel is closed and opened again
- Area: shortcut panel search
- Kind: edge case
- Source: src/shell/ShortcutPanel.tsx:66 (query is component state, not saved)
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Press the keys s, q one at a time.
  3. Left-click `.keys-close`.
  4. Press Ctrl+/.
  5. Observe the `.keys input` value.
- Expected: empty.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-551 | Clicking a row in the panel does not take the focus out of the editor or math
- Area: shortcut panel focus
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx:92-94
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click the first `.keys-row`.
  4. Press the key y.
  5. Observe the focused element and math value.
- Expected: `MATH-FIELD`; `xy`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

## 20. Settings popover and theme

### T-552 | The gear icon opens a popover with three theme choices and two backup items, with the current theme checked
- Area: settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:94-120
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Observe `.settings`, its `[data-theme-choice]` labels, `[data-backup]` labels, and which item has `.on` / `aria-checked="true"`.
- Expected: themes `시스템 따름`, `어둡게`, `밝게`; backups `모든 노트 내보내기…`, `가져오기…`; `system` checked.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-553 | Choosing 어둡게 switches to the dark theme immediately and keeps the popover open
- Area: theme
- Kind: functional
- Source: src/state/workspace.ts:138-142,556-560, src/styles/theme.css:2-17
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-theme-choice="dark"]`.
  3. Observe `document.documentElement.dataset.theme`, the computed background of `#editor`, and `.settings`.
- Expected: `dark`; `rgb(39, 39, 39)`; popover still open with 어둡게 checked.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-554 | Choosing 밝게 switches to the light theme
- Area: theme
- Kind: functional
- Source: src/styles/theme.css:37-51
- Preconditions: Fresh start; dark theme chosen.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]` if the popover is closed.
  2. Left-click `[data-theme-choice="light"]`.
  3. Observe `data-theme` and the editor background.
- Expected: `light`; `rgb(255, 255, 255)`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-555 | 시스템 따름 follows the operating system's dark or light preference
- Area: theme
- Kind: functional
- Source: src/styles/theme.css:19-35 (prefers-color-scheme), src/state/workspace.ts:138-142
- Preconditions: Fresh start; automation emulates `colorScheme: 'dark'`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-theme-choice="system"]`.
  3. Observe `data-theme` and the editor background.
  4. Switch the emulated scheme to `light`.
  5. Observe the editor background.
- Expected: no `data-theme` attribute; dark background, then white.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: In real Chrome, change the OS theme.

### T-556 | The chosen theme is restored after a reload
- Area: theme persistence
- Kind: persistence
- Source: src/state/session.ts:44, src/state/workspace.ts:160
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-theme-choice="dark"]`.
  3. Wait 600 ms.
  4. Reload the page.
  5. Observe `data-theme`.
- Expected: `dark`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-557 | Esc closes the settings popover without exiting the math being edited
- Area: settings / math
- Kind: interaction
- Source: src/shell/SettingsPopover.tsx:57-58
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click `.icon[data-command="app.settings"]`.
  4. Press Escape.
  5. Press the key y.
  6. Observe `.settings`, the focused element and the math value.
- Expected: popover gone; `MATH-FIELD`; `xy`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-558 | Clicking the gear again closes the settings popover
- Area: settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:46-50, src/commands/commands.ts:98
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `.icon[data-command="app.settings"]`.
  3. Observe `.settings`.
- Expected: absent.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-559 | Clicking outside the settings popover closes it
- Area: settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:46-50
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click inside `#editor .ProseMirror`.
  3. Observe `.settings`.
- Expected: absent.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-560 | Letters and Ctrl+Z typed while the settings popover is open do not reach the editor
- Area: settings / key blocking
- Kind: robustness
- Source: src/shell/SettingsPopover.tsx:51-64
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.icon[data-command="app.settings"]`.
  3. Press the keys x, y one at a time.
  4. Press Ctrl+Z.
  5. Press Escape.
  6. Observe the editor text.
- Expected: `ab`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-561 | Alt+N while the settings popover is open closes it and creates a new note
- Area: settings / global keys
- Kind: interaction
- Source: src/commands/commands.ts:133-137
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Left-click `.icon[data-command="app.settings"]`.
  3. Press Alt+N.
  4. Observe `.settings` and the tabs.
- Expected: popover gone; tabs `a`, `*제목 없음`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-562 | Starting a Korean IME composition while the settings popover is open closes it
- Area: settings / IME
- Kind: manual-only
- Source: src/shell/SettingsPopover.tsx:65-66
- Preconditions: Real Chrome; Korean IME; Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Press the key g with the Korean IME on.
  3. Observe the popover and the editor.
- Expected: the popover closes; nothing is typed into a hidden spot.
- Pass/Fail check: as stated.
- Verified in running app: no
- Notes:

## 21. Backup export and import

### T-563 | 모든 노트 내보내기… downloads simplelatex-backup-YYYY-MM-DD.json with all non-empty notes
- Area: backup export
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:22-27, src/state/backup.ts:10-22
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Left-click `.icon[data-command="app.settings"]`.
  5. Left-click `[data-backup="export"]`.
  6. Observe the download name and parse its JSON.
- Expected: `simplelatex-backup-<today local date>.json`; `{app:'simplelatex', version:1, exportedAt:<number>, notes:[2 notes], broken:{}}`; the popover is closed.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-564 | The backup lists notes most recently edited first and leaves out empty notes
- Area: backup export
- Kind: functional
- Source: src/state/workspace.ts:577
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Press Alt+N.
  5. Left-click `.icon[data-command="app.settings"]`.
  6. Left-click `[data-backup="export"]`.
  7. Observe the `notes[].title` in the file.
- Expected: `["B","A"]`; the empty third note is absent.
- Pass/Fail check: exact array.
- Verified in running app: yes - observed pass
- Notes:

### T-565 | Exporting the backup while typing a \command in math completes it and includes it
- Area: backup export / math
- Kind: interaction
- Source: src/state/workspace.ts:568-570
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, b, e, t, a one at a time.
  3. Left-click `.icon[data-command="app.settings"]`.
  4. Left-click `[data-backup="export"]`.
  5. Observe the note's doc latex in the file.
- Expected: `\beta`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: Clicking the gear may already blur and complete the command; also try pressing the gear without leaving math in real Chrome.

### T-566 | The backup includes the preserved original of an unreadable note
- Area: backup export
- Kind: robustness
- Source: src/state/workspace.ts:578-583
- Preconditions: Storage holds a valid note `n1` and `simplelatex:note:bad` = `{broken`; reloaded.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="export"]`.
  3. Observe `broken` in the file.
- Expected: `{"bad":"{broken"}`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-567 | When saving failed, the backup contains the current text from memory rather than the stale stored text
- Area: backup export
- Kind: robustness
- Source: src/state/workspace.ts:572-576
- Preconditions: Fresh start.
- Steps:
  1. Press the keys o, l, d one at a time.
  2. Wait 600 ms.
  3. Run `const s = Storage.prototype.setItem; window.__s = s; Storage.prototype.setItem = function (k, v) { if (k.startsWith('simplelatex:note:')) throw new Error('full'); return s.call(this, k, v); }`.
  4. Press the keys n, e, w one at a time.
  5. Wait 600 ms.
  6. Left-click `.icon[data-command="app.settings"]`.
  7. Left-click `[data-backup="export"]`.
  8. Observe the note text in the file.
- Expected: `oldnew`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-568 | Importing a backup with new notes asks for confirmation, adds them without opening tabs and shows 노트 N개를 가져왔습니다
- Area: backup import
- Kind: functional
- Source: src/state/workspace.ts:591-641
- Preconditions: Fresh start; a backup file with 2 notes not in this browser; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the backup file in the file chooser.
  4. Observe the confirm message, the notice, the tabs and the Ctrl+O list.
- Expected: confirm `노트 2개를 가져올까요? 같은 노트가 있으면 더 최근에 고친 쪽을 남깁니다.`; notice `노트 2개를 가져왔습니다`; tabs unchanged; both notes in the list.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-569 | Importing the same backup again reports 가져올 새 노트가 없습니다 without asking
- Area: backup import
- Kind: edge case
- Source: src/state/workspace.ts:602-607
- Preconditions: Fresh start; a backup file `b.json` with 2 notes not in this browser; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose `b.json` in the file chooser.
  4. Wait 300 ms.
  5. Start recording dialogs (automation: count `dialog` events from here on).
  6. Left-click `.icon[data-command="app.settings"]`.
  7. Left-click `[data-backup="import"]`.
  8. Choose `b.json` again.
  9. Observe whether a confirm appeared after step 5 and the notice.
- Expected: no confirm; `가져올 새 노트가 없습니다`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-570 | Importing a file that is not valid JSON shows 백업 파일을 읽지 못했습니다
- Area: backup import errors
- Kind: robustness
- Source: src/state/workspace.ts:595-600
- Preconditions: Fresh start; a file containing `{oops`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice.
- Expected: `백업 파일을 읽지 못했습니다` (shown about 4 s).
- Pass/Fail check: notice text.
- Verified in running app: yes - observed pass
- Notes:

### T-571 | Importing JSON whose app field is not simplelatex shows 백업 파일을 읽지 못했습니다
- Area: backup import errors
- Kind: robustness
- Source: src/state/backup.ts:40-41
- Preconditions: Fresh start; a file containing `{"app":"other","version":1,"notes":[]}`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice.
- Expected: `백업 파일을 읽지 못했습니다`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-572 | Importing a backup with an unsupported version number shows 백업 파일을 읽지 못했습니다
- Area: backup import errors
- Kind: robustness
- Source: src/state/backup.ts:40-41
- Preconditions: Fresh start; a file containing `{"app":"simplelatex","version":2,"notes":[]}`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice.
- Expected: `백업 파일을 읽지 못했습니다`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-573 | A backup copy of a note that is older than the local copy is not imported
- Area: backup import merge
- Kind: functional
- Source: src/state/backup.ts:60-69
- Preconditions: A note with id `n1`, text `new`, updatedAt T is in storage; a backup file holds `n1` with text `old`, updatedAt T-1000.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice and the note text.
- Expected: `가져올 새 노트가 없습니다`; text `new`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-574 | A newer backup copy of the open note replaces its content in the editor
- Area: backup import merge
- Kind: functional
- Source: src/state/workspace.ts:612-631
- Preconditions: Note `n1` (text `old`, updatedAt T) is open and active; backup file holds `n1` with text `new`, updatedAt T+100000; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the editor text and tab title.
- Expected: `new`; notice `노트 1개를 가져왔습니다`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-575 | After an import replaced the open note, Ctrl+Z does not bring back the old content
- Area: backup import / undo
- Kind: edge case
- Source: src/state/workspace.ts:587-590 (editing state discarded)
- Preconditions: Note `n1` (text `old`) is open and active; a backup file holds `n1` with text `new` and `updatedAt` = current time + 1 hour; dialogs accepted.
- Steps:
  1. Press the key x at the end of the text.
  2. Wait 700 ms.
  3. Left-click `.icon[data-command="app.settings"]`.
  4. Left-click `[data-backup="import"]`.
  5. Choose the backup file.
  6. Left-click inside `#editor .ProseMirror`.
  7. Press Ctrl+Z.
  8. Observe the editor text.
- Expected: `new`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-576 | Importing over the open note while its math is being edited replaces it cleanly
- Area: backup import / math
- Kind: interaction
- Source: src/state/workspace.ts:615-621
- Preconditions: Note `n1` active with a math being edited (Ctrl+M, x); a backup with a newer `n1` text `new`; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Wait 700 ms.
  5. Observe the editor text and the stored note.
- Expected: editor `new`; storage `new` (the old content does not overwrite it later).
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-577 | Cancelling the import confirmation changes nothing
- Area: backup import
- Kind: functional
- Source: src/state/workspace.ts:608-611
- Preconditions: Fresh start; a backup file with a new note; dialogs dismissed.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Press Ctrl+O.
  5. Observe the list.
- Expected: `저장된 노트가 없습니다`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-578 | When a backup file holds the same note twice, the newer copy is imported
- Area: backup import merge
- Kind: edge case
- Source: src/state/backup.ts:60-65
- Preconditions: Fresh start; backup with two `n1` entries, `a` at T and `b` at T+1; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the confirm count and the stored `n1`.
- Expected: `노트 1개를 가져올까요?…`; stored text `b`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-579 | Preserved originals in a backup are restored under :broken keys, and invalid ids are skipped
- Area: backup import
- Kind: robustness
- Source: src/state/backup.ts:49-52, src/state/workspace.ts:646-652
- Preconditions: Fresh start; backup `{"app":"simplelatex","version":1,"notes":[],"broken":{"zzz":"raw","a:b":"x","ok":5}}`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe localStorage keys.
- Expected: `simplelatex:note:zzz:broken` = `raw`; no key for `a:b` or `ok`; notice `가져올 새 노트가 없습니다`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-580 | A backup whose notes are all malformed reports a read failure rather than "no new notes"
- Area: backup import errors
- Kind: suspected bug
- Source: src/state/backup.ts:42-47 (skipped count unused), src/state/workspace.ts:602-607
- Preconditions: Fresh start; backup `{"app":"simplelatex","version":1,"notes":[{"id":"x"},{"bad":1}]}`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice.
- Expected: a message that tells the user notes could not be read (e.g. `백업 파일을 읽지 못했습니다` or a skipped count).
- Pass/Fail check: PASS if the user is told about the unreadable notes; FAIL if the notice is `가져올 새 노트가 없습니다`.
- Verified in running app: yes - observed FAIL: the notice was `가져올 새 노트가 없습니다`; the 2 skipped notes were not mentioned
- Notes:

### T-581 | An imported note with no content is reachable after import
- Area: backup import
- Kind: suspected bug
- Source: src/state/workspace.ts:444-450 (empty notes not listed), src/state/backup.ts:60-69
- Preconditions: Fresh start; backup with one note `e1` (titleEdited false, empty doc, title `제목 없음`); dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice.
  5. Press Ctrl+O.
  6. Observe the list.
- Expected: either the note is not counted as imported, or it can be opened.
- Pass/Fail check: FAIL if the notice says `노트 1개를 가져왔습니다` while the list shows `저장된 노트가 없습니다`.
- Verified in running app: yes - observed FAIL: notice `노트 1개를 가져왔습니다` but the note does not appear in the open-note list
- Notes:

### T-582 | A backup file larger than 20 MB is refused without being read
- Area: backup import limits
- Kind: robustness
- Source: src/shell/SettingsPopover.tsx:17,83-91
- Preconditions: Fresh start; a 21 MB file (e.g. 21,000,000 spaces) named `big.json`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose `big.json`.
  4. Observe the notice and that the page stays responsive.
- Expected: `백업 파일을 읽지 못했습니다`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-583 | Importing a newer copy of a note open in an inactive tab updates that tab's title and content
- Area: backup import
- Kind: functional
- Source: src/state/workspace.ts:624-628
- Preconditions: Notes `n1` (active, text `one`) and `n2` (inactive tab, text `two`, updatedAt T) are open; a backup has `n2` titled `TWO` text `TWO` at T+100000; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the second tab's title.
  5. Left-click the second `.tab`.
  6. Observe the editor text.
- Expected: tab `TWO`; editor `TWO`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-584 | Pressing Cancel in the file chooser keeps the settings popover open
- Area: backup import
- Kind: manual-only
- Source: src/shell/SettingsPopover.tsx:76-80
- Preconditions: Real Chrome; Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Click Cancel in the operating system's file dialog.
  4. Observe the popover.
- Expected: the popover is still open.
- Pass/Fail check: as stated.
- Verified in running app: no
- Notes: The native file dialog's Cancel button cannot be pressed by Playwright.

## 22. Autosave, reload and session restore

### T-585 | Typed text is still there after a reload once autosave has run
- Area: autosave
- Kind: persistence
- Source: src/state/workspace.ts:66,184-190
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Wait 600 ms.
  3. Reload the page.
  4. Observe the editor text and the tab title.
- Expected: `hello`; tab `hello`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-586 | Text typed less than 500 ms before a reload is still saved
- Area: autosave on page hide
- Kind: persistence
- Source: src/state/workspace.ts:320-323
- Preconditions: Fresh start.
- Steps:
  1. Press the keys q, u, i, c, k one at a time.
  2. Reload the page immediately (within 100 ms).
  3. Observe the editor text.
- Expected: `quick`.
- Pass/Fail check: exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-587 | Hiding the page (switching browser tab) saves immediately
- Area: autosave on hide
- Kind: persistence
- Source: src/state/workspace.ts:316-318
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Within 100 ms, make the page hidden (automation: override `document.visibilityState` to `hidden` and dispatch `visibilitychange`; manually: switch to another browser tab).
  3. Observe the stored note immediately.
- Expected: the stored doc contains `ab` before 500 ms have passed.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-588 | Math still being edited survives a reload
- Area: autosave / math
- Kind: persistence
- Source: src/state/workspace.ts:264-267,320-323
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys z, +, 1 one at a time.
  3. Reload the page immediately.
  4. Observe the editor JSON.
- Expected: a mathInline with latex `z+1`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-589 | A \command being typed in math is completed and saved when the page is closed or reloaded
- Area: autosave / latex mode
- Kind: persistence
- Source: src/state/workspace.ts:320-323
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, b, e, t, a one at a time.
  3. Reload the page.
  4. Observe the editor JSON.
- Expected: latex `\beta`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-590 | Open tabs, their order and the selected tab are restored after a reload
- Area: session restore
- Kind: persistence
- Source: src/state/workspace.ts:158-173
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Press Alt+N.
  5. Press the key C.
  6. Left-click the second `.tab`.
  7. Wait 600 ms.
  8. Reload the page.
  9. Observe the tabs.
- Expected: `A`, `*B`, `C`.
- Pass/Fail check: exact.
- Verified in running app: yes - observed pass
- Notes:

### T-591 | An empty new tab is not restored after a reload and the selection falls back to the first tab
- Area: session restore
- Kind: persistence
- Source: src/state/workspace.ts:166-173
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Wait 600 ms.
  4. Reload the page.
  5. Observe the tabs.
- Expected: `*A` only.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-592 | Deleting all text of a note and switching away removes it from storage
- Area: autosave / empty notes
- Kind: persistence
- Source: src/state/workspace.ts:363-368
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Wait 600 ms.
  5. Press Backspace.
  6. Left-click the first `.tab`.
  7. Observe localStorage keys starting with `simplelatex:note:`.
- Expected: only the note `A`.
- Pass/Fail check: one note key.
- Verified in running app: yes - observed pass
- Notes:

### T-593 | Without a session, stored notes are not opened and a new empty tab is shown
- Area: session restore
- Kind: edge case
- Source: src/state/workspace.ts:158,172
- Preconditions: Storage holds only `simplelatex:note:n1` (valid note titled `kept`); no session key; reloaded.
- Steps:
  1. Observe the tabs.
  2. Press Ctrl+O.
  3. Observe the list.
- Expected: tabs `*제목 없음`; list contains `kept`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-594 | A session whose active tab id is not among its open tabs selects the first tab
- Area: session restore
- Kind: robustness
- Source: src/state/workspace.ts:173
- Preconditions: Storage: notes `n1` (`one`), `n2` (`two`); session `openTabIds:["n1","n2"]`, `activeTabId:"zz"`; reloaded.
- Steps:
  1. Observe the tabs.
- Expected: `*one`, `two`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-595 | Session tab ids that have no stored note are dropped and duplicates are removed
- Area: session restore
- Kind: robustness
- Source: src/state/session.ts:43-46, src/state/workspace.ts:164
- Preconditions: Storage: note `n1` (`one`); session `openTabIds:["n1","ghost","n1"]`, `activeTabId:"n1"`; reloaded.
- Steps:
  1. Observe the tabs.
- Expected: one tab `*one`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-596 | A stored zoom that is not a multiple of 10 is snapped, and an out-of-range zoom is clamped
- Area: session restore
- Kind: robustness
- Source: src/state/zoom.ts:11-14, src/state/session.ts:48
- Preconditions: Session with `zoom:137`; reloaded.
- Steps:
  1. Observe the `zoom` cell.
  2. Set the session zoom to 9999 and reload.
  3. Observe the `zoom` cell.
- Expected: `140%`, then `300%`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-597 | An invalid session field falls back to its default while valid fields are kept
- Area: session restore
- Kind: robustness
- Source: src/state/session.ts:42-53
- Preconditions: Session `{"version":1,"openTabIds":[],"activeTabId":null,"zoom":120,"theme":"blue","shortcutPanelOpen":"yes","statusBarVisible":false}`; reloaded.
- Steps:
  1. Observe `data-theme`, the `.keys` panel, `.status` and (after showing it via 보기 → 상태 표시줄) the zoom.
- Expected: no `data-theme` (system); panel closed; status bar hidden; zoom 120%.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-598 | A corrupt session string starts with a single new empty tab and default settings
- Area: session restore
- Kind: robustness
- Source: src/state/session.ts:37-41
- Preconditions: `simplelatex:session` = `{not json`; a valid note `n1` stored; reloaded.
- Steps:
  1. Observe the tabs, the zoom cell and page errors.
- Expected: `*제목 없음`; `100%`; no errors; note `n1` still in storage.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-599 | A session with another version number is ignored
- Area: session restore
- Kind: robustness
- Source: src/state/session.ts:42
- Preconditions: Session `{"version":2,"openTabIds":["n1"],"activeTabId":"n1","zoom":200}`, valid note `n1`; reloaded.
- Steps:
  1. Observe the tabs and the zoom cell.
- Expected: `*제목 없음`; `100%`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-600 | A stored note with broken JSON is skipped with the notice 읽을 수 없는 노트 1개를 건너뛰었습니다 and its key is kept
- Area: corrupt notes
- Kind: robustness
- Source: src/state/workspace.ts:175, src/state/notes.ts:140-161
- Preconditions: `simplelatex:note:bad` = `{broken`; reloaded.
- Steps:
  1. Observe the `mode` cell.
  2. Observe whether `simplelatex:note:bad` still exists.
- Expected: ` · 읽을 수 없는 노트 1개를 건너뛰었습니다` (about 4 s); key kept.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-601 | A stored note that fails the editor schema opens empty with a notice and its original is preserved on first save
- Area: corrupt notes
- Kind: robustness
- Source: src/state/workspace.ts:343-347,219-224, src/editor/noteSwitch.ts:86-89
- Preconditions: Note `n1` with doc `{"type":"doc","content":[{"type":"heading","content":[{"type":"text","text":"x"}]}]}`; session opens `n1`; reloaded.
- Steps:
  1. Observe the notice and the editor.
  2. Press the key a.
  3. Wait 600 ms.
  4. Observe `simplelatex:note:n1:broken` and `simplelatex:note:n1`.
- Expected: notice `노트를 읽지 못해 빈 노트로 열었습니다 (원본은 보관)`; empty editor; after saving, `:broken` holds the original string and the note holds `a`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-602 | Stored empty notes that are not open are deleted at startup
- Area: startup cleanup
- Kind: persistence
- Source: src/state/workspace.ts:165-171
- Preconditions: Note `e1` with an empty doc, `titleEdited:false`; session without `e1`; reloaded.
- Steps:
  1. Observe whether `simplelatex:note:e1` exists.
- Expected: removed.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-603 | A stored note whose id differs from its key is skipped as unreadable
- Area: corrupt notes
- Kind: robustness
- Source: src/state/notes.ts:152-158
- Preconditions: `simplelatex:note:k1` holds a valid note whose `id` is `other`; reloaded.
- Steps:
  1. Observe the notice and the Ctrl+O list.
- Expected: `읽을 수 없는 노트 1개를 건너뛰었습니다`; the note is not listed.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-604 | Stored notes with an invalid id, another version, a negative time or a non-string math latex are skipped
- Area: corrupt notes
- Kind: robustness
- Source: src/state/notes.ts:82-92,101-128
- Preconditions: Four stored notes: id `a:b` (under key `simplelatex:note:a:b`), `version:2`, `updatedAt:-1`, and a mathInline with `latex:5`; reloaded.
- Steps:
  1. Observe the notice and the Ctrl+O list.
- Expected: none of them listed; notice `읽을 수 없는 노트 4개를 건너뛰었습니다`; the open-note dialog shows `저장된 노트가 없습니다`.
- Pass/Fail check: list empty; notice with count 4; no page errors.
- Verified in running app: yes - observed pass
- Notes: `simplelatex:note:a:b` ends with `:b`, not `:broken`, so it is read as a note key and counted.

### T-605 | A stored note that contains only block math opens with an empty paragraph after it
- Area: note loading
- Kind: edge case
- Source: src/editor/noteSwitch.ts:91-96 (trailing paragraph)
- Preconditions: Note `n1` with doc `[mathBlock 'a=b']`; session opens it; reloaded.
- Steps:
  1. Observe the editor JSON.
  2. Press the key x.
  3. Observe the editor JSON.
- Expected: `[mathBlock, paragraph]`; the x goes into the paragraph after the block.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-606 | When every localStorage call throws, the app still starts and shows 저장 실패
- Area: storage unavailable
- Kind: robustness
- Source: src/state/storage.ts:9-25
- Preconditions: An init script makes `Storage.prototype.getItem`, `setItem`, `removeItem` and `key` throw.
- Steps:
  1. Load the page.
  2. Press the keys a, b one at a time.
  3. Wait 600 ms.
  4. Observe the editor and the `save` cell.
- Expected: the editor works (`ab`); `저장 실패`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-607 | Editing a note whose stored time is in the future keeps a future modified time
- Area: modified time
- Kind: suspected bug
- Source: src/state/workspace.ts:258
- Preconditions: Note `n1` with `updatedAt` = now + 1 year; session opens it; reloaded.
- Steps:
  1. Press the key x.
  2. Wait 600 ms.
  3. Observe the stored `updatedAt`.
- Expected: after editing here, the modified time is the current time.
- Pass/Fail check: FAIL if `updatedAt` is still about one year in the future.
- Verified in running app: yes - observed FAIL: `updatedAt` became the old future value + 1, still a year ahead, so the note stays at the top of the list with a future date
- Notes: The comment in the code says this is intentional for backups from a PC with a fast clock.

### T-608 | A storage-full failure is shown as 저장 실패 and the text is kept in memory
- Area: save failure
- Kind: robustness
- Source: src/state/workspace.ts:219-227
- Preconditions: Fresh start.
- Steps:
  1. Run `Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }`.
  2. Press the keys a, b one at a time.
  3. Wait 600 ms.
  4. Press Alt+N.
  5. Left-click the first `.tab`.
  6. Observe the `save` cell and the editor text.
- Expected: `저장 실패`; text `ab` still shown.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

## 23. Menu bar and global keys

### T-609 | The 파일 menu lists its items with their shortcuts and separators
- Area: menu bar
- Kind: functional
- Source: src/commands/commands.ts:113-114, src/shell/MenuBar.tsx:70-92
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Observe each `.dd-item` label and shortcut text, and the positions of `.dd-sep`.
- Expected: 새 노트 Alt+N; 노트 열기 Ctrl+O; 이름 바꾸기 F2; separator; 파일로 내보내기 Ctrl+S; separator; 노트 삭제 (no shortcut).
- Pass/Fail check: exact order.
- Verified in running app: yes - observed pass
- Notes:

### T-610 | The 편집 menu lists undo, redo, both math inserts and copy-all with shortcuts
- Area: menu bar
- Kind: functional
- Source: src/commands/commands.ts:115-118
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `편집`.
  2. Observe the `.dd-item` texts.
- Expected: 실행 취소 Ctrl+Z; 다시 실행 Ctrl+Y; separator; 인라인 수식 넣기 Ctrl+M; 블록 수식 넣기 Ctrl+Shift+M; separator; 전체를 LaTeX로 복사 Ctrl+Shift+C.
- Pass/Fail check: exact order.
- Verified in running app: yes - observed pass
- Notes:

### T-611 | The 보기 menu lists the shortcut panel, zoom items and the status bar toggle
- Area: menu bar
- Kind: functional
- Source: src/commands/commands.ts:119-122
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `보기`.
  2. Observe the `.dd-item` texts.
- Expected: 단축키 일람 Ctrl+/; separator; 확대 Ctrl++; 축소 Ctrl+-; 원래 크기 Ctrl+0; separator; 상태 표시줄 (no shortcut).
- Pass/Fail check: exact order.
- Verified in running app: yes - observed pass
- Notes:

### T-612 | Clicking an open menu's title again closes its dropdown
- Area: menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx:67
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Left-click `.bar .menu` with text `파일`.
  3. Observe `.dd`.
- Expected: absent.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-613 | Clicking another menu title while a menu is open switches to that menu
- Area: menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx:67
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Left-click `.bar .menu` with text `편집`.
  3. Observe which `.menu` has `.open` and the number of `.dd`.
- Expected: only `편집` open; one `.dd`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-614 | Moving the pointer to another menu title while a menu is open does not switch menus
- Area: menu bar
- Kind: edge case
- Source: src/shell/MenuBar.tsx:63-68 (no hover handling)
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Move the mouse over `.bar .menu` with text `보기`.
  3. Observe which menu is open.
- Expected: (as coded) `파일` stays open (desktop menus usually follow the pointer; note if this is considered a defect).
- Pass/Fail check: record which menu is open.
- Verified in running app: yes - observed pass
- Notes:

### T-615 | Esc closes an open menu without leaving the math being edited
- Area: menu bar / math
- Kind: interaction
- Source: src/shell/MenuBar.tsx:41-45
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click `.bar .menu` with text `편집`.
  4. Press Escape.
  5. Press the key y.
  6. Observe `.dd`, the focused element and the math value.
- Expected: dropdown gone; `MATH-FIELD`; `xy`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-616 | Clicking outside the menu bar closes an open menu
- Area: menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx:38-40
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Left-click inside `#editor .ProseMirror`.
  3. Observe `.dd`.
- Expected: absent.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-617 | Typing in the editor while a menu dropdown is open closes the dropdown
- Area: menu bar
- Kind: suspected bug
- Source: src/shell/MenuBar.tsx:41-45 (only Esc closes)
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Press the keys a, b one at a time.
  3. Observe `.dd` and the editor text.
- Expected: the dropdown closes once the user types (it otherwise covers the text).
- Pass/Fail check: PASS if `.dd` is gone; FAIL if it stays open while `ab` is typed.
- Verified in running app: yes - observed FAIL: the dropdown stayed open while `ab` was typed into the editor
- Notes:

### T-618 | Opening the open-note dialog with Ctrl+O closes an open menu dropdown
- Area: menu bar / dialog
- Kind: suspected bug
- Source: src/shell/MenuBar.tsx:36-52, src/commands/commands.ts:133-137
- Preconditions: Fresh start; one saved note.
- Steps:
  1. Press the key a.
  2. Left-click `.bar .menu` with text `파일`.
  3. Press Ctrl+O.
  4. Observe `.dd` and `.open-dialog`.
- Expected: only the dialog is shown.
- Pass/Fail check: FAIL if both `.dd` and `.open-dialog` are present.
- Verified in running app: yes - observed FAIL: both the 파일 dropdown and the open-note dialog were shown at once
- Notes:

### T-619 | Clicking a menu title while editing math keeps the focus in the math field
- Area: menu bar / focus
- Kind: interaction
- Source: src/shell/MenuBar.tsx:14,66
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click `.bar .menu` with text `보기`.
  4. Observe the focused element.
- Expected: `MATH-FIELD`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-620 | 편집 → 블록 수식 넣기 from the menu inserts block math
- Area: Edit menu
- Kind: functional
- Source: src/commands/commands.ts:83,117
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `편집`.
  2. Left-click `.dd-item[data-command="edit.blockMath"]`.
  3. Observe the editor JSON and focus.
- Expected: a mathBlock with an empty paragraph after; `MATH-FIELD` focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-621 | Cmd (Meta) works in place of Ctrl for the global shortcuts
- Area: global keymap
- Kind: functional
- Source: src/commands/keymap.ts:34
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Meta+O (automation: dispatch keydown `{key:'o', code:'KeyO', metaKey:true}` on `window`).
  3. Observe `.open-dialog`.
- Expected: shown.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: On macOS, press Cmd+O.

### T-622 | Shift+Alt+N and Ctrl+Alt+O do not trigger the new-note or open-note commands
- Area: global keymap
- Kind: edge case
- Source: src/commands/keymap.ts:35-38
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Shift+Alt+N.
  3. Press Ctrl+Alt+O.
  4. Observe the tab count and `.open-dialog`.
- Expected: one tab; no dialog.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-623 | Alt+N is recognized from the physical N key when the Korean layout reports a jamo
- Area: global keymap / Korean layout
- Kind: functional
- Source: src/editor/keys.ts:7-13
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Dispatch on `window` a keydown `{key:'ㅜ', code:'KeyN', altKey:true}`.
  3. Observe the tabs.
- Expected: a second tab `*제목 없음`.
- Pass/Fail check: tab count 2.
- Verified in running app: yes - observed pass
- Notes: The real-IME version is a manual-only check.

### T-624 | Ctrl+O with key Process (IME composing) on the physical O key opens the dialog
- Area: global keymap / Korean layout
- Kind: edge case
- Source: src/editor/keys.ts:8-12
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Dispatch on `window` a keydown `{key:'Process', code:'KeyO', ctrlKey:true}`.
  3. Observe `.open-dialog`.
- Expected: shown.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-625 | Ctrl+S, Ctrl+O and Ctrl+= never open the browser's own save, open or zoom features
- Area: global keymap / browser
- Kind: manual-only
- Source: src/commands/keymap.ts:64
- Preconditions: Real Chrome; Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+S.
  3. Observe: only the `ab.md` download appears; no Save Page As dialog.
  4. Press Ctrl+O.
  5. Observe: the app's dialog opens; no OS file-open dialog.
  6. Press Escape.
  7. Press Ctrl+=.
  8. Observe: no browser zoom bubble in the address bar.
- Expected: as observed in steps 3, 5 and 8.
- Pass/Fail check: no browser UI appears.
- Verified in running app: no
- Notes: Browser UI cannot be observed by automation.

### T-626 | Ctrl+Shift+C does not open the Chrome DevTools element picker
- Area: global keymap / browser
- Kind: manual-only
- Source: src/commands/keymap.ts:64
- Preconditions: Real Chrome with DevTools closed; Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+C.
  3. Observe the browser.
- Expected: no DevTools window; the copy notice appears.
- Pass/Fail check: as stated.
- Verified in running app: no
- Notes:

### T-627 | Ctrl+Shift+C works while a Korean IME composition is in progress in text
- Area: global keymap / IME
- Kind: manual-only
- Source: src/editor/keys.ts:7-13, src/commands/keymap.ts:41
- Preconditions: Real Chrome; Korean IME; Fresh start.
- Steps:
  1. Press the keys g, k (composing 하).
  2. Press Ctrl+Shift+C.
  3. Paste into another app.
- Expected: the clipboard contains `하`; the notice appears.
- Pass/Fail check: as stated.
- Verified in running app: no
- Notes:

### T-628 | No uncaught errors appear in the console during a typical session
- Area: robustness
- Kind: robustness
- Source: whole app
- Preconditions: Fresh start; console errors collected.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys s, q, r, t, x one at a time.
  4. Press Escape.
  5. Press Enter.
  6. Press Ctrl+Shift+M.
  7. Press the keys a, =, b one at a time.
  8. Press Enter.
  9. Press the keys =, c one at a time.
  10. Press Escape.
  11. Press Alt+N.
  12. Left-click the first `.tab`.
  13. Press Ctrl+Shift+C.
  14. Press Ctrl+Z three times.
  15. Observe collected page errors.
- Expected: none.
- Pass/Fail check: zero errors.
- Verified in running app: yes - observed pass
- Notes:

## 24. Additional editing interactions

### T-629 | Tab inside a fraction moves from the numerator to the denominator
- Area: math navigation
- Kind: functional
- Source: MathLive default keybindings (src/editor/mathlive/setup.ts:17-35 keeps them)
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key /.
  3. Press the key 1.
  4. Press Tab.
  5. Press the key 2.
  6. Observe the math value and the focused element.
- Expected: `\frac12`; `MATH-FIELD` still focused.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-630 | Tab at the end of an inline math leaves the math, and the next typed key goes into the text after it
- Area: math navigation
- Kind: edge case
- Source: MathLive default Tab behaviour, src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Tab.
  5. Press the key y.
  6. Observe the editor JSON and the focused element.
- Expected: text `a`, math `x`, text `y`; `.ProseMirror` focused (unlike Tab in plain text, nothing is lost).
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-631 | Pasting plain LaTeX text into a math field inserts it as math
- Area: math paste
- Kind: functional
- Source: MathLive paste handling
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press Ctrl+V with `x^2+1` on the clipboard (automation: dispatch a composed `paste` ClipboardEvent on the field's shadow `[part=keyboard-sink]` with text/plain `x^2+1`).
  3. Observe the math value and the editor JSON.
- Expected: `x^2+1` in both.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-632 | Pasting $...$-wrapped text into a math field drops the dollar signs
- Area: math paste
- Kind: edge case
- Source: MathLive paste handling
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press Ctrl+V with `$y_1$` on the clipboard (synthetic composed `paste` in automation).
  3. Observe the math value.
- Expected: `y_1`.
- Pass/Fail check: exact value.
- Verified in running app: yes - observed pass
- Notes: Useful when moving a formula copied from the app back into a math field.

### T-633 | Ctrl+A then Backspace in text deletes text and math together, and Ctrl+Z restores both
- Area: selection editing
- Kind: functional
- Source: src/editor/Editor.tsx:23, prosemirror-history
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowRight.
  5. Press the keys Space, c, d one at a time.
  6. Wait 700 ms.
  7. Press Ctrl+A.
  8. Press Backspace.
  9. Observe the editor JSON.
  10. Press Ctrl+Z.
  11. Press Ctrl+Shift+C.
  12. Observe the clipboard.
- Expected: step 9 one empty paragraph; step 12 `ab $x$ cd`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes: Without the wait in step 6 the whole typing and the deletion fall into one undo group and Ctrl+Z returns to the empty note.

### T-634 | Typing a character over a selection that contains math replaces the whole selection
- Area: selection editing
- Kind: functional
- Source: ProseMirror default
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowRight.
  5. Press the keys Space, c, d one at a time.
  6. Press Ctrl+A.
  7. Press the key Z.
  8. Observe the editor JSON.
- Expected: one paragraph with text `Z` and no math.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-635 | Ctrl+A inside a math field selects only the math content, and typing replaces it
- Area: math selection
- Kind: functional
- Source: MathLive default
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Press Ctrl+A.
  5. Press the key z.
  6. Observe the editor JSON.
- Expected: text `ab` kept; math `z`.
- Pass/Fail check: as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-636 | Enter right after an inline math at the end of a line starts a new paragraph without touching the math
- Area: text editing with math
- Kind: functional
- Source: ProseMirror default
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Enter.
  6. Press the key b.
  7. Press Ctrl+Shift+C.
  8. Observe the clipboard.
- Expected: `a$x$\n\nb`.
- Pass/Fail check: exact string.
- Verified in running app: yes - observed pass
- Notes:
