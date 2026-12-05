# Verifier items V-1601 to V-1700

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-1601 | The page title is SimpleLaTeX and the document language is Korean
- Conventions: set 2
- Manual-only: no
- Area: Shell
- Source: index.html:1-12
- Preconditions: Fresh start.
- Steps:
  1. Observe `document.title`.
  2. Observe `document.documentElement.lang`.
- Expected: Title `SimpleLaTeX`; lang `ko`.
- Pass/Fail check: `document.title === 'SimpleLaTeX'` and `document.documentElement.lang === 'ko'`.

### V-1602 | The View menu item 상태 표시줄 hides the status bar and the choice survives a reload
- Conventions: set 1
- Manual-only: no
- Area: status bar visibility / session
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

### V-1603 | Typing rm then kg inside math gives an upright unit (observed \operatorname{kg} instead of \mathrm{kg})
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / styled placeholders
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

### V-1604 | File menu → 파일로 내보내기 downloads the same .md file as Ctrl+S
- Conventions: set 3
- Manual-only: no
- Area: Export to file / menu
- Source: src/commands/commands.ts:70-78, src/shell/MenuBar.tsx:81-84
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"hello","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일" in `.bar`
  2. Left-click `.dd-item[data-command="note.export"]` (파일로 내보내기)
  3. Observe the downloaded file name and content
- Expected: File "hello.md" with content "hello\n"; the dropdown closes.
- Pass/Fail check: Name "hello.md"; content "hello\n"; no `.dd` element.

### V-1605 | Ctrl+Shift+M inside inline math does nothing
- Conventions: set 1
- Manual-only: no
- Area: inline math keys
- Source: src/editor/nodes/mathNodeView.ts:346-347
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+Shift+M.
  4. Observe the editor JSON and focus.
- Expected: document still one paragraph with math `x`; no mathBlock; focus in the math field.
- Pass/Fail check: no `mathBlock` in JSON; activeElement `MATH-FIELD`.

### V-1606 | When a backup file holds the same note twice, the newer copy is imported
- Conventions: set 1
- Manual-only: no
- Area: backup import merge
- Source: src/state/backup.ts:60-65
- Preconditions: Fresh start; backup with two `n1` entries, `a` at T and `b` at T+1; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the confirm count and the stored `n1`.
- Expected: `노트 1개를 가져올까요?…`; stored text `b`.
- Pass/Fail check: as stated.

