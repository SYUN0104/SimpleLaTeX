# SimpleLaTeX — test items

Independent review of the SimpleLaTeX repository copy (README.md, index.html, config files and everything under `src/`). Every item below was derived from the code; items marked "Verified in running app: yes" were executed with Playwright (Chromium, headless) against `npx vite --port 5182`.

## Conventions used in every item

- App URL: `http://localhost:5182/` (dev mode, so `window.__simplelatex` exists: `window.__simplelatex.editor` is the Tiptap editor, `window.__simplelatex.notes.list() / openIds() / activeId()` read note state).
- "Fresh start" means: load `http://localhost:5182/`, run `localStorage.clear()` in the console, reload the page, wait 300 ms. Result: window 1280x800, one active tab `제목 없음`, the caret is in the single empty paragraph of `#editor .ProseMirror`, which has focus; no menu, dialog, popover or panel is open; status bar visible.
- "Seed" steps set localStorage keys to the exact JSON shown (in the DevTools console with `localStorage.setItem(key, value)`) and then reload the page.
- Printable characters are typed as characters (use Shift where the keyboard layout needs it, e.g. `^`, `?`, `_`). Wait at least 30 ms between key presses (MathLive processes input late).
- "Document JSON" means `JSON.stringify(window.__simplelatex.editor.getJSON())`.
- Status bar cells: `[data-status="position"]` (`줄 L, 열 C`), `[data-status="chars"]` (`N자`), `[data-status="mode"]` (`문장 모드` / `수식 모드`, plus ` · <notice>`), `[data-status="zoom"]`, `[data-status="save"]` (`자동 저장됨` / `저장 중…` / `저장 실패`).
- Focus checks read `document.activeElement` (a math field is the `MATH-FIELD` element; text editing is `DIV.ProseMirror`).
- Clipboard checks read `await navigator.clipboard.readText()` (grant clipboard permission). Automated Ctrl+C/X/V do not fire clipboard events; for those, dispatch a synthetic `ClipboardEvent('copy'|'cut'|'paste', {clipboardData: new DataTransfer(), bubbles: true, cancelable: true})` at the innermost focused element (inside a math field, at `mathField.shadowRoot.activeElement`) and read `clipboardData.getData('text/plain')`.
- Downloads: read the anchor's `download` attribute or the saved file name in a real browser (headless Playwright reports non-ASCII file names as `download`).

---

### T-001 | On a fresh start with empty storage the tab bar shows exactly one tab titled 제목 없음 and it is the active tab
- Area: Startup / tab bar
- Kind: functional
- Source: src/state/workspace.ts:151-177, src/shell/TabBar.tsx:73-126
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Reload the page.
  3. Wait 300 ms.
  4. Observe all `.tab` elements and which one has class `on`.
- Expected: Exactly one `.tab`; it has class `tab on`; its `.tab-title` text is `제목 없음`.
- Pass/Fail check: `document.querySelectorAll('.tab').length === 1` and `document.querySelector('.tab.on .tab-title').textContent === '제목 없음'`.
- Verified in running app: yes - observed pass
- Notes:

### T-002 | On a fresh start the status bar reads 줄 1, 열 1 · 0자 · 문장 모드 · 100% · 자동 저장됨
- Area: Status bar
- Kind: functional
- Source: src/shell/StatusBar.tsx:15-42, src/editor/status.ts:15
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Reload the page.
  3. Wait 300 ms.
  4. Observe the text of the five `[data-status]` cells.
- Expected: position `줄 1, 열 1`, chars `0자`, mode `문장 모드`, zoom `100%`, save `자동 저장됨`.
- Pass/Fail check: Each `[data-status="…"]` textContent equals the listed value exactly.
- Verified in running app: yes - observed pass
- Notes:

### T-003 | On a fresh start the editor already has keyboard focus so typed characters appear without clicking
- Area: Startup / focus
- Kind: functional
- Source: src/editor/noteSwitch.ts:111-135 (view.focus), src/state/workspace.ts:311-341
- Preconditions: Fresh start.
- Steps:
  1. Observe `document.activeElement`.
  2. Press the keys a, b, c one at a time.
  3. Observe the editor paragraph text.
- Expected: Before typing, the active element is the `.ProseMirror` div; after typing, the first paragraph reads `abc`.
- Pass/Fail check: `document.activeElement.classList.contains('ProseMirror')` is true and `document.querySelector('#editor .ProseMirror p').textContent === 'abc'`.
- Verified in running app: yes - observed pass
- Notes:

### T-004 | On a fresh start the session key is written with version 1, one open tab id, zoom 100, theme system, panel closed and status bar visible
- Area: Persistence / session
- Kind: persistence
- Source: src/state/workspace.ts:114-123, src/state/session.ts:18-25,55-57
- Preconditions: Fresh start.
- Steps:
  1. Read localStorage key `simplelatex:session`.
- Expected: JSON `{"version":1,"openTabIds":[<id>],"activeTabId":<same id>,"zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}` where `<id>` is a UUID equal to `window.__simplelatex.notes.activeId()`.
- Pass/Fail check: Parsed session: `version===1`, `openTabIds.length===1`, `activeTabId===openTabIds[0]`, `zoom===100`, `theme==='system'`, `shortcutPanelOpen===false`, `statusBarVisible===true`.
- Verified in running app: yes - observed pass
- Notes:

### T-005 | A new untitled note that has never received content is not written to localStorage
- Area: Persistence / notes
- Kind: persistence
- Source: src/state/workspace.ts:144-148,363-368; src/state/notes.ts:59
- Preconditions: Fresh start.
- Steps:
  1. Wait 1000 ms.
  2. List all localStorage keys.
- Expected: Only `simplelatex:session` exists; no `simplelatex:note:*` key.
- Pass/Fail check: `Object.keys(localStorage)` equals `['simplelatex:session']`.
- Verified in running app: yes - observed pass
- Notes:

### T-006 | The page title is SimpleLaTeX and the document language is Korean
- Area: Shell
- Kind: functional
- Source: index.html:1-12
- Preconditions: Fresh start.
- Steps:
  1. Observe `document.title`.
  2. Observe `document.documentElement.lang`.
- Expected: Title `SimpleLaTeX`; lang `ko`.
- Pass/Fail check: `document.title === 'SimpleLaTeX'` and `document.documentElement.lang === 'ko'`.
- Verified in running app: no
- Notes:

### T-007 | The menu bar shows the three menus 파일, 편집, 보기 in that order
- Area: Menu bar
- Kind: functional
- Source: src/commands/commands.ts:113-123, src/shell/MenuBar.tsx:59-106
- Preconditions: Fresh start.
- Steps:
  1. Observe the direct text of each `.bar > .menu` element in DOM order.
- Expected: `파일`, `편집`, `보기`.
- Pass/Fail check: `[...document.querySelectorAll('.bar > .menu')].map(m => m.firstChild.textContent)` equals `['파일','편집','보기']`.
- Verified in running app: yes - observed pass
- Notes:

### T-008 | The centre menu-bar icons carry the tooltips 인라인 수식 넣기 (Ctrl+M), 블록 수식 넣기 (Ctrl+Shift+M) and 전체를 LaTeX로 복사 (Ctrl+Shift+C)
- Area: Menu bar icons
- Kind: functional
- Source: src/commands/commands.ts:82-92,126,139-142; src/shell/MenuBar.tsx:16-29,95-99
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of each `.bar-center .icon` in DOM order.
- Expected: `인라인 수식 넣기 (Ctrl+M)`, `블록 수식 넣기 (Ctrl+Shift+M)`, `전체를 LaTeX로 복사 (Ctrl+Shift+C)`.
- Pass/Fail check: The three title strings match exactly, with `data-command` values `edit.inlineMath`, `edit.blockMath`, `edit.copyLatex`.
- Verified in running app: yes - observed pass
- Notes:

### T-009 | The right-hand menu-bar icons carry the tooltips 단축키 일람 (Ctrl+/) and 설정
- Area: Menu bar icons
- Kind: functional
- Source: src/commands/commands.ts:93,98,127; src/shell/MenuBar.tsx:100-104
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of each `.bar-right .icon`.
- Expected: `단축키 일람 (Ctrl+/)` then `설정` (no shortcut in parentheses for settings).
- Pass/Fail check: titles equal the two strings; `data-command` values `view.shortcuts`, `app.settings`.
- Verified in running app: yes - observed pass
- Notes:

### T-010 | The plus button at the end of the tab bar has the tooltip 새 노트 (Alt+N)
- Area: Tab bar
- Kind: functional
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of `.tab-new`.
- Expected: `새 노트 (Alt+N)`.
- Pass/Fail check: `document.querySelector('.tab-new').title === '새 노트 (Alt+N)'`.
- Verified in running app: yes - observed pass
- Notes:

### T-011 | With theme 시스템 따름 the app uses light colours when the OS prefers light and dark colours when the OS prefers dark
- Area: Theme
- Kind: functional
- Source: src/styles/theme.css:1-51, src/state/workspace.ts:138-142
- Preconditions: Fresh start (theme `system`, no `data-theme` attribute on `<html>`).
- Steps:
  1. Set the browser/OS colour scheme to light (DevTools Rendering → Emulate CSS prefers-color-scheme: light).
  2. Observe `getComputedStyle(document.documentElement).getPropertyValue('--surface')`.
  3. Set the colour scheme to dark.
  4. Observe the same property again.
- Expected: Light → `#ffffff`; dark → `#272727`.
- Pass/Fail check: The two `--surface` values are `#ffffff` and `#272727` respectively.
- Verified in running app: yes - observed pass
- Notes:

### T-012 | Typing plain text updates the character count in the status bar
- Area: Status bar / character count
- Kind: functional
- Source: src/editor/cursorInfo.ts:42-50, src/state/workspace.ts:297-308
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Observe `[data-status="chars"]` and `[data-status="position"]`.
- Expected: `5자` and `줄 1, 열 6`.
- Pass/Fail check: chars text `5자`; position text `줄 1, 열 6`.
- Verified in running app: yes - observed pass
- Notes:

### T-013 | Column and character count treat an emoji (astral code point) as a single character
- Area: Status bar / code points
- Kind: edge case
- Source: src/editor/cursorInfo.ts:10-21,42-50
- Preconditions: Fresh start.
- Steps:
  1. Insert the text `a😀b` at the caret (type it, or paste it as plain text).
  2. Observe `[data-status="position"]` and `[data-status="chars"]`.
- Expected: `줄 1, 열 4` and `3자` (not 열 5 / 4자, which UTF-16 counting would give).
- Pass/Fail check: position `줄 1, 열 4`, chars `3자`.
- Verified in running app: yes - observed pass
- Notes: Inserted via `page.keyboard.insertText`.

### T-014 | Pressing Enter in text starts a new paragraph and the status bar moves to line 2 column 1
- Area: Text editing / status bar
- Kind: functional
- Source: src/editor/cursorInfo.ts:27-40
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Observe `[data-status="position"]` and the document JSON.
- Expected: Position `줄 2, 열 1`; document has two paragraphs, the first `ab`, the second empty.
- Pass/Fail check: position text `줄 2, 열 1`; `getJSON().content.length === 2`.
- Verified in running app: yes - observed pass
- Notes:

### T-015 | The character count excludes paragraph breaks but includes spaces
- Area: Status bar / character count
- Kind: functional
- Source: src/editor/cursorInfo.ts:42-50
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, Space, b one at a time.
  2. Press Enter.
  3. Press the keys c, d, e one at a time.
  4. Observe `[data-status="chars"]`.
- Expected: `6자` (`a b` = 3 including the space, `cde` = 3, the paragraph break is not counted).
- Pass/Fail check: chars text equals `6자`.
- Verified in running app: no
- Notes: A run without the space (`ab`, Enter, `cde`) was observed to give `5자`, which confirms that the paragraph break is not counted.

### T-016 | The character count excludes the content of math nodes
- Area: Status bar / character count
- Kind: functional
- Source: src/editor/cursorInfo.ts:42-50
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, y, z one at a time.
  4. Press Escape.
  5. Observe `[data-status="chars"]`.
- Expected: `4자` (`abc ` only; the math `xyz` is not counted).
- Pass/Fail check: chars text equals `4자`.
- Verified in running app: yes - observed pass
- Notes:

### T-017 | An inline math node counts as one column in the status bar position
- Area: Status bar / position
- Kind: functional
- Source: src/editor/cursorInfo.ts:10-21
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, y, z one at a time.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Observe `[data-status="position"]`.
- Expected: `줄 1, 열 6` (a, b, math, c, d = 5 columns before the caret).
- Pass/Fail check: position text equals `줄 1, 열 6`.
- Verified in running app: no
- Notes: Related verified run: after `abc ` + math `x^2` + `+y^2=r^2` the position was `열 14` (4 + 1 + 8 = 13 columns).

### T-018 | While an inline math field is being edited the status bar position shows the column where that math node starts
- Area: Status bar / position in math
- Kind: functional
- Source: src/state/workspace.ts:297-308, src/editor/nodes/mathNodeView.ts:142-144
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, d one at a time.
  2. Press Ctrl+M.
  3. Observe `[data-status="position"]` and `[data-status="mode"]`.
- Expected: `줄 1, 열 5` and `수식 모드`.
- Pass/Fail check: position text `줄 1, 열 5`; mode text starts with `수식 모드`.
- Verified in running app: yes - observed pass
- Notes:

### T-019 | While a block math node in the second block is being edited the status bar shows line 2 column 1
- Area: Status bar / position in block math
- Kind: functional
- Source: src/editor/cursorInfo.ts:27-38, src/state/workspace.ts:297-308
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key x.
  4. Observe `[data-status="position"]`.
- Expected: `줄 2, 열 1` (the block math is the second top-level block).
- Pass/Fail check: position text equals `줄 2, 열 1`.
- Verified in running app: yes - observed pass
- Notes:

### T-020 | After Ctrl+A in text the status bar position reports the end of the last paragraph
- Area: Status bar / selection
- Kind: edge case
- Source: src/editor/cursorInfo.ts:27-36
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d, e one at a time.
  4. Press Ctrl+A.
  5. Observe `[data-status="position"]`.
- Expected: `줄 2, 열 4`.
- Pass/Fail check: position text equals `줄 2, 열 4`.
- Verified in running app: yes - observed pass
- Notes:

### T-021 | With a forward range selection the status bar position reports the selection end
- Area: Status bar / selection
- Kind: functional
- Source: src/editor/cursorInfo.ts:23-40
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, d one at a time.
  2. Press ArrowLeft.
  3. Press ArrowLeft.
  4. Press ArrowLeft.
  5. Press ArrowLeft.
  6. Press Shift+ArrowRight.
  7. Press Shift+ArrowRight.
  8. Observe `[data-status="position"]`.
- Expected: `줄 1, 열 3` (selection `ab`, end after `b`).
- Pass/Fail check: position text equals `줄 1, 열 3`.
- Verified in running app: no
- Notes: A backward selection (Shift+ArrowLeft from the end) should report the end too, i.e. the original caret column.

### T-022 | While a math field has focus the status bar mode cell reads 수식 모드 and has the accent class mode-math
- Area: Status bar / mode
- Kind: functional
- Source: src/shell/StatusBar.tsx:27-30, src/styles/app.css:114, src/editor/nodes/mathNodeView.ts:239-240
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Observe `[data-status="mode"]` text and className.
  3. Press the key x.
  4. Press Escape.
  5. Observe `[data-status="mode"]` text and className again.
- Expected: In math: text `수식 모드`, class `status-cell mode-math`. After Escape: text `문장 모드`, class `status-cell`.
- Pass/Fail check: className contains `mode-math` only while in math; text switches accordingly.
- Verified in running app: yes - observed pass
- Notes:

### T-023 | Shift+Enter in text neither splits the paragraph nor inserts a line break
- Area: Text editing
- Kind: edge case
- Source: src/editor/Editor.tsx:21-25 (no HardBreak extension)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Shift+Enter.
  3. Press the key c.
  4. Observe the document JSON.
- Expected: One paragraph with text `abc` (the key is ignored).
- Pass/Fail check: `getJSON()` equals `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]}]}`.
- Verified in running app: yes - observed pass
- Notes: If a line break inside a paragraph is ever expected, this is the place to check.

### T-024 | Pressing Tab in the editor moves keyboard focus out of the editor so the next typed characters are lost
- Area: Text editing / focus
- Kind: suspected bug
- Source: src/editor/Editor.tsx:21-25 (no Tab handling), src/commands/keymap.ts:53-68
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Tab.
  3. Observe `document.activeElement`.
  4. Press the key b.
  5. Observe the document JSON.
- Expected: (desirable) Focus stays in the editor (Tab either ignored or inserts whitespace) and `b` is typed.
- Pass/Fail check: After Tab, `document.activeElement` is still `.ProseMirror` and the paragraph reads `ab`.
- Verified in running app: yes - observed FAIL: focus moved to `BODY`; `b` was not inserted (paragraph stays `a`). Global shortcuts such as Alt+N still work afterwards.
- Notes: Low severity; a user writing solutions may press Tab to indent and silently lose typing.

### T-025 | Backspace, Delete, ArrowLeft and ArrowUp at the very start of an empty document do nothing and raise no error
- Area: Text editing / boundaries
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:100-140
- Preconditions: Fresh start; DevTools console open to watch for errors.
- Steps:
  1. Press Backspace.
  2. Press Delete.
  3. Press ArrowLeft.
  4. Press ArrowUp.
  5. Observe the document JSON, `document.activeElement` and the console.
- Expected: Document still one empty paragraph; focus stays on `.ProseMirror`; no console error.
- Pass/Fail check: `getJSON()` equals `{"type":"doc","content":[{"type":"paragraph"}]}`; no `pageerror`.
- Verified in running app: yes - observed pass
- Notes:

### T-026 | Ctrl+Z undoes text typed after a pause of more than 500 ms as a separate step and Ctrl+Y redoes it
- Area: Undo / text
- Kind: functional
- Source: src/editor/Editor.tsx:23 (UndoRedo), src/commands/commands.ts:45-52
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 700 ms.
  3. Press the keys d, e, f one at a time.
  4. Press Ctrl+Z.
  5. Observe the paragraph text.
  6. Press Ctrl+Y.
  7. Observe the paragraph text.
- Expected: After Ctrl+Z `abc`; after Ctrl+Y `abcdef`.
- Pass/Fail check: `#editor .ProseMirror p` textContent `abc`, then `abcdef`.
- Verified in running app: yes - observed pass
- Notes:

### T-027 | 편집 menu items 실행 취소 and 다시 실행 undo and redo text edits and leave focus in the editor
- Area: Menu / undo
- Kind: functional
- Source: src/commands/commands.ts:44-52,80-81; src/shell/MenuBar.tsx:54-57,76-85
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 700 ms.
  3. Press the keys d, e, f one at a time.
  4. Left-click the `.menu` labelled `편집`.
  5. Left-click `.dd-item[data-command="edit.undo"]` (`실행 취소`).
  6. Observe paragraph text and `document.activeElement`.
  7. Left-click `편집`.
  8. Left-click `.dd-item[data-command="edit.redo"]` (`다시 실행`).
  9. Observe paragraph text.
- Expected: After undo `abc` with focus on `.ProseMirror`; after redo `abcdef`.
- Pass/Fail check: paragraph text values as stated; activeElement is `.ProseMirror`; the dropdown `.dd` is gone after each click.
- Verified in running app: yes - observed pass
- Notes:

### T-028 | The Home key in a paragraph that contains an inline math node fails to move the caret to the start of the line
- Area: Text editing / caret movement
- Kind: suspected bug
- Source: src/editor/nodes/mathNodeView.ts:209-211 (contentEditable=false span with a shadow-DOM math-field), src/editor/nodes/mathKeymap.ts:100-140 (Home not handled)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Press Home.
  7. Observe `JSON.stringify(window.__simplelatex.editor.state.selection.toJSON())`.
- Expected: Caret at the start of the paragraph: `{"type":"text","anchor":1,"head":1}`.
- Pass/Fail check: selection anchor and head equal 1.
- Verified in running app: yes - observed FAIL: selection stayed `{"anchor":6,"head":6}` (end of line). Pressing Home after clicking at the line end, or from the middle of `cd`, also did not move the caret. In a paragraph without math Home works (anchor 1).
- Notes: Observed in headless Chromium; recheck in desktop Chrome. Shift+Home does extend the selection to the line start.

### T-029 | The Home key in a paragraph without math moves the caret to the start of the line
- Area: Text editing / caret movement
- Kind: functional
- Source: src/editor/Editor.tsx:21-25
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, d one at a time.
  2. Press Home.
  3. Observe the editor selection JSON.
- Expected: `{"type":"text","anchor":1,"head":1}`.
- Pass/Fail check: anchor and head equal 1.
- Verified in running app: yes - observed pass
- Notes: Control case for the Home-with-math item.

### T-030 | Shift+Home in a paragraph containing inline math selects from the caret back to the start of the line
- Area: Text editing / selection
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:104 (modified keys are not intercepted)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Press Shift+Home.
  7. Observe the editor selection JSON.
- Expected: `{"type":"text","anchor":6,"head":1}`; focus stays in `.ProseMirror` (the math is not entered).
- Pass/Fail check: anchor 6, head 1; activeElement `.ProseMirror`.
- Verified in running app: yes - observed pass
- Notes:

### T-031 | The End key in a paragraph containing inline math moves the caret to the end of the line
- Area: Text editing / caret movement
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:209-211
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Left-click just to the left of the letter `a` in the first paragraph (caret before `a`).
  7. Press End.
  8. Observe the editor selection JSON.
- Expected: Caret at the paragraph end: anchor = head = 6.
- Pass/Fail check: selection anchor and head equal 6.
- Verified in running app: no
- Notes: Companion to the Home item; if Home fails, End may fail the same way.

### T-032 | Clicking the empty area of the editor below the text gives the editor focus
- Area: Editor / focus
- Kind: functional
- Source: src/styles/app.css:67-68 (.ProseMirror min-height 100%)
- Preconditions: Fresh start.
- Steps:
  1. Press the key x.
  2. Left-click the `.tab-new` button (opens a second empty tab).
  3. Left-click the editor area at viewport point (600, 600), well below the first line.
  4. Observe `document.activeElement`.
- Expected: The `.ProseMirror` div has focus.
- Pass/Fail check: `document.activeElement.classList.contains('ProseMirror')`.
- Verified in running app: yes - observed pass
- Notes:

### T-033 | The save cell shows 저장 중… right after a keystroke and 자동 저장됨 about 500 ms after the last keystroke
- Area: Autosave
- Kind: functional
- Source: src/state/workspace.ts:66,107-111,182-205
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Observe `[data-status="save"]` immediately.
  3. Wait 300 ms.
  4. Press the key b.
  5. Wait 300 ms.
  6. Observe `[data-status="save"]` and whether a `simplelatex:note:*` key exists.
  7. Wait 300 ms.
  8. Observe `[data-status="save"]` and the note key.
- Expected: Step 2 `저장 중…`; step 6 still `저장 중…` with no note key (the 500 ms timer restarted at `b`); step 8 `자동 저장됨` and the note key exists with text `ab`.
- Pass/Fail check: save text sequence `저장 중…`, `저장 중…`, `자동 저장됨`; localStorage key count 1 → 2.
- Verified in running app: yes - observed pass
- Notes:

### T-034 | A plain notice in the status bar disappears after about 2 seconds
- Area: Status bar / notices
- Kind: functional
- Source: src/editor/status.ts:38-43
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Wait 1800 ms.
  3. Observe `[data-status="mode"]`.
  4. Wait 400 ms.
  5. Observe `[data-status="mode"]`.
- Expected: Step 3 `문장 모드 · 전체를 LaTeX로 복사했습니다`; step 5 `문장 모드`.
- Pass/Fail check: mode text as stated at each observation.
- Verified in running app: yes - observed pass
- Notes:

