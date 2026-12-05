# Verifier items V-1301 to V-1400

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-1301 | Ctrl+Shift+C in the search box neither copies the note nor opens the inspector
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel / keys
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

### V-1302 | In a multi-line block math, Backspace at the start of a non-empty line does not merge it with the line above (documented known limitation)
- Conventions: set 3
- Manual-only: no
- Area: Block math / known limitation
- Source: README.md "Known limitations", src/editor/nodes/mathNodeView.ts:348-349
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press the keys =, c one at a time
  5. Press ArrowLeft
  6. Press ArrowLeft
  7. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  8. Press Backspace
  9. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: The value is unchanged by the Backspace (two lines remain).
- Pass/Fail check: Both observed values are identical aligned values with two lines.

### V-1303 | Holding Ctrl+S down (key auto-repeat) downloads the file only once
- Conventions: set 3
- Manual-only: no
- Area: Export to file / key repeat
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press and hold Ctrl
  2. Press and hold S for about 1 second so the key repeats
  3. Release S
  4. Release Ctrl
  5. Observe the number of downloads
- Expected: Exactly one download; the browser "Save page" dialog never opens.
- Pass/Fail check: Download count === 1.

### V-1304 | Ctrl+S on a note with an unknown command still downloads the file and shows the unknown-command warning
- Conventions: set 3
- Manual-only: no
- Area: Export to file / validation
- Source: src/commands/exportCommands.ts:45-50
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\foo"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+S
  2. Observe the downloaded file content
  3. Observe the text of `.status [data-status="mode"]`
- Expected: Content "$\foo$\n"; mode cell "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".
- Pass/Fail check: Download happened; mode cell contains "수식 1개에".

### V-1305 | Characters typed immediately after Ctrl+M with no pause go into the new math field and not into the surrounding text
- Conventions: set 3
- Manual-only: no
- Area: Inline math / focus timing
- Source: src/editor/mathlive/setup.ts:61-71
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Without waiting, press the keys a, b, c one at a time with no delay between keys
  3. Wait 200 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Math field value is "abc"; no text node exists in the paragraph.
- Pass/Fail check: `document.activeElement.value === "abc"` and the paragraph contains no node of type text.

### V-1306 | Ctrl+A followed by Ctrl+Shift+M inserts the block math after the last paragraph without replacing the text
- Conventions: set 2
- Manual-only: no
- Area: Block math / insert with select-all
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

### V-1307 | Clicking the inline-math icon from text inserts and focuses a new inline math
- Conventions: set 1
- Manual-only: no
- Area: menu icon
- Source: src/commands/commands.ts:54-64
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.icon[data-command="edit.inlineMath"]`.
  3. Press the key x.
  4. Observe focus and the editor JSON.
- Expected: `MATH-FIELD` focused, JSON text `ab` + math `x`.
- Pass/Fail check: as stated.

### V-1308 | Ctrl+Shift+M inserts block math while the Korean IME is in Korean mode
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / Korean IME
- Source: src/editor/nodes/mathKeymap.ts, src/editor/keys.ts:7-13
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Ctrl+Shift+M
  2. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  3. Observe the status bar mode
- Expected: A block math field has focus; status 수식 모드 (and the 영문으로 전환하세요 notice if a composition starts on typing).
- Pass/Fail check: activeElement MATH-FIELD.

### V-1309 | After moving the caret away and back, Backspace deletes a whole shortcut symbol such as alpha
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / Backspace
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

### V-1310 | Copy all escapes a dollar sign in text as \$
- Conventions: set 2
- Manual-only: no
- Area: Copy all / escaping
- Source: src/editor/serialize/toLatex.ts:47-51
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the keys c, o, s, t, Space, $, 5 one at a time.
  2. Press Ctrl+Shift+C.
  3. Wait 200 ms.
  4. Observe the clipboard text.
- Expected: `cost \$5`.
- Pass/Fail check: clipboard equals `cost \$5`.

### V-1311 | Typing ctg inside math stays the letters ctg because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, t, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ctg`.
- Pass/Fail check: field value exactly `ctg`.