### V-1607 | Typing [ in math inserts an auto-sized pair of square brackets
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:40, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key [
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\lbrack\right\rbrack`.
- Pass/Fail check: `document.activeElement.value` equals `\left\lbrack\right\rbrack` exactly (read before the final Escape).

### V-1608 | A line without a relation operator is placed in the right cell and copies as &content
- Conventions: set 2
- Manual-only: no
- Area: Block math / alignment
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

### V-1609 | Only the letter in the bf placeholder is bold so bf F = ma gives \mathbf{F}=ma
- Conventions: set 2
- Manual-only: no
- Area: Styled placeholder fix
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64, src/editor/mathlive/setup.ts:24-27
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, f, F, =, m, a one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\mathbf{F}=ma`.
- Pass/Fail check: value equals `\mathbf{F}=ma`.

### V-1610 | The backup export includes existing :broken originals and the raw text of unreadable notes under broken
- Conventions: set 3
- Manual-only: no
- Area: Backup / export
- Source: src/state/workspace.ts:577-583
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"a","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n1:broken` = `OLD`; `simplelatex:note:n9` = `{bad`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  3. Open the downloaded JSON file in a text editor (or capture it via the download)
  4. Observe the `broken` object
- Expected: broken = {"n1":"OLD","n9":"{bad"}.
- Pass/Fail check: As stated.

### V-1611 | Ctrl+C inside an inline math field with a partial selection copies only the selection wrapped in single dollars
- Conventions: set 2
- Manual-only: no
- Area: Copy inside math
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

### V-1612 | Typing Gamma inside math produces \Gamma
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:86
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys G, a, m, m, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Gamma`.
- Pass/Fail check: field value exactly `\Gamma`.

### V-1613 | Typing x_1 inside math produces the subscript x_1
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:36
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, _, 1 one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x_1`.
- Pass/Fail check: field value `x_1`.

### V-1614 | Inline and block math fields scale with the editor zoom
- Conventions: set 3
- Manual-only: no
- Area: Zoom / math
- Source: src/styles/app.css:72-97
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x^2"}}]},{"type":"mathBlock","attrs":{"latex":"y=1"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `document.querySelector("math-field").getBoundingClientRect().height`
  2. Press Ctrl+=
  3. Press Ctrl+=
  4. Press Ctrl+=
  5. Press Ctrl+=
  6. Press Ctrl+=
  7. Observe the same height
- Expected: Height grows by roughly 1.5x.
- Pass/Fail check: Second height / first height between 1.3 and 1.7.

### V-1615 | Typing beta inside math produces \beta
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:64
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\beta`.
- Pass/Fail check: field value exactly `\beta`.

### V-1616 | Backspace right after the alpha shortcut converts it back to the typed letters alph instead of deleting the whole symbol
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / Backspace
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

### V-1617 | Ctrl+S while a \command is still being typed in math includes that command in the exported file
- Conventions: set 1
- Manual-only: no
- Area: export .md with latex mode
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

### V-1618 | The disabled MathLive shortcut lb does not convert when typed in math (input lb), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `lb` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `lb`.

### V-1619 | Closing the tab of an empty untitled note deletes that note completely
- Conventions: set 2
- Manual-only: no
- Area: Tabs / close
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

### V-1620 | Typing int at the start of a math field converts to a plain integral sign without limit placeholders
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:32, src/editor/mathlive/shortcutCatalog.ts:103, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\int`.
- Pass/Fail check: `document.activeElement.value` equals `\int` exactly (read before the final Escape).

### V-1621 | The search query is cleared when the panel is closed and opened again
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel search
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

### V-1622 | In inline math, typing minus then plus produces the minus-plus sign
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:62, src/editor/mathlive/shortcutCatalog.ts:136
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, + one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\mp`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\mp` exactly.

### V-1623 | The 편집 menu lists 실행 취소, 다시 실행, separator, 인라인 수식 넣기, 블록 수식 넣기, separator, 전체를 LaTeX로 복사 with their keys
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `편집`.
  2. Read the children of `.dd`.
- Expected: 실행 취소 Ctrl+Z, 다시 실행 Ctrl+Y, —, 인라인 수식 넣기 Ctrl+M, 블록 수식 넣기 Ctrl+Shift+M, —, 전체를 LaTeX로 복사 Ctrl+Shift+C.
- Pass/Fail check: As stated.

### V-1624 | An empty untitled stored note that is not open is deleted from storage on load, while an empty note with a custom title is kept
- Conventions: set 3
- Manual-only: no
- Area: Loading / cleanup
- Source: src/state/workspace.ts:165-170, src/state/notes.ts:59
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"a","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n5` = `{"version":1,"id":"n5","title":"제목 없음","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph"}]},"updatedAt":1700000000000}`; `simplelatex:note:n6` = `{"version":1,"id":"n6","title":"Kept","titleEdited":true,"doc":{"type":"doc","content":[{"type":"paragraph"}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: n5 removed; n6 kept.
- Pass/Fail check: Keys include simplelatex:note:n6 and not simplelatex:note:n5.

### V-1625 | Small Ctrl+wheel deltas are accumulated and zoom only once their sum reaches 50 pixels
- Conventions: set 3
- Manual-only: no
- Area: Zoom / wheel
- Source: src/commands/keymap.ts:50, src/commands/keymap.ts:75-80
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a Ctrl+wheel with deltaY 20 over the editor (e.g. Playwright `page.keyboard.down("Control"); page.mouse.wheel(0, 20)`)
  2. Dispatch another with deltaY 20 within 100 ms
  3. Observe the text of `.status [data-status="zoom"]`
  4. Dispatch a third with deltaY 20 within 100 ms
  5. Observe the text of `.status [data-status="zoom"]`
- Expected: "100%" after 40, "90%" after 60.
- Pass/Fail check: As stated.

### V-1626 | In inline math, typing bmat produces a 2x2 bracketed matrix of placeholders
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:14, src/editor/mathlive/shortcutCatalog.ts:44
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, m, a, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}` exactly.

### V-1627 | Typing Delta in an inline math field converts it to the Greek letter \Delta
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:87, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys D, e, l, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Delta`.
- Pass/Fail check: `document.activeElement.value` equals `\Delta` exactly (read before the final Escape).