### T-035 | Error notices such as 백업 파일을 읽지 못했습니다 stay visible for about 4 seconds
- Area: Status bar / notices
- Kind: functional
- Source: src/state/workspace.ts:596-599, src/editor/status.ts:38-43
- Preconditions: Fresh start; a file `bad.json` containing exactly `{not json` on disk.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]` (`가져오기…`).
  3. In the file chooser select `bad.json`.
  4. Wait 2500 ms.
  5. Observe `[data-status="mode"]`.
  6. Wait 2000 ms.
  7. Observe `[data-status="mode"]`.
- Expected: Step 5 `문장 모드 · 백업 파일을 읽지 못했습니다`; step 7 `문장 모드`.
- Pass/Fail check: mode text as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-036 | Pasting multi-line plain text creates one paragraph per line and keeps dollar-delimited text as literal text
- Area: Paste / plain text
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:50-52 (no internal MIME → default paste)
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Paste clipboard text `line1\nline2 $x$` (only `text/plain`), e.g. by writing it to the clipboard and pressing Ctrl+V, or by dispatching a synthetic paste event.
  3. Observe the document JSON.
- Expected: Two paragraphs: `aline1` and `line2 $x$`; no math node is created.
- Pass/Fail check: `getJSON().content` has 2 paragraphs with those texts and no `mathInline`.
- Verified in running app: yes - observed pass
- Notes: Synthetic paste event used.

### T-037 | Pasting HTML that contains span.math-inline with a data-latex attribute creates an inline math node
- Area: Paste / HTML
- Kind: edge case
- Source: src/editor/nodes/mathInline.ts:11-27
- Preconditions: Fresh start.
- Steps:
  1. Paste clipboard data with `text/html` = `<p>t <span class="math-inline" data-latex="\alpha"></span></p>` and `text/plain` = `t` (synthetic paste event).
  2. Observe the document JSON.
- Expected: Paragraph with text `t ` followed by a `mathInline` node with latex `\alpha`.
- Pass/Fail check: `getJSON().content[0].content[1]` equals `{"type":"mathInline","attrs":{"latex":"\\alpha"}}`.
- Verified in running app: yes - observed pass
- Notes: The app itself never writes text/html, so this only happens with HTML from other sources.

### T-038 | Ctrl+M in text inserts an empty inline math node at the caret and moves keyboard focus into it
- Area: Inline math / insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:26-39,146-151
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, Space one at a time.
  2. Press Ctrl+M.
  3. Observe `document.activeElement`, `[data-status="mode"]` and the document JSON.
- Expected: Active element is the `MATH-FIELD` inside `.math-inline`; mode `수식 모드`; document = paragraph `abc ` followed by `{"type":"mathInline","attrs":{"latex":""}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'`; JSON as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-039 | Escape inside inline math exits to the text immediately after the math so the next typed character lands after it
- Area: Inline math / exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:343-345,470-498
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Escape.
  4. Press the key b.
  5. Observe the document JSON and `[data-status="mode"]`.
- Expected: Paragraph = math `x` followed by text `b`; mode `문장 모드`; focus in `.ProseMirror`.
- Pass/Fail check: JSON `[{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":"b"}]` inside the paragraph.
- Verified in running app: yes - observed pass
- Notes:

### T-040 | Ctrl+M pressed inside inline math leaves the math to the text after it
- Area: Inline math / exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:343-345
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+M.
  4. Press the key b.
  5. Observe the document JSON.
- Expected: Paragraph = math `x`, then text `b`; only one math node.
- Pass/Fail check: exactly one `mathInline` with latex `x` followed by text `b`.
- Verified in running app: no
- Notes: The Ctrl+M exit during `\` command entry was verified separately.

### T-041 | Enter inside inline math leaves the math to the text after it instead of adding a row
- Area: Inline math / Enter
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:356-364
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Enter.
  4. Press the key b.
  5. Observe the document JSON.
- Expected: One paragraph: math `x` then text `b` (no new paragraph, no `\displaylines`).
- Pass/Fail check: JSON `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":"b"}]}]}`.
- Verified in running app: yes - observed pass
- Notes:

### T-042 | Escape on an empty inline math deletes the math node and returns the caret to the text where it was
- Area: Inline math / empty deletion
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:470-479,517-530
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press Escape.
  4. Observe the document JSON, `[data-status="position"]` and `document.activeElement`.
- Expected: Paragraph `ab` only (no math); position `줄 1, 열 3`; focus `.ProseMirror`.
- Pass/Fail check: no `mathInline` in JSON; position text `줄 1, 열 3`.
- Verified in running app: yes - observed pass
- Notes:

### T-043 | Pressing Ctrl+M twice in a row inserts and then deletes an empty inline math leaving the text unchanged
- Area: Inline math / empty deletion
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:343-345,470-479
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press Ctrl+M.
  4. Observe the document JSON.
- Expected: Paragraph `ab`, no math node; focus `.ProseMirror`.
- Pass/Fail check: JSON has no `mathInline`.
- Verified in running app: yes - observed pass
- Notes:

### T-044 | Clicking elsewhere in the text while an empty inline math has focus deletes the empty math
- Area: Inline math / blur cleanup
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:393-406
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press Enter.
  3. Press the keys d, e, f one at a time.
  4. Press Ctrl+M.
  5. Left-click inside the first paragraph text (`abc`), near its left edge.
  6. Wait 200 ms.
  7. Observe the document JSON.
- Expected: Two paragraphs `abc` and `def`; no math node remains.
- Pass/Fail check: no `mathInline` anywhere in JSON.
- Verified in running app: yes - observed pass
- Notes:

### T-045 | Clicking elsewhere while a non-empty inline math has focus keeps the math with its typed content
- Area: Inline math / blur commit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:393-406,414-435
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, x, t one at a time.
  2. Press Ctrl+M.
  3. Press the keys y, z one at a time.
  4. Left-click inside the paragraph text near its left edge.
  5. Wait 200 ms.
  6. Observe the document JSON.
- Expected: Paragraph `txt` followed by math `yz`.
- Pass/Fail check: `mathInline` with latex `yz` present.
- Verified in running app: no
- Notes: Verified with `\delta` typed in command mode (see the click-away command item).

### T-046 | Ctrl+M with a text selection inserts the math at the end of the selection and keeps the selected text
- Area: Inline math / insert with selection
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:18-39
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Shift+ArrowLeft.
  3. Press Shift+ArrowLeft.
  4. Press Ctrl+M.
  5. Press the key x.
  6. Press Escape.
  7. Observe the document JSON.
- Expected: Text `hello` stays complete; math `x` follows it (the selection is not replaced).
- Pass/Fail check: JSON paragraph content `[{"type":"text","text":"hello"},{"type":"mathInline","attrs":{"latex":"x"}}]`.
- Verified in running app: yes - observed pass
- Notes: For a backward selection the "end" is the right edge (`$to`), so the math goes after `hello`, not between `hel` and `lo`.

### T-047 | Ctrl+A followed by Ctrl+M inserts inline math at the end of the last paragraph
- Area: Inline math / insert with select-all
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:18-24
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d one at a time.
  4. Press Ctrl+A.
  5. Press Ctrl+M.
  6. Press the key x.
  7. Press Escape.
  8. Observe the document JSON.
- Expected: Paragraphs `ab` and `cd` + math `x` (math at the end of the second paragraph); the text is not replaced.
- Pass/Fail check: second paragraph content ends with `{"type":"mathInline","attrs":{"latex":"x"}}`; first paragraph still `ab`.
- Verified in running app: no
- Notes:

### T-048 | Ctrl+A followed by Ctrl+M does nothing when the document ends with a block math node
- Area: Inline math / insert with select-all
- Kind: suspected bug
- Source: src/editor/nodes/mathKeymap.ts:18-24 (Selection.near can return a NodeSelection of the block, whose head is not in a paragraph), src/editor/noteSwitch.ts:91-96 (a trailing paragraph is added only when no textblock exists)
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"H","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"p"}]},{"type":"mathBlock","attrs":{"latex":"E=mc^2"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+A.
  6. Press Ctrl+M.
  7. Observe the document JSON and `document.activeElement`.
- Expected: (per the function's comment "the nearest position inside a paragraph") an empty inline math is inserted at the end of paragraph `p` and receives focus.
- Pass/Fail check: JSON contains a new `mathInline`; activeElement is `MATH-FIELD`.
- Verified in running app: yes - observed FAIL: nothing happened; document unchanged, focus stayed on `.ProseMirror`.
- Notes: Such a document can also arise from pasting a slice that ends with block math over a select-all.

### T-049 | ArrowLeft from the text directly after an inline math enters the math with the caret at its end
- Area: Inline math / arrow entry
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:100-140
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Press Escape.
  5. Press the key b.
  6. Press ArrowLeft.
  7. Press ArrowLeft.
  8. Press the key z.
  9. Wait 100 ms.
  10. Observe `document.activeElement` and the math field value.
- Expected: After step 7 focus is the `MATH-FIELD`; after typing, the math value is `xyz` (caret was at the end).
- Pass/Fail check: `document.querySelector('.math-inline math-field').value === 'xyz'`.
- Verified in running app: yes - observed pass
- Notes:

### T-050 | ArrowRight from the text directly before an inline math enters the math with the caret at its start
- Area: Inline math / arrow entry
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:124-127
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, y one at a time.
  3. Press Escape.
  4. Press ArrowLeft (enters the math at its end).
  5. Press ArrowLeft.
  6. Press ArrowLeft.
  7. Press ArrowLeft (exits the math before it; caret at paragraph start).
  8. Press ArrowRight.
  9. Press the key w.
  10. Wait 100 ms.
  11. Observe the math field value.
- Expected: After step 8 focus is the `MATH-FIELD`; final value `wxy`.
- Pass/Fail check: math value equals `wxy`.
- Verified in running app: no
- Notes: The exact number of ArrowLeft presses to leave depends on MathLive's caret stops; press ArrowLeft until `document.activeElement` is the `.ProseMirror` div before step 8.

### T-051 | ArrowRight at the end of an inline math leaves the math to the text after it
- Area: Inline math / arrow exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowRight.
  5. Press the key c.
  6. Observe the document JSON and `document.activeElement`.
- Expected: Paragraph `ab`, math `x`, text `c`; focus `.ProseMirror`.
- Pass/Fail check: JSON content `[text ab, mathInline x, text c]`.
- Verified in running app: no
- Notes: Observed in a related run: after typing `x^2` (MathLive's smart superscript leaves a one-digit superscript automatically, so the caret is already at the end), ArrowRight left the math and the following characters went into the text.

### T-052 | ArrowLeft at the start of an inline math leaves the math to the text before it
- Area: Inline math / arrow exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234,484-486
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowLeft (caret before x inside the math).
  5. Press ArrowLeft.
  6. Press the key q.
  7. Observe the document JSON.
- Expected: `q` inserted between `a` and the math: paragraph `aq`, math `x`.
- Pass/Fail check: paragraph content `[text "aq", mathInline x]`.
- Verified in running app: no
- Notes:

### T-053 | Backspace in the text directly after an inline math enters the math at its end instead of deleting it
- Area: Inline math / Backspace entry
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:128-130
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Press Escape.
  5. Press the key b.
  6. Press Backspace (deletes b).
  7. Press Backspace.
  8. Observe `document.activeElement` and the document JSON.
- Expected: Focus is the `MATH-FIELD`; document still has math `xy`.
- Pass/Fail check: activeElement tag `MATH-FIELD`; `mathInline` latex `xy` present.
- Verified in running app: yes - observed pass
- Notes:

### T-054 | Delete in the text directly before an inline math enters the math at its start instead of deleting it
- Area: Inline math / Delete entry
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:124-127
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Press Escape.
  5. Press ArrowLeft (enters the math at its end).
  6. Press Escape (exits after the math).
  7. Left-click between the letter `a` and the math (right edge of `a`).
  8. Press Delete.
  9. Press the key w.
  10. Observe the math value.
- Expected: After Delete focus is the `MATH-FIELD`; math value `wxy`.
- Pass/Fail check: math value `wxy`; text `a` still present.
- Verified in running app: no
- Notes:

### T-055 | Backspace in an empty inline math deletes the math and puts the caret where it was in the text
- Area: Inline math / deletion
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Press Backspace.
  5. Press Backspace (field now empty).
  6. Press Backspace.
  7. Observe the document JSON and `document.activeElement`.
- Expected: Paragraph `a` only; focus `.ProseMirror`.
- Pass/Fail check: JSON `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}`.
- Verified in running app: yes - observed pass
- Notes:

### T-056 | Shift+ArrowLeft across an inline math extends a text selection and does not enter the math
- Area: Inline math / selection
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:104
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Shift+ArrowLeft.
  6. Observe `document.activeElement` and the selection JSON.
- Expected: Focus stays `.ProseMirror`; selection `{"type":"text","anchor":3,"head":2}` covering the math.
- Pass/Fail check: activeElement `.ProseMirror`; selection anchor 3, head 2.
- Verified in running app: yes - observed pass
- Notes:

### T-057 | Ctrl+Enter and Alt+Enter inside inline math do nothing (no new row and no exit)
- Area: Inline math / blocked keys
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+Enter.
  4. Press Alt+Enter.
  5. Wait 200 ms.
  6. Observe the math value and `document.activeElement`.
- Expected: Value still `x` (no `\displaylines`, no placeholder row); focus remains in the math field.
- Pass/Fail check: math value `x`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-058 | Ctrl+Shift+M pressed inside math does nothing
- Area: Inline math / blocked keys
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:346-347, src/commands/commands.ts:55-64
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+Shift+M.
  4. Wait 200 ms.
  5. Observe the document JSON and `document.activeElement`.
- Expected: Document is one paragraph with math `x`, no block math; focus still in the math field.
- Pass/Fail check: no `mathBlock` in JSON; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-059 | Clicking an existing inline math focuses it, shows the accent outline and switches the status bar to 수식 모드
- Area: Inline math / mouse entry
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:239, src/styles/app.css:86
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, y, z one at a time.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Left-click the `.math-inline math-field`.
  7. Wait 150 ms.
  8. Observe `document.activeElement`, the computed `outline-style` of the math field and `[data-status]` cells.
- Expected: activeElement `MATH-FIELD`; outline solid (focus-within); mode `수식 모드`; position `줄 1, 열 3`.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-060 | Undo right after leaving a newly typed inline math removes the whole math in one step and redo restores it
- Area: Undo / inline math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:35-46,318-322; src/editor/nodes/mathKeymap.ts:33-36
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Wait 700 ms.
  3. Press Ctrl+M.
  4. Press the keys x, y, z one at a time.
  5. Press Escape.
  6. Press Ctrl+Z.
  7. Observe the document JSON.
  8. Press Ctrl+Y.
  9. Observe the document JSON and `document.activeElement`.
- Expected: After Ctrl+Z paragraph `ab` only (no empty math left behind); after Ctrl+Y math `xyz` is back; focus `.ProseMirror`.
- Pass/Fail check: JSON after undo has no `mathInline`; after redo `mathInline` latex `xyz`.
- Verified in running app: yes - observed pass
- Notes:

### T-061 | Ctrl+Z inside a math field undoes the last committed input of that math and keeps focus in the math
- Area: Undo / inside math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:331-338,441-467
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Wait 700 ms.
  4. Press the key y.
  5. Wait 300 ms.
  6. Press Ctrl+Z.
  7. Wait 200 ms.
  8. Observe the math value, `document.activeElement` and the document JSON.
- Expected: Math value `x`; focus `MATH-FIELD`; document math latex `x`.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-062 | Ctrl+Shift+Z inside a math field redoes the undone input
- Area: Undo / inside math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:334-337
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Wait 700 ms.
  4. Press the key y.
  5. Wait 300 ms.
  6. Press Ctrl+Z.
  7. Wait 200 ms.
  8. Press Ctrl+Shift+Z.
  9. Wait 200 ms.
  10. Observe the math value and `document.activeElement`.
- Expected: Value `xy`; focus still the math field.
- Pass/Fail check: math value `xy`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-063 | Ctrl+Y inside a math field redoes the undone input
- Area: Undo / inside math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:334-337
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Wait 700 ms.
  4. Press the key y.
  5. Wait 300 ms.
  6. Press Ctrl+Z.
  7. Wait 200 ms.
  8. Press Ctrl+Y.
  9. Wait 200 ms.
  10. Observe the math value.
- Expected: Value `xy`.
- Pass/Fail check: math value `xy`.
- Verified in running app: no
- Notes:

### T-064 | After inserting and abandoning an empty inline math the next Ctrl+Z should undo earlier typing instead of doing nothing visible
- Area: Undo / empty math grouping
- Kind: suspected bug
- Source: src/editor/nodes/mathNodeView.ts:35-46 (insert and delete-while-empty share one composition group), src/editor/nodes/mathNodeView.ts:517-530
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Wait 700 ms.
  3. Press Ctrl+M.
  4. Press Escape.
  5. Wait 100 ms.
  6. Press Ctrl+Z.
  7. Wait 100 ms.
  8. Observe the paragraph text.
  9. Press Ctrl+Z.
  10. Observe the paragraph text.
- Expected: (desirable) the first Ctrl+Z removes `ab`.
- Pass/Fail check: after step 6 the paragraph is empty.
- Verified in running app: yes - observed FAIL: after the first Ctrl+Z the paragraph still read `ab` (no visible change); only the second Ctrl+Z removed `ab`.
- Notes: The insert and the deletion are grouped into one history event whose net effect is nothing, so one undo press is wasted. The same pattern appears after Enter then Escape in block math (the tidy cleanup is grouped with the row add).

### T-065 | Ctrl+Z pressed while a just-inserted empty inline math has focus removes the math and returns to the text without undoing earlier typing
- Area: Undo / empty math
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:441-467
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Wait 700 ms.
  3. Press Ctrl+M.
  4. Press Ctrl+Z.
  5. Wait 200 ms.
  6. Observe the document JSON and `document.activeElement`.
- Expected: Paragraph `ab`, no math; focus `.ProseMirror`; mode `문장 모드`.
- Pass/Fail check: JSON paragraph text `ab`, no `mathInline`.
- Verified in running app: yes - observed pass
- Notes:

### T-066 | After deleting all content of a math field with Backspace, Ctrl+Z restores the last committed content into the field
- Area: Undo / emptied math
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:444-449,414-419
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, y one at a time.
  3. Wait 300 ms.
  4. Press Backspace.
  5. Press Backspace.
  6. Wait 100 ms.
  7. Observe the math value and the document JSON.
  8. Press Ctrl+Z.
  9. Wait 150 ms.
  10. Observe the math value and `document.activeElement`.
- Expected: Step 7: field value empty while the document still holds latex `x` (empty values are never committed). Step 10: field value `x`, focus still in the math field.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-067 | 편집 → 실행 취소 clicked while a math field has focus uses the document history and can remove the just-inserted math
- Area: Menu / undo in math
- Kind: interaction
- Source: src/commands/commands.ts:44-52, src/editor/nodes/mathNodeView.ts:157-163
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key q.
  3. Left-click the `.menu` labelled `편집`.
  4. Left-click `.dd-item[data-command="edit.undo"]`.
  5. Wait 150 ms.
  6. Observe the document JSON and `document.activeElement`.
- Expected: The math (insert + first input are one undo unit) is removed; focus moves to `.ProseMirror`.
- Pass/Fail check: no math-field in the DOM; activeElement `.ProseMirror`.
- Verified in running app: yes - observed pass
- Notes: Opening the menu does not steal focus from the math field (verified: activeElement stayed MATH-FIELD after clicking 편집).

### T-068 | Escape while typing a backslash command completes the command and stays in math; a second Escape leaves the math
- Area: Inline math / LaTeX command entry
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:340-342
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h, a one at a time.
  3. Press Escape.
  4. Wait 200 ms.
  5. Observe `document.activeElement` and the math value.
  6. Press Escape.
  7. Wait 200 ms.
  8. Observe `document.activeElement` and the document JSON.
- Expected: After the first Escape focus is still the math field and its value is `\alpha`; after the second, focus `.ProseMirror` and the document holds math `\alpha`.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-069 | Ctrl+M while typing a backslash command completes the command and leaves the math
- Area: Inline math / LaTeX command entry
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:342-345,470-475,505-508
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, b, e, t, a one at a time.
  3. Press Ctrl+M.
  4. Wait 200 ms.
  5. Observe the document JSON and `document.activeElement`.
- Expected: Math `\beta` in the document; focus `.ProseMirror`.
- Pass/Fail check: `mathInline` latex `\beta`.
- Verified in running app: yes - observed pass
- Notes:

### T-070 | Clicking the text while a backslash command is being typed completes the command instead of losing it
- Area: Inline math / LaTeX command entry
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:393-400,505-508
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, x, t one at a time.
  2. Press Ctrl+M.
  3. Press the keys \, d, e, l, t, a one at a time.
  4. Left-click the paragraph text near its left edge.
  5. Wait 200 ms.
  6. Observe the document JSON.
- Expected: Paragraph `txt` + math `\delta`.
- Pass/Fail check: `mathInline` latex `\delta` present.
- Verified in running app: yes - observed pass
- Notes:

### T-071 | Reloading the page while a backslash command is being typed saves the completed command
- Area: Persistence / LaTeX command entry
- Kind: persistence
- Source: src/state/workspace.ts:319-323, src/editor/nodes/mathNodeView.ts:119-122
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, g, a, m, m, a one at a time.
  3. Immediately reload the page (F5), within 500 ms of the last key.
  4. Wait 300 ms.
  5. Observe the document JSON.
- Expected: The note holds math `\gamma`.
- Pass/Fail check: `mathInline` latex `\gamma`.
- Verified in running app: yes - observed pass
- Notes:

### T-072 | Backspace while typing a backslash command deletes only the last typed character of the command, not the whole math
- Area: Inline math / LaTeX command entry
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:298-303,340-342
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h one at a time.
  3. Press Backspace.
  4. Wait 100 ms.
  5. Observe whether the math field still exists and has focus.
  6. Press the keys h, a one at a time.
  7. Press Escape.
  8. Press Escape.
  9. Observe the document JSON.
- Expected: The math is not deleted at step 3; final math `\alpha`.
- Pass/Fail check: step 5 activeElement `MATH-FIELD`; final `mathInline` latex `\alpha`.
- Verified in running app: no
- Notes:

### T-073 | An unknown backslash command is kept and Ctrl+Shift+C warns 수식 1개에 알 수 없는 명령이 있습니다 instead of the success notice
- Area: Copy all / KaTeX validation
- Kind: functional
- Source: src/editor/serialize/validate.ts:10-28, src/commands/exportCommands.ts:22-39
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Enter (completes the command).
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard text and `[data-status="mode"]`.
- Expected: Clipboard `$\foo$`; mode `문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다` (no `전체를 LaTeX로 복사했습니다`).
- Pass/Fail check: clipboard and notice text as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-074 | A math field holding only an empty bold placeholder from the bf shortcut counts as empty and is deleted on Escape
- Area: Inline math / empty detection
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:28,298-303
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the keys b, f one at a time.
  4. Wait 100 ms.
  5. Observe the math value.
  6. Press Escape.
  7. Observe the document JSON.
- Expected: Step 5 value `\bm{\placeholder{}}` (MathLive's serialisation); after Escape the math is gone and the paragraph is `a`.
- Pass/Fail check: no `mathInline` in JSON.
- Verified in running app: yes - observed pass
- Notes:

### T-075 | A math field holding only an empty fraction is kept and copies as $\frac{}{}$
- Area: Inline math / empty detection
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:294-303, src/editor/serialize/normalize.ts:124-142
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+M.
  2. Press the key /.
  3. Press Escape.
  4. Press Ctrl+Shift+C.
  5. Wait 200 ms.
  6. Observe the document JSON and clipboard text.
- Expected: Document math latex `\frac{\placeholder{}}{\placeholder{}}`; clipboard `$\frac{}{}$`.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-076 | A math field left with an empty superscript keeps x^{} and copies as $x^{}$
- Area: Inline math / placeholders
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:124-142
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, ^ one at a time.
  3. Press Escape.
  4. Press Ctrl+Shift+C.
  5. Wait 200 ms.
  6. Observe the document JSON and clipboard.
- Expected: Document latex `x^{}`; clipboard `$x^{}$`.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes: Whether an empty superscript should be dropped is a design question; currently it is exported.

### T-077 | Text containing Hangul inserted into a math field is rejected and the notice 영문으로 전환하세요 appears
- Area: Inline math / Korean guard
- Kind: functional
- Source: src/editor/mathlive/imeGuard.ts:10-24, src/editor/nodes/mathNodeView.ts:23,242
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Insert the committed text `가` into the focused math field (e.g. paste-free text insertion such as Playwright `keyboard.insertText('가')`).
  3. Wait 150 ms.
  4. Observe the math value and `[data-status="mode"]`.
- Expected: Value stays empty; mode `수식 모드 · 영문으로 전환하세요`.
- Pass/Fail check: math value `''`; notice text present.
- Verified in running app: yes - observed pass
- Notes: Uses a committed insertText, not a real IME composition.

### T-078 | Typing with the Korean IME in a math field shows 영문으로 전환하세요 and inserts no Hangul
- Area: Inline math / Korean IME
- Kind: manual-only
- Source: src/editor/mathlive/imeGuard.ts:10-24
- Preconditions: Real desktop Chrome; Windows/macOS Korean IME available; fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Switch the OS input method to Korean (press the 한/영 key).
  3. Press the key that produces ㄱ (G key on 2-set), then the key producing ㅏ (K key).
  4. Observe the status bar and the math field.
  5. Switch back to English (한/영).
  6. Press the key x.
  7. Observe the math field value.
- Expected: Step 4 shows `수식 모드 · 영문으로 전환하세요`, no Hangul appears in the math; step 7 value `x`.
- Pass/Fail check: math value contains no Hangul; notice visible.
- Verified in running app: no
- Notes: IME composition cannot be reproduced by automation.

### T-079 | Ctrl+Z inside a math field works while the Korean input mode is active
- Area: Undo / Korean input mode
- Kind: manual-only
- Source: src/editor/keys.ts:7-13, src/editor/nodes/mathNodeView.ts:331-338
- Preconditions: Real desktop Chrome with a Korean IME; fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Wait 700 ms.
  4. Press the key y.
  5. Wait 300 ms.
  6. Switch the IME to Korean (한/영).
  7. Press Ctrl+Z.
  8. Observe the math value.
- Expected: Value `x` (the document history is used even though `e.key` is a jamo or `Process`).
- Pass/Fail check: math value `x`.
- Verified in running app: no
- Notes: Not reproducible headless.

### T-080 | Ctrl+M inserts and exits inline math while the Korean input mode is active
- Area: Inline math / Korean input mode
- Kind: manual-only
- Source: src/editor/keys.ts:7-13, src/editor/nodes/mathNodeView.ts:343-345, src/editor/nodes/mathKeymap.ts:146-151
- Preconditions: Real desktop Chrome with a Korean IME; fresh start; IME switched to Korean.
- Steps:
  1. Press Ctrl+M.
  2. Observe `document.activeElement`.
  3. Switch the IME to English, press the key x, switch back to Korean.
  4. Press Ctrl+M.
  5. Observe `document.activeElement` and the document.
- Expected: Step 2 focus in a new math field; step 5 focus back in text, math `x` kept.
- Pass/Fail check: as stated.
- Verified in running app: no
- Notes: In the text, prosemirror-keymap falls back to the key code for non-ASCII keys; inside math the app uses `shortcutLetter`.

### T-081 | Reloading within 500 ms of typing still saves the typed text
- Area: Autosave / pagehide
- Kind: persistence
- Source: src/state/workspace.ts:316-329
- Preconditions: Fresh start.
- Steps:
  1. Press the keys q, u, i, c, k one at a time with 10 ms between keys.
  2. Immediately reload the page (F5).
  3. Wait 300 ms.
  4. Observe the tab title and document JSON.
- Expected: Tab `quick`; paragraph `quick`.
- Pass/Fail check: `.tab.on .tab-title` text `quick`.
- Verified in running app: yes - observed pass
- Notes:

### T-082 | When the page becomes hidden the pending save is written immediately
- Area: Autosave / visibilitychange
- Kind: persistence
- Source: src/state/workspace.ts:316-318,328
- Preconditions: Fresh start.
- Steps:
  1. Press the keys v, i, s one at a time.
  2. Within 100 ms, make the page hidden (switch to another browser tab, or in the console define `document.visibilityState` as `'hidden'` and dispatch `new Event('visibilitychange')` on `document`).
  3. Observe `[data-status="save"]` and localStorage note keys.
- Expected: `자동 저장됨`; a `simplelatex:note:*` key holding `vis` exists without waiting 500 ms.
- Pass/Fail check: note key present immediately.
- Verified in running app: yes - observed pass
- Notes: Verified with the console-dispatched event.

### T-083 | Switching to another window while a backslash command is being typed does not complete it and typing can continue on return
- Area: Inline math / window focus
- Kind: manual-only
- Source: src/editor/nodes/mathNodeView.ts:393-400, src/state/workspace.ts:316-318
- Preconditions: Real desktop Chrome; fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, s, i one at a time.
  3. Press Alt+Tab to switch to another application.
  4. Press Alt+Tab to return to Chrome.
  5. Press the key n.
  6. Press Escape.
  7. Press Escape.
  8. Observe the document.
- Expected: Math `\sin` (the command was still open after returning).
- Pass/Fail check: `mathInline` latex `\sin`.
- Verified in running app: no
- Notes: Window switches keep activeElement, so onBlur skips the cleanup.

### T-084 | Switching to another window while an empty math has focus does not delete the empty math
- Area: Inline math / window focus
- Kind: manual-only
- Source: src/editor/nodes/mathNodeView.ts:401-405
- Preconditions: Real desktop Chrome; fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press Alt+Tab to switch to another application.
  3. Wait 1 s.
  4. Press Alt+Tab to return to Chrome.
  5. Press the key x.
  6. Observe the math value.
- Expected: The math still exists and receives `x`.
- Pass/Fail check: math value `x`.
- Verified in running app: no
- Notes:

### T-085 | In inline math, typing sqrt then x produces the square root \sqrt{x}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:37
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, q, r, t, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sqrt{x}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sqrt{x}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-086 | In inline math, typing cbrt then x produces the cube root \sqrt[3]{x}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:38
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, b, r, t, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sqrt[3]{x}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sqrt[3]{x}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-087 | In inline math, typing nthroot produces an n-th root with two empty placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:39
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, t, h, r, o, o, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sqrt[\placeholder{}]{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sqrt[\placeholder{}]{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-088 | In inline math, typing a, slash, b produces the fraction \frac{a}{b}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:35
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, /, b one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\frac{a}{b}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\frac{a}{b}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-089 | In inline math, typing x, underscore, 1 produces the subscript x_1
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:36
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, _, 1 one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `x_1`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `x_1` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-090 | In inline math, typing an opening parenthesis produces an auto-sized pair \left(\right)
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys ( one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left(\right)`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left(\right)` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-091 | In inline math, typing an opening bracket produces an auto-sized bracket pair
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys [ one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\lbrack\right\rbrack`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\lbrack\right\rbrack` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-092 | In inline math, typing abs produces auto-sized absolute value bars around a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:11, src/editor/mathlive/shortcutCatalog.ts:41
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b, s one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left|\placeholder{}\right|`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left|\placeholder{}\right|` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-093 | In inline math, typing norm produces auto-sized double bars around a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:12, src/editor/mathlive/shortcutCatalog.ts:42
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, o, r, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\|\placeholder{}\right\|`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\|\placeholder{}\right\|` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-094 | In inline math, typing pmat produces a 2x2 parenthesised matrix of placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:13, src/editor/mathlive/shortcutCatalog.ts:43
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, m, a, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-095 | In inline math, typing bmat produces a 2x2 bracketed matrix of placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:14, src/editor/mathlive/shortcutCatalog.ts:44
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, m, a, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-096 | In inline math, typing sin produces the upright function \sin
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sin`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sin` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-097 | In inline math, typing arccot produces \operatorname{arccot}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:17, src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{arccot}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{arccot}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-098 | In inline math, typing csch produces \operatorname{csch}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:18, src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, s, c, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{csch}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{csch}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-099 | In inline math, typing arcsinh produces \operatorname{arcsinh}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:19, src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, i, n, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{arcsinh}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{arcsinh}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-100 | In inline math, typing arccoth produces \operatorname{arccoth}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:21, src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, t, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{arccoth}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{arccoth}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-101 | In inline math, typing log produces plain \log without a subscript placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:22, src/editor/mathlive/shortcutCatalog.ts:51
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, o, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\log`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\log` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-102 | In inline math, typing log then x gives \log followed by x outside any subscript
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:22
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, o, g, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\log x`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\log x` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-103 | In inline math, typing sup produces the supremum \sup rather than the superset symbol
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:23, src/editor/mathlive/shortcutCatalog.ts:54
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, u, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sup`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sup` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-104 | In inline math, typing inf produces the infimum \inf
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:24, src/editor/mathlive/shortcutCatalog.ts:54
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, f one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\inf`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\inf` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-105 | In inline math, typing tr at the start of a math field produces \operatorname{tr}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:25, src/editor/mathlive/shortcutCatalog.ts:56
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{tr}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{tr}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-106 | In inline math, typing tr directly after a letter (s, t, r) is not converted to the trace operator
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:5-6,25
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, t, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `str`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `str` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-107 | In inline math, typing rank produces \operatorname{rank}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:26, src/editor/mathlive/shortcutCatalog.ts:56
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, a, n, k one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{rank}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{rank}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-108 | In inline math, typing dim produces \dim
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:27, src/editor/mathlive/shortcutCatalog.ts:56
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, i, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\dim`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\dim` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-109 | In inline math, typing ker produces \ker
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:28, src/editor/mathlive/shortcutCatalog.ts:56
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, e, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ker`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ker` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-110 | In inline math, typing sgn produces \operatorname{sgn}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:29, src/editor/mathlive/shortcutCatalog.ts:60
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, g, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{sgn}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{sgn}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-111 | In inline math, typing lim produces a limit with an x-to-a subscript template
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:52
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\lim_{\placeholder{}\to\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\lim_{\placeholder{}\to\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-112 | In inline math, typing liminf, which the shortcut panel lists, should produce \liminf
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m, i, n, f one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\liminf`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\liminf` exactly.
- Verified in running app: yes - observed FAIL: value was \lim_{\inf\to\placeholder{}} — the lim shortcut converts first and the caret moves into its subscript, so inf is typed there
- Notes: The shortcut panel advertises liminf and limsup in the 극한 row, but they cannot be reached by typing.

### T-113 | In inline math, typing limsup, which the shortcut panel lists, should produce \limsup
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m, s, u, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\limsup`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\limsup` exactly.
- Verified in running app: yes - observed FAIL: value was \lim_{\sup\to\placeholder{}}
- Notes: Same cause as liminf: lim converts at the third letter.

### T-114 | In inline math, typing argmax produces an arg max operator with a subscript placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:53
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, g, m, a, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-115 | In inline math, typing mod produces \bmod followed by a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:57
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, o, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\bmod\placeholder{}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\bmod\placeholder{}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-116 | In inline math, typing Re produces \operatorname{Re}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:58
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys R, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{Re}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{Re}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-117 | In inline math, typing erf produces \operatorname{erf}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:59
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, r, f one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{erf}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{erf}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-118 | In inline math, typing alpha produces the Greek letter \alpha
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:63
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\alpha`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\alpha` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-119 | In inline math, typing Gamma with a capital G produces the capital Greek letter \Gamma
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:86
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys G, a, m, m, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\Gamma`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\Gamma` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-120 | In inline math, typing varepsilon produces \varepsilon
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:96
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, a, r, e, p, s, i, l, o, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\varepsilon`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\varepsilon` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-121 | In inline math, typing theta produces \theta
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:70
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h, e, t, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\theta`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\theta` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-122 | In inline math, typing sum produces a summation with lower and upper limit placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:101
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, u, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sum_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sum_{\placeholder{}}^{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-123 | In inline math, typing prod produces a product with limit placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:102
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\prod_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\prod_{\placeholder{}}^{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-124 | In inline math, typing int produces a bare integral sign without limit placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:32, src/editor/mathlive/shortcutCatalog.ts:103
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\int`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\int` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-125 | In inline math, typing mint yields \min followed by t and never an integral after the letter m
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:32
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\min t`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\min t` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-126 | In inline math, typing defint produces an integral with lower and upper limit placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:104
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, f, i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\int_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\int_{\placeholder{}}^{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-127 | In inline math, typing oint produces the contour integral \oint
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:33, src/editor/mathlive/shortcutCatalog.ts:105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\oint`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\oint` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-128 | In inline math, typing iiint produces the triple integral \iiint
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:35, src/editor/mathlive/shortcutCatalog.ts:105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i, i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\iiint`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\iiint` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-129 | In inline math, typing dv produces a derivative fraction with upright d and two placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:36, src/editor/mathlive/shortcutCatalog.ts:106
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, v one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\frac{\mathrm{d}\placeholder{}}{\mathrm{d}\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\frac{\mathrm{d}\placeholder{}}{\mathrm{d}\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-130 | In inline math, typing pdv produces a partial derivative fraction with two placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:37, src/editor/mathlive/shortcutCatalog.ts:107
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, d, v one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\frac{\partial\placeholder{}}{\partial\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\frac{\partial\placeholder{}}{\partial\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-131 | In inline math, typing partial produces \partial
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:38, src/editor/mathlive/shortcutCatalog.ts:108
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, a, r, t, i, a, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\partial`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\partial` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-132 | In inline math, typing del produces \partial
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:108
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\partial`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\partial` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-133 | In inline math, typing grad produces \nabla
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:109
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys g, r, a, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\nabla`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\nabla` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-134 | In inline math, typing div produces the divergence operator \nabla\cdot
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:39, src/editor/mathlive/shortcutCatalog.ts:110
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, i, v one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\nabla\cdot`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\nabla\cdot` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-135 | In inline math, typing curl produces the curl operator \nabla\times
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:40, src/editor/mathlive/shortcutCatalog.ts:111
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, u, r, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\nabla\times`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\nabla\times` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-136 | In inline math, typing lap produces the Laplacian \nabla^{2}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:41, src/editor/mathlive/shortcutCatalog.ts:112
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, a, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\nabla^{2}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\nabla^{2}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-137 | In inline math, typing oo produces the infinity sign
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:113
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, o one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\infty`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\infty` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-138 | In inline math, typing vec produces a vector arrow accent over a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:44, src/editor/mathlive/shortcutCatalog.ts:116
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\vec{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\vec{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-139 | In inline math, typing hat produces a hat accent over a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:46, src/editor/mathlive/shortcutCatalog.ts:118
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, a, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\hat{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\hat{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-140 | In inline math, typing dot produces a dot accent over a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:47, src/editor/mathlive/shortcutCatalog.ts:119
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, o, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\dot{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\dot{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-141 | In inline math, typing ddot produces a double-dot accent over a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:48, src/editor/mathlive/shortcutCatalog.ts:120
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, d, o, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ddot{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ddot{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-142 | In inline math, typing bar produces an overbar accent over a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:49, src/editor/mathlive/shortcutCatalog.ts:121
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, a, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\bar{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\bar{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-143 | In inline math, typing tilde produces a tilde accent over a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:50, src/editor/mathlive/shortcutCatalog.ts:122
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, i, l, d, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\tilde{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\tilde{\placeholder{}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-144 | In inline math, typing cross produces the cross product sign \times
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:51, src/editor/mathlive/shortcutCatalog.ts:123
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, r, o, s, s one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\times`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\times` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-145 | In inline math, typing ket produces a Dirac ket around a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:52, src/editor/mathlive/shortcutCatalog.ts:124
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, e, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left|\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left|\placeholder{}\right\rangle` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-146 | In inline math, typing bra produces a Dirac bra around a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:53, src/editor/mathlive/shortcutCatalog.ts:125
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, r, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\langle\placeholder{}\right|`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\langle\placeholder{}\right|` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-147 | In inline math, typing braket should produce a bra-ket with a middle bar
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcuts.ts:54, src/editor/mathlive/shortcutCatalog.ts:126
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, r, a, k, e, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle` exactly.
- Verified in running app: yes - observed FAIL: value was \left\langle\left|\placeholder{}\right\rangle\right| — bra converts after three letters, then ket converts inside it
- Notes: The braket entry is shadowed by the shorter bra shortcut, so the panel lists an input that cannot be typed.

### T-148 | In inline math, typing avg produces angle brackets around a placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:55, src/editor/mathlive/shortcutCatalog.ts:127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, v, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\langle\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\langle\placeholder{}\right\rangle` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-149 | In inline math, typing x then dag produces the adjoint superscript x^{\dagger}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:56, src/editor/mathlive/shortcutCatalog.ts:128
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, d, a, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `x^{\dagger}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `x^{\dagger}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-150 | In inline math, typing hbar produces \hbar
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:57, src/editor/mathlive/shortcutCatalog.ts:129
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, b, a, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\hbar`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\hbar` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-151 | In inline math, typing ell produces \ell
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:58, src/editor/mathlive/shortcutCatalog.ts:130
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, l, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ell`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ell` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-152 | In inline math, typing a, asterisk, b produces a centred multiplication dot
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:134
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, *, b one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `a\cdot b`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `a\cdot b` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-153 | In inline math, typing times produces \times
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:134
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, i, m, e, s one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\times`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\times` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-154 | In inline math, typing plus then minus produces the plus-minus sign
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:135
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys +, - one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\pm`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\pm` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-155 | In inline math, typing minus then plus produces the minus-plus sign
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:62, src/editor/mathlive/shortcutCatalog.ts:136
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, + one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\mp`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\mp` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-156 | In inline math, typing less-than then equals produces \le
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\le`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\le` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-157 | In inline math, typing greater-than then equals produces \ge
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ge`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ge` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-158 | In inline math, typing exclamation mark then equals produces \ne
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys !, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ne`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ne` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-159 | In inline math, typing minus then greater-than produces the arrow \to
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\to`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\to` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-160 | In inline math, typing equals then greater-than produces \Rightarrow
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys =, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\Rightarrow`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\Rightarrow` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-161 | In inline math, typing less-than, equals, greater-than produces \iff
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, =, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\iff`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\iff` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-162 | In inline math, typing two tildes produces \approx
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:139
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys ~, ~ one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\approx`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\approx` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-163 | In inline math, typing minus then equals produces \equiv
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:139
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\equiv`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\equiv` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-164 | In inline math, typing approx produces \approx
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:63, src/editor/mathlive/shortcutCatalog.ts:140
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, p, p, r, o, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\approx`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\approx` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-165 | In inline math, typing sim produces \sim
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:64, src/editor/mathlive/shortcutCatalog.ts:141
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sim`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sim` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-166 | In inline math, typing prop produces \propto
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:142
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\propto`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\propto` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-167 | In inline math, typing two greater-than signs produces \gg
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:66, src/editor/mathlive/shortcutCatalog.ts:143
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\gg`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\gg` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-168 | In inline math, typing two less-than signs produces \ll
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:67, src/editor/mathlive/shortcutCatalog.ts:143
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, < one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ll`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ll` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-169 | In inline math, typing perp produces \perp
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:68, src/editor/mathlive/shortcutCatalog.ts:144
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, e, r, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\perp`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\perp` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-170 | In inline math, typing para produces \parallel
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:69, src/editor/mathlive/shortcutCatalog.ts:144
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, a, r, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\parallel`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\parallel` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-171 | In inline math, typing ang produces \angle
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:70, src/editor/mathlive/shortcutCatalog.ts:144
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, n, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\angle`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\angle` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-172 | In inline math, typing colon then period produces \therefore
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:145
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys :, . one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\therefore`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\therefore` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-173 | In inline math, typing therefore produces \therefore
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:71, src/editor/mathlive/shortcutCatalog.ts:145
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h, e, r, e, f, o, r, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\therefore`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\therefore` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-174 | In inline math, typing in at the start of a math field produces the element-of sign \in
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:73, src/editor/mathlive/shortcutCatalog.ts:146
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\in`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\in` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-175 | In inline math, typing in directly after a letter (a, i, n) is not converted to \in
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:72-73
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, i, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ain`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ain` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-176 | In inline math, typing forall produces \forall
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:146
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, o, r, a, l, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\forall`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\forall` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-177 | In inline math, typing RR produces the blackboard-bold real numbers \mathbb{R}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys R, R one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\mathbb{R}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\mathbb{R}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-178 | In inline math, typing NN produces the blackboard-bold naturals \mathbb{N}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys N, N one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\mathbb{N}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\mathbb{N}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-179 | In inline math, typing 3mm produces the number 3 with an upright millimetre unit
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, m, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `3\operatorname{\mathrm{mm}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `3\operatorname{\mathrm{mm}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-180 | In inline math, typing 5kg produces the number 5 with an upright kilogram unit
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 5, k, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `5\operatorname{\mathrm{kg}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `5\operatorname{\mathrm{kg}}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-181 | In inline math, typing 2rad produces 2 with an upright rad unit
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:76, src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 2, r, a, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `2\mathrm{rad}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `2\mathrm{rad}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-182 | In inline math, typing rad directly after a letter (x, r, a, d) is not converted to a unit
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:75-76
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, r, a, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `xrad`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `xrad` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-183 | In inline math, typing mm at the very start of an empty math field also converts it to an upright unit although the panel says units work right after a number
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:149-150, src/editor/mathlive/shortcuts.ts:75-76
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{mm}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{mm}` exactly.
- Verified in running app: yes - observed pass
- Notes: Observed conversion matches the after-condition nothing+digit; the panel label 숫자 바로 뒤 (right after a number) is narrower than the behaviour. Same for rad at the start (observed \mathrm{rad}).

### T-184 | In inline math, typing f and two apostrophes produces f^{\prime\prime} instead of MathLive's \doubleprime
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:79
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, ', ' one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `f^{\prime\prime}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `f^{\prime\prime}` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-185 | In inline math, typing question mark then equals produces \overset{?}{=} instead of MathLive's \questeq
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:82
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys ?, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\overset{?}{=}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\overset{?}{=}` exactly.
- Verified in running app: yes - observed pass
- Notes: Press Shift+/ for the question mark. In automation a bare key "?" without the Shift modifier was read as "/" and produced a fraction.

### T-186 | In inline math, typing two slashes should produce a literal slash according to the shortcut table
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcuts.ts:83
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, /, /, b one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `a/b`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `a/b` exactly.
- Verified in running app: yes - observed FAIL: value was \frac{a}{\frac{b}{\placeholder{}}} — the first slash already builds a fraction and the second slash builds another one in the denominator (also seen with 2//3)
- Notes: The '//' entry in CUSTOM_SHORTCUTS can never fire because '/' is handled as a fraction keybinding before the inline-shortcut buffer sees '//'.

### T-187 | In inline math, typing supset yields \sup followed by s, e, t because sup now converts first
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, u, p, s, e, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sup set`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sup set` exactly.
- Verified in running app: yes - observed pass
- Notes: Side effect of overriding sup: the superset symbol is no longer reachable by typing.

### T-188 | In inline math, typing trace converts tr at the start and leaves ace as plain letters
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:25
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, r, a, c, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{\mathrm{tr}}ace`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{\mathrm{tr}}ace` exactly.
- Verified in running app: yes - observed pass
- Notes: The code comment says the tr after-condition "avoids a clash with trace", but at the start of a field tr still converts. Copy gives \mathrm{tr}ace.

### T-189 | In inline math, typing inch (a removed unit shortcut) yields \in followed by c, h
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:73,92
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, c, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\in ch`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\in ch` exactly.
- Verified in running app: yes - observed pass
- Notes: 

### T-190 | In inline math, typing >->> (a removed shortcut) yields > followed by the still-active ->> arrow
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:94
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, -, >, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `>\twoheadrightarrow`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `>\twoheadrightarrow` exactly.
- Verified in running app: yes - observed pass
- Notes: No KaTeX warning results because \twoheadrightarrow is supported.

### T-191 | In inline math, typing xin produces x \in through a MathLive built-in shortcut
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/setup.ts:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, i, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `x \in`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `x \in` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive has a built-in xin entry; this is not the custom in shortcut firing after a letter.

### T-192 | In inline math, typing th stays as the plain characters t h because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `th`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `th` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \operatorname{th}.

### T-193 | In inline math, typing ch stays as the plain characters c h because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ch`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ch` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \operatorname{ch}.

### T-194 | In inline math, typing sh stays as the plain characters s h because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `sh`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `sh` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \operatorname{sh}.

### T-195 | In inline math, typing tg stays as the plain characters t g because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `tg`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `tg` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \operatorname{tg}.

### T-196 | In inline math, typing ctg stays as the plain characters c t g because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, t, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ctg`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ctg` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \operatorname{ctg}.

### T-197 | In inline math, typing ii stays as the plain characters i i because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ii`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ii` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give an imaginary-unit symbol.

### T-198 | In inline math, typing ee stays as the plain characters e e because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ee`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ee` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give an exponential-e symbol.

### T-199 | In inline math, typing dx stays as the plain characters d x because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `dx`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `dx` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give a differential d followed by x.

### T-200 | In inline math, typing xx stays as the plain characters x x because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `xx`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `xx` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \times.

### T-201 | In inline math, typing AA stays as the plain characters A A because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys A, A one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `AA`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `AA` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \forall.

### T-202 | In inline math, typing nn stays as the plain characters n n because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `nn`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `nn` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \cap.

### T-203 | In inline math, typing ft stays as the plain characters f t because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ft`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ft` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give an upright feet unit.

### T-204 | In inline math, typing lb stays as the plain characters l b because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, b one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `lb`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `lb` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \operatorname{lb}.

### T-205 | In inline math, typing :: stays as the plain characters : : because that built-in shortcut is disabled
- Area: Inline shortcuts / disabled
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys :, : one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `::`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `::` exactly.
- Verified in running app: yes - observed pass
- Notes: MathLive's default would give \Colon.

### T-206 | Backspace right after the alpha shortcut converts it back to the typed letters alph instead of deleting the whole symbol
- Area: Inline shortcuts / Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:35-93
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time.
  3. Press Backspace.
  4. Wait 100 ms.
  5. Observe the math field value.
- Expected: `alph`.
- Pass/Fail check: `document.activeElement.value === 'alph'`.
- Verified in running app: yes - observed pass
- Notes:

### T-207 | Backspace right after the km unit shortcut gives 3k and typing g then produces the kg unit
- Area: Inline shortcuts / Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:3-14,59-93
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, k, m one at a time.
  3. Press Backspace.
  4. Press the key g.
  5. Wait 100 ms.
  6. Observe the math field value.
- Expected: `3\operatorname{\mathrm{kg}}` (the kilogram unit), not kilometre followed by g.
- Pass/Fail check: value equals `3\operatorname{\mathrm{kg}}`.
- Verified in running app: yes - observed pass
- Notes:

### T-208 | Backspace right after the sinh shortcut goes back to the sin function
- Area: Inline shortcuts / Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:12-14
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, n, h one at a time.
  3. Press Backspace.
  4. Wait 100 ms.
  5. Observe the math field value.
- Expected: `\sin`.
- Pass/Fail check: value equals `\sin`.
- Verified in running app: yes - observed pass
- Notes:

### T-209 | Backspace right after the arrow shortcut -> leaves a single minus sign
- Area: Inline shortcuts / Backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:12-14
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, > one at a time.
  3. Press Backspace.
  4. Wait 100 ms.
  5. Observe the math field value.
- Expected: `-`.
- Pass/Fail check: value equals `-`.
- Verified in running app: no
- Notes:

### T-210 | After moving the caret away and back, Backspace deletes a whole shortcut symbol such as alpha
- Area: Inline shortcuts / Backspace
- Kind: edge case
- Source: src/editor/mathlive/shortcutBackspace.ts:16
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time.
  3. Press ArrowLeft.
  4. Press ArrowRight.
  5. Press Backspace.
  6. Wait 100 ms.
  7. Observe the math field value.
- Expected: Empty value (the whole `\alpha` is deleted, MathLive default).
- Pass/Fail check: value equals `` (empty string) and focus is still in the math field.
- Verified in running app: yes - observed pass
- Notes:

### T-211 | Typing g after the km unit without Backspace does not turn it into kg
- Area: Inline shortcuts / Backspace
- Kind: edge case
- Source: src/editor/mathlive/shortcutBackspace.ts:40-43,74-77
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, k, m, g one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `3\operatorname{\mathrm{km}}g`.
- Pass/Fail check: value equals `3\operatorname{\mathrm{km}}g`.
- Verified in running app: yes - observed pass
- Notes:

### T-212 | Backspace after an ordinary letter typed right after a shortcut deletes only that letter
- Area: Inline shortcuts / Backspace
- Kind: edge case
- Source: src/editor/mathlive/shortcutBackspace.ts:40-43,74-77
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, k, m, x one at a time.
  3. Press Backspace.
  4. Wait 100 ms.
  5. Observe the math field value.
- Expected: `3\operatorname{\mathrm{km}}` (only `x` removed; the unit is untouched).
- Pass/Fail check: value equals `3\operatorname{\mathrm{km}}`.
- Verified in running app: no
- Notes: Exercises the "is the character before the caret the last one typed" safeguard.

### T-213 | Backspace inside a math field restored after undo does not resurrect a stale shortcut
- Area: Inline shortcuts / Backspace after undo
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:245-256, src/editor/mathlive/shortcutBackspace.ts:101-109
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, +, a, l, p, h, a one at a time.
  3. Wait 700 ms.
  4. Press the keys +, y one at a time.
  5. Wait 300 ms.
  6. Press Ctrl+Z.
  7. Wait 200 ms.
  8. Press Backspace.
  9. Wait 100 ms.
  10. Observe the math field value.
- Expected: After undo the value is `x+\alpha`; Backspace then removes the whole `\alpha` (no shortcut history survives the programmatic value change), giving `x+`.
- Pass/Fail check: value equals `x+`.
- Verified in running app: no
- Notes: Checks that `reset()` flushes MathLive's inline-shortcut buffer after the undo.

### T-214 | Inside a vec accent a typed equals sign leaves the accent so vec F = ma gives \vec{F}=ma
- Area: Accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:39-51
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, =, m, a one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\vec{F}=ma`.
- Pass/Fail check: value equals `\vec{F}=ma`.
- Verified in running app: yes - observed pass
- Notes:

### T-215 | A slash typed at the end of a vec accent uses the whole accent as the numerator giving \frac{\vec{F}}{m}
- Area: Accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:45-47
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, /, m one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\frac{\vec{F}}{m}`.
- Pass/Fail check: value equals `\frac{\vec{F}}{m}`.
- Verified in running app: yes - observed pass
- Notes:

### T-216 | Letters keep going inside an accent so dot theta gives \dot{\theta}
- Area: Accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:7-8,42
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, o, t, t, h, e, t, a one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\dot{\theta}`.
- Pass/Fail check: value equals `\dot{\theta}`.
- Verified in running app: yes - observed pass
- Notes:

### T-217 | An operator produced by a letter shortcut at the end of an accent is moved out so vec F times B gives \vec{F}\times B
- Area: Accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:53-74
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, t, i, m, e, s, B one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\vec{F}\times B`.
- Pass/Fail check: value equals `\vec{F}\times B`.
- Verified in running app: yes - observed pass
- Notes:

### T-218 | A digit typed at the end of a hat accent goes after the accent so hat x 2 gives \hat{x}2
- Area: Accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:39-51
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, a, t, x, 2 one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\hat{x}2`.
- Pass/Fail check: value equals `\hat{x}2`.
- Verified in running app: yes - observed pass
- Notes:

### T-219 | An underscore typed at the end of a vec accent subscripts the whole accent so vec v _0 gives \vec{v}_0
- Area: Accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:39-51
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, v, _, 0 one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\vec{v}_0`.
- Pass/Fail check: value equals `\vec{v}_0`.
- Verified in running app: yes - observed pass
- Notes:

### T-220 | After deleting the letter inside a vec accent a digit typed next stays inside the accent giving \vec{2}
- Area: Accent auto-exit
- Kind: edge case
- Source: src/editor/mathlive/accentExit.ts:30-37
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F one at a time.
  3. Press Backspace.
  4. Press the key 2.
  5. Wait 100 ms.
  6. Observe the math field value.
- Expected: `\vec{2}`.
- Pass/Fail check: value equals `\vec{2}`.
- Verified in running app: yes - observed pass
- Notes:

### T-221 | A space typed inside an accent does not leave the accent
- Area: Accent auto-exit
- Kind: edge case
- Source: src/editor/mathlive/accentExit.ts:42
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, a one at a time.
  3. Press Space.
  4. Press the key b.
  5. Wait 100 ms.
  6. Observe the math field value.
- Expected: Both `a` and `b` are inside the accent (value of the form `\vec{ab}` or `\vec{a b}`, depending on MathLive's space handling).
- Pass/Fail check: value starts with `\vec{a` and ends with `b}`.
- Verified in running app: no
- Notes: Spaces are explicitly excluded from auto-exit.

### T-222 | The bf shortcut keeps the bold style on the typed letter so bf F gives \mathbf{F}
- Area: Styled placeholder fix
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:3-66
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, f, F one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\mathbf{F}`.
- Pass/Fail check: value equals `\mathbf{F}`.
- Verified in running app: yes - observed pass
- Notes:

### T-223 | Only the letter in the bf placeholder is bold so bf F = ma gives \mathbf{F}=ma
- Area: Styled placeholder fix
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64, src/editor/mathlive/setup.ts:24-27
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, f, F, =, m, a one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\mathbf{F}=ma`.
- Pass/Fail check: value equals `\mathbf{F}=ma`.
- Verified in running app: yes - observed pass
- Notes:

### T-224 | The rm shortcut keeps several typed letters upright
- Area: Styled placeholder fix
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:16,62-64
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, m, a, b, c one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\mathrm{abc}` (all three letters upright).
- Pass/Fail check: value equals `\mathrm{abc}`.
- Verified in running app: no
- Notes: With letters that form a unit shortcut (rm then km) the value observed was `\operatorname{km}` — upright, but through the unit shortcut, not \mathrm.

### T-225 | A letter typed after the upright d of the dv template is not made upright
- Area: Styled placeholder fix / onInsertStyle
- Kind: edge case
- Source: src/editor/mathlive/setup.ts:24-27
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, v, y one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\frac{\mathrm{d}y}{\mathrm{d}\placeholder{}}` (y italic, not `\mathrm{dy}`).
- Pass/Fail check: value contains `\mathrm{d}y` and not `\mathrm{dy}`.
- Verified in running app: no
- Notes:

### T-226 | Typing the character ∂ in a math field produces \partial instead of MathLive's \differentialD
- Area: Inline shortcuts / compatibility
- Kind: manual-only
- Source: src/editor/mathlive/shortcuts.ts:80
- Preconditions: Fresh start in real Chrome; an input method or keyboard layout that types ∂ (e.g. macOS Option+D).
- Steps:
  1. Press Ctrl+M.
  2. Type the character ∂ with the keyboard (macOS: Option+D).
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\partial`.
- Pass/Fail check: value equals `\partial`.
- Verified in running app: no
- Notes: Requires a real key event producing ∂.

### T-227 | Typing the character ∆ in a math field produces \Delta instead of MathLive's \differentialD
- Area: Inline shortcuts / compatibility
- Kind: manual-only
- Source: src/editor/mathlive/shortcuts.ts:81
- Preconditions: Fresh start in real Chrome; a layout that types ∆ (macOS: Option+J).
- Steps:
  1. Press Ctrl+M.
  2. Type the character ∆ (macOS: Option+J).
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\Delta`.
- Pass/Fail check: value equals `\Delta`.
- Verified in running app: no
- Notes:

### T-228 | The README example 원의 방정식은 plus x^2+y^2=r^2 copies as 원의 방정식은 $x^2+y^2=r^2$
- Area: End-to-end / README example
- Kind: functional
- Source: README.md:63, src/commands/exportCommands.ts:22-39
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Type the text `원의 방정식은 ` (with the Korean IME, or paste it as plain text), ending with a space.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2, +, y, ^, 2, =, r, ^, 2 one at a time.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard text.
- Expected: `원의 방정식은 $x^2+y^2=r^2$`.
- Pass/Fail check: clipboard text equals exactly that string.
- Verified in running app: no
- Notes: In an automated run with `abc ` instead of the Korean text this was confirmed for the math part, except that pressing ArrowRight after `x^2` (unnecessary, the smart superscript already leaves the exponent) exits the math.

### T-229 | Ctrl+Shift+M in an empty paragraph turns that paragraph into block math followed by an empty paragraph and focuses the math
- Area: Block math / insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:41-75
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Observe the document JSON, `document.activeElement` and `[data-status="mode"]`.
- Expected: Document `[{"type":"mathBlock","attrs":{"latex":""}},{"type":"paragraph"}]` (no empty paragraph before the block); focus `MATH-FIELD` inside `.math-block`; mode `수식 모드`.
- Pass/Fail check: JSON content length 2 with mathBlock first; activeElement inside `.math-block`.
- Verified in running app: yes - observed pass
- Notes:

### T-230 | Ctrl+Shift+M at the end of a non-empty paragraph inserts the block math after that paragraph
- Area: Block math / insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:56-58
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key x.
  4. Press Escape.
  5. Observe the document JSON.
- Expected: `[paragraph "abc", mathBlock "x", empty paragraph]`.
- Pass/Fail check: JSON content types `paragraph, mathBlock, paragraph`; first paragraph text `abc`; block latex `x`.
- Verified in running app: yes - observed pass
- Notes:

### T-231 | Ctrl+Shift+M at the start of a non-empty paragraph inserts the block math before that paragraph
- Area: Block math / insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:59-61
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press Home.
  3. Press Ctrl+Shift+M.
  4. Press the key x.
  5. Press Escape.
  6. Observe the document JSON and the selection JSON.
- Expected: `[mathBlock "x", paragraph "abc"]`; after Escape the caret is at the start of `abc` (selection anchor 2).
- Pass/Fail check: JSON as stated; selection `{"type":"text","anchor":2,"head":2}`.
- Verified in running app: yes - observed pass
- Notes:

### T-232 | Ctrl+Shift+M in the middle of a paragraph splits it and inserts the block math between the halves
- Area: Block math / insert
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:62-66
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, d one at a time.
  2. Press ArrowLeft.
  3. Press ArrowLeft.
  4. Press Ctrl+Shift+M.
  5. Press the key x.
  6. Press Escape.
  7. Observe the document JSON and the selection JSON.
- Expected: `[paragraph "ab", mathBlock "x", paragraph "cd"]`; caret at the start of `cd` (anchor 6).
- Pass/Fail check: JSON as stated; selection anchor 6.
- Verified in running app: yes - observed pass
- Notes:

### T-233 | Block math is displayed centred in the editor
- Area: Block math / layout
- Kind: functional
- Source: src/styles/app.css:96-97
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press Escape.
  4. Observe `getComputedStyle(document.querySelector('.math-block')).textAlign`.
- Expected: `center`.
- Pass/Fail check: textAlign equals `center`.
- Verified in running app: yes - observed pass
- Notes:

### T-234 | Escape in block math moves the caret into the paragraph after the block so typing continues there
- Area: Block math / exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:486-489
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press Escape.
  4. Press the keys a, f, t, e, r one at a time.
  5. Observe the document JSON and `[data-status="position"]`.
- Expected: `[mathBlock "x", paragraph "after"]`; position `줄 2, 열 6`.
- Pass/Fail check: JSON and position as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-235 | Ctrl+M pressed inside block math leaves the block to the paragraph after it
- Area: Block math / exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:343-345
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press Ctrl+M.
  4. Press the key y.
  5. Observe the document JSON.
- Expected: `[mathBlock "x", paragraph "y"]` and no inline math created.
- Pass/Fail check: JSON as stated.
- Verified in running app: no
- Notes:

### T-236 | Escape on an empty block math deletes the block and leaves an empty paragraph with the caret in it
- Area: Block math / empty deletion
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:48-74,476-479
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+M.
  3. Press Escape.
  4. Observe the document JSON and `document.activeElement`.
- Expected: No `mathBlock`; document `[paragraph "ab", empty paragraph]` with the caret in the empty paragraph (the paragraph added after the block remains); focus `.ProseMirror`.
- Pass/Fail check: no mathBlock in JSON; activeElement `.ProseMirror`.
- Verified in running app: no
- Notes: Whether the extra empty paragraph should remain is a design question; record what is observed.

### T-237 | Backspace in an empty block math that was created from the only paragraph leaves a single empty paragraph
- Area: Block math / deletion
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:48-55,350-355
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press Backspace.
  4. Press Backspace.
  5. Wait 150 ms.
  6. Observe the document JSON, the selection JSON and `document.activeElement`.
- Expected: `{"type":"doc","content":[{"type":"paragraph"}]}`; selection anchor 1; focus `.ProseMirror`.
- Pass/Fail check: JSON and selection as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-238 | Enter in single-line block math converts it to an aligned environment with a new empty line and the caret in its right cell
- Area: Block math / multi-line
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:356-364, src/editor/mathlive/align.ts:179-204
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Wait 100 ms.
  5. Observe the math value and the document JSON.
- Expected: Value and document latex `\begin{aligned}a&=b\\&\end{aligned}` (split at the first `=`).
- Pass/Fail check: block latex equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-239 | Enter in an empty block math does nothing
- Area: Block math / multi-line
- Kind: edge case
- Source: src/editor/mathlive/align.ts:180-182
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press Enter.
  3. Wait 100 ms.
  4. Observe the math value and `document.activeElement`.
- Expected: Value empty; focus still the math field.
- Pass/Fail check: value `''`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-240 | Escape right after adding an empty line in block math removes the empty line and returns to the single-line form
- Area: Block math / tidy on exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:267-277, src/editor/mathlive/align.ts:227-241
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press Escape.
  5. Wait 100 ms.
  6. Observe the document JSON.
- Expected: Block latex `a=b`.
- Pass/Fail check: `mathBlock` latex equals `a=b`.
- Verified in running app: yes - observed pass
- Notes:

### T-241 | After Enter then Escape in block math a single Ctrl+Z returns to the state before the Enter
- Area: Block math / undo grouping
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:194-200,421-432
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Wait 700 ms.
  4. Press Enter.
  5. Press Escape.
  6. Wait 100 ms.
  7. Press Ctrl+Z.
  8. Wait 150 ms.
  9. Observe the document JSON.
  10. Press Ctrl+Z.
  11. Wait 150 ms.
  12. Observe the document JSON.
- Expected: (per code) step 9 block latex `a=b` (state before Enter, which looks identical); step 12 the typing is undone.
- Pass/Fail check: step 9 latex `a=b`.
- Verified in running app: yes - observed pass
- Notes: As with abandoned empty inline math, the user sees the first Ctrl+Z do nothing because the row add and its cleanup cancel out.

### T-242 | Two aligned lines typed in block math copy as \begin{aligned} a &=b \\ &=c \end{aligned} inside $$
- Area: Block math / multi-line copy
- Kind: functional
- Source: src/editor/serialize/aligned.ts:260-266, src/editor/serialize/toLatex.ts:72-78
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Wait 200 ms.
  8. Observe the clipboard text.
- Expected: `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-243 | Backspace on an empty last line of aligned block math deletes the line and puts the caret at the end of the previous line
- Area: Block math / delete line
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:348-349,386-391; src/editor/mathlive/align.ts:206-225
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Enter.
  6. Press Backspace.
  7. Press the key d.
  8. Wait 100 ms.
  9. Observe the math value.
- Expected: After Backspace: `\begin{aligned}a&=b\\&=c\end{aligned}`; after `d`, the second line reads `=cd`.
- Pass/Fail check: value contains two rows only and ends with `=cd\end{aligned}`.
- Verified in running app: yes - observed pass
- Notes:

### T-244 | A line without a relation operator is placed in the right cell and copies as &content
- Area: Block math / alignment
- Kind: functional
- Source: src/editor/serialize/aligned.ts:219-224,260-266
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys x, +, 1 one at a time.
  3. Press Enter.
  4. Press the keys y, <, 2 one at a time.
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Wait 200 ms.
  8. Observe the document JSON and the clipboard.
- Expected: Block latex `\begin{aligned}&x+1\\y&<2\end{aligned}`; clipboard `$$\begin{aligned} &x+1 \\ y &<2 \end{aligned}$$`.
- Pass/Fail check: both strings match.
- Verified in running app: yes - observed pass
- Notes:

### T-245 | Enter with the caret in the middle of a line does not split the line and adds an empty line after it
- Area: Block math / multi-line
- Kind: functional
- Source: src/editor/mathlive/align.ts:189-198
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, b, =, c, d one at a time.
  3. Press ArrowLeft.
  4. Press ArrowLeft.
  5. Press ArrowLeft.
  6. Press ArrowLeft.
  7. Press Enter.
  8. Wait 100 ms.
  9. Observe the math value.
- Expected: `\begin{aligned}ab&=cd\\&\end{aligned}`.
- Pass/Fail check: value equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-246 | ArrowUp from an empty cell of the second line moves the caret to the end of the same cell on the first line
- Area: Block math / row navigation
- Kind: functional
- Source: src/editor/mathlive/align.ts:145-167, src/editor/nodes/mathNodeView.ts:373-383
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press ArrowUp.
  5. Press the key Z.
  6. Wait 100 ms.
  7. Observe the math value.
- Expected: `Z` appended to the first line's right cell: value `\begin{aligned}a & =bZ\\  & \end{aligned}` (MathLive spacing).
- Pass/Fail check: the first row's right cell ends with `=bZ` and the second row is empty.
- Verified in running app: yes - observed pass
- Notes:

### T-247 | ArrowDown from the start of an empty first-line cell moves the caret to the same cell of the second line
- Area: Block math / row navigation
- Kind: functional
- Source: src/editor/mathlive/align.ts:145-167
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys x, +, 1 one at a time (no relation: the left cell of line 1 stays empty).
  3. Press Enter.
  4. Press the keys =, 2 one at a time.
  5. Press ArrowUp (moves to line 1).
  6. Press Home (start of line 1).
  7. Press ArrowDown.
  8. Press the key Q.
  9. Wait 100 ms.
  10. Observe the math value.
- Expected: `Q` lands on line 2 (not on line 1 and the caret did not stay put).
- Pass/Fail check: second row of the value contains `Q`; first row unchanged `x+1`.
- Verified in running app: no
- Notes: Exercises the 'first' start-marker workaround; outcome depends on which cell Home lands in.

### T-248 | ArrowRight at the end of the last line of aligned block math leaves the math into the paragraph after it
- Area: Block math / arrow exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:373-380, src/editor/mathlive/align.ts:127-143
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, o, p one at a time.
  2. Press Enter.
  3. Press Ctrl+Shift+M.
  4. Press the keys a, =, b one at a time.
  5. Press Enter.
  6. Press the keys =, c one at a time.
  7. Press ArrowRight.
  8. Wait 100 ms.
  9. Observe `document.activeElement` and the selection JSON.
- Expected: Focus `.ProseMirror`; caret in the paragraph after the block (anchor 7).
- Pass/Fail check: activeElement `.ProseMirror`; selection anchor 7.
- Verified in running app: yes - observed pass
- Notes:

### T-249 | ArrowLeft at the start of the first line of aligned block math leaves the math to the end of the paragraph before it
- Area: Block math / arrow exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:373-380,490-492
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, o, p one at a time.
  2. Press Enter.
  3. Press Ctrl+Shift+M.
  4. Press the keys a, =, b one at a time.
  5. Press Enter.
  6. Press the keys =, c one at a time.
  7. Press ArrowUp.
  8. Press Home.
  9. Press ArrowLeft repeatedly, one press at a time, observing `document.activeElement` after each press, and stop at the first press after which it is the `.ProseMirror` div.
  10. Observe the selection JSON.
- Expected: The math is left by an ArrowLeft press (not trapped by the clamp); caret at the end of `top` (anchor 4).
- Pass/Fail check: activeElement `.ProseMirror` and selection anchor 4 at the moment focus leaves.
- Verified in running app: yes - observed pass
- Notes: Verified that focus leaves the math; the exact press count depends on MathLive caret stops.

### T-250 | ArrowLeft at the start of a block math that is the first node of the document inserts an empty paragraph before it and moves the caret there
- Area: Block math / arrow exit
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:490-495
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press ArrowLeft.
  4. Press ArrowLeft.
  5. Observe the document JSON and `document.activeElement`.
- Expected: Document `[empty paragraph, mathBlock "x", empty paragraph]`; caret in the new first paragraph; focus `.ProseMirror`.
- Pass/Fail check: JSON content[0] is an empty paragraph; activeElement `.ProseMirror`.
- Verified in running app: no
- Notes:

### T-251 | ArrowUp from the paragraph below a block math enters the block with the caret at its end
- Area: Block math / arrow entry
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:133-134
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys x, y one at a time.
  3. Press Escape.
  4. Press the keys b, e, l, o, w one at a time.
  5. Press Home.
  6. Press ArrowUp.
  7. Press the key Q.
  8. Wait 100 ms.
  9. Observe `document.activeElement` and the math value.
- Expected: Focus `MATH-FIELD`; value `xyQ`.
- Pass/Fail check: math value equals `xyQ`.
- Verified in running app: yes - observed pass
- Notes:

### T-252 | ArrowDown on the last line of a block math leaves it into the paragraph below
- Area: Block math / arrow exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys x, y one at a time.
  3. Press Escape.
  4. Press the keys b, e, l, o, w one at a time.
  5. Press Home.
  6. Press ArrowUp (enters the block).
  7. Press ArrowDown.
  8. Wait 100 ms.
  9. Observe `document.activeElement` and the selection JSON.
- Expected: Focus `.ProseMirror`; caret at the start of `below` (anchor 2).
- Pass/Fail check: activeElement `.ProseMirror`; anchor 2.
- Verified in running app: yes - observed pass
- Notes:

### T-253 | Backspace at the start of the paragraph after a block math enters the block at its end without deleting anything
- Area: Block math / Backspace entry
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:128-130
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys x, y one at a time.
  3. Press Escape.
  4. Press Backspace.
  5. Wait 100 ms.
  6. Observe `document.activeElement` and the document JSON.
- Expected: Focus `MATH-FIELD` (block); document unchanged `[mathBlock "xy", paragraph]`.
- Pass/Fail check: activeElement inside `.math-block`; JSON unchanged.
- Verified in running app: yes - observed pass
- Notes:

### T-254 | Delete at the end of the paragraph before a block math enters the block at its start
- Area: Block math / Delete entry
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:124-127
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key z.
  4. Press Escape (caret in the paragraph after the block).
  5. Left-click at the right end of the text `ab` in the first paragraph.
  6. Press Delete.
  7. Press the key w.
  8. Wait 100 ms.
  9. Observe the block math value.
- Expected: After Delete focus is in the block; value `wz`.
- Pass/Fail check: `.math-block math-field` value equals `wz`; paragraph `ab` intact.
- Verified in running app: no
- Notes: Use a mouse click to place the caret; ArrowUp from the empty paragraph would enter the block instead.

### T-255 | ArrowRight at the end of the paragraph before a block math enters the block at its start
- Area: Block math / arrow entry
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:124-127
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key z.
  4. Press Escape.
  5. Left-click at the right end of the text `ab`.
  6. Press ArrowRight.
  7. Press the key w.
  8. Wait 100 ms.
  9. Observe the block math value.
- Expected: Value `wz`.
- Pass/Fail check: block value equals `wz`.
- Verified in running app: no
- Notes:

### T-256 | ArrowDown on the last line of the paragraph above a block math enters the block at its start
- Area: Block math / arrow entry
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:131-132
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key z.
  4. Press Escape.
  5. Left-click inside the text `ab` between `a` and `b`.
  6. Press ArrowDown.
  7. Press the key w.
  8. Wait 100 ms.
  9. Observe the block math value.
- Expected: Value `wz`.
- Pass/Fail check: block value equals `wz`.
- Verified in running app: no
- Notes:

### T-257 | In multi-line block math the End key moves to the end of the last line instead of the current line (documented limitation)
- Area: Block math / known limitation
- Kind: edge case
- Source: README.md:94 (Known limitations)
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowUp.
  6. Press End.
  7. Press the key Z.
  8. Wait 100 ms.
  9. Observe the math value.
- Expected: (documented) `Z` is appended to the last line: second row `=cZ`.
- Pass/Fail check: value ends with `=cZ\end{aligned}`.
- Verified in running app: yes - observed pass
- Notes: Confirms the limitation stated in the README.

### T-258 | In multi-line block math Backspace at the start of a non-empty cell does not merge the line with the one above (documented limitation)
- Area: Block math / known limitation
- Kind: edge case
- Source: README.md:94, src/editor/mathlive/align.ts:206-225
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowLeft.
  6. Press ArrowLeft (caret at the start of `=c`).
  7. Press Backspace.
  8. Wait 100 ms.
  9. Observe the math value.
- Expected: (documented) the value still has two rows (no merge).
- Pass/Fail check: value contains `\\` (two rows).
- Verified in running app: no
- Notes:

### T-259 | Ctrl+Z inside aligned block math first undoes the typing on the new line and then removes the added line
- Area: Block math / undo
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:258-265,414-467
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Wait 700 ms.
  4. Press Enter.
  5. Press the keys =, c one at a time.
  6. Wait 700 ms.
  7. Press Ctrl+Z.
  8. Wait 150 ms.
  9. Observe the math value.
  10. Press Ctrl+Z.
  11. Wait 150 ms.
  12. Observe the math value.
- Expected: Step 9 `\begin{aligned}a&=b\\&\end{aligned}`; step 12 `a=b`.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-260 | Ctrl+Y inside block math after undoing a line add restores the empty second line and keeps focus in the math
- Area: Block math / redo
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:441-467
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Wait 700 ms.
  4. Press Enter.
  5. Wait 700 ms.
  6. Press Ctrl+Z.
  7. Wait 150 ms.
  8. Press Ctrl+Y.
  9. Wait 150 ms.
  10. Observe the math value and `document.activeElement`.
- Expected: `\begin{aligned}a&=b\\&\end{aligned}`; focus `MATH-FIELD`.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes: Observed within a longer sequence (undo twice, then redo once).

### T-261 | Ctrl+Enter in block math does not add a MathLive placeholder row
- Area: Block math / blocked keys
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Ctrl+Enter.
  4. Wait 100 ms.
  5. Observe the math value.
- Expected: Value `a=b` (unchanged, no `\placeholder` row).
- Pass/Fail check: value equals `a=b`.
- Verified in running app: no
- Notes:

### T-262 | Ctrl+A followed by Ctrl+Shift+M inserts the block math after the last paragraph without replacing the text
- Area: Block math / insert with select-all
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:18-24,45-75
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d one at a time.
  4. Press Ctrl+A.
  5. Press Ctrl+Shift+M.
  6. Wait 100 ms.
  7. Observe the document JSON and `document.activeElement`.
- Expected: `[paragraph "ab", paragraph "cd", mathBlock "", paragraph]`; focus in the new block.
- Pass/Fail check: JSON as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-263 | Ctrl+Shift+M in an empty paragraph between two block maths replaces it and adds a paragraph after the new block
- Area: Block math / insert
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:53-68
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press Escape (caret in the empty paragraph after block x).
  4. Press Ctrl+Shift+M.
  5. Press the key y.
  6. Press Escape.
  7. Observe the document JSON.
- Expected: `[mathBlock "x", mathBlock "y", paragraph]` — the empty paragraph between was consumed and a new one follows `y`.
- Pass/Fail check: JSON content types `mathBlock, mathBlock, paragraph`.
- Verified in running app: no
- Notes:

### T-264 | A stored note that contains only block math opens with an empty paragraph appended and the caret in it
- Area: Note loading / block-only document
- Kind: edge case
- Source: src/editor/noteSwitch.ts:59-69,91-96
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"H","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"E=mc^2"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Observe the document JSON, `[data-status="position"]` and `document.activeElement`.
- Expected: `[mathBlock "E=mc^2", paragraph]`; position `줄 2, 열 1`; focus `.ProseMirror` (text caret, not a node selection).
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-265 | Ctrl+Shift+C copies the whole note as LaTeX and shows 전체를 LaTeX로 복사했습니다
- Area: Copy all
- Kind: functional
- Source: src/commands/exportCommands.ts:22-39, src/commands/keymap.ts:41
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the keys a, b, c, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard text and `[data-status="mode"]`.
- Expected: Clipboard `abc $x^2$`; mode `문장 모드 · 전체를 LaTeX로 복사했습니다`.
- Pass/Fail check: both strings match.
- Verified in running app: yes - observed pass
- Notes:

### T-266 | Copy all joins paragraphs with a blank line and drops empty and whitespace-only paragraphs
- Area: Copy all / serialisation
- Kind: functional
- Source: src/editor/serialize/toLatex.ts:56-89
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"one"}]},{"type":"paragraph"},{"type":"paragraph","content":[{"type":"text","text":"  "}]},{"type":"paragraph","content":[{"type":"text","text":"two"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard text.
- Expected: `one\n\ntwo` (one blank line between; the empty and the two-space paragraphs are gone).
- Pass/Fail check: clipboard equals `"one\n\ntwo"`.
- Verified in running app: yes - observed pass
- Notes: Verified within a larger seeded note that also contained dollar signs and adjacent maths.

### T-267 | Copy all escapes a dollar sign in text as \$
- Area: Copy all / escaping
- Kind: functional
- Source: src/editor/serialize/toLatex.ts:47-51
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the keys c, o, s, t, Space, $, 5 one at a time.
  2. Press Ctrl+Shift+C.
  3. Wait 200 ms.
  4. Observe the clipboard text.
- Expected: `cost \$5`.
- Pass/Fail check: clipboard equals `cost \$5`.
- Verified in running app: yes - observed pass
- Notes:

### T-268 | Copy all doubles a backslash in text that would otherwise escape a following dollar sign
- Area: Copy all / escaping
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:47-51
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the keys a, \, $, b one at a time.
  2. Press Ctrl+Shift+C.
  3. Wait 200 ms.
  4. Observe the clipboard text.
- Expected: `a\\\$b` (the user's backslash doubled, then the escaped dollar).
- Pass/Fail check: clipboard equals the 6-character string a, \, \, \, $, b.
- Verified in running app: yes - observed pass
- Notes:

### T-269 | Copy all doubles a backslash at the end of text that directly precedes an inline math
- Area: Copy all / escaping
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:47-52
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the keys a, n, d, Space, \ one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard text.
- Expected: `and \\$x$` (two backslashes so the opening `$` is not escaped).
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-270 | Copy all separates two adjacent inline maths with a space so they are not read as $$
- Area: Copy all / adjacent math
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:40-45
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+M.
  2. Press the key a.
  3. Press Escape.
  4. Press Ctrl+M.
  5. Press the key b.
  6. Press Escape.
  7. Press Ctrl+Shift+C.
  8. Wait 200 ms.
  9. Observe the clipboard text.
- Expected: `$a$ $b$`.
- Pass/Fail check: clipboard equals `$a$ $b$`.
- Verified in running app: yes - observed pass
- Notes:

### T-271 | Ctrl+Shift+C pressed inside a math field includes the latest typed content even before MathLive's late input event
- Area: Copy all / commit before copy
- Kind: interaction
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts:115-117
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+M.
  2. Press the key a.
  3. Press the key b (no wait between keys).
  4. Immediately press Ctrl+Shift+C.
  5. Wait 200 ms.
  6. Observe the clipboard text.
- Expected: `$ab$`.
- Pass/Fail check: clipboard equals `$ab$`.
- Verified in running app: yes - observed pass
- Notes:

### T-272 | Ctrl+Shift+C inside a math field whose content was all deleted omits that math and keeps focus in the field
- Area: Copy all / emptied math
- Kind: edge case
- Source: src/commands/exportCommands.ts:7-19
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the key t.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Wait 100 ms.
  5. Press Backspace.
  6. Press Backspace.
  7. Press Ctrl+Shift+C.
  8. Wait 200 ms.
  9. Observe the clipboard, the document JSON and `document.activeElement`.
- Expected: Clipboard `t`; the document still holds the last committed latex (`x`) because empty values are not committed; focus `MATH-FIELD`.
- Pass/Fail check: clipboard `t`; activeElement `MATH-FIELD`.
- Verified in running app: yes - observed pass
- Notes:

### T-273 | Ctrl+Shift+C on an empty note copies an empty string and still shows the success notice
- Area: Copy all / empty document
- Kind: edge case
- Source: src/commands/exportCommands.ts:22-39
- Preconditions: Fresh start; clipboard permission granted; write the text `old` to the clipboard first.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Wait 200 ms.
  3. Observe the clipboard and `[data-status="mode"]`.
- Expected: Clipboard `` (empty); notice `전체를 LaTeX로 복사했습니다`.
- Pass/Fail check: clipboard empty string; notice present.
- Verified in running app: yes - observed pass
- Notes: Copying nothing over the user's clipboard may be surprising; noted as a design question.

### T-274 | When the clipboard write is refused Ctrl+Shift+C shows 복사하지 못했습니다
- Area: Copy all / failure
- Kind: robustness
- Source: src/commands/exportCommands.ts:27-38
- Preconditions: Fresh start.
- Steps:
  1. Press the key x.
  2. In the console run `navigator.clipboard.writeText = () => Promise.reject(new Error('no'))` (or deny the clipboard permission for the site).
  3. Press Ctrl+Shift+C.
  4. Wait 200 ms.
  5. Observe `[data-status="mode"]`.
- Expected: `문장 모드 · 복사하지 못했습니다`.
- Pass/Fail check: notice text matches.
- Verified in running app: yes - observed pass
- Notes:

### T-275 | Copy all checks inline math in inline mode and block math in display mode so \tag warns only inline
- Area: Copy all / KaTeX validation
- Kind: edge case
- Source: src/editor/serialize/validate.ts:10-21
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x\\tag{1}"}}]},{"type":"mathBlock","attrs":{"latex":"y\\tag{2}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard and `[data-status="mode"]`.
- Expected: Clipboard `$x\tag{1}$\n\n$$y\tag{2}$$`; notice `수식 1개에 알 수 없는 명령이 있습니다` (only the inline one counts).
- Pass/Fail check: notice says 1개.
- Verified in running app: yes - observed pass
- Notes:

### T-276 | Ctrl+C on a selection spanning text, inline math and block math puts mixed Markdown and LaTeX on the clipboard
- Area: Copy selection
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:24-39, src/editor/serialize/toLatex.ts:91-94
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" world"}]},{"type":"mathBlock","attrs":{"latex":"E=mc^2"}},{"type":"paragraph","content":[{"type":"text","text":"tail"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Left-click just after `he` in `hello` (caret before the first `l`).
  6. Hold Shift and left-click just after `tai` in the last paragraph.
  7. Press Ctrl+C (in automation: dispatch a synthetic copy ClipboardEvent at the `.ProseMirror` element).
  8. Observe the clipboard `text/plain`.
- Expected: `llo $x^2$ world\n\n$$E=mc^2$$\n\ntai`.
- Pass/Fail check: text/plain equals that string.
- Verified in running app: yes - observed pass
- Notes: Selection set programmatically (positions 3–20) in automation.

### T-277 | Copying a selection also writes the internal application/x-simplelatex+json format
- Area: Copy selection / internal format
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:7-8,30-33
- Preconditions: Browser at http://localhost:5182/ after `localStorage.clear()`, with localStorage key `simplelatex:note:aaa` set to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" world"}]},{"type":"mathBlock","attrs":{"latex":"E=mc^2"}},{"type":"paragraph","content":[{"type":"text","text":"tail"}]}]}}` and `simplelatex:session` set to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`, then the page reloaded; the text selection runs from just after `he` in `hello` to just after `tai` in `tail` (left-click after `he`, then Shift+left-click after `tai`; or run `window.__simplelatex.editor.commands.setTextSelection({from:3,to:20})`).
- Steps:
  1. Dispatch a synthetic `copy` ClipboardEvent (with a new DataTransfer) at the `.ProseMirror` element.
  2. Observe `clipboardData.getData('application/x-simplelatex+json')` and `event.defaultPrevented`.
- Expected: A JSON string starting with `{"content":[{"type":"paragraph"` that contains a `mathInline` and a `mathBlock`; defaultPrevented true.
- Pass/Fail check: `JSON.parse(data).content` exists; defaultPrevented true.
- Verified in running app: yes - observed pass
- Notes:

### T-278 | Copying a selection does not write any text/html to the clipboard
- Area: Copy selection / formats
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:14-18,31
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Ctrl+A.
  6. Dispatch a synthetic `copy` ClipboardEvent at `.ProseMirror` (or press Ctrl+C in real Chrome and inspect the clipboard with a clipboard viewer).
  7. Observe `clipboardData.getData('text/html')` and `clipboardData.types`.
- Expected: `text/html` is empty; types are exactly `text/plain` and `application/x-simplelatex+json`.
- Pass/Fail check: `getData('text/html') === ''`.
- Verified in running app: no
- Notes: Obsidian and others prefer HTML, which would drop the math.

### T-279 | Cutting a selection with Ctrl+X removes it from the note and puts its LaTeX on the clipboard
- Area: Cut
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:35-37
- Preconditions: Browser at http://localhost:5182/ after `localStorage.clear()`, with localStorage key `simplelatex:note:aaa` set to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" world"}]},{"type":"mathBlock","attrs":{"latex":"E=mc^2"}},{"type":"paragraph","content":[{"type":"text","text":"tail"}]}]}}` and `simplelatex:session` set to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`, then the page reloaded; the text selection runs from just after `he` in `hello` to just after `tai` in `tail` (left-click after `he`, then Shift+left-click after `tai`; or run `window.__simplelatex.editor.commands.setTextSelection({from:3,to:20})`).
- Steps:
  1. Press Ctrl+X (in automation dispatch a synthetic `cut` ClipboardEvent at `.ProseMirror`).
  2. Observe the clipboard text/plain and the document JSON.
- Expected: Clipboard `llo $x^2$ world\n\n$$E=mc^2$$\n\ntai`; the document becomes a single paragraph `hel` (`he` before the selection joined with the `l` left over from `tail`), with no math nodes.
- Pass/Fail check: `getJSON()` equals `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hel"}]}]}`.
- Verified in running app: yes - observed pass
- Notes:

### T-280 | Pasting content cut inside the app restores inline and block math as math nodes
- Area: Paste / internal format
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:50-76
- Preconditions: Browser at http://localhost:5182/ after `localStorage.clear()`, with localStorage key `simplelatex:note:aaa` set to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" world"}]},{"type":"mathBlock","attrs":{"latex":"E=mc^2"}},{"type":"paragraph","content":[{"type":"text","text":"tail"}]}]}}` and `simplelatex:session` set to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`, then the page reloaded; the text selection runs from just after `he` in `hello` to just after `tai` in `tail` (left-click after `he`, then Shift+left-click after `tai`; or run `window.__simplelatex.editor.commands.setTextSelection({from:3,to:20})`).
- Steps:
  1. Press Ctrl+X (automation: dispatch a synthetic `cut` event at `.ProseMirror` and keep its DataTransfer values).
  2. Press Ctrl+V (in automation dispatch a synthetic `paste` event whose DataTransfer carries the cut `application/x-simplelatex+json` and `text/plain` values).
  3. Observe the document JSON.
- Expected: The original document is restored: paragraph `hello ` + `mathInline x^2` + ` world`, `mathBlock E=mc^2`, paragraph `tail`.
- Pass/Fail check: JSON equals the seeded document.
- Verified in running app: yes - observed pass
- Notes:

### T-281 | Pasting an internal-format payload that does not fit the schema falls back to the plain-text payload
- Area: Paste / robustness
- Kind: robustness
- Source: src/editor/serialize/clipboard.ts:50-75
- Preconditions: Fresh start.
- Steps:
  1. Dispatch a synthetic `paste` event at `.ProseMirror` with `application/x-simplelatex+json` = `{"content":[{"type":"bogus"}]}` and `text/plain` = `fallback`.
  2. Observe the document JSON and the console.
- Expected: Paragraph `fallback`; no uncaught error.
- Pass/Fail check: paragraph text `fallback`.
- Verified in running app: yes - observed pass
- Notes:

### T-282 | Pasting an internal-format payload whose math latex is not a string falls back to the plain-text payload
- Area: Paste / robustness
- Kind: robustness
- Source: src/editor/serialize/clipboard.ts:58-68
- Preconditions: Fresh start.
- Steps:
  1. Dispatch a synthetic `paste` event at `.ProseMirror` with `application/x-simplelatex+json` = `{"content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":5}}]}]}` and `text/plain` = `fb2`.
  2. Observe the document JSON.
- Expected: Paragraph `fb2`; no math node with numeric latex.
- Pass/Fail check: no `mathInline` in JSON; text `fb2` present.
- Verified in running app: yes - observed pass
- Notes:

### T-283 | Ctrl+C with an empty text selection is not intercepted by the app
- Area: Copy selection / empty
- Kind: edge case
- Source: src/editor/serialize/clipboard.ts:27
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Dispatch a synthetic `copy` event at `.ProseMirror` (caret collapsed).
  3. Observe `event.defaultPrevented` and `clipboardData.getData('text/plain')`.
- Expected: defaultPrevented false; text/plain empty.
- Pass/Fail check: values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-284 | Ctrl+C inside an inline math field with no selection copies the whole field wrapped in single dollars
- Area: Copy inside math
- Kind: functional
- Source: src/editor/mathlive/setup.ts:28-34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, +, 1 one at a time.
  3. Wait 100 ms.
  4. Press Ctrl+C (automation: dispatch a synthetic `copy` event at `mathField.shadowRoot.activeElement`).
  5. Observe the clipboard text/plain.
- Expected: `$x+1$`.
- Pass/Fail check: text equals `$x+1$`.
- Verified in running app: yes - observed pass
- Notes:

### T-285 | Ctrl+C inside an inline math field with a partial selection copies only the selection wrapped in single dollars
- Area: Copy inside math
- Kind: functional
- Source: src/editor/mathlive/setup.ts:28-34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, +, 1 one at a time.
  3. Press Shift+ArrowLeft.
  4. Press Ctrl+C (automation: synthetic copy event at the field's inner active element).
  5. Observe the clipboard text/plain.
- Expected: `$1$`.
- Pass/Fail check: text equals `$1$`.
- Verified in running app: yes - observed pass
- Notes:

### T-286 | Ctrl+C inside a block math field copies its content wrapped in double dollars
- Area: Copy inside math
- Kind: functional
- Source: src/editor/mathlive/setup.ts:28-34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key y.
  3. Press Ctrl+C (automation: synthetic copy event at the field's inner active element).
  4. Observe the clipboard text/plain.
- Expected: `$$y$$`.
- Pass/Fail check: text equals `$$y$$`.
- Verified in running app: yes - observed pass
- Notes:

### T-287 | Ctrl+C inside a math field holding an unknown command shows the unknown-command warning
- Area: Copy inside math / validation
- Kind: functional
- Source: src/editor/mathlive/setup.ts:29-34, src/editor/serialize/validate.ts:24-28
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Enter.
  4. Press Ctrl+C.
  5. Observe `[data-status="mode"]`.
- Expected: `수식 모드 · 수식 1개에 알 수 없는 명령이 있습니다`.
- Pass/Fail check: notice text present.
- Verified in running app: no
- Notes:

### T-288 | Ctrl+C in the text on a selection containing an unknown command shows the unknown-command warning
- Area: Copy selection / validation
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Enter.
  4. Press Escape.
  5. Press Ctrl+A.
  6. Press Ctrl+C (automation: synthetic copy event at `.ProseMirror`).
  7. Observe the clipboard and `[data-status="mode"]`.
- Expected: Clipboard `$\foo$`; notice `문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다`.
- Pass/Fail check: both match.
- Verified in running app: no
- Notes:

### T-289 | Pasting $\frac{a}{b}$ as plain text inside a math field inserts a fraction rather than literal dollar signs
- Area: Paste inside math
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:559-561 (events stay with MathLive), MathLive paste handling
- Preconditions: Fresh start; clipboard holds the plain text `$\frac{a}{b}$`.
- Steps:
  1. Press Ctrl+M.
  2. Press Ctrl+V.
  3. Wait 200 ms.
  4. Observe the math value.
- Expected: `\frac{a}{b}` (MathLive strips the delimiters and parses LaTeX).
- Pass/Fail check: value equals `\frac{a}{b}`.
- Verified in running app: no
- Notes: This is the round-trip a user does when moving formulas between notes through the system clipboard.

### T-290 | Copy all converts MathLive-only commands differentialD, exponentialE and imaginaryI to upright d, e and i
- Area: Copy normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:6-14,219-224
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\differentialD x\\exponentialE\\imaginaryI"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$\mathrm{d} x\mathrm{e}\mathrm{i}$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-291 | Copy all converts \questeq to \overset{?}{=}
- Area: Copy normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:11
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\questeq b"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$a\overset{?}{=} b$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-292 | Copy all converts \mleft and \mright to \left and \right
- Area: Copy normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:12-13
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\mleft(x\\mright)"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$\left(x\right)$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-293 | Copy all simplifies a unit typed as 3mm to 3\mathrm{mm}
- Area: Copy normalisation / units
- Kind: functional
- Source: src/editor/serialize/normalize.ts:144-162
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, m, m one at a time.
  3. Press Escape.
  4. Press Ctrl+Shift+C.
  5. Wait 200 ms.
  6. Observe the clipboard.
- Expected: `$3\mathrm{mm}$` (from the stored `3\operatorname{\mathrm{mm}}`).
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-294 | Copy all keeps a user-typed \operatorname{abc} unchanged
- Area: Copy normalisation
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:144-162
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\operatorname{abc}"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$\operatorname{abc}$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-295 | Copy all unwraps \error{y} to its content y
- Area: Copy normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:164-176
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\error{y}"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$y$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-296 | Copy all drops an inline math whose only content is a bare \error without argument
- Area: Copy normalisation
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:164-176, src/editor/serialize/toLatex.ts:16-20
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"},{"type":"mathInline","attrs":{"latex":"\\error"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `t` (the math normalises to empty and is omitted).
- Pass/Fail check: clipboard equals `t`.
- Verified in running app: yes - observed pass
- Notes: Observed in a multi-paragraph seed where the `\error` paragraph produced no output.

### T-297 | Copy all turns \unicode{"41} and \unicode"42 into the characters A and B
- Area: Copy normalisation / unicode
- Kind: functional
- Source: src/editor/serialize/normalize.ts:59-72,178-200
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\unicode{\"41}\\unicode\"42"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$AB$`.
- Pass/Fail check: clipboard equals `$AB$`.
- Verified in running app: yes - observed pass
- Notes:

### T-298 | Copy all keeps \unicode for a dollar sign code point and warns about an unknown command
- Area: Copy normalisation / unicode
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:67-68
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\unicode{\"24}"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard and `[data-status="mode"]`.
- Expected: Clipboard `$\unicode{"24}$`; notice `수식 1개에 알 수 없는 명령이 있습니다`.
- Pass/Fail check: both match.
- Verified in running app: yes - observed pass
- Notes:

### T-299 | Copy all keeps \unicode for a surrogate code point and warns about an unknown command
- Area: Copy normalisation / unicode
- Kind: robustness
- Source: src/editor/serialize/normalize.ts:61-64
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\unicode{\"D800}"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard and `[data-status="mode"]`.
- Expected: Clipboard `$\unicode{"D800}$`; warning notice with 1개.
- Pass/Fail check: both match; no exception in the console.
- Verified in running app: yes - observed pass
- Notes:

### T-300 | Copy all inserts a space when a \unicode replacement letter would merge with a preceding control word
- Area: Copy normalisation / name boundaries
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:79-85
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\pi\\unicode{\"61}"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$\pi a$` (not `\pia`).
- Pass/Fail check: clipboard equals `$\pi a$`.
- Verified in running app: yes - observed pass
- Notes:

### T-301 | Copy all turns 30\degree into 30^{\circ}
- Area: Copy normalisation / degree
- Kind: functional
- Source: src/editor/serialize/normalize.ts:202-208
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"30\\degree"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$30^{\circ}$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-302 | Copy all turns \degree after an existing superscript into {}^{\circ} to avoid a double superscript
- Area: Copy normalisation / degree
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:37-49,202-208
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x^2\\degree"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$x^2{}^{\circ}$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-303 | Copy all turns \degree directly after a bare caret into \circ
- Area: Copy normalisation / degree
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:51-57,202-205
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x^\\degree"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$x^\circ$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-304 | Copy all turns f\doubleprime into f^{\prime\prime}
- Area: Copy normalisation / primes
- Kind: functional
- Source: src/editor/serialize/normalize.ts:210-217
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"f\\doubleprime"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$f^{\prime\prime}$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-305 | Copy all removes \placeholder with an optional argument and keeps its body
- Area: Copy normalisation / placeholders
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:124-142
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\placeholder[x]{y}+1"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$y+1$`.
- Pass/Fail check: clipboard equals `$y+1$`.
- Verified in running app: yes - observed pass
- Notes:

### T-306 | Copy all drops a trailing line break \\ that would hide the closing dollar
- Area: Copy normalisation / trailing tokens
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:239-250
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\\\"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$a$`.
- Pass/Fail check: clipboard equals `$a$`.
- Verified in running app: yes - observed pass
- Notes:

### T-307 | Copy all drops a trailing control space backslash-space together with its backslash
- Area: Copy normalisation / trailing tokens
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:87-102
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\ "}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$a$` (neither `$a\$` nor `$a\ $`).
- Pass/Fail check: clipboard equals `$a$`.
- Verified in running app: yes - observed pass
- Notes:

### T-308 | Copy all converts \capitalDifferentialD to \mathrm{D}
- Area: Copy normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:8
- Preconditions: Browser at http://localhost:5182/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\capitalDifferentialD"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$\mathrm{D}$`.
- Pass/Fail check: clipboard equals that string.
- Verified in running app: yes - observed pass
- Notes:

### T-309 | Copy all writes aligned block math with spaces around each cell and line separator and splits the row before \le
- Area: Copy all / aligned block math
- Kind: functional
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}x\\le y&\\\\z\\not=w&\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} x &\le y \\ z &\not=w \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} x &\le y \\ z &\not=w \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes: The stored cells put the whole row in the left cell; export realigns before the first relation.

### T-310 | Copy all splits an aligned row before \not= so the negation stays attached to its relation
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}z\\not=w&\\\\a&=b\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} z &\not=w \\ a &=b \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} z &\not=w \\ a &=b \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-311 | Copy all does not treat the angle brackets of \left< and \right> as relation operators when aligning
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}\\left<a\\right>=b&\\\\c&=d\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} \left<a\right> &=b \\ c &=d \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} \left<a\right> &=b \\ c &=d \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-312 | Copy all treats \overset{def}{=} as a relation and aligns the row before it
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\c&\\overset{def}{=}d\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} a &=b \\ c &\overset{def}{=}d \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} a &=b \\ c &\overset{def}{=}d \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-313 | Copy all ignores a relation operator nested inside braces when choosing the alignment point
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}{a=b}=c&\\\\d&=e\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} {a=b} &=c \\ d &=e \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} {a=b} &=c \\ d &=e \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-314 | Copy all joins a row that has three cells into two cells aligned at the relation
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\p&q&=r\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} a &=b \\ pq &=r \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} a &=b \\ pq &=r \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-315 | Copy all drops a row-gap option such as [2pt] that follows an aligned line break
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\[2pt]&=c\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} a &=b \\ &=c \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes: The gap is silently lost; acceptable only if the spec does not promise to keep row gaps.

### T-316 | Copy all inserts a space when joining cells would glue a control word to a following letter
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}\\alpha&x=1\\\\y&=2\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} \alpha x &=1 \\ y &=2 \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} \alpha x &=1 \\ y &=2 \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes: Without the space the output would contain the unknown command \alphax.

### T-317 | Copy all recognises arrow relations \to and \mapsto as alignment points
- Area: Copy all / aligned block math
- Kind: functional
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}u\\to v&\\\\s&\\mapsto t\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} u &\to v \\ s &\mapsto t \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} u &\to v \\ s &\mapsto t \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-318 | Copy all removes an empty middle line of aligned block math
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&\\\\&=c\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} a &=b \\ &=c \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-319 | Copy all writes aligned block math that has only one non-empty line as a plain single-line formula
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$a=b$$`.
- Pass/Fail check: clipboard equals `t\n\n$$a=b$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-320 | Copy all puts a line without a relation operator into the right cell after the ampersand
- Area: Copy all / aligned block math
- Kind: functional
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a+b&\\\\c&\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} &a+b \\ &c \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} &a+b \\ &c \end{aligned}$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-321 | Copy all leaves block math that is not a single aligned environment unchanged
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"x\\\\y"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$x\\y$$`.
- Pass/Fail check: clipboard equals `t\n\n$$x\\y$$` where \n is a line feed.
- Verified in running app: yes - observed pass
- Notes:

### T-322 | Copy all omits an aligned block math whose lines are all empty
- Area: Copy all / aligned block math
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:251-259, src/editor/serialize/toLatex.ts:17-20
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}&\\\\&\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is exactly `t` (no `$$$$` and no empty environment).
- Pass/Fail check: clipboard equals `t`.
- Verified in running app: yes - observed pass
- Notes:

### T-323 | Ctrl+S writes aligned block math in the same spaced aligned format as copy all, followed by one line feed
- Area: Export / Ctrl+S
- Kind: functional
- Source: src/commands/exportCommands.ts:45-50
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted. Downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&=c\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+S.
  6. Open the downloaded file.
- Expected: File name `S.md`; content `t\n\n$$\begin{aligned} a &=b \\ &=c \end{aligned}$$\n` (\n = line feed).
- Pass/Fail check: File content equals that string byte for byte.
- Verified in running app: yes - observed pass
- Notes:

### T-324 | Ctrl+S on a note with unknown math commands still downloads and warns with the number of invalid formulas
- Area: Export / validation
- Kind: functional
- Source: src/commands/exportCommands.ts:45-50, src/editor/serialize/validate.ts:10-28
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted. Downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"\\foo"}},{"type":"mathInline","attrs":{"latex":"\\bar{x}"}},{"type":"mathInline","attrs":{"latex":"\\baz"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+S.
  6. Wait 100 ms.
  7. Observe the download and the status bar mode cell.
- Expected: A file `S.md` is downloaded with content `a$\foo$ $\bar{x}$ $\baz$\n`; the mode cell reads `문장 모드 · 수식 2개에 알 수 없는 명령이 있습니다` (\bar{x} is valid).
- Pass/Fail check: Download happened and the notice text names 2 formulas.
- Verified in running app: yes - observed pass
- Notes:

### T-325 | The unknown-command warning after copy all disappears after about 2 seconds
- Area: Status bar / notices
- Kind: functional
- Source: src/editor/serialize/validate.ts:24-28, src/editor/status.ts:39-43
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"\\foo"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the mode cell.
  8. Wait a further 2100 ms.
  9. Observe the mode cell again.
- Expected: First observation shows the warning; second shows only `문장 모드`.
- Pass/Fail check: Second mode cell text equals `문장 모드`.
- Verified in running app: yes - observed pass
- Notes:

### T-326 | Ctrl+S downloads the note as Markdown named after the auto title with forbidden file-name characters replaced by underscores
- Area: Export / Ctrl+S
- Kind: functional
- Source: src/commands/commands.ts:70-78, src/state/notes.ts:61-65
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed; in automation read the file name from the anchor `download` attribute (hook `HTMLAnchorElement.prototype.click`) because headless Chrome reports non-ASCII names as `download`.
- Steps:
  1. Type `a:b*c?` (Shift for `:`, `*`, `?`).
  2. Press Ctrl+M.
  3. Press the keys x, ^ (Shift+6), 2 one at a time.
  4. Press Ctrl+S.
  5. Open the downloaded file.
- Expected: File name `a_b_c_x^2.md`; content `a:b*c?$x^2$\n` (one trailing line feed).
- Pass/Fail check: Name and content match exactly.
- Verified in running app: yes - observed pass
- Notes: The auto title used for the name already includes the math typed so far.

### T-327 | Ctrl+S pressed inside a math field exports the latest math and leaves keyboard focus in that math field
- Area: Export / Ctrl+S
- Kind: interaction
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts (commitFocusedMath)
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `ab`.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press Ctrl+S immediately (no wait).
  5. Observe `document.activeElement`.
  6. Press the key 3.
  7. Observe the math field value.
- Expected: The file contains `ab$x^2$`; the active element is still the MATH-FIELD; typing continues in it (`x^23` or `x^{23}`).
- Pass/Fail check: `document.activeElement.tagName === "MATH-FIELD"` after Ctrl+S.
- Verified in running app: yes - observed pass
- Notes: Steps 6-7 not executed in automation.

### T-328 | Ctrl+S on an empty note downloads 제목 없음.md containing a single line feed
- Area: Export / Ctrl+S
- Kind: edge case
- Source: src/commands/exportCommands.ts:45-50, src/state/notes.ts:61-65
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed; in automation read the file name from the anchor `download` attribute (hook `HTMLAnchorElement.prototype.click`) because headless Chrome reports non-ASCII names as `download`.
- Steps:
  1. Press Ctrl+S.
  2. Observe the download file name and content.
- Expected: File name `제목 없음.md`; content is exactly one line feed.
- Pass/Fail check: Anchor `download` attribute equals `제목 없음.md`; file content equals `\n`.
- Verified in running app: yes - observed pass
- Notes:

### T-329 | Ctrl+S keeps Hangul characters of the title in the file name
- Area: Export / Ctrl+S
- Kind: functional
- Source: src/state/notes.ts:61-65
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed; in automation read the file name from the anchor `download` attribute (hook `HTMLAnchorElement.prototype.click`) because headless Chrome reports non-ASCII names as `download`.
- Steps:
  1. Type `abc`.
  2. Type `한글` (with the Korean IME, or paste it).
  3. Wait 100 ms.
  4. Press Ctrl+S.
  5. Observe the download file name.
- Expected: File name `abc한글.md`.
- Pass/Fail check: Anchor `download` attribute equals `abc한글.md`.
- Verified in running app: yes - observed pass
- Notes:

### T-330 | Ctrl+S uses a manually set note title rather than the text of the note for the file name
- Area: Export / Ctrl+S
- Kind: functional
- Source: src/commands/commands.ts:70-78, src/state/workspace.ts:495-497
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted. Downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"\\foo"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+S.
  6. Observe the download file name.
- Expected: File name `S.md` (the stored title with titleEdited=true), not `a\foo.md`.
- Pass/Fail check: File name equals `S.md`.
- Verified in running app: yes - observed pass
- Notes:

### T-331 | Ctrl+S joins paragraphs with a blank line, drops empty paragraphs and ends the file with exactly one line feed
- Area: Export / Ctrl+S
- Kind: functional
- Source: src/editor/serialize/toLatex.ts:57-89, src/commands/exportCommands.ts:45-50
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `a`.
  2. Press Enter.
  3. Press Enter.
  4. Type `b`.
  5. Press Ctrl+S.
  6. Open the downloaded file.
- Expected: File `a.md` with content `a\n\nb\n`.
- Pass/Fail check: Content equals `a`, LF, LF, `b`, LF.
- Verified in running app: yes - observed pass
- Notes:

### T-332 | 파일 → 파일로 내보내기 downloads the same Markdown file as Ctrl+S and returns focus to the editor
- Area: Export / menu
- Kind: functional
- Source: src/commands/commands.ts:70-78, src/shell/MenuBar.tsx:54-57
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `hello`.
  2. Click the menu `파일`.
  3. Click the item `파일로 내보내기`.
  4. Open the downloaded file.
  5. Observe `document.activeElement`.
- Expected: File `hello.md` with content `hello\n`; the dropdown is closed; focus is on the `.ProseMirror` div.
- Pass/Fail check: Name, content and focus as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-333 | Holding Ctrl+S down (auto-repeat) downloads only one file
- Area: Export / keymap
- Kind: robustness
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `rep`.
  2. Press and hold Ctrl+S for about 2 seconds so the key auto-repeats (automation: dispatch three keydown events `{key:"s", code:"KeyS", ctrlKey:true}` on window, the 2nd and 3rd with `repeat:true`).
  3. Release the keys.
  4. Count the downloads.
- Expected: Exactly one file `rep.md` is downloaded.
- Pass/Fail check: Download count equals 1.
- Verified in running app: yes - observed pass
- Notes:

### T-334 | Ctrl+S while the tab rename box is open should export with the name being typed, but it uses the old title
- Area: Export / rename
- Kind: suspected bug
- Source: src/commands/commands.ts:70-78, src/shell/TabBar.tsx:26-70
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `one`.
  2. Press F2.
  3. Type `New` (replacing the selected title).
  4. Press Ctrl+S.
  5. Observe the download file name and `document.activeElement`.
- Expected: The file should be named `New.md` (what the user sees in the tab), or the rename should be committed first.
- Pass/Fail check: File name equals `New.md`.
- Verified in running app: yes - observed FAIL: the file was named `one.md` and the rename box stayed open with `New` in it
- Notes: Ctrl+S is handled in the window capture listener before the rename input commits.

### T-335 | Ctrl+S right after deleting all content of a math field names the file after the deleted math
- Area: Export / Ctrl+S
- Kind: suspected bug
- Source: src/commands/exportCommands.ts:12-19, src/commands/commands.ts:76
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `ab`.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Wait 200 ms.
  5. Press Backspace.
  6. Wait 100 ms.
  7. Observe the active tab title.
  8. Press Ctrl+S.
  9. Observe the download file name and content.
- Expected: Name and content should agree: content `ab` + LF, so the name should be `ab.md`.
- Pass/Fail check: File name equals `ab.md`.
- Verified in running app: yes - observed FAIL: the tab title stayed `abx` and the file was named `abx.md` while its content was `ab` + LF
- Notes: The emptied math is only blanked in an undispatched copy of the document; the title still comes from the committed `x`.

### T-336 | Ctrl+S pressed while a backslash command is still being typed should include that command in the file
- Area: Export / Ctrl+S
- Kind: suspected bug
- Source: src/commands/exportCommands.ts:12-19 (no completeFocusedLatex), compare src/state/workspace.ts:568-570
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `ab`.
  2. Press Ctrl+M.
  3. Press the keys \, p, i one at a time (LaTeX command mode shows `\pi` being typed).
  4. Press Ctrl+S.
  5. Open the downloaded file.
  6. Press Escape.
  7. Observe the document JSON.
- Expected: The file should contain `ab$\pi$` + LF, as reload and backup export complete the command.
- Pass/Fail check: File content equals `ab$\pi$\n`.
- Verified in running app: yes - observed FAIL: the file was `ab.md` with content `ab` + LF; after Escape the document did contain `\pi`
- Notes:

### T-337 | Ctrl+Shift+C pressed while a backslash command is still being typed should include that command on the clipboard
- Area: Copy all
- Kind: suspected bug
- Source: src/commands/exportCommands.ts:22-39
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `ab`.
  2. Press Ctrl+M.
  3. Press the keys \, p, i one at a time.
  4. Press Ctrl+Shift+C.
  5. Wait 200 ms.
  6. Read the clipboard.
  7. Press the key x.
  8. Press Escape.
  9. Observe the document JSON.
- Expected: Clipboard should be `ab$\pi$`.
- Pass/Fail check: Clipboard equals that string.
- Verified in running app: yes - observed FAIL: the clipboard was `ab`; the field stayed in command mode, so the following x produced the unknown command `\pix`
- Notes:

### T-338 | Ctrl+S while the open-note dialog is shown closes the dialog and downloads the current note
- Area: Export / dialogs
- Kind: interaction
- Source: src/commands/commands.ts:133-137, src/shell/OpenNoteDialog.tsx:28-35
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted. Downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Type `x`.
  5. Press Ctrl+O.
  6. Press Ctrl+S.
  7. Observe `.open-dialog`, the download and `document.activeElement`.
- Expected: File `x.md` with content `x` + LF; no `.open-dialog`; focus on `.ProseMirror`.
- Pass/Fail check: Download present and `.open-dialog` count 0.
- Verified in running app: yes - observed pass
- Notes:

### T-339 | Ctrl+S while the settings popover is open closes the popover and downloads the current note
- Area: Export / settings
- Kind: interaction
- Source: src/commands/commands.ts:133-137, src/shell/SettingsPopover.tsx:51-64
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `x`.
  2. Click the gear icon (`.bar-right .icon[data-command="app.settings"]`).
  3. Press Ctrl+S.
  4. Observe `.settings` and the download.
- Expected: File `x.md` downloaded; no `.settings` element.
- Pass/Fail check: Download present and `.settings` count 0.
- Verified in running app: yes - observed pass
- Notes:

### T-340 | Ctrl+S typed in the shortcut panel search box neither downloads a file nor opens the browser save dialog
- Area: Export / shortcut panel
- Kind: interaction
- Source: src/commands/keymap.ts:59-63
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `x`.
  2. Press Ctrl+/.
  3. Click the search box `.keys input`.
  4. Press Ctrl+S.
  5. Wait 1 s.
  6. Observe downloads and `document.activeElement`.
- Expected: No download; no browser "Save page as" dialog; focus stays in the search box.
- Pass/Fail check: No download event within 1 s; active element is the `.keys input`.
- Verified in running app: yes - observed pass
- Notes: Absence of the browser save dialog needs real Chrome to confirm.

### T-341 | Ctrl+Alt+S does not export the note
- Area: Export / keymap
- Kind: edge case
- Source: src/commands/keymap.ts:33-47
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `x`.
  2. Press Ctrl+Alt+S.
  3. Wait 1 s.
  4. Observe downloads.
- Expected: No download.
- Pass/Fail check: No download event within 1 s.
- Verified in running app: yes - observed pass
- Notes:

### T-342 | In real Chrome Ctrl+S never opens the browser Save page as dialog, only the app download
- Area: Export / browser
- Kind: manual-only
- Source: src/commands/keymap.ts:64
- Preconditions: Real Chrome window at http://localhost:5182/ after `localStorage.clear()` and reload; editor focused.
- Steps:
  1. Type `abc`.
  2. Press Ctrl+S.
  3. Observe the screen and the Chrome downloads bubble.
- Expected: Only `abc.md` appears in downloads; no Save page as dialog.
- Pass/Fail check: No browser dialog visible.
- Verified in running app: no
- Notes:

### T-343 | In real Chrome a Korean title produces a download saved with the Korean file name
- Area: Export / browser
- Kind: manual-only
- Source: src/commands/exportCommands.ts:53-62
- Preconditions: Real Chrome at http://localhost:5182/ after `localStorage.clear()` and reload; Korean IME available.
- Steps:
  1. Switch the IME to Korean.
  2. Type 한글노트.
  3. Switch the IME to English.
  4. Press Ctrl+S.
  5. Open the downloads list (Ctrl+J).
- Expected: The downloaded file is named `한글노트.md`.
- Pass/Fail check: File name shown in Chrome downloads equals `한글노트.md`.
- Verified in running app: no
- Notes:

### T-344 | Clicking the copy icon while editing math copies the whole note including the uncommitted math and keeps focus in the math
- Area: Copy all / icon
- Kind: interaction
- Source: src/shell/MenuBar.tsx:13-29, src/commands/exportCommands.ts:22-39
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `ab`.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Click the icon `.bar-center .icon[data-command="edit.copyLatex"]`.
  5. Wait 200 ms.
  6. Read the clipboard and observe the mode cell and `document.activeElement`.
- Expected: Clipboard `ab$x^2$`; mode cell `수식 모드 · 전체를 LaTeX로 복사했습니다`; active element MATH-FIELD.
- Pass/Fail check: All three as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-345 | 편집 → 전체를 LaTeX로 복사 copies the whole note and closes the menu
- Area: Copy all / menu
- Kind: functional
- Source: src/commands/commands.ts:84-92
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `q`.
  2. Click the menu `편집`.
  3. Click `전체를 LaTeX로 복사`.
  4. Wait 200 ms.
  5. Read the clipboard and observe `.dd`.
- Expected: Clipboard `q`; notice 전체를 LaTeX로 복사했습니다; no dropdown.
- Pass/Fail check: Clipboard equals `q` and `.dd` count 0.
- Verified in running app: yes - observed pass
- Notes:

### T-346 | Ctrl+Shift+C pressed in the tab rename box copies the note and keeps the rename box focused
- Area: Copy all / rename
- Kind: interaction
- Source: src/commands/keymap.ts:53-68, src/shell/TabBar.tsx:26-70
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `abc`.
  2. Wait 600 ms.
  3. Press F2.
  4. Press Ctrl+Shift+C.
  5. Wait 200 ms.
  6. Read the clipboard and observe `document.activeElement`.
- Expected: Clipboard `abc`; the rename input is still focused and open.
- Pass/Fail check: Active element is `input.tab-rename`.
- Verified in running app: yes - observed pass
- Notes:

### T-347 | Ctrl+Shift+C in the shortcut panel search box does nothing and leaves the clipboard unchanged
- Area: Copy all / shortcut panel
- Kind: interaction
- Source: src/commands/keymap.ts:59-63
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `x`.
  2. Write `BEFORE` to the clipboard (`navigator.clipboard.writeText("BEFORE")`).
  3. Press Ctrl+/.
  4. Click `.keys input`.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard and the mode cell.
- Expected: Clipboard still `BEFORE`; mode cell `문장 모드` (no notice); focus in the search box; no DevTools inspector opens.
- Pass/Fail check: Clipboard equals `BEFORE`.
- Verified in running app: yes - observed pass
- Notes:

### T-348 | Copy-all output pasted into Obsidian renders inline and display math
- Area: Copy all / external apps
- Kind: manual-only
- Source: README.md, src/editor/serialize/toLatex.ts
- Preconditions: Real Chrome at http://localhost:5182/ after `localStorage.clear()`; Obsidian open with an empty note.
- Steps:
  1. Type `원의 방정식은 `.
  2. Press Ctrl+M.
  3. Type `x^2` then ArrowRight, `+y^2` then ArrowRight, `=r^2`.
  4. Press Escape.
  5. Press Enter.
  6. Press Ctrl+Shift+M.
  7. Type `a=b`.
  8. Press Escape.
  9. Press Ctrl+Shift+C.
  10. Switch to Obsidian.
  11. Press Ctrl+V.
  12. Switch Obsidian to reading view.
- Expected: The equation appears rendered inline after the Korean text and `a=b` renders as display math.
- Pass/Fail check: No raw `$` signs are visible in reading view.
- Verified in running app: no
- Notes:

### T-349 | Copy-all output pasted into Notion keeps the LaTeX text intact
- Area: Copy all / external apps
- Kind: manual-only
- Source: src/commands/exportCommands.ts:22-39
- Preconditions: Real Chrome at http://localhost:5182/ after `localStorage.clear()`; Notion page open.
- Steps:
  1. Press Ctrl+M.
  2. Type `sqrt` then `x`.
  3. Press Escape.
  4. Press Ctrl+Shift+C.
  5. Switch to Notion.
  6. Click an empty block.
  7. Press Ctrl+V.
- Expected: The pasted text is `$\sqrt{x}$` (Notion may convert it to an inline equation); no characters are lost.
- Pass/Fail check: Pasted text or equation source equals `\sqrt{x}`.
- Verified in running app: no
- Notes:

### T-350 | In real Chrome Ctrl+Shift+C copies the note and does not open the DevTools element picker
- Area: Copy all / browser
- Kind: manual-only
- Source: src/commands/keymap.ts:41, src/commands/keymap.ts:64
- Preconditions: Real Chrome at http://localhost:5182/, DevTools closed.
- Steps:
  1. Type `abc`.
  2. Press Ctrl+Shift+C.
  3. Observe the screen.
  4. Paste into any text field outside the app.
- Expected: DevTools does not open; the paste shows `abc`.
- Pass/Fail check: No DevTools window appears.
- Verified in running app: no
- Notes:

### T-351 | Alt+N opens a new 제목 없음 tab immediately to the right of the current tab, not at the end
- Area: Tabs / new note
- Kind: functional
- Source: src/state/workspace.ts:388-399, src/commands/keymap.ts:35
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `first`.
  2. Press Alt+N.
  3. Type `second`.
  4. Click the first tab.
  5. Press Alt+N.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Tabs `first`, `제목 없음` (active), `second`.
- Pass/Fail check: Second tab has class `on` and title `제목 없음`; third tab is `second`.
- Verified in running app: yes - observed pass
- Notes:

### T-352 | After Alt+N the new tab is active, the editor is empty and focused, and the status bar shows 줄 1, 열 1 and 0자
- Area: Tabs / new note
- Kind: functional
- Source: src/state/workspace.ts:393-399, src/editor/noteSwitch.ts:111-135
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `first`.
  2. Press Alt+N.
  3. Observe `document.activeElement`, the document JSON and the status bar.
- Expected: Active element `.ProseMirror`; document is one empty paragraph; position `줄 1, 열 1`; chars `0자`; mode `문장 모드`.
- Pass/Fail check: All values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-353 | Clicking the plus button in the tab bar opens a new empty tab and keeps keyboard focus in the editor
- Area: Tabs / new note
- Kind: functional
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `.tab-new`.
  2. Wait 100 ms.
  3. Observe the `.tab` elements in order (titles, and which has class `on`).
  4. Observe `document.activeElement`.
- Expected: Two tabs, both `제목 없음`, the second active; focus on `.ProseMirror`.
- Pass/Fail check: `.tab` count 2, `.tab.on` is the second; active element `.ProseMirror`.
- Verified in running app: yes - observed pass
- Notes:

### T-354 | Leaving an empty untitled note for a new note keeps its tab open but does not store it
- Area: Tabs / persistence
- Kind: edge case
- Source: src/state/workspace.ts:363-368, src/state/notes.ts:58-59
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `first`.
  2. Press Alt+N.
  3. Press Alt+N again.
  4. Type `second`.
  5. Wait 700 ms.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
  7. List localStorage keys.
- Expected: Tabs `first`, `제목 없음`, `second` (active); storage holds the session and exactly two note keys (first and second).
- Pass/Fail check: Number of `simplelatex:note:` keys equals 2.
- Verified in running app: yes - observed pass
- Notes:

### T-355 | Holding Alt+N down creates only one new note
- Area: Tabs / keymap
- Kind: robustness
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `r`.
  2. Hold Alt+N for about 2 seconds so the key auto-repeats (automation: dispatch three keydown events `{key:"n", code:"KeyN", altKey:true}`, the 2nd and 3rd with `repeat:true`).
  3. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Exactly two tabs: `r` and `제목 없음` (active).
- Pass/Fail check: `.tab` count equals 2.
- Verified in running app: yes - observed pass
- Notes:

### T-356 | Alt+N works when the Korean IME turns the key into a Hangul jamo because the physical key code is used
- Area: Tabs / keymap
- Kind: functional
- Source: src/editor/keys.ts, src/commands/keymap.ts:35
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Dispatch on `document.activeElement` a keydown `{key:"ㅜ", code:"KeyN", altKey:true, bubbles:true, cancelable:true}` (what Alt+N sends with the Korean IME on).
  2. Wait 100 ms.
  3. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Two tabs; the new `제목 없음` tab is active.
- Pass/Fail check: `.tab` count equals 2.
- Verified in running app: yes - observed pass
- Notes:

### T-357 | With the real Korean IME active Alt+N creates a new note
- Area: Tabs / keymap
- Kind: manual-only
- Source: src/editor/keys.ts, src/commands/keymap.ts:35
- Preconditions: Real Chrome at http://localhost:5182/ after `localStorage.clear()` and reload; Windows Korean IME installed.
- Steps:
  1. Type `abc`.
  2. Press the 한/영 key to switch to Korean input.
  3. Press Alt+N.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: A new active `제목 없음` tab appears to the right; no jamo is inserted into the note.
- Pass/Fail check: Two tabs; first note text is still `abc`.
- Verified in running app: no
- Notes:

### T-358 | Alt+Shift+N does not create a new note
- Area: Tabs / keymap
- Kind: edge case
- Source: src/commands/keymap.ts:35
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `x`.
  2. Press Alt+Shift+N.
  3. Wait 100 ms.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Still one tab `x`.
- Pass/Fail check: `.tab` count equals 1.
- Verified in running app: yes - observed pass
- Notes:

### T-359 | Each tab keeps its own content when switching between tabs by clicking
- Area: Tabs / switching
- Kind: functional
- Source: src/editor/noteSwitch.ts:111-135
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `AAA`.
  2. Press Alt+N.
  3. Type `BBB`.
  4. Click the first tab.
  5. Observe the document JSON.
  6. Click the second tab.
  7. Observe the document JSON.
- Expected: First tab shows `AAA`, second shows `BBB`; focus is on `.ProseMirror` after each click.
- Pass/Fail check: Paragraph texts match.
- Verified in running app: yes - observed pass
- Notes:

### T-360 | Undo history is kept per tab, so Ctrl+Z after switching back undoes only that tab's typing
- Area: Tabs / undo
- Kind: functional
- Source: src/editor/noteSwitch.ts:99-135
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `AAA`.
  2. Press Alt+N.
  3. Type `BBB`.
  4. Click the first tab.
  5. Type `x`.
  6. Press Ctrl+Z.
  7. Press Ctrl+Z.
  8. Observe the document JSON.
  9. Click the second tab.
  10. Observe the document JSON.
- Expected: First tab is empty after the two undos (x then AAA undone); second tab still `BBB`.
- Pass/Fail check: JSON of tab 1 is one empty paragraph; tab 2 paragraph text `BBB`.
- Verified in running app: yes - observed pass
- Notes:

### T-361 | Ctrl+Z in a brand-new tab does not undo anything from the previous tab
- Area: Tabs / undo
- Kind: edge case
- Source: src/editor/noteSwitch.ts:121-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A`.
  2. Press Alt+N.
  3. Press Ctrl+Z.
  4. Press Ctrl+Z.
  5. Observe the document JSON.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Current document stays one empty paragraph; tabs `A`, `제목 없음` (active).
- Pass/Fail check: First tab title remains `A`.
- Verified in running app: yes - observed pass
- Notes:

### T-362 | Clicking the already active tab keeps typing in the editor at the caret
- Area: Tabs / switching
- Kind: interaction
- Source: src/state/workspace.ts:378-383, src/shell/TabBar.tsx:18-23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `abc`.
  2. Click the active tab.
  3. Wait 100 ms.
  4. Type `d`.
  5. Observe the document JSON.
- Expected: Paragraph text `abcd`; focus stayed on `.ProseMirror`.
- Pass/Fail check: Text equals `abcd`.
- Verified in running app: yes - observed pass
- Notes:

### T-363 | Switching tabs while a non-empty inline math is being edited commits the math in the left tab
- Area: Tabs / math
- Kind: interaction
- Source: src/state/workspace.ts:359-368
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A`.
  2. Press Alt+N.
  3. Type `B`.
  4. Press Ctrl+M.
  5. Press the key q.
  6. Click the first tab.
  7. Click the second tab.
  8. Observe the document JSON and `document.activeElement`.
- Expected: Paragraph `B` followed by `mathInline` with latex `q`; focus on `.ProseMirror` (not inside the math).
- Pass/Fail check: JSON equals `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"B"},{"type":"mathInline","attrs":{"latex":"q"}}]}]}`.
- Verified in running app: yes - observed pass
- Notes:

### T-364 | Switching tabs while an empty inline math has focus deletes the empty math
- Area: Tabs / math
- Kind: edge case
- Source: src/state/workspace.ts:363-368
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A`.
  2. Press Alt+N.
  3. Type `B`.
  4. Press Ctrl+M.
  5. Click the first tab.
  6. Click the second tab.
  7. Observe the document JSON.
- Expected: Second note contains only the text `B`, no math node.
- Pass/Fail check: No `mathInline` in the JSON.
- Verified in running app: yes - observed pass
- Notes:

### T-365 | Switching tabs while a backslash command is being typed completes the command into the math
- Area: Tabs / math
- Kind: edge case
- Source: src/state/workspace.ts:363-368, src/editor/nodes/mathNodeView.ts
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A`.
  2. Press Alt+N.
  3. Type `B`.
  4. Press Ctrl+M.
  5. Press the keys \, p, i one at a time.
  6. Click the first tab.
  7. Click the second tab.
  8. Observe the document JSON.
- Expected: Paragraph `B` then `mathInline` with latex `\pi`.
- Pass/Fail check: The math latex equals `\pi`.
- Verified in running app: yes - observed pass
- Notes:

### T-366 | Closing the active tab in the middle selects the tab to its right
- Area: Tabs / close
- Kind: functional
- Source: src/state/workspace.ts:417-442
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A1`.
  2. Press Alt+N.
  3. Type `B2`.
  4. Press Alt+N.
  5. Type `C3`.
  6. Click the second tab (`B2`).
  7. Click the `.tab-close` (✕) of the active tab.
  8. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Tabs `A1`, `C3` with `C3` active.
- Pass/Fail check: Titles and active class as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-367 | Closing the active tab when it is the rightmost selects the tab to its left
- Area: Tabs / close
- Kind: functional
- Source: src/state/workspace.ts:417-436
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A1`.
  2. Press Alt+N.
  3. Type `C3`.
  4. Click the ✕ of the active (rightmost) tab.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: One tab `A1`, active.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: Verified as part of a longer close sequence.

### T-368 | Closing the only tab opens a fresh 제목 없음 note while the closed note stays in storage and in the open-note list
- Area: Tabs / close
- Kind: functional
- Source: src/state/workspace.ts:425-431, src/state/workspace.ts:438-442
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A1`.
  2. Wait 700 ms.
  3. Click the ✕ of the only tab.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
  5. Press Ctrl+O.
  6. Observe the `.open-item` titles.
- Expected: One tab `제목 없음` (new id); the dialog lists `A1`.
- Pass/Fail check: Tab title and list as stated; `simplelatex:note:<A1 id>` still exists.
- Verified in running app: yes - observed pass
- Notes: Verified at the end of a longer close sequence in which A1, B2 and C3 all stayed listed.

### T-369 | Closing an inactive tab removes only that tab and keeps the current note, caret and focus
- Area: Tabs / close
- Kind: functional
- Source: src/state/workspace.ts:438-442, src/shell/TabBar.tsx:106-114
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A1`.
  2. Press Alt+N.
  3. Type `B2`.
  4. Hover over the first tab.
  5. Click the ✕ of the first tab.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
  7. Observe the document JSON and `document.activeElement`.
- Expected: One tab `B2`, active; document `B2`; focus on `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-370 | Closing the tab of an empty untitled note deletes that note completely
- Area: Tabs / close
- Kind: edge case
- Source: src/state/workspace.ts:401-415
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A1`.
  2. Press Alt+N.
  3. Note the active id (`window.__simplelatex.notes.activeId()`).
  4. Click the ✕ of the active (empty) tab.
  5. Wait 700 ms.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
  7. Check `window.__simplelatex.notes.list()` and localStorage for the noted id.
- Expected: One tab `A1`; the empty note id appears neither in the list nor in storage.
- Pass/Fail check: No key contains the noted id.
- Verified in running app: yes - observed pass
- Notes:

### T-371 | Closing the active tab while its inline math is being edited commits the math before the note is closed
- Area: Tabs / close
- Kind: interaction
- Source: src/state/workspace.ts:438-442, src/state/workspace.ts:363-368
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `one`.
  2. Press Alt+N.
  3. Type `two`.
  4. Press Ctrl+M.
  5. Press the key z.
  6. Click the ✕ of the active tab.
  7. Wait 200 ms.
  8. Observe the `.tab` elements in order (titles, and which has class `on`).
  9. Read `window.__simplelatex.notes.list().map(n => n.title)`.
- Expected: Tabs: `one` only; the list contains `twoz` and `one`.
- Pass/Fail check: List includes `twoz`.
- Verified in running app: yes - observed pass
- Notes:

### T-372 | Each tab restores its own scroll position when switching back to it
- Area: Tabs / scroll
- Kind: functional
- Source: src/editor/noteSwitch.ts:115-132
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type 60 short lines, pressing Enter after each.
  2. Scroll the editor (`#editor`) so its scrollTop is 500.
  3. Press Alt+N.
  4. Click the first tab.
  5. Wait 200 ms.
  6. Read `#editor.scrollTop`.
- Expected: scrollTop is 500 again.
- Pass/Fail check: scrollTop equals the value before switching.
- Verified in running app: yes - observed pass
- Notes:

### T-373 | When the tab bar overflows the active tab is scrolled into view
- Area: Tabs / layout
- Kind: functional
- Source: src/shell/TabBar.tsx:77-80
- Preconditions: Browser window 600x500 at http://localhost:5182/ after `localStorage.clear()` and reload.
- Steps:
  1. Repeat 8 times: type `n<i>` (n0, n1, …) then press Alt+N.
  2. Wait 200 ms.
  3. Read `.tabs` scrollLeft, scrollWidth, clientWidth and the bounding box of `.tab.on`.
- Expected: scrollWidth > clientWidth, scrollLeft > 0, and the active tab lies within the visible strip (its right edge ≤ 600).
- Pass/Fail check: Observed values satisfy the inequalities.
- Verified in running app: yes - observed pass
- Notes: Observed scrollLeft 783, scrollWidth 1423, clientWidth 600, active tab 450–600.

### T-374 | A tab shows the full note title as its tooltip
- Area: Tabs / layout
- Kind: functional
- Source: src/shell/TabBar.tsx:91-96
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `hello world`.
  2. Hover over the active tab.
  3. Read the `title` attribute of `.tab.on`.
- Expected: Tooltip `hello world`.
- Pass/Fail check: `title` attribute equals the `.tab-title` text.
- Verified in running app: yes - observed pass
- Notes:

### T-375 | Opening the app in two browser tabs lets the later save of one tab overwrite the other tab's edits
- Area: Persistence / multi-tab
- Kind: robustness
- Source: src/state/workspace.ts:250-261, README.md (Known limitations)
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `first`.
  2. Wait 700 ms.
  3. Open a second browser tab at http://localhost:5182/.
  4. In browser tab 1, click the end of the text and type `X`.
  5. Wait 700 ms.
  6. In browser tab 2, click the end of the text and type `Y`.
  7. Wait 700 ms.
  8. Reload browser tab 1.
  9. Observe the document JSON.
- Expected: Documented limitation: the note contains `firstY`; the `X` from tab 1 is lost.
- Pass/Fail check: Paragraph text after reload.
- Verified in running app: yes - observed pass
- Notes: Behaviour matches README "Known limitations"; listed so the limitation stays visible.

### T-376 | The auto title is taken from the first non-empty paragraph with whitespace collapsed and trimmed
- Area: Notes / auto title
- Kind: functional
- Source: src/state/notes.ts:31-47
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Enter.
  2. Press Enter.
  3. Type `   hello    world  `.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Active tab title `hello world`.
- Pass/Fail check: `.tab.on .tab-title` text equals `hello world`.
- Verified in running app: yes - observed pass
- Notes:

### T-377 | The auto title is cut to 40 characters
- Area: Notes / auto title
- Kind: edge case
- Source: src/state/notes.ts:17, src/state/notes.ts:41-47
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `abcdefghij` four times, then `XYZ`.
  2. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Title `abcdefghijabcdefghijabcdefghijabcdefghij` (40 characters, no `XYZ`).
- Pass/Fail check: Title length 40.
- Verified in running app: yes - observed pass
- Notes:

### T-378 | The auto title returns to 제목 없음 when all text is deleted
- Area: Notes / auto title
- Kind: edge case
- Source: src/state/notes.ts:46
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `hello`.
  2. Press Ctrl+A.
  3. Press Backspace.
  4. Wait 50 ms.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Title `제목 없음`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-379 | The auto title shows inline math as its normalised LaTeX source
- Area: Notes / auto title
- Kind: functional
- Source: src/state/notes.ts:21-29
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, /, b one at a time.
  3. Press Escape.
  4. Wait 100 ms.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Title `\frac{a}{b}`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-380 | The auto title of a note that starts with single-line block math is the formula
- Area: Notes / auto title
- Kind: functional
- Source: src/state/notes.ts:24-25
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+Shift+M.
  2. Type `E=mc^2` (Shift+6 for ^).
  3. Press Escape.
  4. Wait 150 ms.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Title `E=mc^2`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-381 | The auto title of aligned block math should be readable, but it shows raw aligned markup cut mid-word
- Area: Notes / auto title
- Kind: suspected bug
- Source: src/state/notes.ts:21-47, src/editor/serialize/aligned.ts:261-266
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+Shift+M.
  2. Type `a=b`.
  3. Press Enter.
  4. Type `=c`.
  5. Press Escape.
  6. Wait 100 ms.
  7. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: A readable title such as `a=b` (or `a=b=c`).
- Pass/Fail check: Title does not contain `\begin{aligned}`.
- Verified in running app: yes - observed FAIL: the title was `\begin{aligned} a &=b \\ &=c \end{aligne` (40-character cut)
- Notes: The same string is used for the file name of Ctrl+S, giving a name with underscores and a cut-off `aligne`.

### T-382 | Typing after a manual rename does not change the title any more
- Area: Notes / auto title
- Kind: functional
- Source: src/state/workspace.ts:279-291, src/state/workspace.ts:519-525
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Type `My Name`.
  4. Press Enter.
  5. Type `more`.
  6. Wait 600 ms.
  7. Observe the `.tab` elements in order (titles, and which has class `on`).
  8. Read the stored note JSON.
- Expected: Title stays `My Name`; stored `titleEdited` is true.
- Pass/Fail check: Tab title and stored flag as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-383 | F2 replaces the active tab title with a text box holding the title fully selected with the caret at the start
- Area: Tabs / rename
- Kind: functional
- Source: src/shell/TabBar.tsx:26-36, src/commands/keymap.ts:36
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Observe `document.activeElement`, its value, selectionStart, selectionEnd and selectionDirection.
- Expected: `input.tab-rename` with value `body`, selection 0–4, direction `backward`.
- Pass/Fail check: Values as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-384 | Enter in the rename box commits the name with inner whitespace collapsed and ends trimmed, then returns focus to the editor
- Area: Tabs / rename
- Kind: functional
- Source: src/state/workspace.ts:510-528, src/shell/TabBar.tsx:51-56
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Type `  My   Name ` (replacing the selection).
  4. Press Enter.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
  6. Observe `document.activeElement`.
- Expected: Title `My Name`; focus on `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-385 | Clearing the rename box and pressing Enter returns the tab to the automatic title
- Area: Tabs / rename
- Kind: edge case
- Source: src/state/workspace.ts:519-521
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Type `My Name`.
  4. Press Enter.
  5. Type `more`.
  6. Press F2.
  7. Press Backspace.
  8. Press Enter.
  9. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Title `bodymore` (auto title of the current text).
- Pass/Fail check: As stated; stored titleEdited becomes false.
- Verified in running app: yes - observed pass
- Notes:

### T-386 | Escape in the rename box cancels the rename and keeps the old title
- Area: Tabs / rename
- Kind: functional
- Source: src/shell/TabBar.tsx:56-59
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Type `zzz`.
  4. Press Escape.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
  6. Observe `document.activeElement`.
- Expected: Title `body`; focus on `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-387 | Clicking into the note while the rename box is open commits the typed name
- Area: Tabs / rename
- Kind: interaction
- Source: src/shell/TabBar.tsx:61-65
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Type `blurred`.
  4. Click the paragraph text in the editor.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Title `blurred`; focus on `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-388 | Pressing Enter on an unchanged name does not mark the title as manually edited
- Area: Tabs / rename
- Kind: edge case
- Source: src/state/workspace.ts:514-518
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Wait 600 ms.
  3. Press F2.
  4. Press Enter.
  5. Type `X`.
  6. Wait 600 ms.
  7. Observe the `.tab` elements in order (titles, and which has class `on`).
  8. Read the stored note JSON.
- Expected: Title follows the text: `bodyX`; stored titleEdited false.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-389 | Double-clicking an inactive tab activates it and opens its rename box
- Area: Tabs / rename
- Kind: interaction
- Source: src/shell/TabBar.tsx:97-103
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `one`.
  2. Press Alt+N.
  3. Type `two`.
  4. Double-click the first tab.
  5. Wait 100 ms.
  6. Observe `.tab.on`, `.tab-rename` count and `document.activeElement`.
- Expected: First tab active and in rename mode (`input.tab-rename` with value `one` focused).
- Pass/Fail check: One `.tab-rename` inside the first tab.
- Verified in running app: yes - observed pass
- Notes:

### T-390 | 파일 → 이름 바꾸기 opens the rename box of the active tab
- Area: Tabs / rename
- Kind: functional
- Source: src/commands/commands.ts:69
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `x`.
  2. Click the menu `파일`.
  3. Click `이름 바꾸기`.
  4. Wait 150 ms.
  5. Observe `document.activeElement`.
- Expected: `input.tab-rename` is focused with value `x`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-391 | F2 pressed inside a math field commits the math and opens the rename box
- Area: Tabs / rename
- Kind: interaction
- Source: src/commands/keymap.ts:36, src/shell/TabBar.tsx:26-36
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the key k.
  3. Press F2.
  4. Wait 150 ms.
  5. Observe `document.activeElement` and the document JSON.
  6. Press Escape.
  7. Observe `document.activeElement`.
- Expected: Rename input focused; JSON has `mathInline` latex `k`; after Escape focus goes to `.ProseMirror` text.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-392 | Alt+N while the rename box is open commits the typed name and opens a new note
- Area: Tabs / rename
- Kind: interaction
- Source: src/shell/TabBar.tsx:61-65, src/commands/keymap.ts:53-68
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `one`.
  2. Press F2.
  3. Type `R`.
  4. Press Alt+N.
  5. Wait 200 ms.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
  7. Count `.tab-rename`.
- Expected: Tabs `R`, `제목 없음` (active); no rename box; focus on `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-393 | Ctrl+O while renaming keeps the rename box focused, and Escape closes the dialog without cancelling the rename
- Area: Tabs / rename
- Kind: interaction
- Source: src/shell/OpenNoteDialog.tsx:19-25
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `a`.
  2. Press F2.
  3. Type `zz`.
  4. Press Ctrl+O.
  5. Wait 100 ms.
  6. Observe `.open-dialog` and `document.activeElement`.
  7. Press Escape.
  8. Observe `.open-dialog`, `document.activeElement` and the rename box value.
- Expected: Dialog opens with focus still in `input.tab-rename`; after Escape the dialog is gone and the box still holds `zz`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-394 | F2 while the settings popover is open closes the popover and opens the rename box
- Area: Tabs / rename
- Kind: interaction
- Source: src/commands/commands.ts:133-137
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `a`.
  2. Click the gear icon.
  3. Press F2.
  4. Wait 100 ms.
  5. Observe `.settings` and `document.activeElement`.
- Expected: No `.settings`; `input.tab-rename` focused.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-395 | An empty note that has been renamed is kept and is listed in the open-note dialog
- Area: Tabs / rename
- Kind: edge case
- Source: src/state/notes.ts:58-59, src/state/workspace.ts:444-450
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press F2.
  2. Type `Named`.
  3. Press Enter.
  4. Press Alt+N.
  5. Press Ctrl+O.
  6. Observe the `.open-item` entries.
- Expected: One entry: title `Named`, time `오늘 HH:MM`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-396 | Enter pressed to confirm a Hangul syllable in the rename box does not commit the rename early
- Area: Tabs / rename
- Kind: manual-only
- Source: src/shell/TabBar.tsx:51-53
- Preconditions: Real Chrome at http://localhost:5182/ after `localStorage.clear()` and reload; Korean IME on.
- Steps:
  1. Type `abc` in English.
  2. Press F2.
  3. Switch to Korean input.
  4. Type 가나 so that 나 is still being composed (underlined).
  5. Press Enter once.
  6. Observe the rename box.
  7. Press Enter again.
- Expected: The first Enter only finishes composition and the box stays open with `가나`; the second Enter commits the title `가나`.
- Pass/Fail check: Title equals `가나`, not `가` or a split syllable.
- Verified in running app: no
- Notes:

### T-397 | 파일 → 노트 삭제 asks for confirmation quoting the note title
- Area: Notes / delete
- Kind: functional
- Source: src/state/workspace.ts:476-484
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `doomed`.
  2. Wait 600 ms.
  3. Click the menu `파일`.
  4. Click `노트 삭제`.
  5. Read the confirm dialog text.
- Expected: Text `"doomed" 노트를 영구 삭제할까요? 되돌릴 수 없습니다.`
- Pass/Fail check: Exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-398 | Cancelling the delete confirmation keeps the note and returns focus to the editor
- Area: Notes / delete
- Kind: functional
- Source: src/state/workspace.ts:481-484
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `doomed`.
  2. Wait 600 ms.
  3. Click `파일` → `노트 삭제`.
  4. Click Cancel in the confirm dialog.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
  6. Observe `document.activeElement`.
- Expected: Tab `doomed` still active; focus on `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-399 | Confirming delete of the only note removes it from storage and opens a new empty note
- Area: Notes / delete
- Kind: functional
- Source: src/state/workspace.ts:476-493
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `doomed`.
  2. Wait 600 ms.
  3. Click `파일` → `노트 삭제`.
  4. Click OK.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
  6. List localStorage keys.
- Expected: One tab `제목 없음`; storage contains only `simplelatex:session`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-400 | Deleting a note while its math is being edited removes the note and selects the neighbouring tab
- Area: Notes / delete
- Kind: interaction
- Source: src/state/workspace.ts:476-493
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `keep`.
  2. Press Alt+N.
  3. Type `gone`.
  4. Press Ctrl+M.
  5. Press the key x.
  6. Click `파일` → `노트 삭제`.
  7. Click OK.
  8. Wait 800 ms.
  9. Observe the `.tab` elements in order (titles, and which has class `on`).
  10. Read `window.__simplelatex.notes.list()` titles and the number of localStorage keys.
- Expected: Tabs `keep` (active); list `["keep"]`; two storage keys (session and keep).
- Pass/Fail check: As stated; nothing named `gonex` is re-saved afterwards.
- Verified in running app: yes - observed pass
- Notes:

### T-401 | Deleting a note also removes its :broken backup copy
- Area: Notes / delete
- Kind: functional
- Source: src/state/workspace.ts:487-488, src/state/notes.ts:208-211
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]}]}}`.
  3. Set localStorage key `simplelatex:note:aaa:broken` to `orig`.
  4. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  5. Reload the page and wait 300 ms.
  6. Click `파일` → `노트 삭제`.
  7. Click OK.
  8. Wait 200 ms.
  9. List localStorage keys.
- Expected: Only `simplelatex:session` remains.
- Pass/Fail check: Neither `simplelatex:note:aaa` nor `simplelatex:note:aaa:broken` exists.
- Verified in running app: yes - observed pass
- Notes:

### T-402 | Ctrl+O lists saved notes newest first with today's times as 오늘 HH:MM and older dates as M월 D일
- Area: Open-note dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:13-89, src/state/notes.ts:69-76
- Preconditions: Browser at http://localhost:5182/ on 2026-12-05 local time.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Wait 100 ms.
  8. Read each `.open-item` class, `.open-title` and `.open-time`.
- Expected: Order Beta (`오늘 HH:MM`, class `open-item sel`), Alpha (`12월 2일`), Gamma (`1월 15일`).
- Pass/Fail check: Order, selection and time texts as stated.
- Verified in running app: yes - observed pass
- Notes: Alpha 1764633600000 is 2025-12-02 00:00 UTC and Gamma 1768435500000 is 2026-01-15 00:05 UTC; in time zones west of UTC both dates show one day earlier. Verified with the browser in UTC.

### T-403 | The open-note dialog does not list an empty untitled note
- Area: Open-note dialog
- Kind: edge case
- Source: src/state/workspace.ts:444-450
- Preconditions: Same seeded state with three notes (Alpha, Beta, Gamma) and a new empty note in the only tab.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Count `.open-item`.
- Expected: Exactly three items; no `제목 없음` entry.
- Pass/Fail check: Count equals 3.
- Verified in running app: yes - observed pass
- Notes:

### T-404 | ArrowUp on the first item of the open-note dialog keeps the first item selected
- Area: Open-note dialog
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:37-38
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Press ArrowUp.
  8. Read `.open-item.sel .open-title`.
- Expected: `Beta`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-405 | ArrowDown past the last item of the open-note dialog keeps the last item selected
- Area: Open-note dialog
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:37
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Press ArrowDown four times.
  8. Read `.open-item.sel .open-title`.
- Expected: `Gamma`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-406 | Letters typed while the open-note dialog is shown do not reach the note behind it
- Area: Open-note dialog
- Kind: robustness
- Source: src/shell/OpenNoteDialog.tsx:43-47
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Press the keys z, z.
  8. Observe the document JSON and `.open-dialog`.
- Expected: The current note stays one empty paragraph; dialog still open.
- Pass/Fail check: JSON unchanged.
- Verified in running app: yes - observed pass
- Notes:

### T-407 | Backspace, Delete, Tab, Ctrl+V and Ctrl+X pressed while the open-note dialog is shown do not change the note
- Area: Open-note dialog
- Kind: robustness
- Source: src/shell/OpenNoteDialog.tsx:26-48
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press End.
  6. Press Ctrl+O.
  7. Press Backspace.
  8. Press Delete.
  9. Press Tab.
  10. Press Ctrl+V.
  11. Press Ctrl+X.
  12. Observe the document JSON, `.open-dialog` and `document.activeElement`.
- Expected: Text still `abc`; dialog still open; focus still `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-408 | Enter in the open-note dialog opens the selected note in a new tab to the right of the current tab
- Area: Open-note dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:39-41, src/state/workspace.ts:463-474
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Press ArrowDown twice.
  8. Press Enter.
  9. Wait 100 ms.
  10. Observe the `.tab` elements in order (titles, and which has class `on`).
  11. Observe the document JSON, `.open-dialog` and focus.
- Expected: Tabs `제목 없음`, `Gamma` (active); document `gamma text`; no dialog; focus `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-409 | Clicking an item in the open-note dialog opens that note
- Area: Open-note dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:73-85
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Click the item `Beta`.
  8. Wait 100 ms.
  9. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: A new active tab `Beta` right of `제목 없음`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-410 | Choosing a note that is already open switches to its tab instead of opening a duplicate
- Area: Open-note dialog
- Kind: functional
- Source: src/state/workspace.ts:463-470
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":true,"updatedAt":6,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  4. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa","bbb"],"activeTabId":"aaa"}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Press Enter (selects `B`, the newest).
  8. Wait 150 ms.
  9. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Still two tabs `A`, `B`; `B` active; no dialog.
- Pass/Fail check: `.tab` count 2.
- Verified in running app: yes - observed pass
- Notes:

### T-411 | Ctrl+O pressed while the open-note dialog is shown closes it
- Area: Open-note dialog
- Kind: functional
- Source: src/commands/commands.ts:68
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Wait 100 ms.
  8. Press Ctrl+O.
  9. Count `.open-dialog`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-412 | Escape closes the open-note dialog and leaves focus in the editor
- Area: Open-note dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:20-25, src/shell/OpenNoteDialog.tsx:42
- Preconditions: Browser at http://localhost:5182/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Press Escape.
  8. Count `.open-dialog` and observe `document.activeElement`.
- Expected: 0 dialogs; focus `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-413 | Clicking outside the open-note dialog closes it
- Area: Open-note dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:49-51
- Preconditions: Browser at http://localhost:5182/ (window 1280x800).
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Click the editor at (600, 500).
  8. Wait 100 ms.
  9. Count `.open-dialog`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-414 | With no saved notes the open-note dialog shows 저장된 노트가 없습니다 and Enter closes it
- Area: Open-note dialog
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:39-41, src/shell/OpenNoteDialog.tsx:70-71
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+O.
  2. Read `.open-dialog` text.
  3. Press Enter.
  4. Count `.open-dialog` and observe focus.
- Expected: Text `저장된 노트가 없습니다`; after Enter 0 dialogs and focus `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-415 | Opening the dialog from inside math lists the current note with its latest math title and keeps focus in the math
- Area: Open-note dialog
- Kind: interaction
- Source: src/state/workspace.ts:452-461
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b, c.
  3. Press Ctrl+O.
  4. Wait 100 ms.
  5. Read `.open-item` texts and observe `document.activeElement`.
- Expected: One item `abc` with `오늘 HH:MM`; active element MATH-FIELD.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-416 | Escape on the open-note dialog opened from math closes only the dialog and keeps editing the math
- Area: Open-note dialog
- Kind: interaction
- Source: src/shell/OpenNoteDialog.tsx:9-25
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b, c.
  3. Press Ctrl+O.
  4. Press Escape.
  5. Wait 100 ms.
  6. Observe `.open-dialog` and `document.activeElement`.
- Expected: 0 dialogs; active element MATH-FIELD.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-417 | Ctrl+Z pressed while the open-note dialog is shown does not undo the math behind it
- Area: Open-note dialog
- Kind: robustness
- Source: src/shell/OpenNoteDialog.tsx:28-34
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b, c.
  3. Press Ctrl+O.
  4. Press Ctrl+Z.
  5. Wait 100 ms.
  6. Read all math field values.
- Expected: Math still `abc`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-418 | Choosing another note from the dialog opened inside math commits the math in the note being left
- Area: Open-note dialog
- Kind: interaction
- Source: src/state/workspace.ts:463-474
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Other","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"other"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Press Ctrl+M.
  5. Press the key w.
  6. Press Ctrl+O.
  7. Press ArrowDown.
  8. Press Enter.
  9. Wait 150 ms.
  10. Observe the `.tab` elements in order (titles, and which has class `on`).
  11. Click the first tab.
  12. Observe the document JSON.
- Expected: Dialog listed `w`, `Other`; tabs `w`, `Other` (active); first note JSON has `mathInline` latex `w`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-419 | Alt+N while the open-note dialog is shown closes it and opens a new note
- Area: Open-note dialog
- Kind: interaction
- Source: src/commands/commands.ts:133-137
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Type `x`.
  5. Press Ctrl+O.
  6. Press Alt+N.
  7. Wait 150 ms.
  8. Observe the `.tab` elements in order (titles, and which has class `on`).
  9. Count `.open-dialog`.
- Expected: Tabs `x`, `제목 없음` (active); 0 dialogs; focus `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-420 | Editing a note whose stored time lies in the future still moves its time forward by at least one millisecond
- Area: Notes / time
- Kind: edge case
- Source: src/state/workspace.ts:256-258
- Preconditions: Browser at http://localhost:5182/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":9000000000000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"future"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press End.
  6. Type `X`.
  7. Wait 700 ms.
  8. Read `updatedAt` of the stored note.
  9. Press Ctrl+O.
  10. Read the item time.
- Expected: `updatedAt` 9000000000001; dialog time `3월 14일` (year 2255).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-421 | Starting Hangul composition while the open-note dialog is shown closes the dialog so no jamo goes into a hidden place
- Area: Open-note dialog
- Kind: manual-only
- Source: src/shell/OpenNoteDialog.tsx:52-60
- Preconditions: Real Chrome at http://localhost:5182/ with at least one saved note; Korean IME on.
- Steps:
  1. Press Ctrl+O.
  2. Type ㄱ with the Korean IME.
  3. Observe the dialog and the note.
- Expected: The dialog closes; the composed character goes into the note at the caret (or nowhere), never into an invisible element.
- Pass/Fail check: Dialog gone.
- Verified in running app: no
- Notes:

### T-422 | Reloading restores the open tabs, their order and the active tab
- Area: Persistence / session
- Kind: persistence
- Source: src/state/workspace.ts:113-123, src/state/workspace.ts:151-177
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A`.
  2. Press Alt+N.
  3. Type `B`.
  4. Click the first tab.
  5. Wait 700 ms.
  6. Reload the page.
  7. Wait 300 ms.
  8. Observe the `.tab` elements in order (titles, and which has class `on`).
  9. Observe the document JSON.
- Expected: Tabs `A` (active), `B`; document `A`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-423 | An autosaved note is stored under simplelatex:note:<id> with version 1, id, title, titleEdited, doc and updatedAt
- Area: Persistence / format
- Kind: persistence
- Source: src/state/notes.ts:130-133
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Note the time t0 = `Date.now()`.
  2. Type `hi`.
  3. Wait 700 ms.
  4. Read the `simplelatex:note:*` key and parse its value.
- Expected: Keys exactly version, id, title, titleEdited, doc, updatedAt; version 1; id equals the key suffix; title `hi`; titleEdited false; updatedAt ≥ t0; doc `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hi"}]}]}`.
- Pass/Fail check: All fields as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-424 | Reloading with only an unused empty note shows a fresh empty note and stores nothing but the session
- Area: Persistence / empty note
- Kind: persistence
- Source: src/state/workspace.ts:163-172
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Read `window.__simplelatex.notes.activeId()`.
  2. Reload the page.
  3. Wait 300 ms.
  4. Read the active id again.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
  6. List localStorage keys.
- Expected: One tab `제목 없음`; the id differs from before; keys: only `simplelatex:session`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-425 | Retyping within 500 ms postpones the autosave until 500 ms after the last keystroke
- Area: Persistence / autosave
- Kind: functional
- Source: src/state/workspace.ts:184-190
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press the key a.
  2. Wait 300 ms.
  3. Press the key b.
  4. Wait 300 ms.
  5. Read the save cell and count `simplelatex:note:` keys.
  6. Wait 300 ms.
  7. Read the save cell and count keys again.
- Expected: At 600 ms: `저장 중…` and no note key; at 900 ms: `자동 저장됨` and one note key.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-426 | A stored note that is not valid JSON is skipped with a notice and left in storage
- Area: Persistence / corrupt data
- Kind: robustness
- Source: src/state/notes.ts:81-92, src/state/notes.ts:135-161, src/state/workspace.ts:175
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{oops`.
  3. Reload the page and wait 300 ms.
  4. Read the status bar mode cell `[data-status="mode"]`.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Mode cell `문장 모드 · 읽을 수 없는 노트 1개를 건너뛰었습니다`; one tab `제목 없음`; the bad key is left in storage untouched.
- Pass/Fail check: Notice text exact; `localStorage.getItem(key)` unchanged.
- Verified in running app: yes - observed pass
- Notes:

### T-427 | A stored note with version 2 is skipped as unreadable
- Area: Persistence / corrupt data
- Kind: robustness
- Source: src/state/notes.ts:81-92, src/state/notes.ts:135-161, src/state/workspace.ts:175
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":2,"id":"aaa","title":"A","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Read the status bar mode cell `[data-status="mode"]`.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Mode cell `문장 모드 · 읽을 수 없는 노트 1개를 건너뛰었습니다`; one tab `제목 없음`; the bad key is left in storage untouched.
- Pass/Fail check: Notice text exact; `localStorage.getItem(key)` unchanged.
- Verified in running app: yes - observed pass
- Notes:

### T-428 | A stored note whose id does not match its storage key is skipped as unreadable
- Area: Persistence / corrupt data
- Kind: robustness
- Source: src/state/notes.ts:81-92, src/state/notes.ts:135-161, src/state/workspace.ts:175
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ddd","title":"C","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"c"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Read the status bar mode cell `[data-status="mode"]`.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Mode cell `문장 모드 · 읽을 수 없는 노트 1개를 건너뛰었습니다`; one tab `제목 없음`; the bad key is left in storage untouched.
- Pass/Fail check: Notice text exact; `localStorage.getItem(key)` unchanged.
- Verified in running app: yes - observed pass
- Notes:

### T-429 | Several unreadable notes are counted together in one notice
- Area: Persistence / corrupt data
- Kind: robustness
- Source: src/state/notes.ts:140-161
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{oops`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":2,"id":"bbb","title":"B","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]},"updatedAt":5}`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ddd","title":"C","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"c"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Read the status bar mode cell `[data-status="mode"]`.
- Expected: `문장 모드 · 읽을 수 없는 노트 3개를 건너뛰었습니다`.
- Pass/Fail check: Exact text.
- Verified in running app: yes - observed pass
- Notes:

### T-430 | Stored notes with a fractional time, a non-string title, a non-doc root or math without latex are all skipped as unreadable
- Area: Persistence / corrupt data
- Kind: robustness
- Source: src/state/notes.ts:105-128
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:n1` to `{"version":1,"id":"n1","title":"T","titleEdited":false,"updatedAt":1.5,"doc":{"type":"doc","content":[]}}`.
  3. Set localStorage key `simplelatex:note:n2` to `{"version":1,"id":"n2","title":5,"titleEdited":false,"updatedAt":1,"doc":{"type":"doc","content":[]}}`.
  4. Set localStorage key `simplelatex:note:n3` to `{"version":1,"id":"n3","title":"T","titleEdited":false,"updatedAt":1,"doc":{"type":"paragraph"}}`.
  5. Set localStorage key `simplelatex:note:n4` to `{"version":1,"id":"n4","title":"T","titleEdited":false,"updatedAt":1,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{}}]}]}}`.
  6. Set localStorage key `simplelatex:note:n5` to `{"version":1,"id":"n5","title":"Fine","titleEdited":true,"updatedAt":1,"doc":{"type":"doc","content":[]}}`.
  7. Reload the page and wait 300 ms.
  8. Read the status bar mode cell `[data-status="mode"]`.
  9. Press Ctrl+O.
  10. Read the `.open-item` texts.
- Expected: Notice `읽을 수 없는 노트 4개를 건너뛰었습니다`; the dialog lists only `Fine` with `1월 1일`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-431 | A note with an empty content array opens as an empty note with the could-not-read notice
- Area: Persistence / corrupt data
- Kind: robustness
- Source: src/editor/noteSwitch.ts:71-97
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:n5` to `{"version":1,"id":"n5","title":"Fine","titleEdited":true,"updatedAt":1,"doc":{"type":"doc","content":[]}}`.
  3. Reload the page and wait 300 ms.
  4. Press Ctrl+O.
  5. Press Enter.
  6. Wait 200 ms.
  7. Observe the document JSON.
  8. Read the status bar mode cell `[data-status="mode"]`.
- Expected: Document one empty paragraph; notice `노트를 읽지 못해 빈 노트로 열었습니다 (원본은 보관)`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-432 | A note containing a node type the editor does not know opens empty with a notice and the original is backed up on the first edit
- Area: Persistence / corrupt data
- Kind: robustness
- Source: src/editor/noteSwitch.ts:71-97, src/state/workspace.ts:215-228, src/state/notes.ts:168-180
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"H","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"heading","content":[{"type":"text","text":"hi"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Read the status bar mode cell `[data-status="mode"]`.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
  7. Type `new`.
  8. Wait 700 ms.
  9. Read keys `simplelatex:note:aaa` and `simplelatex:note:aaa:broken`.
- Expected: Notice `노트를 읽지 못해 빈 노트로 열었습니다 (원본은 보관)`; tab `H`; after typing, `:broken` holds the original heading JSON and `simplelatex:note:aaa` holds the new text.
- Pass/Fail check: `:broken` value equals the seeded string exactly.
- Verified in running app: yes - observed pass
- Notes:

### T-433 | A note that is unreadable by the schema is not overwritten when its backup copy cannot be written
- Area: Persistence / corrupt data
- Kind: robustness
- Source: src/state/workspace.ts:215-228
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"H","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"heading","content":[{"type":"text","text":"hi"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. In the console make `Storage.prototype.setItem` throw a QuotaExceededError for keys ending with `:broken`.
  6. Type `new`.
  7. Wait 700 ms.
  8. Read `simplelatex:note:aaa` and the save cell.
- Expected: `simplelatex:note:aaa` still holds the original heading JSON; save cell `저장 실패`.
- Pass/Fail check: Stored value unchanged.
- Verified in running app: yes - observed pass
- Notes:

### T-434 | Missing, duplicate and non-string ids in the stored session are dropped from the tab list
- Area: Persistence / session sanitising
- Kind: robustness
- Source: src/state/session.ts:34-53, src/state/workspace.ts:151-177
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":false,"updatedAt":6,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  4. Set localStorage key `simplelatex:note:eee` to `{"version":1,"id":"eee","title":"제목 없음","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph"}]}}`.
  5. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa","missing","bbb","aaa",7],"activeTabId":"nope","zoom":123,"theme":"purple","shortcutPanelOpen":"yes","statusBarVisible":false}`.
  6. Reload the page and wait 300 ms.
  7. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Exactly two tabs `A`, `B`.
