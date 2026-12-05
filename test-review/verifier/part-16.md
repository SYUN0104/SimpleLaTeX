# Verifier items V-1501 to V-1600

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-1501 | Typing x^2 in inline math and pressing Esc commits the formula, puts the text caret right after the math and returns the status bar to 문장 모드
- Conventions: set 3
- Manual-only: no
- Area: Inline math / exit
- Source: src/editor/nodes/mathNodeView.ts:343-345, src/editor/nodes/mathNodeView.ts:470-498, src/editor/nodes/mathNodeView.ts:414-435
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c, Space one at a time
  2. Press Ctrl+M
  3. Press the keys x, ^, 2 one at a time
  4. Press Escape
  5. Press the key d
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  7. Observe the text of `.status [data-status="mode"]`
- Expected: Paragraph content is text "abc ", mathInline latex "x^2", text "d" (the d goes after the math). Mode cell reads "문장 모드".
- Pass/Fail check: Document JSON paragraph content equals `[{"type":"text","text":"abc "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":"d"}]`; mode cell text is "문장 모드".

### V-1502 | In inline math, typing nthroot produces an n-th root with two empty placeholders
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:39
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, t, h, r, o, o, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sqrt[\placeholder{}]{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sqrt[\placeholder{}]{\placeholder{}}` exactly.

### V-1503 | Copying converts MathLive's \imaginaryI to the standard \mathrm{i}
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\imaginaryI"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\mathrm{i}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\mathrm{i}$` (byte for byte).

### V-1504 | Backspace right after the sinh shortcut goes back to the sin function
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / Backspace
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

### V-1505 | Ctrl+M pressed while the open-note dialog is open is blocked: no math is inserted and the dialog stays open
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog / key blocking
- Source: src/shell/OpenNoteDialog.tsx:28-34
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press Ctrl+M
  3. Observe whether `.open-dialog` exists
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Dialog still open; no mathInline.
- Pass/Fail check: `.open-dialog` present; JSON without mathInline.

### V-1506 | Typing lambda in an inline math field converts it to the Greek letter \lambda
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:73, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, a, m, b, d, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\lambda`.
- Pass/Fail check: `document.activeElement.value` equals `\lambda` exactly (read before the final Escape).

### V-1507 | A two-line block math (a=b+c then =d) is copied with Ctrl+Shift+C as an aligned environment with & before each relation
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line export
- Source: src/editor/serialize/aligned.ts:261-266, src/editor/serialize/normalize.ts:256-260
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b, +, c one at a time
  3. Press Enter
  4. Press the keys =, d one at a time
  5. Press Escape
  6. Press Ctrl+Shift+C
  7. Wait 250 ms
  8. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard text `$$\begin{aligned} a &=b+c \\ &=d \end{aligned}$$`.
- Pass/Fail check: Clipboard equals exactly `$$\begin{aligned} a &=b+c \\ &=d \end{aligned}$$`.

### V-1508 | Importing a backup whose copies all have the same updatedAt as existing notes keeps the existing notes and says 가져올 새 노트가 없습니다
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/backup.ts:66-69, src/state/workspace.ts:601-606
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file same.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n1","title":"CHANGED","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"CHANGED"}]}]},"updatedAt":1700000000000}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file same.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
  6. Left-click `.tab[data-note-id="n1"]`
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: No confirm; notice "가져올 새 노트가 없습니다"; n1 still "first".
- Pass/Fail check: As stated.

### V-1509 | A new untitled note that has never received content is not written to localStorage
- Conventions: set 2
- Manual-only: no
- Area: Persistence / notes
- Source: src/state/workspace.ts:144-148,363-368; src/state/notes.ts:59
- Preconditions: Fresh start.
- Steps:
  1. Wait 1000 ms.
  2. List all localStorage keys.
- Expected: Only `simplelatex:session` exists; no `simplelatex:note:*` key.
- Pass/Fail check: `Object.keys(localStorage)` equals `['simplelatex:session']`.

### V-1510 | Typing arsinh inside math produces \operatorname{arsinh}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, s, i, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arsinh}`.
- Pass/Fail check: field value exactly `\operatorname{arsinh}`.

### V-1511 | Importing a backup asks 노트 N개를 가져올까요? and on OK adds new notes, replaces older copies with newer ones and shows 노트 N개를 가져왔습니다
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:592-640, src/state/backup.ts:60-70
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file b.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n2","title":"second NEW","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second NEW"}]}]},"updatedAt":1800000000000},{"id":"n1","title":"first OLD","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first OLD"}]}]},"updatedAt":1600000000000},{"id":"n5","title":"fifth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fifth"}]}]},"updatedAt":1700000000500}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file b.json and confirm
  5. Observe the confirm text
  6. Click OK
  7. Observe the text of `.status [data-status="mode"] .notice`
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  9. Press Ctrl+O
  10. Observe the `.open-title` texts
- Expected: Confirm "노트 2개를 가져올까요? 같은 노트가 있으면 더 최근에 고친 쪽을 남깁니다."; notice "노트 2개를 가져왔습니다"; the active note n2 now shows "second NEW"; n1 stays "first"; n5 "fifth" listed.
- Pass/Fail check: As stated.

### V-1512 | Clicking an existing inline math focuses it, shows the accent outline and switches the status bar to 수식 모드
- Conventions: set 2
- Manual-only: no
- Area: Inline math / mouse entry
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

### V-1513 | Importing a file that is not valid JSON shows 백업 파일을 읽지 못했습니다
- Conventions: set 1
- Manual-only: no
- Area: backup import errors
- Source: src/state/workspace.ts:595-600
- Preconditions: Fresh start; a file containing `{oops`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice.
- Expected: `백업 파일을 읽지 못했습니다` (shown about 4 s).
- Pass/Fail check: notice text.

### V-1514 | The README example (원의 방정식은 then x^2+y^2=r^2 in inline math) copies as 원의 방정식은 $x^2+y^2=r^2$
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX
- Source: README.md "Usage" example, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert the text "원의 방정식은 " (with the trailing space) via the Korean IME (automation: `page.keyboard.insertText`)
  2. Press Ctrl+M
  3. Press the keys x, ^, 2, +, y, ^, 2, =, r, ^, 2 one at a time
  4. Press Escape
  5. Press Ctrl+Shift+C
  6. Wait 250 ms
  7. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard "원의 방정식은 $x^2+y^2=r^2$".
- Pass/Fail check: Clipboard === `원의 방정식은 $x^2+y^2=r^2$`.

### V-1515 | When the tab bar overflows the active tab is scrolled into view
- Conventions: set 2
- Manual-only: no
- Area: Tabs / layout
- Source: src/shell/TabBar.tsx:77-80
- Preconditions: Browser window 600x500 at http://localhost:5173/ after `localStorage.clear()` and reload.
- Steps:
  1. Repeat 8 times: type `n<i>` (n0, n1, …) then press Alt+N.
  2. Wait 200 ms.
  3. Read `.tabs` scrollLeft, scrollWidth, clientWidth and the bounding box of `.tab.on`.
- Expected: scrollWidth > clientWidth, scrollLeft > 0, and the active tab lies within the visible strip (its right edge ≤ 600).
- Pass/Fail check: Observed values satisfy the inequalities.

### V-1516 | A stored note that fails the editor schema opens empty with a notice and its original is preserved on first save
- Conventions: set 1
- Manual-only: no
- Area: corrupt notes
- Source: src/state/workspace.ts:343-347,219-224, src/editor/noteSwitch.ts:86-89
- Preconditions: Note `n1` with doc `{"type":"doc","content":[{"type":"heading","content":[{"type":"text","text":"x"}]}]}`; session opens `n1`; reloaded.
- Steps:
  1. Observe the notice and the editor.
  2. Press the key a.
  3. Wait 600 ms.
  4. Observe `simplelatex:note:n1:broken` and `simplelatex:note:n1`.
- Expected: notice `노트를 읽지 못해 빈 노트로 열었습니다 (원본은 보관)`; empty editor; after saving, `:broken` holds the original string and the note holds `a`.
- Pass/Fail check: as stated.

### V-1517 | Typing Psi inside math produces \Psi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:94
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys P, s, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Psi`.
- Pass/Fail check: field value exactly `\Psi`.

### V-1518 | Enter in an empty open-note dialog just closes it
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/shell/OpenNoteDialog.tsx:39-41
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+O.
  2. Press Enter.
  3. Press the key a.
  4. Observe `.open-dialog` and the editor text.
- Expected: dialog gone; editor `a` (no new paragraph).
- Pass/Fail check: as stated.

### V-1519 | Existing :broken backup keys in storage are not counted as notes and produce no notice
- Conventions: set 3
- Manual-only: no
- Area: Loading / backups
- Source: src/state/notes.ts:145
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n1:broken` = `RAW`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
  2. Press Ctrl+O
  3. Observe the number of `.open-item` rows
- Expected: No notice; one row.
- Pass/Fail check: `.notice` absent; 1 row.

### V-1520 | The selected item scrolls into view in a long list
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/shell/OpenNoteDialog.tsx:64-66
- Preconditions: Storage seeded with 40 notes (titles `N01`…`N40`, increasing updatedAt); reloaded.
- Steps:
  1. Press Ctrl+O.
  2. Press ArrowDown 39 times.
  3. Observe whether `.open-item.sel` is inside the visible area of `.open-dialog`.
- Expected: visible (the last item `N01`).
- Pass/Fail check: item rect within dialog rect.

### V-1521 | View menu 확대, 축소 and 원래 크기 change the zoom like the shortcuts
- Conventions: set 3
- Manual-only: no
- Area: Zoom / menu
- Source: src/commands/commands.ts:113-123
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "보기"
  2. Left-click `.dd-item[data-command="view.zoomIn"]`
  3. Observe the text of `.status [data-status="zoom"]`
  4. Left-click "보기"
  5. Left-click `.dd-item[data-command="view.zoomOut"]`
  6. Left-click "보기"
  7. Left-click `.dd-item[data-command="view.zoomOut"]`
  8. Observe the text of `.status [data-status="zoom"]`
  9. Left-click "보기"
  10. Left-click `.dd-item[data-command="view.zoomReset"]`
  11. Observe the text of `.status [data-status="zoom"]`
- Expected: "110%", "90%", "100%".
- Pass/Fail check: As stated.

### V-1522 | Pressing Esc right after Enter added an empty second line tidies the block back to its single-line form
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line tidy
- Source: src/editor/nodes/mathNodeView.ts:268-277, src/editor/mathlive/align.ts:228-241, src/editor/serialize/aligned.ts:251-258
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: mathBlock latex "a=b" (no aligned).
- Pass/Fail check: mathBlock latex exactly "a=b".

### V-1523 | Ctrl+Shift+M after Ctrl+A inserts block math after the last paragraph
- Conventions: set 3
- Manual-only: no
- Area: Text editing / block math
- Source: src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]},{"type":"paragraph","content":[{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+Shift+M
  3. Press the key y
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraphs a, b, then mathBlock y (content kept).
- Pass/Fail check: As stated.

### V-1524 | Copy all keeps \unicode for a dollar sign code point and warns about an unknown command
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / unicode
- Source: src/editor/serialize/normalize.ts:67-68
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-1525 | Typing mint inside math gives \min t and does not convert int after a letter
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / context rules
- Source: src/editor/mathlive/shortcuts.ts:5-6,32
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\min t`.
- Pass/Fail check: field value `\min t` (no `\int`).

### V-1526 | Importing a backup that contains only malformed notes reports 가져올 새 노트가 없습니다 without mentioning the skipped entries
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/backup.ts:43-48, src/state/workspace.ts:601-606
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file junk.json on disk with exactly this content: `{"app":"simplelatex","version":1,"notes":[{"id":"x"},5,null]}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file junk.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Ideally the user is told that 3 entries could not be read; the code ignores `skipped`.
- Pass/Fail check: Notice mentions skipped/unreadable entries.

### V-1527 | Typing a=>b in an inline math field converts it to a\Rightarrow b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:138, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, =, >, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\Rightarrow b`.
- Pass/Fail check: `document.activeElement.value` equals `a\Rightarrow b` exactly (read before the final Escape).

### V-1528 | Backspace at the start of the paragraph directly below a block math enters the block math at its end instead of merging
- Conventions: set 3
- Manual-only: no
- Area: Block math / navigation
- Source: src/editor/nodes/mathKeymap.ts:128-130
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"x"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Backspace
  2. Observe the text of `.status [data-status="mode"]`
  3. Press the key Y
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Backspace enters the block (수식 모드); Y appended → "xY"; block not deleted.
- Pass/Fail check: mathBlock latex "xY".

### V-1529 | Copying a two-line aligned block math outputs the spaced export form with & before each relation
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/aligned.ts:261-266, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&=c\\end{aligned}"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$` (byte for byte).

### V-1530 | Pasting content cut inside the app restores real math nodes rather than $...$ text
- Conventions: set 3
- Manual-only: no
- Area: Paste / internal format
- Source: src/editor/serialize/clipboard.ts:50-76
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":" b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Dispatch a synthetic `cut` ClipboardEvent with a fresh DataTransfer on `document.activeElement` (automation workaround; manually press Ctrl+X)
  3. Dispatch a `paste` ClipboardEvent on the editor whose DataTransfer carries the same text/plain and application/x-simplelatex+json values that the cut produced (manually: press Ctrl+V)
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph restored: text "a ", mathInline "x", text " b".
- Pass/Fail check: JSON paragraph content `[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":" b"}]`.

### V-1531 | Typing CC in an inline math field converts it to \mathbb{C}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys C, C one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{C}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{C}` exactly (read before the final Escape).

### V-1532 | In inline math, typing forall produces \forall
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:146
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, o, r, a, l, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\forall`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\forall` exactly.

### V-1533 | Enter inside inline math leaves the math to the text after it instead of adding a row
- Conventions: set 2
- Manual-only: no
- Area: Inline math / Enter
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

### V-1534 | With the status bar hidden a save failure gives no visible indication
- Conventions: set 2
- Manual-only: no
- Area: Persistence / save failure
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

### V-1535 | The search query is cleared when the panel is closed and opened again
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/shell/ShortcutPanel.tsx:63, src/shell/ShortcutPanel.tsx:66
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys s, q one at a time
  4. Press Ctrl+/
  5. Press Ctrl+/
  6. Observe the search box value and the number of `.keys-row`
- Expected: Empty value; 121 rows.
- Pass/Fail check: As stated.

### V-1536 | Switching tabs while a non-empty inline math is being edited commits the math in the left tab
- Conventions: set 2
- Manual-only: no
- Area: Tabs / math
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

### V-1537 | The 보기 menu lists 단축키 일람, separator, 확대, 축소, 원래 크기, separator, 상태 표시줄
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기`.
  2. Read the children of `.dd`.
- Expected: 단축키 일람 Ctrl+/, —, 확대 Ctrl++, 축소 Ctrl+-, 원래 크기 Ctrl+0, —, 상태 표시줄 (no key).
- Pass/Fail check: As stated.

### V-1538 | The Tab key in the text keeps focus in the editor instead of moving it to another element
- Conventions: set 3
- Manual-only: no
- Area: Text editing / focus
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Tab
  3. Observe `document.activeElement.tagName` and `document.activeElement.className`
  4. Press the key c
  5. Observe the editor text
- Expected: For a Notepad-like editor, Tab should insert a tab/spaces or at least keep focus in the editor.
- Pass/Fail check: activeElement is the ProseMirror editor.

### V-1539 | Copying escapes a literal $ in text as \$ so it is not read as a math delimiter
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/toLatex.ts:47-51, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"cost $5 and "},{"type":"mathInline","attrs":{"latex":"x"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `cost \$5 and $x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `cost \$5 and $x$` (byte for byte).

### V-1540 | In inline math, typing dv produces a derivative fraction with upright d and two placeholders
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:36, src/editor/mathlive/shortcutCatalog.ts:106
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, v one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\frac{\mathrm{d}\placeholder{}}{\mathrm{d}\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\frac{\mathrm{d}\placeholder{}}{\mathrm{d}\placeholder{}}` exactly.

### V-1541 | Typing delta in an inline math field converts it to the Greek letter \delta
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:66, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, e, l, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\delta`.
- Pass/Fail check: `document.activeElement.value` equals `\delta` exactly (read before the final Escape).

### V-1542 | Ctrl+Shift+C copies text with $...$ math to the clipboard and shows 전체를 LaTeX로 복사했습니다
- Conventions: set 1
- Manual-only: no
- Area: copy all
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

### V-1543 | After Alt+N the new tab is active, the editor is empty and focused, and the status bar shows 줄 1, 열 1 and 0자
- Conventions: set 2
- Manual-only: no
- Area: Tabs / new note
- Source: src/state/workspace.ts:393-399, src/editor/noteSwitch.ts:111-135
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `first`.
  2. Press Alt+N.
  3. Observe `document.activeElement`, the document JSON and the status bar.
- Expected: Active element `.ProseMirror`; document is one empty paragraph; position `줄 1, 열 1`; chars `0자`; mode `문장 모드`.
- Pass/Fail check: All values as stated.

### V-1544 | Hiding the status bar while a save failure exists leaves no visible indication of the failure
- Conventions: set 3
- Manual-only: yes
- Area: Save failure / hidden status bar
- Source: src/shell/StatusBar.tsx:38-40, src/state/workspace.ts:539-542
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "보기"
  2. Left-click `.dd-item[data-command="view.statusBar"]` (상태 표시줄)
  3. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }`
  4. Press End
  5. Press the key X
  6. Wait 700 ms
  7. Look over the whole window for any warning
- Expected: No warning is visible anywhere (known limitation). Record whether this is acceptable.
- Pass/Fail check: No visible element contains "저장 실패".

### V-1545 | Copy all on an empty note writes an empty string and still shows the success notice
- Conventions: set 1
- Manual-only: no
- Area: copy all
- Source: src/commands/exportCommands.ts:21-39
- Preconditions: Fresh start; write `seed` to the clipboard first.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Wait 150 ms.
  3. Observe the clipboard text and the notice.
- Expected: clipboard `''`; notice `전체를 LaTeX로 복사했습니다`.
- Pass/Fail check: clipboard empty string; notice text.

### V-1546 | Typing >= inside math produces \ge
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, = one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ge`.
- Pass/Fail check: field value exactly `\ge`.

### V-1547 | \questeq is output as \overset{?}{=}
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:11
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `a\questeq b`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$a\overset{?}{=} b$`.
- Pass/Fail check: exact string.

### V-1548 | Switching to another window while renaming does not commit the rename, and the rename box still has focus on return
- Conventions: set 3
- Manual-only: yes
- Area: Rename / window focus
- Source: src/shell/TabBar.tsx:61-65
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome; another application window available.
- Steps:
  1. Press F2
  2. Press the keys W, i, n one at a time
  3. Press Alt+Tab
  4. Wait 2 seconds
  5. Press Alt+Tab
  6. Observe `document.activeElement.className` and the rename box value
  7. Press the key X
  8. Press Enter
  9. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Rename box still open with "Win" and focused; final title "WinX".
- Pass/Fail check: Final active title "WinX".

### V-1549 | Typing pin in math does not turn the trailing in into an element-of symbol
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:72-73, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\pi n`.
- Pass/Fail check: `document.activeElement.value` equals `\pi n` exactly (read before the final Escape).

### V-1550 | Typing arccot in an inline math field converts it to \operatorname{arccot}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:17, src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccot}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccot}` exactly (read before the final Escape).

### V-1551 | Ctrl+S while the tab rename box is open should export with the name being typed, but it uses the old title
- Conventions: set 2
- Manual-only: no
- Area: Export / rename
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

### V-1552 | Typing plain text in the editor inserts it and updates the column and character count
- Conventions: set 1
- Manual-only: no
- Area: text editing / status bar
- Source: src/editor/cursorInfo.ts:9-50, src/state/workspace.ts:297-308
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Observe the editor text and the status cells `position` and `chars`.
- Expected: editor shows `hello`; `줄 1, 열 6`; `5자`.
- Pass/Fail check: `#editor .ProseMirror` textContent `hello`; position `줄 1, 열 6`; chars `5자`.

### V-1553 | Typing vec inside math produces \vec with an empty placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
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

### V-1554 | Clicking the plus button in the tab bar opens a new empty tab and keeps keyboard focus in the editor
- Conventions: set 2
- Manual-only: no
- Area: Tabs / new note
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `.tab-new`.
  2. Wait 100 ms.
  3. Observe the `.tab` elements in order (titles, and which has class `on`).
  4. Observe `document.activeElement`.
- Expected: Two tabs, both `제목 없음`, the second active; focus on `.ProseMirror`.
- Pass/Fail check: `.tab` count 2, `.tab.on` is the second; active element `.ProseMirror`.

### V-1555 | A line without a relation operator goes entirely into the right cell
- Conventions: set 1
- Manual-only: no
- Area: block math alignment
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

### V-1556 | Typing kappa in an inline math field converts it to the Greek letter \kappa
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:72, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys k, a, p, p, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\kappa`.
- Pass/Fail check: `document.activeElement.value` equals `\kappa` exactly (read before the final Escape).

### V-1557 | Text typed less than 500 ms before a reload is still saved
- Conventions: set 1
- Manual-only: no
- Area: autosave on page hide
- Source: src/state/workspace.ts:320-323
- Preconditions: Fresh start.
- Steps:
  1. Press the keys q, u, i, c, k one at a time.
  2. Reload the page immediately (within 100 ms).
  3. Observe the editor text.
- Expected: `quick`.
- Pass/Fail check: exact text.

### V-1558 | Typing varphi in an inline math field converts it to the Greek letter \varphi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:98, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, a, r, p, h, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\varphi`.
- Pass/Fail check: `document.activeElement.value` equals `\varphi` exactly (read before the final Escape).

### V-1559 | Searching ctrl+s finds the three rows whose keys contain that text
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel search
- Source: src/shell/ShortcutPanel.tsx:57-58
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Press the keys c, t, r, l, +, s one at a time.
  3. Observe the row count and labels.
- Expected: 3 rows: 파일로 내보내기 (Ctrl+S), 블록 수식 (Ctrl+Shift+M), 전체를 LaTeX로 복사 (Ctrl+Shift+C).
- Pass/Fail check: count 3.

### V-1560 | Ctrl+Enter inside inline math does nothing (no new row, no displaylines)
- Conventions: set 1
- Manual-only: no
- Area: inline math keys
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

### V-1561 | Closing an inactive tab removes only that tab and keeps the active tab and its content
- Conventions: set 3
- Manual-only: no
- Area: Tabs / close
- Source: src/state/workspace.ts:439-442
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Move the mouse over the tab `.tab[data-note-id="n1"]` ("first") so its × becomes visible
  2. Left-click `.tab[data-note-id="n1"] .tab-close`
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Tabs *second, third; editor still shows "second".
- Pass/Fail check: Tab list ["*second","third"]; JSON text "second".

### V-1562 | F2 typed in the shortcut search box does not open the rename box
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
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

### V-1563 | In inline math, typing ctg stays as the plain characters c t g because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, t, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ctg`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ctg` exactly.

### V-1564 | Ctrl+Alt+S does not export the note
- Conventions: set 2
- Manual-only: no
- Area: Export / keymap
- Source: src/commands/keymap.ts:33-47
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `x`.
  2. Press Ctrl+Alt+S.
  3. Wait 1 s.
  4. Observe downloads.
- Expected: No download.
- Pass/Fail check: No download event within 1 s.

### V-1565 | Typing a!=b in an inline math field converts it to a\ne b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:137, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, !, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\ne b`.
- Pass/Fail check: `document.activeElement.value` equals `a\ne b` exactly (read before the final Escape).

### V-1566 | F2 replaces the active tab title with a text box holding the title fully selected with the caret at the start
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
- Source: src/shell/TabBar.tsx:26-36, src/commands/keymap.ts:36
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Observe `document.activeElement`, its value, selectionStart, selectionEnd and selectionDirection.
- Expected: `input.tab-rename` with value `body`, selection 0–4, direction `backward`.
- Pass/Fail check: Values as stated.

### V-1567 | Alt+N is recognized from the physical N key when the Korean layout reports a jamo
- Conventions: set 1
- Manual-only: no
- Area: global keymap / Korean layout
- Source: src/editor/keys.ts:7-13
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Dispatch on `window` a keydown `{key:'ㅜ', code:'KeyN', altKey:true}`.
  3. Observe the tabs.
- Expected: a second tab `*제목 없음`.
- Pass/Fail check: tab count 2.

### V-1568 | In inline math, typing inf produces the infimum \inf
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:24, src/editor/mathlive/shortcutCatalog.ts:54
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, f one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\inf`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\inf` exactly.

### V-1569 | Scrolling the wheel without Ctrl does not change the zoom
- Conventions: set 2
- Manual-only: no
- Area: View / zoom wheel
- Source: src/commands/keymap.ts:49-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Mouse over the editor at (400, 300).
- Steps:
  1. Scroll down by deltaY 300 without modifiers.
  2. Read the zoom cell.
- Expected: `100%`.
- Pass/Fail check: Zoom cell as stated.

### V-1570 | Pressing Ctrl+O again while the open-note dialog is open closes it
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog
- Source: src/commands/commands.ts:68
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press Ctrl+O
  3. Observe whether `.open-dialog` exists
- Expected: Dialog closed.
- Pass/Fail check: `.open-dialog` absent.

### V-1571 | Ctrl+C on a selection spanning text, inline math and block math puts mixed Markdown and LaTeX on the clipboard
- Conventions: set 2
- Manual-only: no
- Area: Copy selection
- Source: src/editor/serialize/clipboard.ts:24-39, src/editor/serialize/toLatex.ts:91-94
- Preconditions: Browser at http://localhost:5173/.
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

### V-1572 | Typing iint in an inline math field converts it to \iint
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:34, src/editor/mathlive/shortcutCatalog.ts:105, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\iint`.
- Pass/Fail check: `document.activeElement.value` equals `\iint` exactly (read before the final Escape).

### V-1573 | Clicking an empty spot of the menu bar does not take focus from the editor
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/shell/MenuBar.tsx:60-61
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Left-click an empty area of `.bar` between the menus and the centre icons
  3. Press the key b
  4. Observe the editor text
- Expected: "ab".
- Pass/Fail check: As stated.

### V-1574 | Typing x in A with spaces inside math produces x ∈ A
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / context rules
- Source: src/editor/mathlive/shortcuts.ts:5-6,72-73
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, Space, i, n, Space, A one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x\in A` (a user typing a set membership with spaces).
- Pass/Fail check: PASS if the value contains `\in`; FAIL if it is `xinA`.

### V-1575 | Typing partial in an inline math field converts it to \partial
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:38, src/editor/mathlive/shortcutCatalog.ts:108, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, a, r, t, i, a, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\partial`.
- Pass/Fail check: `document.activeElement.value` equals `\partial` exactly (read before the final Escape).

### V-1576 | Escape on an empty inline math deletes the math node and returns the caret to the text where it was
- Conventions: set 2
- Manual-only: no
- Area: Inline math / empty deletion
- Source: src/editor/nodes/mathNodeView.ts:470-479,517-530
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press Escape.
  4. Observe the document JSON, `[data-status="position"]` and `document.activeElement`.
- Expected: Paragraph `ab` only (no math); position `줄 1, 열 3`; focus `.ProseMirror`.
- Pass/Fail check: no `mathInline` in JSON; position text `줄 1, 열 3`.

### V-1577 | Pasting $\frac{a}{b}$ as plain text inside a math field inserts a fraction rather than literal dollar signs
- Conventions: set 2
- Manual-only: no
- Area: Paste inside math
- Source: src/editor/nodes/mathNodeView.ts:559-561 (events stay with MathLive), MathLive paste handling
- Preconditions: Fresh start; clipboard holds the plain text `$\frac{a}{b}$`.
- Steps:
  1. Press Ctrl+M.
  2. Press Ctrl+V.
  3. Wait 200 ms.
  4. Observe the math value.
- Expected: `\frac{a}{b}` (MathLive strips the delimiters and parses LaTeX).
- Pass/Fail check: value equals `\frac{a}{b}`.

### V-1578 | Enter splits the paragraph at the caret
- Conventions: set 3
- Manual-only: no
- Area: Text editing
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abcd"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowRight
  2. Press ArrowRight
  3. Press Enter
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Two paragraphs "ab" and "cd".
- Pass/Fail check: As stated.

### V-1579 | Enter then Esc on an empty new line removes the empty line and drops the aligned wrapper
- Conventions: set 1
- Manual-only: no
- Area: block math tidy on exit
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

### V-1580 | In inline math, typing bar produces an overbar accent over a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:49, src/editor/mathlive/shortcutCatalog.ts:121
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, a, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\bar{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\bar{\placeholder{}}` exactly.

### V-1581 | Typing 3mm inside math produces the upright unit and copies as $3\mathrm{mm}$
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / units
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

### V-1582 | Choosing 시스템 따름 removes the theme attribute so the page follows the operating system colour scheme
- Conventions: set 3
- Manual-only: no
- Area: Settings / theme
- Source: src/state/workspace.ts:140
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"dark","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`. Reload; dark theme active. Emulate prefers-color-scheme: light in DevTools Rendering. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-theme-choice="system"]`
  3. Observe `document.documentElement.dataset.theme`
  4. Observe `getComputedStyle(document.body).backgroundColor`
  5. In DevTools Rendering switch prefers-color-scheme to dark
  6. Observe the background colour again
- Expected: No attribute; white, then rgb(39, 39, 39).
- Pass/Fail check: As stated.

### V-1583 | The gear icon opens the settings popover with 테마 (시스템 따름, 어둡게, 밝게) and 백업 (모든 노트 내보내기…, 가져오기…) and 시스템 따름 checked by default
- Conventions: set 3
- Manual-only: no
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:94-120, src/shell/SettingsPopover.tsx:10-14
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Observe `[...document.querySelectorAll(".settings .settings-title, .settings .settings-item")].map(e => e.textContent)`
  3. Observe which `.settings-item` has class `on` and aria-checked="true"
- Expected: Items as stated; 시스템 따름 checked.
- Pass/Fail check: As stated.

### V-1584 | Ctrl+Shift+M in an empty paragraph turns that paragraph into block math, adds an empty paragraph after it and focuses the block math
- Conventions: set 3
- Manual-only: no
- Area: Block math / insertion
- Source: src/editor/nodes/mathKeymap.ts:45-55, src/editor/nodes/mathKeymap.ts:67-73
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  3. Observe the text of `.status [data-status="mode"]`
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Document = mathBlock (latex "") followed by an empty paragraph; mode 수식 모드; the block math field has focus.
- Pass/Fail check: JSON = `{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":""}},{"type":"paragraph"}]}`; mode "수식 모드".

### V-1585 | Backspace after moving the caret away from and back to a shortcut deletes the whole symbol (default MathLive behavior)
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / shortcut Backspace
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

### V-1586 | Holding Ctrl+= (key repeat) keeps zooming in
- Conventions: set 1
- Manual-only: no
- Area: zoom keys repeat
- Source: src/commands/keymap.ts:11,66
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `window` a keydown `{key:'=', code:'Equal', ctrlKey:true, repeat:false}`.
  2. Dispatch the same with `repeat:true` twice.
  3. Observe the `zoom` cell.
- Expected: `130%`.
- Pass/Fail check: exact text.

### V-1587 | F2 pressed inside a math field commits the math and opens the rename box
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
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

### V-1588 | Typing arccoth inside math produces \operatorname{arccoth}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:21
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccoth}`.
- Pass/Fail check: field value exactly that string.

### V-1589 | In inline math, typing nn stays as the plain characters n n because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `nn`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `nn` exactly.

### V-1590 | Copy all writes aligned block math that has only one non-empty line as a plain single-line formula
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-1591 | Choosing 밝게 applies the light palette
- Conventions: set 2
- Manual-only: no
- Area: Settings / theme
- Source: src/styles/theme.css:37-51
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `밝게`.
  3. Read `data-theme` and the computed `--surface` of the root.
- Expected: `light` and `#ffffff`.
- Pass/Fail check: As stated.

### V-1592 | Renaming to the same text as the current auto title pins it as a manual title
- Conventions: set 1
- Manual-only: no
- Area: rename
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

### V-1593 | Starting Hangul composition while the open-note dialog is shown closes the dialog so no jamo goes into a hidden place
- Conventions: set 2
- Manual-only: yes
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:52-60
- Preconditions: Real Chrome at http://localhost:5173/ with at least one saved note; Korean IME on.
- Steps:
  1. Press Ctrl+O.
  2. Type ㄱ with the Korean IME.
  3. Observe the dialog and the note.
- Expected: The dialog closes; the composed character goes into the note at the caret (or nowhere), never into an invisible element.
- Pass/Fail check: Dialog gone.

### V-1594 | Ctrl+S on a note with a Korean title saves the file under that Korean title
- Conventions: set 3
- Manual-only: yes
- Area: Export to file
- Source: src/commands/exportCommands.ts:53-62
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"원의 방정식","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"원의 방정식"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+S
  2. Open the browser downloads list
  3. Observe the saved file name
- Expected: Saved file "원의 방정식.md" with content "원의 방정식\n".
- Pass/Fail check: Saved file name === "원의 방정식.md".

### V-1595 | Editing a note whose stored time is in the future keeps a future modified time
- Conventions: set 1
- Manual-only: no
- Area: modified time
- Source: src/state/workspace.ts:258
- Preconditions: Note `n1` with `updatedAt` = now + 1 year; session opens it; reloaded.
- Steps:
  1. Press the key x.
  2. Wait 600 ms.
  3. Observe the stored `updatedAt`.
- Expected: after editing here, the modified time is the current time.
- Pass/Fail check: FAIL if `updatedAt` is still about one year in the future.

### V-1596 | Typing exp inside math produces \exp
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, x, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\exp`.
- Pass/Fail check: field value exactly `\exp`.

### V-1597 | Typing div in math converts to the divergence operator ∇·
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:39, src/editor/mathlive/shortcutCatalog.ts:110, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, i, v one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla\cdot`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla\cdot` exactly (read before the final Escape).

### V-1598 | Exporting a backup while a backslash command is being typed completes the command into the file
- Conventions: set 2
- Manual-only: no
- Area: Backup / export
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

### V-1599 | Ctrl+Shift+C in the search box copies nothing and does not open the browser element inspector
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/commands/keymap.ts:59-63
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Press Ctrl+/
  3. Left-click the search box `.keys input`
  4. In the console run `navigator.clipboard.writeText("before")`
  5. Press Ctrl+Shift+C
  6. Wait 250 ms
  7. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard still "before"; no DevTools inspector toggled.
- Pass/Fail check: As stated.

### V-1600 | Copy all converts \questeq to \overset{?}{=}
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation
- Source: src/editor/serialize/normalize.ts:11
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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