### V-1312 | Typing dv inside math produces the derivative fraction d□/d□ with upright d
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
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

### V-1313 | Deleting all text of a note returns its auto title to 제목 없음
- Conventions: set 3
- Manual-only: no
- Area: Titles / auto title
- Source: src/state/notes.ts:46
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Press Backspace
  3. Press Backspace
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "제목 없음".
- Pass/Fail check: Active tab title === "제목 없음".

### V-1314 | A stored note whose id field does not match its key is counted as unreadable and skipped
- Conventions: set 3
- Manual-only: no
- Area: Loading / broken note
- Source: src/state/notes.ts:152-158
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n7` = `{"version":1,"id":"n8","title":"n8","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"mismatch"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
  2. Press Ctrl+O
  3. Observe the `.open-title` texts
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다"; only "ok" listed.
- Pass/Fail check: As stated.

### V-1315 | 파일 → 노트 열기 from the menu opens the dialog
- Conventions: set 1
- Manual-only: no
- Area: File menu
- Source: src/commands/commands.ts:68,114
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.open"]`.
  4. Observe `.open-dialog`.
- Expected: shown with item `a`.
- Pass/Fail check: as stated.

### V-1316 | Copying a block math writes it as its own $$...$$ paragraph between the surrounding text paragraphs
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/toLatex.ts:72-79, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"see"}]},{"type":"mathBlock","attrs":{"latex":"\\frac{1}{2}"}},{"type":"paragraph","content":[{"type":"text","text":"end"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `see\n\n$$\frac{1}{2}$$\n\nend`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `see\n\n$$\frac{1}{2}$$\n\nend` (byte for byte; \n stands for a newline character).

### V-1317 | The zoom level survives a reload
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+=.
  2. Reload the page.
  3. Wait 300 ms.
  4. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `110%`, `16.5px`.
- Pass/Fail check: Values exactly as stated.

### V-1318 | Typing csc inside math produces \csc
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, s, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\csc`.
- Pass/Fail check: field value exactly `\csc`.

### V-1319 | The menu bar shows the three menus 파일, 편집, 보기 in that order
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/commands/commands.ts:113-123, src/shell/MenuBar.tsx:59-106
- Preconditions: Fresh start.
- Steps:
  1. Observe the direct text of each `.bar > .menu` element in DOM order.
- Expected: `파일`, `편집`, `보기`.
- Pass/Fail check: `[...document.querySelectorAll('.bar > .menu')].map(m => m.firstChild.textContent)` equals `['파일','편집','보기']`.

### V-1320 | In inline math, typing norm produces auto-sized double bars around a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:12, src/editor/mathlive/shortcutCatalog.ts:42
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, o, r, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\|\placeholder{}\right\|`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\|\placeholder{}\right\|` exactly.

### V-1321 | Typing while a menu is open goes into the editor (menus do not block keys)
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/shell/MenuBar.tsx:41-45
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Press the keys a, b one at a time
  3. Observe the editor text and whether `.dd` exists
- Expected: Per the code, "ab" reaches the editor and the menu stays open. Record whether this is acceptable.
- Pass/Fail check: Editor text "ab".

### V-1322 | In inline math, typing xx stays as the plain characters x x because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `xx`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `xx` exactly.

### V-1323 | Closing the active rightmost tab selects the tab to its left
- Conventions: set 3
- Manual-only: no
- Area: Tabs / close
- Source: src/state/workspace.ts:422
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n3","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs "first", "second", "third" are open and "third" is active. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab.on .tab-close`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, *second.
- Pass/Fail check: Tab list ["first","*second"].

### V-1324 | Reloading restores the open tabs, their order and the active tab
- Conventions: set 3
- Manual-only: no
- Area: Session restore
- Source: src/state/workspace.ts:151-177, src/state/session.ts:34-53
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab[data-note-id="n3"]`
  2. Press F5
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, second, *third.
- Pass/Fail check: Tab list ["first","second","*third"].

### V-1325 | Dragging a tab with the mouse does not reorder tabs or break the tab bar
- Conventions: set 3
- Manual-only: no
- Area: Tabs / mouse
- Source: src/shell/TabBar.tsx:73-127
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the left mouse button on `.tab[data-note-id="n1"]`
  2. Move the mouse 200 px to the right over `.tab[data-note-id="n3"]`
  3. Release the button
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Order unchanged.
- Pass/Fail check: As stated.

### V-1326 | Copying unwraps MathLive's \error{x} marker to just x
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:164-176, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\error{x}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$x$` (byte for byte).

### V-1327 | Ctrl+S on an empty note downloads 제목 없음.md containing only a newline
- Conventions: set 1
- Manual-only: no
- Area: export .md
- Source: src/state/notes.ts:61-65, src/commands/exportCommands.ts:45-50
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+S.
  2. Observe the `<a>` download attribute and the file content.
- Expected: `제목 없음.md`; content `\n`.
- Pass/Fail check: as stated.

### V-1328 | Switching to another window while a backslash command is being typed does not complete it and typing can continue on return
- Conventions: set 2
- Manual-only: yes
- Area: Inline math / window focus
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

### V-1329 | Esc in an empty search box returns focus to the math field the user came from
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/shell/ShortcutPanel.tsx:68-76, src/shell/ShortcutPanel.tsx:112-115
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Press Ctrl+M
  3. Press the key x
  4. Left-click the search box `.keys input`
  5. Press Escape
  6. Press the key y
  7. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "xy".
- Pass/Fail check: As stated.

### V-1330 | Typing sech inside math produces \operatorname{sech}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, e, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{sech}`.
- Pass/Fail check: field value exactly that string.

### V-1331 | Closing the browser tab right after typing and reopening the app keeps the typed text
- Conventions: set 3
- Manual-only: yes
- Area: Autosave / close
- Source: src/state/workspace.ts:318-322
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press the keys b, y, e one at a time
  2. Within 200 ms press Ctrl+W to close the browser tab
  3. Open the app URL again in a new tab
  4. Observe the editor text
- Expected: "bye".
- Pass/Fail check: As stated.

### V-1332 | Esc in inline math exits and places the text caret right after the math
- Conventions: set 1
- Manual-only: no
- Area: inline math exit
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

### V-1333 | In inline math, typing avg produces angle brackets around a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:55, src/editor/mathlive/shortcutCatalog.ts:127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, v, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\langle\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\langle\placeholder{}\right\rangle` exactly.

### V-1334 | Ctrl+O from the search box opens the open-note dialog and keeps the search box focused
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel / keys
- Source: src/commands/keymap.ts:17-24, src/shell/OpenNoteDialog.tsx:20-25
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press Ctrl+O.
  4. Observe `.open-dialog` and the focused element.
- Expected: dialog shown; `.keys input` focused.
- Pass/Fail check: as stated.

### V-1335 | Returning to a tab restores its caret position as it was when the tab was left
- Conventions: set 3
- Manual-only: no
- Area: Tabs / state per note
- Source: src/editor/noteSwitch.ts:111-135
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second line here"}]}]},"updatedAt":1700000000000}`. After the reload tabs "first" and "second" (active) are open; editor focused at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press ArrowLeft
  4. Left-click `.tab[data-note-id="n1"]`
  5. Left-click `.tab[data-note-id="n2"]`
  6. Observe the text of `.status [data-status="position"]`
- Expected: Position "줄 1, 열 15".
- Pass/Fail check: Position text === "줄 1, 열 15".

### V-1336 | Column and character count treat an emoji (astral code point) as a single character
- Conventions: set 2
- Manual-only: no
- Area: Status bar / code points
- Source: src/editor/cursorInfo.ts:10-21,42-50
- Preconditions: Fresh start.
- Steps:
  1. Insert the text `a😀b` at the caret (type it, or paste it as plain text).
  2. Observe `[data-status="position"]` and `[data-status="chars"]`.
- Expected: `줄 1, 열 4` and `3자` (not 열 5 / 4자, which UTF-16 counting would give).
- Pass/Fail check: position `줄 1, 열 4`, chars `3자`.

### V-1337 | Backspace after an ordinary letter typed right after a shortcut deletes only that letter
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / shortcut Backspace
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

### V-1338 | Typing mm at the very start of a math field should stay as letters because units are meant to convert only right after a number
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:75, src/editor/mathlive/shortcutCatalog.ts:149-150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `mm`.
- Pass/Fail check: `document.activeElement.value` equals `mm` exactly (read before the final Escape).

### V-1339 | Two browser tabs of the app on the same note overwrite each other's saves (last writer wins)
- Conventions: set 3
- Manual-only: yes
- Area: Storage / multiple windows
- Source: src/state/workspace.ts:251-261, README.md (known limitation)
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome; open the same app URL in a second browser tab B.
- Steps:
  1. In tab A press End and type "A"
  2. Wait 1000 ms
  3. In tab B (which still shows "second") press End and type "B"
  4. Wait 1000 ms
  5. Reload tab A
  6. Observe the editor text in tab A
- Expected: Tab A shows "secondB": tab A's edit is lost. This is a known limitation; record it.
- Pass/Fail check: Text equals "secondB" (data loss of "A").

### V-1340 | Closing a tab keeps the note; it can be reopened from the open-note list
- Conventions: set 1
- Manual-only: no
- Area: tabs / close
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

### V-1341 | Pressing Enter twice then Esc in block math collapses back to a single line
- Conventions: set 1
- Manual-only: no
- Area: block math tidy on exit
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

### V-1342 | Real Ctrl+C of mixed text and math in Chrome pastes into Notepad as text with $...$ math
- Conventions: set 3
- Manual-only: yes
- Area: Copy selection
- Source: src/editor/serialize/clipboard.ts:24-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" def"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+C
  3. Switch to Notepad (or any plain-text editor)
  4. Press Ctrl+V
  5. Observe the pasted text
- Expected: Notepad shows "abc $x^2$ def".
- Pass/Fail check: Pasted text equals "abc $x^2$ def".

### V-1343 | Typing bf then F keeps the bold style on F, giving \mathbf{F}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / styled placeholder
- Source: src/editor/mathlive/styledPlaceholder.ts:14-17, src/editor/mathlive/styledPlaceholder.ts:51-66
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, f, F one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbf{F}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbf{F}` exactly (read before the final Escape).

### V-1344 | Typing arccosh inside math produces \operatorname{arccosh}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, s, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccosh}`.
- Pass/Fail check: field value exactly `\operatorname{arccosh}`.

### V-1345 | Escape on the open-note dialog opened from math closes only the dialog and keeps editing the math
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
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

### V-1346 | The 전체를 LaTeX로 복사했습니다 notice disappears from the status bar about 2 seconds after Ctrl+Shift+C
- Conventions: set 3
- Manual-only: no
- Area: Status bar / notices
- Source: src/editor/status.ts:39-43
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 300 ms
  3. Observe the text of `.status [data-status="mode"]`
  4. Wait 2000 ms
  5. Observe the text of `.status [data-status="mode"]`
- Expected: First "문장 모드 · 전체를 LaTeX로 복사했습니다", then "문장 모드".
- Pass/Fail check: Second mode reading === "문장 모드".

### V-1347 | One Ctrl+Z after typing a Korean word with a real IME undoes the whole word, not single jamo
- Conventions: set 3
- Manual-only: yes
- Area: Text editing / Korean IME
- Source: src/editor/noteSwitch.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME.
- Steps:
  1. Switch the IME to Korean
  2. Type 한글 and wait 1 s
  3. Press Ctrl+Z
  4. Observe the editor text
- Expected: Empty.
- Pass/Fail check: As stated.

### V-1348 | Copy all splits an aligned row before \not= so the negation stays attached to its relation
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-1349 | Ctrl+NumpadAdd and Ctrl+NumpadSubtract zoom in and out
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+NumpadAdd.
  2. Read the zoom cell.
  3. Press Ctrl+NumpadSubtract.
  4. Read the zoom cell.
- Expected: `110%` then `100%`.
- Pass/Fail check: Values exactly as stated.

### V-1350 | Copying an aligned block math removes empty lines from the output
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/aligned.ts:251-258, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&\\\\&=c\\end{aligned}"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$` (byte for byte).

### V-1351 | An aligned with \\[2pt] row spacing is split correctly into rows on output
- Conventions: set 1
- Manual-only: no
- Area: normalize / aligned parse
- Source: src/editor/serialize/aligned.ts:114-138
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}a&=b\\[2pt]&=c\end{aligned}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\begin{aligned} a &=b \\ &=c \end{aligned}$` (the `[2pt]` gap is dropped, rows kept).
- Pass/Fail check: exact string; record if `[2pt]` survives instead.

### V-1352 | Escape closes the settings popover and returns focus to the editor
- Conventions: set 2
- Manual-only: no
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:40-45, src/shell/SettingsPopover.tsx:57-58
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Press Escape.
  3. Count `.settings` and observe focus.
- Expected: 0; `.ProseMirror`.
- Pass/Fail check: As stated.

### V-1353 | ArrowUp on the first item of the open-note dialog keeps the first item selected
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:37-38
- Preconditions: Browser at http://localhost:5173/.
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

### V-1354 | The zoom level is restored after a reload
- Conventions: set 1
- Manual-only: no
- Area: zoom persistence
- Source: src/state/session.ts:48, src/state/workspace.ts:159
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+= three times.
  2. Wait 600 ms.
  3. Reload the page.
  4. Observe the `zoom` cell and the editor font-size.
- Expected: `130%`; `19.5px`.
- Pass/Fail check: as stated.

### V-1355 | Importing a backup whose notes are all older or equal shows 가져올 새 노트가 없습니다 without asking
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Browser at http://localhost:5173/; a backup file with one note id `aaa`, title `Old`, updatedAt 5000.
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

### V-1356 | Typing 3mm in math converts mm after the number to an upright unit
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, m, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{mm}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{mm}}` exactly (read before the final Escape).

### V-1357 | Typing 3km in an inline math field converts it to 3\operatorname{\mathrm{km}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, k, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{km}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{km}}` exactly (read before the final Escape).

### V-1358 | Ctrl+C of part of a block math copies only the selected part wrapped in $$
- Conventions: set 1
- Manual-only: no
- Area: math field copy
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

### V-1359 | Typing log in math converts to a plain \log without an automatic subscript placeholder
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:22, src/editor/mathlive/shortcutCatalog.ts:51, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, o, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\log`.
- Pass/Fail check: `document.activeElement.value` equals `\log` exactly (read before the final Escape).

### V-1360 | Typing arccos in an inline math field converts it to \arccos
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, o, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\arccos`.
- Pass/Fail check: `document.activeElement.value` equals `\arccos` exactly (read before the final Escape).

### V-1361 | Ctrl+Z pressed while the open-note dialog is shown does not undo the math behind it
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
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

### V-1362 | In real Chrome Ctrl+O opens the app's open-note dialog and not Chrome's file open dialog
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / browser defaults
- Source: src/commands/keymap.ts:39, src/commands/keymap.ts:64
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press Ctrl+O
  2. Observe what opened
- Expected: Only `.open-dialog` appears.
- Pass/Fail check: As stated.

### V-1363 | Duplicate and missing tab ids in the session are removed, and an unknown active id falls back to the first tab
- Conventions: set 3
- Manual-only: no
- Area: Session restore
- Source: src/state/session.ts:43-47, src/state/workspace.ts:163, src/state/workspace.ts:172
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n1","gone","n2"],"activeTabId":"gone","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs *first, second.
- Pass/Fail check: Tab list ["*first","second"].

### V-1364 | Ctrl+C inside an inline math field with no selection copies the whole field wrapped in single dollars
- Conventions: set 2
- Manual-only: no
- Area: Copy inside math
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

### V-1365 | On a fresh start only the session key is written to localStorage and no note key exists for the empty note
- Conventions: set 1
- Manual-only: no
- Area: persistence
- Source: src/state/workspace.ts:114-123,166-171, src/state/notes.ts:58-59
- Preconditions: Fresh start.
- Steps:
  1. Observe `Object.keys(localStorage)`.
  2. Observe `JSON.parse(localStorage.getItem('simplelatex:session'))`.
- Expected: only `simplelatex:session` exists; it is `{version:1, openTabIds:[<one uuid>], activeTabId:<same uuid>, zoom:100, theme:'system', shortcutPanelOpen:false, statusBarVisible:true}`.
- Pass/Fail check: key list equals `['simplelatex:session']`; session fields equal the values above and `openTabIds[0] === activeTabId`.

### V-1366 | Entering math switches the status bar mode cell to 수식 모드 with the accent color class
- Conventions: set 1
- Manual-only: no
- Area: status bar / mode
- Source: src/shell/StatusBar.tsx:27-30, src/editor/nodes/mathNodeView.ts:239
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Observe `[data-status="mode"]` text and class list.
  3. Press Escape.
  4. Observe the same cell.
- Expected: `수식 모드` with class `mode-math`; then `문장 모드` without `mode-math`.
- Pass/Fail check: text and `classList.contains('mode-math')` true then false.

### V-1367 | Typing sim inside math produces \sim
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:64
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sim`.
- Pass/Fail check: field value exactly `\sim`.

### V-1368 | ArrowDown on the last line of the paragraph above a block math enters the block at its start
- Conventions: set 1
- Manual-only: no
- Area: entering block math from text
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

### V-1369 | Typing Theta inside math produces \Theta
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys T, h, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Theta`.
- Pass/Fail check: field value exactly `\Theta`.

### V-1370 | Typing propto inside math produces \propto
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:65
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, p, t, o one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\propto`.
- Pass/Fail check: field value exactly `\propto`.

### V-1371 | The 파일·편집 group lists every file and edit menu command that has a shortcut plus 선택 영역을 LaTeX로 복사 Ctrl+C, and leaves out the math insert commands
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / content
- Source: src/shell/ShortcutPanel.tsx:21-38, src/shell/ShortcutPanel.tsx:47
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Observe the `.keys-row[data-group="파일·편집"]` texts
- Expected: 새 노트 Alt+N, 노트 열기 Ctrl+O, 이름 바꾸기 F2, 파일로 내보내기 Ctrl+S, 실행 취소 Ctrl+Z, 다시 실행 Ctrl+Y, 전체를 LaTeX로 복사 Ctrl+Shift+C, 선택 영역을 LaTeX로 복사 Ctrl+C (no 노트 삭제, no 인라인/블록 수식 넣기).
- Pass/Fail check: As stated.

### V-1372 | Switching tabs while editing math commits the math value to the left note
- Conventions: set 1
- Manual-only: no
- Area: tabs / switch with math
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

### V-1373 | In inline math, typing equals then greater-than produces \Rightarrow
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys =, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\Rightarrow`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\Rightarrow` exactly.

### V-1374 | In inline math, typing therefore produces \therefore
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:71, src/editor/mathlive/shortcutCatalog.ts:145
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h, e, r, e, f, o, r, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\therefore`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\therefore` exactly.

### V-1375 | In inline math, typing arcsinh produces \operatorname{arcsinh}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:19, src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, i, n, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{arcsinh}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{arcsinh}` exactly.

### V-1376 | Clicking another menu title while one menu is open switches to that menu
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Click `편집`.
  3. Read the titles of `.menu.open`.
- Expected: Only `편집` is open.
- Pass/Fail check: As stated.

### V-1377 | Typing arccsc in an inline math field converts it to \operatorname{arccsc}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, s, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccsc}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccsc}` exactly (read before the final Escape).

### V-1378 | The auto title is taken from the first non-empty paragraph with whitespace collapsed and trimmed
- Conventions: set 2
- Manual-only: no
- Area: Notes / auto title
- Source: src/state/notes.ts:31-47
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Enter.
  2. Press Enter.
  3. Type `   hello    world  `.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Active tab title `hello world`.
- Pass/Fail check: `.tab.on .tab-title` text equals `hello world`.

### V-1379 | The status bar shows line and column of the caret, counting inline math as one column
- Conventions: set 3
- Manual-only: no
- Area: Status bar / position
- Source: src/editor/cursorInfo.ts:10-40
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":"cd"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Observe the text of `.status [data-status="position"]`
- Expected: "줄 1, 열 6".
- Pass/Fail check: As stated.

### V-1380 | Typing dot theta inside math keeps letters inside the accent so the result is \dot{\theta}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:3-8,42
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, o, t, t, h, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\dot{\theta}`.
- Pass/Fail check: field value exactly that string.

### V-1381 | Esc in the rename box cancels and keeps the old title
- Conventions: set 1
- Manual-only: no
- Area: rename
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

### V-1382 | Typing abs in math converts to absolute value bars with an empty placeholder inside
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:11, src/editor/mathlive/shortcutCatalog.ts:41, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, b, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left|\placeholder{}\right|`.
- Pass/Fail check: `document.activeElement.value` equals `\left|\placeholder{}\right|` exactly (read before the final Escape).

### V-1383 | The Home key in a paragraph without math moves the caret to the start of the line
- Conventions: set 2
- Manual-only: no
- Area: Text editing / caret movement
- Source: src/editor/Editor.tsx:21-25
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, d one at a time.
  2. Press Home.
  3. Observe the editor selection JSON.
- Expected: `{"type":"text","anchor":1,"head":1}`.
- Pass/Fail check: anchor and head equal 1.

### V-1384 | Copy all recognises arrow relations \to and \mapsto as alignment points
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-1385 | Alt+N opens a new 제목 없음 tab immediately to the right of the current tab, not at the end
- Conventions: set 2
- Manual-only: no
- Area: Tabs / new note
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

### V-1386 | Ctrl+S right after deleting all content of a math field names the file after the deleted math
- Conventions: set 2
- Manual-only: no
- Area: Export / Ctrl+S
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

### V-1387 | Typing arcsin in an inline math field converts it to \arcsin
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, s, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\arcsin`.
- Pass/Fail check: `document.activeElement.value` equals `\arcsin` exactly (read before the final Escape).

### V-1388 | Searching the shortcut panel matches Korean labels: 분수 finds the fraction row
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/shell/ShortcutPanel.tsx:56-59
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Type 분수 into the search box (paste it if no Korean IME)
  4. Observe the visible rows, `[...document.querySelectorAll(".keys-row")].map(r => r.textContent)`
- Expected: Row 분수 /.
- Pass/Fail check: As stated.

### V-1389 | Ctrl+Z in the search box undoes only search-box typing and does not change the note
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/commands/keymap.ts:4-6
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys n, o, t, e one at a time
  2. Wait 700 ms
  3. Press Ctrl+/
  4. Left-click the search box `.keys input`
  5. Press the keys s, q one at a time
  6. Press Ctrl+Z
  7. Observe the search box value
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Search box value changes (empty or "s"); note still "note".
- Pass/Fail check: Note text "note".

### V-1390 | \imaginaryI is output as \mathrm{i}
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:6-14
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\imaginaryI`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\mathrm{i}$`.
- Pass/Fail check: exact string.

### V-1391 | A stored note with version 2 is skipped as unreadable
- Conventions: set 3
- Manual-only: no
- Area: Loading / broken note
- Source: src/state/notes.ts:90
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n7` = `{"version":2,"id":"n7","title":"n7","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"v2"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다".
- Pass/Fail check: Notice text matches.

### V-1392 | In real Chrome Ctrl+wheel and Ctrl+= zoom only the editor and never the whole browser page
- Conventions: set 2
- Manual-only: yes
- Area: View / zoom
- Source: src/commands/keymap.ts:64, src/commands/keymap.ts:74
- Preconditions: Real Chrome at http://localhost:5173/ with browser zoom 100%.
- Steps:
  1. Press Ctrl+=.
  2. Scroll the mouse wheel up one notch while holding Ctrl.
  3. Observe Chrome's zoom indicator in the address bar.
  4. Observe the editor text size.
- Expected: No browser zoom indicator appears; the editor shows 120%.
- Pass/Fail check: Browser zoom stays 100%.

### V-1393 | Typing iiint inside math produces \iiint
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:35
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\iiint`.
- Pass/Fail check: field value exactly `\iiint`.

### V-1394 | On a fresh start the status bar reads 줄 1, 열 1 / 0자 / 문장 모드 / 100% / 자동 저장됨
- Conventions: set 1
- Manual-only: no
- Area: status bar
- Source: src/shell/StatusBar.tsx:15-43, src/editor/status.ts:15
- Preconditions: Fresh start.
- Steps:
  1. Observe the text of `[data-status="position"]`, `[data-status="chars"]`, `[data-status="mode"]`, `[data-status="zoom"]`, `[data-status="save"]`.
- Expected: `줄 1, 열 1`, `0자`, `문장 모드`, `100%`, `자동 저장됨`.
- Pass/Fail check: exact text match of the five cells.

### V-1395 | Typing 5kg inside math produces the upright unit kg
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / units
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

### V-1396 | The centre menu-bar icons carry the tooltips 인라인 수식 넣기 (Ctrl+M), 블록 수식 넣기 (Ctrl+Shift+M) and 전체를 LaTeX로 복사 (Ctrl+Shift+C)
- Conventions: set 2
- Manual-only: no
- Area: Menu bar icons
- Source: src/commands/commands.ts:82-92,126,139-142; src/shell/MenuBar.tsx:16-29,95-99
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of each `.bar-center .icon` in DOM order.
- Expected: `인라인 수식 넣기 (Ctrl+M)`, `블록 수식 넣기 (Ctrl+Shift+M)`, `전체를 LaTeX로 복사 (Ctrl+Shift+C)`.
- Pass/Fail check: The three title strings match exactly, with `data-command` values `edit.inlineMath`, `edit.blockMath`, `edit.copyLatex`.

### V-1397 | 편집 → 인라인 수식 넣기 from the menu inserts inline math at the caret
- Conventions: set 1
- Manual-only: no
- Area: Edit menu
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

### V-1398 | Clicking outside the dialog closes it
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/shell/OpenNoteDialog.tsx:49-51
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+O.
  3. Left-click inside `#editor .ProseMirror`.
  4. Observe `.open-dialog`.
- Expected: absent.
- Pass/Fail check: as stated.

### V-1399 | Clicking a menu title while editing math keeps the focus in the math field
- Conventions: set 1
- Manual-only: no
- Area: menu bar / focus
- Source: src/shell/MenuBar.tsx:14,66
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click `.bar .menu` with text `보기`.
  4. Observe the focused element.
- Expected: `MATH-FIELD`.
- Pass/Fail check: as stated.

### V-1400 | Typing bar in an inline math field converts it to \bar{\placeholder{}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:49, src/editor/mathlive/shortcutCatalog.ts:121, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, a, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\bar{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\bar{\placeholder{}}` exactly (read before the final Escape).