- Pass/Fail check: `.tab` count 2.
- Verified in running app: yes - observed pass
- Notes:

### T-435 | A stored active tab id that is not open falls back to the first tab
- Area: Persistence / session sanitising
- Kind: robustness
- Source: src/state/session.ts:34-53, src/state/workspace.ts:151-177
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":false,"updatedAt":6,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  4. Set localStorage key `simplelatex:note:eee` to `{"version":1,"id":"eee","title":"제목 없음","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph"}]}}`.
  5. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa","missing","bbb","aaa",7],"activeTabId":"nope","zoom":123,"theme":"purple","shortcutPanelOpen":"yes","statusBarVisible":false}`.
  6. Reload the page and wait 300 ms.
  7. Observe which tab has class `on`.
- Expected: `A` is active.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-436 | A stored zoom of 123 is snapped to 120
- Area: Persistence / session sanitising
- Kind: robustness
- Source: src/state/session.ts:34-53, src/state/workspace.ts:151-177
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":false,"updatedAt":6,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  4. Set localStorage key `simplelatex:note:eee` to `{"version":1,"id":"eee","title":"제목 없음","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph"}]}}`.
  5. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa","missing","bbb","aaa",7],"activeTabId":"nope","zoom":123,"theme":"purple","shortcutPanelOpen":"yes","statusBarVisible":false}`.
  6. Reload the page and wait 300 ms.
  7. Read the stored session JSON after load (and, after re-showing the status bar via 보기 → 상태 표시줄, the zoom cell).