### V-1628 | Ctrl+S while the open-note dialog is shown closes the dialog and downloads the current note
- Conventions: set 2
- Manual-only: no
- Area: Export / dialogs
- Source: src/commands/commands.ts:133-137, src/shell/OpenNoteDialog.tsx:28-35
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted. Downloads allowed.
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

### V-1629 | After Ctrl+A the status bar shows the end of the last paragraph
- Conventions: set 1
- Manual-only: no
- Area: status bar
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

### V-1630 | Reloading restores the open tabs, their order and the active tab
- Conventions: set 2
- Manual-only: no
- Area: Persistence / session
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

### V-1631 | File menu → 새 노트 opens a new 제목 없음 tab to the right of the current tab
- Conventions: set 3
- Manual-only: no
- Area: Tabs / new note
- Source: src/commands/commands.ts:67
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.new"]` (새 노트)
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, second, *제목 없음, third; dropdown closed.
- Pass/Fail check: Tab list as stated.

### V-1632 | In inline math, typing f and two apostrophes produces f^{\prime\prime} instead of MathLive's \doubleprime
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:79
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, ', ' one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `f^{\prime\prime}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `f^{\prime\prime}` exactly.

### V-1633 | An invalid session field falls back to its default while valid fields are kept
- Conventions: set 1
- Manual-only: no
- Area: session restore
- Source: src/state/session.ts:42-53
- Preconditions: Session `{"version":1,"openTabIds":[],"activeTabId":null,"zoom":120,"theme":"blue","shortcutPanelOpen":"yes","statusBarVisible":false}`; reloaded.
- Steps:
  1. Observe `data-theme`, the `.keys` panel, `.status` and (after showing it via 보기 → 상태 표시줄) the zoom.
- Expected: no `data-theme` (system); panel closed; status bar hidden; zoom 120%.
- Pass/Fail check: as stated.

### V-1634 | Copying trims spaces around a formula
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:256-260, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"  x  "}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$x$` (byte for byte).