- Expected: Session zoom 120.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-437 | An unknown stored theme value falls back to 시스템 따름
- Area: Persistence / session sanitising
- Kind: robustness
- Source: src/state/session.ts:34-53, src/state/workspace.ts:151-177
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":false,"updatedAt":6,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  4. Set localStorage key `simplelatex:note:eee` to `{"version":1,"id":"eee","title":"제목 없음","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph"}]}}`.
  5. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa","missing","bbb","aaa",7],"activeTabId":"nope","zoom":123,"theme":"purple","shortcutPanelOpen":"yes","statusBarVisible":false}`.
  6. Reload the page and wait 300 ms.
  7. Read `document.documentElement.dataset.theme` and the stored session theme.
- Expected: No `data-theme` attribute; session theme `system`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-438 | A non-boolean stored shortcutPanelOpen is treated as closed
- Area: Persistence / session sanitising
- Kind: robustness
- Source: src/state/session.ts:34-53, src/state/workspace.ts:151-177
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":false,"updatedAt":6,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  4. Set localStorage key `simplelatex:note:eee` to `{"version":1,"id":"eee","title":"제목 없음","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph"}]}}`.
  5. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa","missing","bbb","aaa",7],"activeTabId":"nope","zoom":123,"theme":"purple","shortcutPanelOpen":"yes","statusBarVisible":false}`.
  6. Reload the page and wait 300 ms.
  7. Count `.keys`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-439 | A stored statusBarVisible false hides the status bar on load
- Area: Persistence / session sanitising
- Kind: robustness
- Source: src/state/session.ts:34-53, src/state/workspace.ts:151-177
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":false,"updatedAt":6,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  4. Set localStorage key `simplelatex:note:eee` to `{"version":1,"id":"eee","title":"제목 없음","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph"}]}}`.
  5. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa","missing","bbb","aaa",7],"activeTabId":"nope","zoom":123,"theme":"purple","shortcutPanelOpen":"yes","statusBarVisible":false}`.
  6. Reload the page and wait 300 ms.
  7. Count `.status`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-440 | An empty unedited note that is not open is deleted from storage at startup
- Area: Persistence / session sanitising
- Kind: robustness
- Source: src/state/session.ts:34-53, src/state/workspace.ts:151-177
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":false,"updatedAt":6,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  4. Set localStorage key `simplelatex:note:eee` to `{"version":1,"id":"eee","title":"제목 없음","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph"}]}}`.
  5. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa","missing","bbb","aaa",7],"activeTabId":"nope","zoom":123,"theme":"purple","shortcutPanelOpen":"yes","statusBarVisible":false}`.
  6. Reload the page and wait 300 ms.
  7. List localStorage keys.
- Expected: Keys `simplelatex:session`, `simplelatex:note:aaa`, `simplelatex:note:bbb`; no `simplelatex:note:eee`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-441 | A stored session with version 2 is ignored and defaults are used
- Area: Persistence / session sanitising
- Kind: robustness
- Source: src/state/session.ts:34-53
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":2,"openTabIds":["aaa"],"activeTabId":"aaa","zoom":200}`.
  4. Reload the page and wait 300 ms.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
  6. Read the zoom cell.