### V-1635 | \unicode{"41} is output as the character A
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:59-72,178-200
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\unicode{"41}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$A$`.
- Pass/Fail check: exact string.

### V-1636 | In inline math, typing varepsilon produces \varepsilon
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:96
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, a, r, e, p, s, i, l, o, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\varepsilon`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\varepsilon` exactly.

### V-1637 | In inline math, typing ch stays as the plain characters c h because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ch`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ch` exactly.

### V-1638 | Double-clicking a tab title opens the rename box for that tab with the whole title selected
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/shell/TabBar.tsx:101-103, src/shell/TabBar.tsx:30-36
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Double-click the title text of `.tab[data-note-id="n1"]`
  2. Observe `document.activeElement.className`, `.value`, `.selectionStart`, `.selectionEnd`
- Expected: Tab "first" becomes active and shows `input.tab-rename` with value "first", selection 0–5.
- Pass/Fail check: className "tab-rename"; value "first"; selectionStart 0; selectionEnd 5.

### V-1639 | On macOS, Cmd+= / Cmd+- / Cmd+0 control the editor zoom instead of the browser zoom
- Conventions: set 3
- Manual-only: yes
- Area: Zoom / macOS
- Source: src/commands/keymap.ts:34
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Chrome on macOS.
- Steps:
  1. Press Cmd+=
  2. Observe the text of `.status [data-status="zoom"]`
  3. Press Cmd+0
  4. Observe the text of `.status [data-status="zoom"]`
- Expected: "110%" then "100%"; browser page zoom unchanged.
- Pass/Fail check: As stated.

### V-1640 | Typing det inside math produces \det
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:55
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\det`.
- Pass/Fail check: field value `\det`.

### V-1641 | Ctrl+M pressed inside inline math leaves the math to the text after it
- Conventions: set 2
- Manual-only: no
- Area: Inline math / exit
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

### V-1642 | Typing rho in an inline math field converts it to the Greek letter \rho
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:78, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, h, o one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\rho`.
- Pass/Fail check: `document.activeElement.value` equals `\rho` exactly (read before the final Escape).

### V-1643 | Typing eta in an inline math field converts it to the Greek letter \eta
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:69, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\eta`.
- Pass/Fail check: `document.activeElement.value` equals `\eta` exactly (read before the final Escape).

### V-1644 | Alt+Enter inside inline math is blocked and does not add a MathLive row or exit the math
- Conventions: set 3
- Manual-only: no
- Area: Inline math / key handling
- Source: src/editor/nodes/mathNodeView.ts:356, src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press Alt+Enter
  4. Press the key y
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Focus remains in the math field; value is "xy".
- Pass/Fail check: `document.activeElement.tagName === "MATH-FIELD"` and `.value === "xy"`.

### V-1645 | Backspace after the character typed right after a shortcut (3km then x) deletes only x
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:40-45, src/editor/mathlive/shortcutBackspace.ts:75-77
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, k, m, x one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{km}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{km}}` exactly (read before the final Escape).

### V-1646 | Pressing Enter in text starts a new paragraph and the status bar moves to line 2 column 1
- Conventions: set 2
- Manual-only: no
- Area: Text editing / status bar
- Source: src/editor/cursorInfo.ts:27-40
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Observe `[data-status="position"]` and the document JSON.
- Expected: Position `줄 2, 열 1`; document has two paragraphs, the first `ab`, the second empty.
- Pass/Fail check: position text `줄 2, 열 1`; `getJSON().content.length === 2`.

### V-1647 | In inline math, typing iiint produces the triple integral \iiint
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:35, src/editor/mathlive/shortcutCatalog.ts:105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i, i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\iiint`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\iiint` exactly.

### V-1648 | The auto title returns to 제목 없음 when all text is deleted
- Conventions: set 2
- Manual-only: no
- Area: Notes / auto title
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

### V-1649 | Deleting all content of a block math with Backspace and one more Backspace removes the block
- Conventions: set 1
- Manual-only: no
- Area: block math cleanup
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

### V-1650 | 보기 → 상태 표시줄 clicked again shows the status bar with current values
- Conventions: set 2
- Manual-only: no
- Area: View / status bar
- Source: src/state/workspace.ts:539-542
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `ab`.
  2. Click `보기` → `상태 표시줄`.
  3. Click `보기` → `상태 표시줄`.
  4. Read the position and chars cells.
- Expected: `줄 1, 열 3` and `2자`.
- Pass/Fail check: As stated.

### V-1651 | On a fresh start the session key is written with version 1, one open tab id, zoom 100, theme system, panel closed and status bar visible
- Conventions: set 2
- Manual-only: no
- Area: Persistence / session
- Source: src/state/workspace.ts:114-123, src/state/session.ts:18-25,55-57
- Preconditions: Fresh start.
- Steps:
  1. Read localStorage key `simplelatex:session`.
- Expected: JSON `{"version":1,"openTabIds":[<id>],"activeTabId":<same id>,"zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}` where `<id>` is a UUID equal to `window.__simplelatex.notes.activeId()`.
- Pass/Fail check: Parsed session: `version===1`, `openTabIds.length===1`, `activeTabId===openTabIds[0]`, `zoom===100`, `theme==='system'`, `shortcutPanelOpen===false`, `statusBarVisible===true`.

### V-1652 | The menu bar icons have tooltips naming the command and its shortcut
- Conventions: set 3
- Manual-only: no
- Area: Menus / icons
- Source: src/commands/commands.ts:140-142, src/shell/MenuBar.tsx:16-29
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `[...document.querySelectorAll(".bar .icon")].map(i => i.title)`
- Expected: ["인라인 수식 넣기 (Ctrl+M)","블록 수식 넣기 (Ctrl+Shift+M)","전체를 LaTeX로 복사 (Ctrl+Shift+C)","단축키 일람 (Ctrl+/)","설정"].
- Pass/Fail check: As stated.

### V-1653 | In inline math, typing alpha produces the Greek letter \alpha
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:63
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\alpha`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\alpha` exactly.

### V-1654 | Copy all joins a row that has three cells into two cells aligned at the relation
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-1655 | Alt+N opens a new 제목 없음 tab, selects it and puts the caret in its empty editor
- Conventions: set 1
- Manual-only: no
- Area: tabs / new note
- Source: src/state/workspace.ts:389-399, src/commands/commands.ts:67
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Alt+N.
  3. Observe `.tab` titles, `.tab.on`, the editor text and the focused element.
- Expected: two tabs `ab`, `제목 없음`; the second is `.on`; the editor is empty and focused.
- Pass/Fail check: as stated.

### V-1656 | The disabled MathLive shortcut dt does not convert when typed in math (input dt), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `dt` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `dt`.

### V-1657 | A line whose first relation is inside braces is not split at that inner relation
- Conventions: set 1
- Manual-only: no
- Area: block math alignment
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

### V-1658 | Ctrl+Shift+C while typing in a math field copies the current uncommitted math value and leaves focus in the math
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / math commit
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts:115-117
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys v, Space one at a time
  2. Press Ctrl+M
  3. Press the keys a, +, b one at a time
  4. Press Ctrl+Shift+C
  5. Wait 250 ms
  6. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  7. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Clipboard "v $a+b$"; the math field still has focus with value "a+b".
- Pass/Fail check: Clipboard === `v $a+b$`; activeElement MATH-FIELD.

### V-1659 | Switching tabs away from an empty math field deletes that math node
- Conventions: set 1
- Manual-only: no
- Area: tabs / switch with math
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

### V-1660 | Typing del in an inline math field converts it to \partial
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:108, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, e, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\partial`.
- Pass/Fail check: `document.activeElement.value` equals `\partial` exactly (read before the final Escape).

### V-1661 | Typing nu inside math produces \nu
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:75
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, u one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nu`.
- Pass/Fail check: field value exactly `\nu`.

### V-1662 | Moving the pointer to another menu title while a menu is open does not switch menus
- Conventions: set 1
- Manual-only: no
- Area: menu bar
- Source: src/shell/MenuBar.tsx:63-68 (no hover handling)
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Move the mouse over `.bar .menu` with text `보기`.
  3. Observe which menu is open.
- Expected: (as coded) `파일` stays open (desktop menus usually follow the pointer; note if this is considered a defect).
- Pass/Fail check: record which menu is open.

### V-1663 | Ctrl+C on a partial selection that includes an inline math copies only the selected part with the math as $...$
- Conventions: set 1
- Manual-only: no
- Area: selection copy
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

### V-1664 | ArrowDown on the last line of a block math exits to the paragraph after it
- Conventions: set 3
- Manual-only: no
- Area: Block math / navigation
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the key x
  3. Press ArrowDown
  4. Observe the text of `.status [data-status="mode"]` and the text of `.status [data-status="position"]`
- Expected: Mode 문장 모드, position "줄 2, 열 1".
- Pass/Fail check: Mode "문장 모드"; position "줄 2, 열 1"; block latex "x".

### V-1665 | ArrowRight from the text position directly before an inline math enters the math with the caret at its start
- Conventions: set 3
- Manual-only: no
- Area: Inline math / navigation
- Source: src/editor/nodes/mathKeymap.ts:100-140, src/editor/mathlive/setup.ts:66-71
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowRight
  2. Observe the text of `.status [data-status="position"]`
  3. Press ArrowRight
  4. Observe the text of `.status [data-status="mode"]`
  5. Press the key z
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The first ArrowRight puts the caret after "a" (line 1, column 2); the second enters the math (수식 모드); z is inserted at the start of the math.
- Pass/Fail check: Mode cell "수식 모드" after the second ArrowRight; the mathInline latex becomes "zxy".

### V-1666 | Ctrl+C with an empty text selection is not intercepted by the app
- Conventions: set 2
- Manual-only: no
- Area: Copy selection / empty
- Source: src/editor/serialize/clipboard.ts:27
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Dispatch a synthetic `copy` event at `.ProseMirror` (caret collapsed).
  3. Observe `event.defaultPrevented` and `clipboardData.getData('text/plain')`.
- Expected: defaultPrevented false; text/plain empty.
- Pass/Fail check: values as stated.

### V-1667 | Typing >->> inside math does not produce \twoheadrightarrowtail
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:94
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, -, >, > one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: no `\twoheadrightarrowtail` in the value (e.g. `\gt\to\gt` style output).
- Pass/Fail check: field value does not contain `twoheadrightarrowtail`.

### V-1668 | Typing mod inside math produces \bmod followed by a placeholder and copies as $\bmod$
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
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

### V-1669 | Deleting a note while typing in its math field discards the pending save so the deleted note is not written back
- Conventions: set 3
- Manual-only: no
- Area: Delete note / math
- Source: src/state/workspace.ts:485-487
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key q
  4. Left-click the menu label "파일"
  5. Left-click `.dd-item[data-command="note.delete"]`
  6. Click OK in the confirm dialog
  7. Wait 800 ms
  8. Observe `localStorage.getItem("simplelatex:note:n2")`
- Expected: null (the note is not recreated by a late autosave).
- Pass/Fail check: Value === null.

### V-1670 | A key typed immediately after Ctrl+M goes into the new math field and not into the text
- Conventions: set 1
- Manual-only: no
- Area: inline math focus timing
- Source: src/editor/mathlive/setup.ts:61-71
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x with no wait in between (0 ms delay).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` and the editor JSON.
- Expected: the math field value is `x`; no text node `x` in the paragraph.
- Pass/Fail check: `document.activeElement.value === 'x'`; JSON has no `text` node.

### V-1671 | Ctrl+Shift+Z pressed inside an inline math redoes the change that Ctrl+Z undid
- Conventions: set 3
- Manual-only: no
- Area: Undo / inside math
- Source: src/editor/nodes/mathNodeView.ts:334-337
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Wait 700 ms
  4. Press the keys +, 1 one at a time
  5. Wait 300 ms
  6. Press Ctrl+Z
  7. Wait 200 ms
  8. Press Ctrl+Shift+Z
  9. Wait 200 ms
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Latex returns to "x+1".
- Pass/Fail check: mathInline latex "x+1".

### V-1672 | In inline math, typing argmax produces an arg max operator with a subscript placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:53
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, g, m, a, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}` exactly.

### V-1673 | In inline math, typing 3mm produces the number 3 with an upright millimetre unit
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, m, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `3\operatorname{\mathrm{mm}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `3\operatorname{\mathrm{mm}}` exactly.

### V-1674 | ArrowRight at the end of the last line of aligned block math leaves the math into the paragraph after it
- Conventions: set 2
- Manual-only: no
- Area: Block math / arrow exit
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

### V-1675 | Copying a selection does not write any text/html to the clipboard
- Conventions: set 2
- Manual-only: no
- Area: Copy selection / formats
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

### V-1676 | Korean text typed with a real IME in the editor is inserted correctly and Enter during composition does not split the syllable
- Conventions: set 3
- Manual-only: yes
- Area: Text editing / Korean IME
- Source: src/editor/noteSwitch.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME.
- Steps:
  1. Switch the IME to Korean
  2. Type 안녕 (physical keys D, K, S, S, U, D)
  3. Press Enter
  4. Type 하세요
  5. Observe the editor text
- Expected: Two paragraphs "안녕" and "하세요", no stray jamo.
- Pass/Fail check: As stated.

### V-1677 | Enter in the open-note dialog opens the selected note in a new tab to the right of the current tab
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:39-41, src/state/workspace.ts:463-474
- Preconditions: Browser at http://localhost:5173/.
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

### V-1678 | Importing a backup whose notes field is not an array shows 백업 파일을 읽지 못했습니다
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/backup.ts:41
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file obj.json on disk with exactly this content: `{"app":"simplelatex","version":1,"notes":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file obj.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "백업 파일을 읽지 못했습니다".
- Pass/Fail check: As stated.

### V-1679 | In inline math, typing erf produces \operatorname{erf}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:59
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, r, f one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{erf}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{erf}` exactly.

### V-1680 | Pasting with a malformed internal JSON falls back to the plain-text part
- Conventions: set 1
- Manual-only: no
- Area: internal paste robustness
- Source: src/editor/serialize/clipboard.ts:51-55,73-75
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` event with `application/x-simplelatex+json` = `{bad json` and `text/plain` = `fallback`.
  2. Observe the editor JSON.
- Expected: text `fallback` inserted; no error.
- Pass/Fail check: JSON text contains `fallback`; no page error.

### V-1681 | Copy all checks inline math in inline mode and block math in display mode so \tag warns only inline
- Conventions: set 2
- Manual-only: no
- Area: Copy all / KaTeX validation
- Source: src/editor/serialize/validate.ts:10-21
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-1682 | Ctrl+Alt+O (AltGr combinations) does not open the open-note dialog
- Conventions: set 3
- Manual-only: no
- Area: Keyboard shortcuts
- Source: src/commands/keymap.ts:37
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Alt+O
  2. Observe whether `.open-dialog` exists
- Expected: No dialog.
- Pass/Fail check: As stated.

### V-1683 | Backspace in an empty inline math deletes the math and puts the caret where it was in the text
- Conventions: set 2
- Manual-only: no
- Area: Inline math / deletion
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

### V-1684 | The disabled MathLive shortcut nn does not convert when typed in math (input nn), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `nn` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `nn`.

### V-1685 | An empty note that was renamed is kept and listed in the open-note dialog
- Conventions: set 1
- Manual-only: no
- Area: rename / storage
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

### V-1686 | Copy all converts \mleft and \mright to \left and \right
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation
- Source: src/editor/serialize/normalize.ts:12-13
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-1687 | In inline math, typing rad directly after a letter (x, r, a, d) is not converted to a unit
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:75-76
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, r, a, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `xrad`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `xrad` exactly.

### V-1688 | Importing a backup with new notes asks for confirmation, adds them without opening tabs and shows 노트 N개를 가져왔습니다
- Conventions: set 1
- Manual-only: no
- Area: backup import
- Source: src/state/workspace.ts:591-641
- Preconditions: Fresh start; a backup file with 2 notes not in this browser; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the backup file in the file chooser.
  4. Observe the confirm message, the notice, the tabs and the Ctrl+O list.
- Expected: confirm `노트 2개를 가져올까요? 같은 노트가 있으면 더 최근에 고친 쪽을 남깁니다.`; notice `노트 2개를 가져왔습니다`; tabs unchanged; both notes in the list.
- Pass/Fail check: as stated.

### V-1689 | Ctrl+Shift+O does not open the open-note dialog
- Conventions: set 3
- Manual-only: no
- Area: Keyboard shortcuts
- Source: src/commands/keymap.ts:39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+O
  2. Observe whether `.open-dialog` exists
- Expected: No dialog.
- Pass/Fail check: As stated.

### V-1690 | When tabs overflow the tab bar, the selected tab is scrolled into view
- Conventions: set 1
- Manual-only: no
- Area: tabs / overflow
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

### V-1691 | Starting a Korean IME composition while the open-note dialog is shown closes it
- Conventions: set 1
- Manual-only: yes
- Area: open dialog / IME
- Source: src/shell/OpenNoteDialog.tsx:52-53
- Preconditions: Real Chrome; Korean IME on; Fresh start; one saved note.
- Steps:
  1. Press Ctrl+O.
  2. Press the key g (starting composition of ㅎ).
  3. Observe the dialog and the editor.
- Expected: the dialog closes; the composed character goes to the editor where the caret was (nothing typed into a hidden spot).
- Pass/Fail check: as stated.

### V-1692 | Typing Omega inside math produces the capital \Omega
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:95
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys O, m, e, g, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Omega`.
- Pass/Fail check: field value exactly `\Omega`.

### V-1693 | On an import tie in modification time the local note is kept
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Browser at http://localhost:5173/; a backup file with one note id `aaa`, title `remote`, text `remote`, updatedAt 5.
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

### V-1694 | Ctrl+O lists saved notes newest first with today's times as 오늘 HH:MM and older dates as M월 D일
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:13-89, src/state/notes.ts:69-76
- Preconditions: Browser at http://localhost:5173/ on 2026-12-05 local time.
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

### V-1695 | Each tab keeps its own content when switching between tabs by clicking
- Conventions: set 2
- Manual-only: no
- Area: Tabs / switching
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

### V-1696 | Typing dt inside math stays the letters dt because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:91
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `dt`.
- Pass/Fail check: field value exactly `dt`.

### V-1697 | Copy all converts MathLive-only commands differentialD, exponentialE and imaginaryI to upright d, e and i
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation
- Source: src/editor/serialize/normalize.ts:6-14,219-224
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-1698 | Enter with the caret in the middle of a line adds an empty line after it without splitting the line
- Conventions: set 1
- Manual-only: no
- Area: block math rows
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

### V-1699 | Ctrl+O while the settings popover is open closes it and opens the open-note dialog
- Conventions: set 3
- Manual-only: no
- Area: Settings / shortcuts
- Source: src/shell/SettingsPopover.tsx:53-56, src/commands/commands.ts:133-137
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Press Ctrl+O
  3. Observe whether `.settings` and `.open-dialog` exist
- Expected: Settings closed; dialog open.
- Pass/Fail check: As stated.

### V-1700 | Typing 3cm in an inline math field converts it to 3\operatorname{\mathrm{cm}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, c, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{cm}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{cm}}` exactly (read before the final Escape).