- Expected: One tab `제목 없음` (note A is not opened); zoom `100%`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-442 | A stored session that is not valid JSON is ignored without a notice
- Area: Persistence / session sanitising
- Kind: robustness
- Source: src/state/session.ts:34-41
- Preconditions: Browser at http://localhost:5182/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:session` to `{bad`.
  3. Reload the page and wait 300 ms.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
  5. Read the status bar mode cell `[data-status="mode"]`.
  6. Read the stored session.
- Expected: One tab `제목 없음`; mode cell `문장 모드` with no notice; the session key is rewritten as valid JSON with version 1.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-443 | When a note cannot be written the save cell shows 저장 실패 in warning style and recovers on the next successful save
- Area: Persistence / save failure
- Kind: robustness
- Source: src/state/workspace.ts:107-111, src/state/workspace.ts:215-261, src/shell/StatusBar.tsx:38-40
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. In the console make `Storage.prototype.setItem` throw `new DOMException("full","QuotaExceededError")` for every key.
  2. Type `abc`.
  3. Wait 700 ms.
  4. Read the save cell text and class.
  5. Restore the original `setItem`.
  6. Type `d`.
  7. Wait 700 ms.
  8. Read the save cell and localStorage keys.
- Expected: First `저장 실패` with class `status-cell warn`; then `자동 저장됨` and a note key holding `abcd`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-444 | When only the session cannot be written the save cell shows 저장 실패 and recovers after the next state change
- Area: Persistence / save failure
- Kind: robustness
- Source: src/state/workspace.ts:113-123
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Make `setItem` throw only for the key `simplelatex:session`.
  2. Press Ctrl+=.
  3. Wait 100 ms.
  4. Read the save cell.
  5. Restore `setItem`.
  6. Press Ctrl+=.
  7. Wait 100 ms.
  8. Read the save cell and the stored session zoom.
- Expected: `저장 실패` with zoom 110%; then `자동 저장됨` and stored zoom 120.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-445 | With the status bar hidden a save failure gives no visible indication
- Area: Persistence / save failure
- Kind: edge case
- Source: src/App.tsx:26, README.md (Known limitations)
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기` → `상태 표시줄`.
  2. Make `setItem` throw for every key.
  3. Type `abc`.
  4. Wait 700 ms.
  5. Search the page for `저장 실패` and for elements with class `warn`.
- Expected: Documented limitation: nothing on screen says the save failed.
- Pass/Fail check: No `.status`, no `.warn`, no text `저장 실패`.
- Verified in running app: yes - observed pass
- Notes: Listed because a user can lose work silently; the README accepts it.

### T-446 | 모든 노트 내보내기 downloads simplelatex-backup-YYYY-MM-DD.json named with the local date
- Area: Backup / export
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:22-27, src/state/backup.ts:11-13
- Preconditions: Browser at http://localhost:5182/ on 2026-12-05 local time; downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Click the gear icon.
  5. Click `모든 노트 내보내기…`.
  6. Observe the download file name.
- Expected: `simplelatex-backup-2026-12-05.json`.
- Pass/Fail check: Exact name.
- Verified in running app: yes - observed pass
- Notes:

### T-447 | The backup file holds app, version, exportedAt, notes newest first and the broken originals
- Area: Backup / export
- Kind: functional
- Source: src/state/workspace.ts:564-585, src/state/backup.ts:16-22
- Preconditions: Browser at http://localhost:5182/; downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:aaa:broken` to `orig-broken`.
  4. Set localStorage key `simplelatex:note:zzz` to `{bad json`.
  5. Reload the page and wait 300 ms.
  6. Type `live`.
  7. Press Ctrl+M.
  8. Press the key y.
  9. Click the gear icon.
  10. Click `모든 노트 내보내기…`.
  11. Parse the downloaded JSON.
  12. Observe `document.activeElement`.
- Expected: `app` "simplelatex", `version` 1, numeric `exportedAt`; `notes` = [the live note titled `livey` with the math `y` committed, then `aaa`]; `broken` = {"aaa":"orig-broken","zzz":"{bad json"}; focus stays in the MATH-FIELD.
- Pass/Fail check: All fields as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-448 | The backup file leaves out empty untitled notes
- Area: Backup / export
- Kind: edge case
- Source: src/state/workspace.ts:577
- Preconditions: Browser at http://localhost:5182/; downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Click the gear icon.
  5. Click `모든 노트 내보내기…`.
  6. Parse the downloaded JSON.
  7. Count `.settings` and observe focus.
- Expected: `notes` contains only `aaa` (not the empty open note); keys app, version, exportedAt, notes, broken; popover closed; focus `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-449 | Exporting a backup while a backslash command is being typed completes the command into the file
- Area: Backup / export
- Kind: edge case
- Source: src/state/workspace.ts:568-570
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `ab`.
  2. Press Ctrl+M.
  3. Press the keys \, p, i one at a time.
  4. Click the gear icon.
  5. Click `모든 노트 내보내기…`.
  6. Parse the downloaded JSON.
- Expected: The note doc contains `mathInline` with latex `\pi`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: Clicking the gear keeps math focus (mousedown preventDefault), so command mode is still active when exporting.

### T-450 | Importing a backup asks for confirmation, adds missing notes, replaces older ones and opens no new tabs
- Area: Backup / import
- Kind: functional
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Browser at http://localhost:5182/; a file `ok.json` containing `{"app":"simplelatex","version":1,"exportedAt":1,"notes":[{"version":1,"id":"aaa","title":"Alpha2","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha new"}]}]},"updatedAt":2000},{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta"}]}]},"updatedAt":1500},{"bad":1}],"broken":{"ccc":"raw-c","x:y":"no"}}`.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha old"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Click the gear icon.
  5. Click `가져오기…`.
  6. In the file chooser select the file.
  7. Read the confirm text and click OK.
  8. Wait 300 ms.
  9. Read the status bar mode cell `[data-status="mode"]`.
  10. Observe the `.tab` elements in order (titles, and which has class `on`).
  11. List localStorage keys.
  12. Press Ctrl+O and read the titles.
- Expected: Confirm `노트 2개를 가져올까요? 같은 노트가 있으면 더 최근에 고친 쪽을 남깁니다.`; notice `노트 2개를 가져왔습니다`; tabs unchanged (`제목 없음`); keys include `simplelatex:note:aaa`, `simplelatex:note:bbb`, `simplelatex:note:ccc:broken` and nothing for `x:y`; dialog lists `Alpha2`, `Beta`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-451 | Importing a newer copy of the note in the active tab replaces the editor content and clears its undo history
- Area: Backup / import
- Kind: functional
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Browser at http://localhost:5182/; a file containing a backup with one note `{"id":"aaa","title":"AlphaNew","titleEdited":false,"updatedAt":9000000000000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha replaced"}]}]}}` (app simplelatex, version 1).
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha old"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press End.
  6. Type `X`.
  7. Wait 600 ms.
  8. Click the gear icon.
  9. Click `가져오기…`.
  10. In the file chooser select the file.
  11. Click OK.
  12. Wait 300 ms.
  13. Observe the document JSON and tabs.
  14. Press Ctrl+Z.
  15. Observe the document JSON.
- Expected: Document `alpha replaced`; tab `AlphaNew`; Ctrl+Z changes nothing.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-452 | Importing a backup whose notes are all older or equal shows 가져올 새 노트가 없습니다 without asking
- Area: Backup / import
- Kind: edge case
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Browser at http://localhost:5182/; a backup file with one note id `aaa`, title `Old`, updatedAt 5000.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":5000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Click the gear icon.
  5. Click `가져오기…`.
  6. In the file chooser select the file.
  7. Wait 300 ms.
  8. Read the status bar mode cell `[data-status="mode"]`.
- Expected: No confirm dialog; notice `가져올 새 노트가 없습니다`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-453 | On an import tie in modification time the local note is kept
- Area: Backup / import
- Kind: edge case
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Browser at http://localhost:5182/; a backup file with one note id `aaa`, title `remote`, text `remote`, updatedAt 5.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"local"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Click the gear icon.
  6. Click `가져오기…`.
  7. In the file chooser select the file.
  8. Wait 400 ms.
  9. Read the status bar mode cell `[data-status="mode"]`.
  10. Read the editor text.
- Expected: Notice `가져올 새 노트가 없습니다`; editor still `local`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-454 | When a backup holds the same note id several times only the copy with the latest time is imported
- Area: Backup / import
- Kind: edge case
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Fresh start; a backup file whose notes are three copies of id `d1` titled `older` (updatedAt 100), `newer` (200) and `mid` (150).
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Click OK in the confirm dialog.
  6. Wait 400 ms.
  7. Read the status bar mode cell `[data-status="mode"]`.
  8. Read the title stored under `simplelatex:note:d1`.
- Expected: Confirm says 1 note; notice `노트 1개를 가져왔습니다`; stored title `newer`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-455 | Malformed note entries in a backup should be reported, but they are skipped silently
- Area: Backup / import
- Kind: suspected bug
- Source: src/state/backup.ts:32-54 (skipped is counted), src/state/workspace.ts:592-640 (never shown)
- Preconditions: Fresh start; a backup file with notes `[<valid note id g1 titled good>, {"id":"bad id","title":"x"}, {"id":"b2","title":5}, "str"]`.
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Click OK.
  6. Wait 400 ms.
  7. Read the status bar mode cell `[data-status="mode"]`.
  8. List localStorage keys.
- Expected: The notice should mention that 3 entries could not be read.
- Pass/Fail check: Notice text mentions skipped entries.
- Verified in running app: yes - observed FAIL: the notice said only `노트 1개를 가져왔습니다`; the three bad entries vanished without any message
- Notes:

### T-456 | Importing a file that is not JSON shows 백업 파일을 읽지 못했습니다
- Area: Backup / import
- Kind: robustness
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Fresh start; a file `bad.json` containing `{not json`.
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Wait 300 ms.
  6. Read the status bar mode cell `[data-status="mode"]`.
- Expected: Notice `백업 파일을 읽지 못했습니다`; no confirm.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-457 | Importing a JSON file from another app is rejected as unreadable
- Area: Backup / import
- Kind: robustness
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Fresh start; a file containing `{"app":"other","version":1,"notes":[]}`.
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Wait 300 ms.
  6. Read the status bar mode cell `[data-status="mode"]`.
- Expected: Notice `백업 파일을 읽지 못했습니다`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-458 | Importing a backup with version 2 is rejected as unreadable
- Area: Backup / import
- Kind: robustness
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Fresh start; a file containing `{"app":"simplelatex","version":2,"exportedAt":1,"notes":[]}`.
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Wait 400 ms.
  6. Read the status bar mode cell `[data-status="mode"]`.
- Expected: Notice `백업 파일을 읽지 못했습니다`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-459 | Importing a backup file larger than 20 MB is refused without reading it
- Area: Backup / import
- Kind: robustness
- Source: src/shell/SettingsPopover.tsx:16-17, src/shell/SettingsPopover.tsx:77-92
- Preconditions: Fresh start; a valid backup file of about 21 MB (one note whose text is 21×1024×1024 characters).
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Wait 600 ms.
  6. Read the status bar mode cell `[data-status="mode"]`.
  7. List localStorage keys; count `.settings`; observe focus.
- Expected: Notice `백업 파일을 읽지 못했습니다`; no confirm; only the session key; popover closed; focus `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-460 | Cancelling the import confirmation leaves storage unchanged
- Area: Backup / import
- Kind: functional
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Fresh start; a valid backup file with one new note id `bbb`.
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Click Cancel in the confirm dialog.
  6. Wait 300 ms.
  7. Read the status bar mode cell `[data-status="mode"]`.
  8. List localStorage keys.
- Expected: Mode `문장 모드` without notice; keys: only `simplelatex:session`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-461 | Cancelling the file chooser leaves the settings popover open
- Area: Backup / import
- Kind: edge case
- Source: src/shell/SettingsPopover.tsx:77-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `가져오기…`.
  3. Cancel the file chooser.
  4. Count `.settings`.
- Expected: 1.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-462 | Importing a newer copy of the note being renamed cancels the rename and shows the imported title
- Area: Backup / import
- Kind: interaction
- Source: src/state/workspace.ts:612-614
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). A backup file whose single note has the current note's id, title `imported`, text `imp`, updatedAt 9000000000000 (prepare it after step 2 using `window.__simplelatex.notes.activeId()`).
- Steps:
  1. Type `abc`.
  2. Wait 600 ms.
  3. Press F2.
  4. Type `zz`.
  5. Click the gear icon.
  6. Click `가져오기…`.
  7. In the file chooser select the file.
  8. Click OK.
  9. Wait 500 ms.
  10. Count `.tab-rename`.
  11. Observe the `.tab` elements in order (titles, and which has class `on`).
  12. Observe the document JSON and focus.
- Expected: No rename box; tab `imported`; document `imp`; focus `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-463 | When imported notes cannot be stored the notice says how many failed and the save cell shows 저장 실패
- Area: Backup / import
- Kind: robustness
- Source: src/state/workspace.ts:623-639
- Preconditions: Fresh start; a backup file with two notes `p1` and `p2`.
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Make `setItem` throw for keys starting with `simplelatex:note:p`.
  3. Click the gear icon.
  4. Click `가져오기…`.
  5. In the file chooser select the file.
  6. Click OK.
  7. Wait 300 ms.
  8. Read the status bar mode cell `[data-status="mode"]`.
  9. Read the save cell.
  10. Wait 4.2 s.
  11. Read the status bar mode cell `[data-status="mode"]`.
- Expected: Notice `노트 2개를 가져왔지만 2개는 저장하지 못했습니다`, save cell `저장 실패`; the notice is gone after about 4 s while `저장 실패` remains.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-464 | A backup exported from the app restores the note after storage has been wiped
- Area: Backup / import
- Kind: persistence
- Source: src/state/workspace.ts:564-640
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `keepme`.
  2. Wait 600 ms.
  3. Click the gear icon.
  4. Click `모든 노트 내보내기…` and keep the file.
  5. Run `localStorage.clear()`.
  6. Reload the page.
  7. Click the gear icon.
  8. Click `가져오기…`.
  9. Select the kept file.
  10. Click OK.
  11. Press Ctrl+O.
  12. Press Enter.
  13. Observe the `.tab` elements in order (titles, and which has class `on`).
  14. Observe the document JSON.
- Expected: Notice `노트 1개를 가져왔습니다`; dialog lists `keepme`; after Enter tabs `제목 없음`, `keepme` (active) with text `keepme`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-465 | The settings popover lists 테마 with three choices, a separator and 백업 with two actions
- Area: Settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:94-120
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Read the children of `.settings` (class, text, aria-checked).
- Expected: `테마`; `시스템 따름` (aria-checked true, class on); `어둡게`; `밝게`; separator; `백업`; `모든 노트 내보내기…`; `가져오기…`.
- Pass/Fail check: Order and texts exact.
- Verified in running app: yes - observed pass
- Notes:

### T-466 | Choosing 어둡게 sets data-theme dark on the root and keeps the popover open
- Area: Settings / theme
- Kind: functional
- Source: src/state/workspace.ts:138-142, src/state/workspace.ts:556-560
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `어둡게`.
  3. Read `document.documentElement.dataset.theme` and count `.settings`.
- Expected: `dark`; popover still open.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-467 | Choosing 밝게 applies the light palette
- Area: Settings / theme
- Kind: functional
- Source: src/styles/theme.css:37-51
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `밝게`.
  3. Read `data-theme` and the computed `--surface` of the root.
- Expected: `light` and `#ffffff`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-468 | The chosen theme survives a reload
- Area: Settings / theme
- Kind: persistence
- Source: src/state/session.ts
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `밝게`.
  3. Press Escape.
  4. Reload the page.
  5. Read `data-theme`.
- Expected: `light`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-469 | Choosing 시스템 따름 removes the data-theme attribute
- Area: Settings / theme
- Kind: functional
- Source: src/state/workspace.ts:138-142
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `밝게`.
  3. Click `시스템 따름`.
  4. Read `document.documentElement.dataset.theme`.
- Expected: undefined (attribute absent).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-470 | An explicit dark theme stays dark when the OS prefers light
- Area: Settings / theme
- Kind: functional
- Source: src/styles/theme.css:19-35
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). OS / emulated colour scheme light.
- Steps:
  1. Click the gear icon.
  2. Click `어둡게`.
  3. Read the computed `--surface`.
- Expected: `#272727`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-471 | An explicit light theme stays light when the OS prefers dark
- Area: Settings / theme
- Kind: functional
- Source: src/styles/theme.css:37-51
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). OS / emulated colour scheme dark.
- Steps:
  1. Click the gear icon.
  2. Click `밝게`.
  3. Read the computed `--surface`.
- Expected: `#ffffff`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-472 | Escape closes the settings popover and returns focus to the editor
- Area: Settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:40-45, src/shell/SettingsPopover.tsx:57-58
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Press Escape.
  3. Count `.settings` and observe focus.
- Expected: 0; `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-473 | Clicking the gear icon again closes the settings popover
- Area: Settings
- Kind: functional
- Source: src/commands/commands.ts:98
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click the gear icon.
  3. Count `.settings`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-474 | Clicking outside the settings popover closes it and keeps focus in the editor
- Area: Settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:46-50
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click the editor at (400, 400).
  3. Wait 100 ms.
  4. Count `.settings` and observe focus.
- Expected: 0; `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-475 | Typing while the settings popover is open does not change the note
- Area: Settings
- Kind: robustness
- Source: src/shell/SettingsPopover.tsx:51-64
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Press the keys a, b, c.
  3. Observe the document JSON and `.settings`.
- Expected: Document still empty; popover still open.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-476 | Ctrl+Z and Backspace pressed while the settings popover is open do not change the note
- Area: Settings
- Kind: robustness
- Source: src/shell/SettingsPopover.tsx:53-64
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `abc`.
  2. Click the gear icon.
  3. Press Ctrl+Z.
  4. Press Backspace.
  5. Observe the document JSON and `.settings`.
- Expected: Text `abc`; popover still open.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-477 | Escape with the settings popover open while editing math closes only the popover and stays in math
- Area: Settings
- Kind: interaction
- Source: src/shell/SettingsPopover.tsx:57-58
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Click the gear icon.
  4. Press Escape.
  5. Wait 150 ms.
  6. Count `.settings`; observe focus and the mode cell.
- Expected: 0; MATH-FIELD; `수식 모드`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-478 | Ctrl+O while the settings popover is open replaces it with the open-note dialog
- Area: Settings
- Kind: interaction
- Source: src/state/workspace.ts:452-461
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Press Ctrl+O.
  3. Count `.settings` and `.open-dialog`.
- Expected: 0 and 1.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-479 | Clicking the gear while the open-note dialog is shown replaces the dialog with the settings popover
- Area: Settings
- Kind: interaction
- Source: src/state/workspace.ts:544-549
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+O.
  2. Click the gear icon.
  3. Count `.settings` and `.open-dialog`.
- Expected: 1 and 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-480 | Starting Hangul composition while the settings popover is open closes the popover
- Area: Settings
- Kind: manual-only
- Source: src/shell/SettingsPopover.tsx:65-69
- Preconditions: Real Chrome at http://localhost:5182/; Korean IME on.
- Steps:
  1. Click the gear icon.
  2. Type ㄱ with the Korean IME.
  3. Observe the popover.
- Expected: The popover closes.
- Pass/Fail check: `.settings` absent.
- Verified in running app: no
- Notes:

### T-481 | Ctrl+= zooms the editor to 110% and sets the editor font size to 16.5px
- Area: View / zoom
- Kind: functional
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+=.
  2. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `110%`, `16.5px`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-482 | Ctrl+- zooms the editor out in steps of 10%
- Area: View / zoom
- Kind: functional
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+-.
  2. Press Ctrl+-.
  3. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `80%`, `12px`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes: Observed as 110% → 90% (13.5px) after Ctrl+= then two Ctrl+-.

### T-483 | Zoom out stops at 50% (7.5px)
- Area: View / zoom
- Kind: edge case
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+- twelve times.
  2. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `50%`, `7.5px`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-484 | Zoom in stops at 300% (45px)
- Area: View / zoom
- Kind: edge case
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+= thirty times.
  2. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `300%`, `45px`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-485 | Ctrl+0 resets the zoom to 100%
- Area: View / zoom
- Kind: functional
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+= twice.
  2. Press Ctrl+0.
  3. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `100%`, `15px`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-486 | Clicking the zoom cell resets the zoom to 100% and keeps focus in the editor
- Area: View / zoom
- Kind: functional
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+= three times.
  2. Click `[data-status="zoom"]`.
  3. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
  4. Observe `document.activeElement`.
- Expected: `100%`; focus `.ProseMirror`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-487 | Ctrl+NumpadAdd and Ctrl+NumpadSubtract zoom in and out
- Area: View / zoom
- Kind: functional
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+NumpadAdd.
  2. Read the zoom cell.
  3. Press Ctrl+NumpadSubtract.
  4. Read the zoom cell.
- Expected: `110%` then `100%`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-488 | Ctrl+Shift+= (Ctrl++ on US layouts) also zooms in
- Area: View / zoom
- Kind: functional
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+Shift+=.
  2. Read the zoom cell.
- Expected: `110%`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-489 | The zoom level survives a reload
- Area: View / zoom
- Kind: persistence
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+=.
  2. Reload the page.
  3. Wait 300 ms.
  4. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `110%`, `16.5px`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-490 | Holding Ctrl+= repeats the zoom step
- Area: View / zoom
- Kind: functional
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Hold Ctrl+= so it auto-repeats twice (automation: three keydown events `{key:"=", code:"Equal", ctrlKey:true}`, the 2nd and 3rd with `repeat:true`).
  2. Read the zoom cell.
- Expected: `130%`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-491 | 보기 menu items 확대, 축소 and 원래 크기 change the zoom and keep focus in the editor
- Area: View / zoom
- Kind: functional
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기` → `확대`.
  2. Read the zoom cell and focus.
  3. Click `보기` → `축소`.
  4. Click `보기` → `축소`.
  5. Read the zoom cell.
  6. Click `보기` → `원래 크기`.
  7. Read the zoom cell.
- Expected: `110%` with focus `.ProseMirror`; then `90%`; then `100%`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-492 | Zoom changes only the editor text size, not the tab bar, menu bar or status bar
- Area: View / zoom
- Kind: functional
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Read computed font sizes of `.bar`, `.tab`, `.status` and `#editor`.
  2. Press Ctrl+= three times.
  3. Read them again.
- Expected: Before `12px`, `12px`, `11px`, `15px`; after `12px`, `12px`, `11px`, `19.5px`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-493 | Ctrl+= typed in the shortcut panel search box still zooms and keeps focus in the box
- Area: View / zoom
- Kind: interaction
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Press Ctrl+=.
  4. Read the zoom cell and focus.
- Expected: `110%`; focus on `.keys input`.
- Pass/Fail check: Values exactly as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-494 | Ctrl plus one mouse-wheel notch up zooms in one step
- Area: View / zoom wheel
- Kind: functional
- Source: src/commands/keymap.ts:49-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Mouse over the editor at (400, 300).
- Steps:
  1. Hold Ctrl.
  2. Scroll the wheel up one notch (deltaY −100).
  3. Wait 50 ms.
  4. Read the zoom cell.
- Expected: `110%`.
- Pass/Fail check: Zoom cell as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-495 | Small Ctrl+wheel deltas are accumulated until they reach one notch
- Area: View / zoom wheel
- Kind: edge case
- Source: src/commands/keymap.ts:49-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Mouse over the editor at (400, 300).
- Steps:
  1. Hold Ctrl.
  2. Scroll up one notch (deltaY −100) to reach 110%.
  3. Scroll down by deltaY 20.
  4. Wait 50 ms.
  5. Scroll down by deltaY 20.
  6. Wait 50 ms.
  7. Read the zoom cell.
  8. Scroll down by deltaY 20.
  9. Wait 50 ms.
  10. Read the zoom cell.
- Expected: `110%` after 40 px; `100%` after 60 px.
- Pass/Fail check: Zoom cell as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-496 | The Ctrl+wheel accumulator resets after 300 ms without wheel events
- Area: View / zoom wheel
- Kind: edge case
- Source: src/commands/keymap.ts:49-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Mouse over the editor at (400, 300).
- Steps:
  1. Hold Ctrl.
  2. Scroll down by deltaY 20.
  3. Wait 400 ms.
  4. Scroll down by deltaY 40.
  5. Wait 50 ms.
  6. Read the zoom cell.
- Expected: `100%` (20 + 40 never add up).
- Pass/Fail check: Zoom cell as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-497 | Scrolling the wheel without Ctrl does not change the zoom
- Area: View / zoom wheel
- Kind: functional
- Source: src/commands/keymap.ts:49-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Mouse over the editor at (400, 300).
- Steps:
  1. Scroll down by deltaY 300 without modifiers.
  2. Read the zoom cell.
- Expected: `100%`.
- Pass/Fail check: Zoom cell as stated.
- Verified in running app: yes - observed pass
- Notes:

### T-498 | In real Chrome Ctrl+wheel and Ctrl+= zoom only the editor and never the whole browser page
- Area: View / zoom
- Kind: manual-only
- Source: src/commands/keymap.ts:64, src/commands/keymap.ts:74
- Preconditions: Real Chrome at http://localhost:5182/ with browser zoom 100%.
- Steps:
  1. Press Ctrl+=.
  2. Scroll the mouse wheel up one notch while holding Ctrl.
  3. Observe Chrome's zoom indicator in the address bar.
  4. Observe the editor text size.
- Expected: No browser zoom indicator appears; the editor shows 120%.
- Pass/Fail check: Browser zoom stays 100%.
- Verified in running app: no
- Notes:

### T-499 | With a touchpad pinch or two-finger Ctrl scroll the zoom changes gradually, not on every tiny event
- Area: View / zoom
- Kind: manual-only
- Source: src/commands/keymap.ts:49-81
- Preconditions: Real Chrome on a laptop with a precision touchpad at http://localhost:5182/.
- Steps:
  1. Hold Ctrl.
  2. Scroll slowly with two fingers upwards for about 1 cm.
  3. Read the zoom cell.
- Expected: The zoom rises by a few 10% steps, not by tens of steps.
- Pass/Fail check: Zoom ≤ 150%.
- Verified in running app: no
- Notes:

### T-500 | 보기 → 상태 표시줄 hides the status bar and stores the choice
- Area: View / status bar
- Kind: functional
- Source: src/state/workspace.ts:539-542, src/App.tsx:26
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기`.
  2. Click `상태 표시줄`.
  3. Count `.status`.
  4. Read the stored session `statusBarVisible`.
- Expected: 0; false.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-501 | A hidden status bar stays hidden after reload
- Area: View / status bar
- Kind: persistence
- Source: src/state/session.ts
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기` → `상태 표시줄`.
  2. Reload the page.
  3. Count `.status`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-502 | 보기 → 상태 표시줄 clicked again shows the status bar with current values
- Area: View / status bar
- Kind: functional
- Source: src/state/workspace.ts:539-542
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `ab`.
  2. Click `보기` → `상태 표시줄`.
  3. Click `보기` → `상태 표시줄`.
  4. Read the position and chars cells.
- Expected: `줄 1, 열 3` and `2자`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-503 | Clicking the status bar does not take focus away from the editor
- Area: View / status bar
- Kind: interaction
- Source: src/shell/StatusBar.tsx:12-20
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `a`.
  2. Click `[data-status="chars"]`.
  3. Type `b`.
  4. Observe the document JSON.
- Expected: Text `ab`; focus `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-504 | Ctrl+/ opens the shortcut panel without taking focus from the editor
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Wait 100 ms.
  3. Count `.keys`; observe focus.
- Expected: 1; `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-505 | Ctrl+/ pressed again closes the shortcut panel
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Press Ctrl+/.
  3. Count `.keys`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-506 | The shortcut panel shows group headings 모드, 파일·편집, 보기, 구조, 함수, 그리스 문자, 미적분·벡터해석, 물리 표기, 관계·연산 기호, 단위 in that order
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read all `.keys h3`.
- Expected: Exactly those ten headings in that order.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-507 | The 모드 group lists inline math Ctrl+M, block math Ctrl+Shift+M, leaving math Esc and adding a block line Enter
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read `.keys-row[data-group="모드"]`.
- Expected: `인라인 수식 Ctrl+M`, `블록 수식 Ctrl+Shift+M`, `수식에서 나가기 Esc`, `블록 수식에서 줄 추가 Enter`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-508 | The 파일·편집 group lists the menu commands that have keys plus 선택 영역을 LaTeX로 복사 Ctrl+C
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read `.keys-row[data-group="파일·편집"]`.
- Expected: 새 노트 Alt+N, 노트 열기 Ctrl+O, 이름 바꾸기 F2, 파일로 내보내기 Ctrl+S, 실행 취소 Ctrl+Z, 다시 실행 Ctrl+Y, 전체를 LaTeX로 복사 Ctrl+Shift+C, 선택 영역을 LaTeX로 복사 Ctrl+C (8 rows; 노트 삭제 absent).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-509 | The 보기 group lists 단축키 일람, 확대, 축소, 원래 크기 and 확대·축소 Ctrl+휠
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read `.keys-row[data-group="보기"]`.
- Expected: 단축키 일람 Ctrl+/, 확대 Ctrl++, 축소 Ctrl+-, 원래 크기 Ctrl+0, 확대·축소 Ctrl+휠 (상태 표시줄 absent).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-510 | The shortcut panel has 121 rows in total
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Count `.keys-row`.
- Expected: 121.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: The count follows the current catalog; update it when the catalog changes.

### T-511 | The shortcut search box has the placeholder sqrt and the accessible name 단축키 검색
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read `placeholder` and `aria-label` of `.keys input`.
- Expected: `sqrt` and `단축키 검색`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-512 | Searching the shortcut panel is case-insensitive
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Type `SQRT`.
  4. Read the visible rows.
- Expected: One row `제곱근 sqrt`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-513 | Searching the shortcut panel matches Korean labels
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Enter `분수` (Korean IME or paste).
  4. Read the visible rows.
- Expected: One row in group 구조: `분수 /`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-514 | A search with no match shows 찾는 단축키가 없습니다 and hides all group headings
- Area: Shortcut panel
- Kind: edge case
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Type `qqqq`.
  4. Read `.keys-empty` and count `.keys h3`.
- Expected: `찾는 단축키가 없습니다`; 0 headings.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-515 | Escape in the search box first clears the query and only a second Escape returns focus to the editor
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Type `SQRT`.
  4. Press Escape.
  5. Read the input value and focus.
  6. Press Escape.
  7. Observe focus.
- Expected: After first Escape: value empty, focus still INPUT; after second: `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-516 | F2 typed in the shortcut search box does not open the rename box
- Area: Shortcut panel
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Press F2.
  4. Wait 100 ms.
  5. Count `.tab-rename`; observe focus.
- Expected: 0; focus still in the search box.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-517 | Ctrl+/ pressed in the search box closes the panel and returns focus to the editor
- Area: Shortcut panel
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Press Ctrl+/.
  4. Wait 100 ms.
  5. Count `.keys`; observe focus.
- Expected: 0; `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-518 | Leaving the search box with Escape returns focus to the math field that was being edited
- Area: Shortcut panel
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Press Ctrl+M.
  3. Type `ab`.
  4. Click `.keys input`.
  5. Type `x`.
  6. Press Escape.
  7. Press Escape.
  8. Wait 100 ms.
  9. Observe focus.
  10. Type `c`.
  11. Read the math values.
- Expected: Focus MATH-FIELD; math `abc`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-519 | The close button of the shortcut panel closes it and returns focus to the math being edited
- Area: Shortcut panel
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Press Ctrl+M.
  3. Type `ab`.
  4. Click `.keys input`.
  5. Press Escape.
  6. Press Escape.
  7. Click `.keys-close`.
  8. Wait 100 ms.
  9. Count `.keys`; observe focus.
- Expected: 0; MATH-FIELD.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-520 | Clicking a row of the shortcut panel does not take focus from the editor
- Area: Shortcut panel
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Type `a`.
  3. Click the fourth `.keys-row`.
  4. Type `b`.
  5. Observe the document JSON.
- Expected: Text `ab`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-521 | The open state of the shortcut panel survives a reload
- Area: Shortcut panel
- Kind: persistence
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Wait 100 ms.
  3. Reload the page.
  4. Wait 300 ms.
  5. Count `.keys`; observe focus.
- Expected: 1; `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-522 | The search query is cleared when the panel is closed and opened again
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Type `abc`.
  4. Press Ctrl+/.
  5. Press Ctrl+/.
  6. Read the input value and count `.keys-row`.
- Expected: Value empty; 121 rows.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-523 | Ctrl+O pressed in the search box opens the open-note dialog and keeps focus in the box
- Area: Shortcut panel
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Seed one saved note (e.g. type `b`, wait 600 ms, press Alt+N).
  2. Press Ctrl+/.
  3. Click `.keys input`.
  4. Press Ctrl+O.
  5. Count `.open-dialog`; observe focus.
- Expected: 1; INPUT.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: Verified with a note seeded in storage instead of step 1.

### T-524 | Alt+N pressed in the search box opens a new note and focuses the editor
- Area: Shortcut panel
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `x`.
  2. Press Ctrl+/.
  3. Click `.keys input`.
  4. Press Alt+N.
  5. Wait 150 ms.
  6. Observe tabs and focus.
- Expected: Tabs `x`, `제목 없음` (active); focus `.ProseMirror`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-525 | 보기 → 단축키 일람 opens the panel and the keyboard icon closes it
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기` → `단축키 일람`.
  2. Count `.keys`; observe focus.
  3. Click `.bar-right .icon[data-command="view.shortcuts"]`.
  4. Count `.keys`.
- Expected: 1 with focus `.ProseMirror`; then 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-526 | Every shortcut listed in the panel produces the documented result when typed in math
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. For each `.keys-row` in the groups 구조 to 단위: press Ctrl+M, type the first trigger, press Escape, compare the rendered math with the label.
- Expected: Each trigger produces the named construct (104 rows in these groups).
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: Individual triggers are covered one by one elsewhere; this is the sweep to repeat after catalog changes.

### T-527 | The 파일 menu lists 새 노트 Alt+N, 노트 열기 Ctrl+O, 이름 바꾸기 F2, a separator, 파일로 내보내기 Ctrl+S, a separator and 노트 삭제
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Read the children of `.dd`.
- Expected: Exactly that order with two `.dd-sep`; 노트 삭제 shows no key.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-528 | The 편집 menu lists 실행 취소, 다시 실행, separator, 인라인 수식 넣기, 블록 수식 넣기, separator, 전체를 LaTeX로 복사 with their keys
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `편집`.
  2. Read the children of `.dd`.
- Expected: 실행 취소 Ctrl+Z, 다시 실행 Ctrl+Y, —, 인라인 수식 넣기 Ctrl+M, 블록 수식 넣기 Ctrl+Shift+M, —, 전체를 LaTeX로 복사 Ctrl+Shift+C.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-529 | The 보기 menu lists 단축키 일람, separator, 확대, 축소, 원래 크기, separator, 상태 표시줄
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기`.
  2. Read the children of `.dd`.
- Expected: 단축키 일람 Ctrl+/, —, 확대 Ctrl++, 축소 Ctrl+-, 원래 크기 Ctrl+0, —, 상태 표시줄 (no key).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-530 | Clicking an open menu title again closes the menu
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Click `파일`.
  3. Count `.dd`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-531 | Clicking another menu title while one menu is open switches to that menu
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Click `편집`.
  3. Read the titles of `.menu.open`.
- Expected: Only `편집` is open.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-532 | Escape closes an open menu
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Press Escape.
  3. Count `.dd`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-533 | Clicking outside an open menu closes it
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Click the editor at (600, 500).
  3. Count `.dd`.
- Expected: 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-534 | Typing while a menu is open still types into the note and leaves the menu open
- Area: Menu bar
- Kind: interaction
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Press the keys z, z.
  3. Observe the document JSON and `.dd`.
- Expected: Text `zz`; menu still open.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-535 | Escape with a menu open while editing math closes only the menu and stays in math
- Area: Menu bar
- Kind: interaction
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the key q.
  3. Click `편집`.
  4. Observe focus.
  5. Press Escape.
  6. Wait 100 ms.
  7. Observe focus and `.dd`.
- Expected: Focus MATH-FIELD before and after; no `.dd`.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-536 | 편집 → 인라인 수식 넣기 inserts inline math, focuses it and closes the menu
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `편집` → `인라인 수식 넣기`.
  2. Wait 150 ms.
  3. Observe focus and count `.dd`.
- Expected: MATH-FIELD; 0.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-537 | 편집 → 블록 수식 넣기 inserts block math after the current paragraph and focuses it
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `편집` → `인라인 수식 넣기`.
  2. Type `y`.
  3. Press Escape.
  4. Click `편집` → `블록 수식 넣기`.
  5. Wait 150 ms.
  6. Observe focus and the document JSON.
- Expected: Focus MATH-FIELD; JSON: paragraph with `mathInline` `y`, empty `mathBlock`, empty paragraph.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-538 | The inline-math icon clicked inside empty math leaves and deletes the math
- Area: Menu bar
- Kind: interaction
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Click `.bar-center .icon[data-command="edit.inlineMath"]`.
  3. Wait 150 ms.
  4. Observe focus and the document JSON.
- Expected: Focus `.ProseMirror`; no math node.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-539 | The block-math icon inserts block math after the current paragraph
- Area: Menu bar
- Kind: functional
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `r`.
  2. Click `.bar-center .icon[data-command="edit.blockMath"]`.
  3. Wait 150 ms.
  4. Observe the document JSON.
- Expected: Paragraph `r`, empty `mathBlock`, empty paragraph.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-540 | Clicking a menu or icon does not take focus out of the math being edited
- Area: Menu bar
- Kind: interaction
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the key q.
  3. Click `편집`.
  4. Observe focus.
- Expected: MATH-FIELD.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-541 | Ctrl+S and Ctrl+O work when the Korean IME reports Hangul jamo keys because the physical key code is used
- Area: Keyboard shortcuts
- Kind: functional
- Source: src/commands/keymap.ts, src/editor/keys.ts
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `hs`.
  2. Dispatch keydown `{key:"ㄴ", code:"KeyS", ctrlKey:true}` on the active element.
  3. Observe the download.
  4. Dispatch keydown `{key:"ㅐ", code:"KeyO", ctrlKey:true}`.
  5. Count `.open-dialog`.
- Expected: File `hs.md` with `hs` + LF; dialog count 1.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-542 | Cmd (Meta) works like Ctrl for the global shortcuts
- Area: Keyboard shortcuts
- Kind: functional
- Source: src/commands/keymap.ts, src/editor/keys.ts
- Preconditions: Browser at http://localhost:5182/ with one saved note `bbb`; clipboard permission granted.
- Steps:
  1. Seed or create one saved note.
  2. Press Meta+O.
  3. Count `.open-dialog`.
- Expected: 1.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:

### T-543 | Ctrl+N, Ctrl+T and Ctrl+W keep their browser meaning and are not used by the app
- Area: Keyboard shortcuts
- Kind: manual-only
- Source: src/commands/keymap.ts, src/editor/keys.ts
- Preconditions: Real Chrome at http://localhost:5182/.
- Steps:
  1. Press Ctrl+N.
  2. Observe whether a new browser window opens.
  3. Close it.
  4. Press Ctrl+T.
  5. Observe a new browser tab.
  6. Close it.
- Expected: The browser handles them; the app does not create a note (the app's new-note key is Alt+N).
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes:

### T-544 | Shortcuts work on an AZERTY keyboard layout
- Area: Keyboard shortcuts
- Kind: manual-only
- Source: src/commands/keymap.ts, src/editor/keys.ts
- Preconditions: Real Chrome at http://localhost:5182/ on a machine with an AZERTY layout.
- Steps:
  1. Switch the OS keyboard to French AZERTY.
  2. Press Ctrl+M.
  3. Type `x`.
  4. Press Escape.
  5. Press Ctrl+S.
  6. Press Ctrl+/ (the physical key that produces / with Shift on AZERTY).
- Expected: Inline math is created, the file downloads, and the panel opens or the limitation is documented.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes:

### T-545 | F2 pressed in the rename box does not restart the rename or lose the typed text
- Area: Keyboard shortcuts
- Kind: edge case
- Source: src/commands/keymap.ts, src/editor/keys.ts
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `abc`.
  2. Press F2.
  3. Type `zz`.
  4. Press F2.
  5. Read the rename box value.
- Expected: Value `zz`; box still focused.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes:
