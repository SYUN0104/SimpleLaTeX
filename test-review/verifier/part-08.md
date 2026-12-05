# Verifier items V-0701 to V-0800

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0701 | Esc on an empty block math deletes the block and leaves one empty paragraph
- Conventions: set 1
- Manual-only: no
- Area: block math cleanup
- Source: src/editor/nodes/mathNodeView.ts:48-55,470-479
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press Escape.
  3. Observe the editor JSON and focus.
- Expected: `[paragraph]` only; focus in the editor text.
- Pass/Fail check: JSON `{"type":"doc","content":[{"type":"paragraph"}]}`.

### V-0702 | Importing does not open new tabs; imported notes appear only in the open-note dialog
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:588-591
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file b.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n5","title":"fifth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fifth"}]}]},"updatedAt":1700000000500}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file b.json and confirm
  5. Click OK
  6. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  7. Press Ctrl+O
  8. Observe the `.open-title` texts
- Expected: Tabs unchanged (first, *second); dialog lists fifth.
- Pass/Fail check: As stated.

### V-0703 | After dot, typing the letters of theta stays inside the accent so the result is \dot{\theta}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:42
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, o, t, t, h, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\dot{\theta}`.
- Pass/Fail check: `document.activeElement.value` equals `\dot{\theta}` exactly (read before the final Escape).

### V-0704 | ArrowRight out of an empty inline math deletes the empty math
- Conventions: set 1
- Manual-only: no
- Area: inline math navigation / cleanup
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

### V-0705 | Double-clicking the active tab opens the rename box
- Conventions: set 1
- Manual-only: no
- Area: rename
- Source: src/shell/TabBar.tsx:101-103
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Double-click `.tab.on .tab-title`.
  3. Observe whether `.tab.on .tab-rename` exists and is focused.
- Expected: the rename box is shown and focused with `ab` selected.
- Pass/Fail check: as stated.

### V-0706 | Block math is rendered horizontally centred in the editor area
- Conventions: set 3
- Manual-only: no
- Area: Block math / styling
- Source: src/styles/app.css:96-97
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"x=1"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `getComputedStyle(document.querySelector(".math-block")).textAlign`
  2. Observe the horizontal position of `.math-block math-field` relative to `#editor`
- Expected: textAlign is "center" and the field is visually centred.
- Pass/Fail check: `textAlign === "center"`.

### V-0707 | ArrowUp at the start of an empty line in a multi-line block math moves the caret to the end of the same cell on the line above
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line navigation
- Source: src/editor/nodes/mathNodeView.ts:373-383, src/editor/mathlive/align.ts:151-167
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press the keys =, c one at a time
  5. Press Enter
  6. Press ArrowUp
  7. Press the key Z
  8. Press Escape
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Z is appended to the second line ("=cZ"); the empty third line is removed on exit.
- Pass/Fail check: mathBlock latex `\begin{aligned}a&=b\\&=cZ\end{aligned}`.

### V-0708 | ArrowDown from the last line of a paragraph directly above a block math enters the block math at its start
- Conventions: set 3
- Manual-only: no
- Area: Block math / navigation
- Source: src/editor/nodes/mathKeymap.ts:131-132
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]},{"type":"mathBlock","attrs":{"latex":"x"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowDown
  2. Observe the text of `.status [data-status="mode"]`
  3. Press the key Y
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Mode 수식 모드 after ArrowDown; Y is inserted at the start → latex "Yx".
- Pass/Fail check: mathBlock latex "Yx".

### V-0709 | In inline math, typing ii stays as the plain characters i i because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ii`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ii` exactly.

### V-0710 | Clicking outside the menu bar closes an open menu
- Conventions: set 1
- Manual-only: no
- Area: menu bar
- Source: src/shell/MenuBar.tsx:38-40
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Left-click inside `#editor .ProseMirror`.
  3. Observe `.dd`.
- Expected: absent.
- Pass/Fail check: as stated.

### V-0711 | Pasting $...$-wrapped text into a math field drops the dollar signs
- Conventions: set 1
- Manual-only: no
- Area: math paste
- Source: MathLive paste handling
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press Ctrl+V with `$y_1$` on the clipboard (synthetic composed `paste` in automation).
  3. Observe the math value.
- Expected: `y_1`.
- Pass/Fail check: exact value.

### V-0712 | Typing iint inside math produces \iint
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:34
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\iint`.
- Pass/Fail check: field value exactly `\iint`.

### V-0713 | In inline math, typing log produces plain \log without a subscript placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:22, src/editor/mathlive/shortcutCatalog.ts:51
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, o, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\log`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\log` exactly.

### V-0714 | A search with no match shows 찾는 단축키가 없습니다 and hides all group headings
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Type `qqqq`.
  4. Read `.keys-empty` and count `.keys h3`.
- Expected: `찾는 단축키가 없습니다`; 0 headings.
- Pass/Fail check: As stated.

### V-0715 | The 편집 menu lists 실행 취소, 다시 실행, 인라인 수식 넣기, 블록 수식 넣기 and 전체를 LaTeX로 복사 with their shortcuts
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/commands/commands.ts:113-123
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "편집"
  2. Observe `[...document.querySelectorAll(".dd > *")].map(e => e.className === "dd-sep" ? "---" : e.textContent)`
- Expected: 실행 취소 Ctrl+Z, 다시 실행 Ctrl+Y, ---, 인라인 수식 넣기 Ctrl+M, 블록 수식 넣기 Ctrl+Shift+M, ---, 전체를 LaTeX로 복사 Ctrl+Shift+C.
- Pass/Fail check: As stated.

### V-0716 | Searching the shortcut panel is case-insensitive: SQRT finds the 제곱근 row
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/shell/ShortcutPanel.tsx:56-59, src/shell/ShortcutPanel.tsx:86-87
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys S, Q, R, T one at a time
  4. Observe the visible rows, `[...document.querySelectorAll(".keys-row")].map(r => r.textContent)`
- Expected: One row: 제곱근 sqrt.
- Pass/Fail check: As stated.

### V-0717 | Switching tabs while typing in a math field commits the math value into the note before switching
- Conventions: set 3
- Manual-only: no
- Area: Tabs / switching with math
- Source: src/state/workspace.ts:363-368, src/editor/nodes/mathNodeView.ts:511-514
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key w
  4. Left-click `.tab[data-note-id="n1"]`
  5. Wait 100 ms
  6. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
  7. Left-click `.tab[data-note-id="n2"]`
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  9. Observe the text of `.status [data-status="mode"]`
- Expected: Stored n2 contains text "second" + mathInline "w"; reopened n2 shows the same; mode 문장 모드.
- Pass/Fail check: Stored doc has mathInline latex "w"; mode "문장 모드".

### V-0718 | Typing sum inside math produces \sum with lower and upper limit placeholders and copies as $\sum_{}^{}$
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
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

### V-0719 | When imported notes cannot be stored the notice says how many failed and the save cell shows 저장 실패
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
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

### V-0720 | Backspace right after the km unit shortcut gives 3k and typing g then produces the kg unit
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / Backspace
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

### V-0721 | In inline math, typing rank produces \operatorname{rank}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:26, src/editor/mathlive/shortcutCatalog.ts:56
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, a, n, k one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{rank}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{rank}` exactly.

### V-0722 | Typing jj inside math stays the letters jj because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:89
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys j, j one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `jj`.
- Pass/Fail check: field value exactly `jj`.

### V-0723 | ArrowLeft at the start of an inline math exits to the text before it
- Conventions: set 1
- Manual-only: no
- Area: inline math navigation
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

### V-0724 | An explicit dark theme stays dark when the OS prefers light
- Conventions: set 2
- Manual-only: no
- Area: Settings / theme
- Source: src/styles/theme.css:19-35
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). OS / emulated colour scheme light.
- Steps:
  1. Click the gear icon.
  2. Click `어둡게`.
  3. Read the computed `--surface`.
- Expected: `#272727`.
- Pass/Fail check: As stated.

### V-0725 | Deleting the only open note leaves a fresh empty tab
- Conventions: set 1
- Manual-only: no
- Area: delete note
- Source: src/state/workspace.ts:427-431
- Preconditions: Fresh start; dialogs accepted.
- Steps:
  1. Press the key A.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.delete"]`.
  4. Observe the tabs and storage.
- Expected: one tab `*제목 없음`; no note keys in storage.
- Pass/Fail check: as stated.

### V-0726 | Typing alpha in an inline math field converts it to the Greek letter \alpha
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:63, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, l, p, h, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\alpha`.
- Pass/Fail check: `document.activeElement.value` equals `\alpha` exactly (read before the final Escape).

### V-0727 | Ctrl+S downloads the note as <title>.md with the LaTeX text and one trailing newline
- Conventions: set 1
- Manual-only: no
- Area: export .md
- Source: src/commands/commands.ts:70-78, src/commands/exportCommands.ts:41-62
- Preconditions: Fresh start.
- Steps:
  1. Press the keys n, o, t, e, Space, A one at a time.
  2. Press Ctrl+S.
  3. Observe the download's file name (the `download` attribute of the created `<a>`) and content.
- Expected: file name `note A.md`; content `note A\n`; no browser "Save page" dialog.
- Pass/Fail check: as stated.

### V-0728 | Cancelling the import confirmation changes nothing
- Conventions: set 1
- Manual-only: no
- Area: backup import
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

### V-0729 | Typing arsinh in an inline math field converts it to \operatorname{arsinh}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, s, i, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arsinh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arsinh}` exactly (read before the final Escape).

### V-0730 | Typing Sigma in an inline math field converts it to the Greek letter \Sigma
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:92, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys S, i, g, m, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Sigma`.
- Pass/Fail check: `document.activeElement.value` equals `\Sigma` exactly (read before the final Escape).

### V-0731 | In inline math, typing pdv produces a partial derivative fraction with two placeholders
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:37, src/editor/mathlive/shortcutCatalog.ts:107
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, d, v one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\frac{\partial\placeholder{}}{\partial\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\frac{\partial\placeholder{}}{\partial\placeholder{}}` exactly.

### V-0732 | A note that is unreadable by the schema is not overwritten when its backup copy cannot be written
- Conventions: set 2
- Manual-only: no
- Area: Persistence / corrupt data
- Source: src/state/workspace.ts:215-228
- Preconditions: Browser at http://localhost:5173/ with any state.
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

### V-0733 | Typing a<=>b in an inline math field converts it to a\iff b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:138, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, <, =, >, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\iff b`.
- Pass/Fail check: `document.activeElement.value` equals `a\iff b` exactly (read before the final Escape).

### V-0734 | Double-clicking an inactive tab first activates it and then opens its rename box
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/state/workspace.ts:501-502, src/shell/TabBar.tsx:97-103
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Double-click `.tab[data-note-id="n3"]`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `document.activeElement.className`
- Expected: "third" is active and its rename box has focus.
- Pass/Fail check: activeElement class "tab-rename" inside `.tab[data-note-id="n3"]`.

### V-0735 | Typing uu inside math stays the letters uu because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys u, u one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `uu`.
- Pass/Fail check: field value exactly `uu`.

### V-0736 | Text copied with Ctrl+Shift+C pastes into Obsidian and renders the inline and block formulas
- Conventions: set 3
- Manual-only: yes
- Area: Copy all as LaTeX / interoperability
- Source: src/editor/serialize/clipboard.ts:17-19, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"text "},{"type":"mathInline","attrs":{"latex":"\\frac{a}{b}"}}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&=c\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Switch to an Obsidian note in editing mode
  3. Press Ctrl+V
  4. Switch Obsidian to reading view
  5. Observe the rendered output
- Expected: The fraction renders inline; the aligned block renders as two aligned lines.
- Pass/Fail check: No raw $ signs or KaTeX errors visible in reading view.

### V-0737 | Typing Im in an inline math field converts it to \operatorname{Im}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:58, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys I, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{Im}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{Im}` exactly (read before the final Escape).

### V-0738 | At a narrow window width (600 px) with the shortcut panel open the editor remains usable and nothing overlaps the text
- Conventions: set 3
- Manual-only: yes
- Area: Layout
- Source: src/styles/app.css
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome window resized to 600x700.
- Steps:
  1. Press Ctrl+/
  2. Press the keys l, o, n, g, Space, l, i, n, e, Space, o, f, Space, t, e, x, t, Space, t, h, a, t, Space, w, r, a, p, s one at a time
  3. Look at the editor, panel, tab bar and status bar
- Expected: Editor text wraps inside its area; the panel does not cover the text; status bar fully visible.
- Pass/Fail check: Visual check.

### V-0739 | Ctrl+N, Ctrl+T and Ctrl+W act on the browser, not on notes
- Conventions: set 1
- Manual-only: yes
- Area: browser-reserved keys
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

### V-0740 | Typing int inside math produces a plain \int without limit placeholders
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:32
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\int`.
- Pass/Fail check: field value exactly `\int`.

### V-0741 | Typing rad at the very start of a math field should stay as letters because units are meant to convert only right after a number
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:75-76, src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `rad`.
- Pass/Fail check: `document.activeElement.value` equals `rad` exactly (read before the final Escape).

### V-0742 | Reloading the page while a backslash command is half typed in a math field saves the typed command into the note
- Conventions: set 3
- Manual-only: no
- Area: Persistence / page hide
- Source: src/state/workspace.ts:320-323, src/editor/nodes/mathNodeView.ts:505-508
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press the key \ (Backslash)
  4. Press the keys a, l, p, h, a one at a time
  5. Press F5
  6. Wait until the editor is visible again
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: After reload the note contains the inline math "x\alpha".
- Pass/Fail check: Document JSON mathInline latex `x\alpha`.

### V-0743 | Undo history is kept per tab, so Ctrl+Z after switching back undoes only that tab's typing
- Conventions: set 2
- Manual-only: no
- Area: Tabs / undo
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

### V-0744 | The open-note dialog does not list an empty untitled note
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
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

### V-0745 | The disabled MathLive shortcut th does not convert when typed in math (input th), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `th` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `th`.

### V-0746 | In inline math, typing div produces the divergence operator \nabla\cdot
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:39, src/editor/mathlive/shortcutCatalog.ts:110
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, i, v one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\nabla\cdot`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\nabla\cdot` exactly.

### V-0747 | Typing sgn inside math produces \operatorname{sgn}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:29
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, g, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{sgn}`.
- Pass/Fail check: field value exactly that string.

### V-0748 | Typing dim inside math produces \dim
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:27
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, i, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\dim`.
- Pass/Fail check: field value exactly `\dim`.

### V-0749 | In inline math, typing arccot produces \operatorname{arccot}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:17, src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{arccot}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{arccot}` exactly.

### V-0750 | ArrowUp inside an inline math exits to the text before the math
- Conventions: set 1
- Manual-only: no
- Area: inline math navigation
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

### V-0751 | The mouse wheel without Ctrl scrolls the editor and does not zoom
- Conventions: set 3
- Manual-only: no
- Area: Zoom / wheel
- Source: src/commands/keymap.ts:73
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Turn the mouse wheel down one notch over the editor without any modifier
  2. Observe the text of `.status [data-status="zoom"]`
- Expected: "100%".
- Pass/Fail check: As stated.

### V-0752 | Ctrl+= is default-prevented so the browser page zoom does not change
- Conventions: set 1
- Manual-only: no
- Area: zoom keys
- Source: src/commands/keymap.ts:64
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a cancelable bubbling keydown `{key:'=', code:'Equal', ctrlKey:true}`.
  2. Observe the event's `defaultPrevented`.
- Expected: `true`.
- Pass/Fail check: as stated.

### V-0753 | \exponentialE is output as \mathrm{e}
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:6-14
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\exponentialE^{x}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\mathrm{e}^{x}$`.
- Pass/Fail check: exact string.

### V-0754 | In inline math, typing limsup, which the shortcut panel lists, should produce \limsup
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m, s, u, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\limsup`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\limsup` exactly.

### V-0755 | Copying an empty note writes an empty string to the clipboard and still reports success
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/toLatex.ts:87-89, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly ``; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `` (byte for byte).

### V-0756 | ArrowRight from text right before an inline math enters the math with the caret at its start
- Conventions: set 1
- Manual-only: no
- Area: entering math from text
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

### V-0757 | Settings → 모든 노트 내보내기… downloads simplelatex-backup-YYYY-MM-DD.json with app, version, exportedAt, notes (newest first) and broken, and closes the popover
- Conventions: set 3
- Manual-only: no
- Area: Backup / export
- Source: src/shell/SettingsPopover.tsx:23-27, src/state/backup.ts:11-22, src/state/workspace.ts:568-585
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  3. Open the downloaded JSON file in a text editor (or capture it via the download)
  4. Observe the file name, top-level keys and the order of notes[].id
  5. Observe whether `.settings` exists
- Expected: Name "simplelatex-backup-<today local date>.json" (e.g. 2026-12-05); keys app "simplelatex", version 1, exportedAt, notes [n3, n2, n1], broken {}; popover closed.
- Pass/Fail check: As stated.

### V-0758 | Pasting plain text containing $x$ keeps it as literal text and does not create math
- Conventions: set 1
- Manual-only: no
- Area: paste
- Source: src/editor/serialize/clipboard.ts:50-52
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` ClipboardEvent with `text/plain` = `plain $y$ text`.
  2. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: one text node `plain $y$ text`, no `mathInline` node.
- Pass/Fail check: JSON contains no `mathInline`.

### V-0759 | Ctrl+S pressed while the rename box is open exports with the old title
- Conventions: set 1
- Manual-only: no
- Area: export during rename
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

### V-0760 | Typing ZZ inside math produces \mathbb{Z}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys Z, Z one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{Z}`.
- Pass/Fail check: field value exactly `\mathbb{Z}`.

### V-0761 | ArrowLeft at the very start of a block math exits to the end of the paragraph before it
- Conventions: set 3
- Manual-only: no
- Area: Block math / navigation
- Source: src/editor/nodes/mathNodeView.ts:490-491
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"pre"}]},{"type":"mathBlock","attrs":{"latex":"a=b"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowDown
  3. Observe the text of `.status [data-status="mode"]`
  4. Press ArrowLeft
  5. Observe the text of `.status [data-status="mode"]`
  6. Press the key T
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: ArrowDown enters the block at its start; one ArrowLeft exits; T is appended to "pre" → "preT".
- Pass/Fail check: First paragraph text "preT"; block unchanged.

### V-0762 | If a backup lists the same note id twice, only the copy with the larger updatedAt is imported
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/backup.ts:61-65
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file dup.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n5","title":"older","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"older"}]}]},"updatedAt":1700000000500},{"id":"n5","title":"newer","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"newer"}]}]},"updatedAt":1700000000900}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file dup.json and confirm
  5. Observe the confirm text
  6. Click OK
  7. Press Ctrl+O
  8. Left-click `.open-item[data-note-id="n5"]`
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Confirm says 노트 1개; n5 text "newer".
- Pass/Fail check: As stated.

### V-0763 | Typing tg inside math stays the letters tg because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `tg`.
- Pass/Fail check: field value exactly `tg`.

### V-0764 | In inline math, typing cross produces the cross product sign \times
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:51, src/editor/mathlive/shortcutCatalog.ts:123
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, r, o, s, s one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\times`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\times` exactly.

### V-0765 | ArrowLeft from the text directly after an inline math enters the math with the caret at its end
- Conventions: set 2
- Manual-only: no
- Area: Inline math / arrow entry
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

### V-0766 | A touchpad pinch gesture zooms the editor text in small steps instead of zooming the whole page
- Conventions: set 3
- Manual-only: yes
- Area: Zoom / touchpad
- Source: src/commands/keymap.ts:49-50, src/commands/keymap.ts:72-81
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on a laptop with a precision touchpad.
- Steps:
  1. Pinch outwards slowly on the touchpad over the editor
  2. Observe the text of `.status [data-status="zoom"]`
  3. Observe the browser page zoom indicator
- Expected: Editor zoom rises in 10% steps at a controllable rate; the page itself is not zoomed.
- Pass/Fail check: Zoom cell above 100%; no Chrome page-zoom indicator.

### V-0767 | Shift+Enter in text neither splits the paragraph nor inserts a line break
- Conventions: set 2
- Manual-only: no
- Area: Text editing
- Source: src/editor/Editor.tsx:21-25 (no HardBreak extension)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Shift+Enter.
  3. Press the key c.
  4. Observe the document JSON.
- Expected: One paragraph with text `abc` (the key is ignored).
- Pass/Fail check: `getJSON()` equals `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]}]}`.

### V-0768 | Ctrl+A then typing replaces all content including math
- Conventions: set 3
- Manual-only: no
- Area: Text editing
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x^2"}}]},{"type":"mathBlock","attrs":{"latex":"y"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press the key z
  3. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: A single paragraph "z".
- Pass/Fail check: No math nodes in JSON.

### V-0769 | Typing / alone inside empty math creates an empty fraction with two placeholders
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:35
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key /.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\frac{\placeholder{}}{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.

### V-0770 | A stored note with broken JSON is skipped with the notice 읽을 수 없는 노트 1개를 건너뛰었습니다 and is not deleted
- Conventions: set 3
- Manual-only: no
- Area: Loading / broken note
- Source: src/state/notes.ts:140-161, src/state/workspace.ts:175
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n9` = `{not json`. After the reload tab "ok" is open. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
  2. Observe `localStorage.getItem('simplelatex:note:n9')` in the DevTools console
  3. Press Ctrl+O
  4. Observe the `.open-title` texts
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다" (shown about 4 s); n9 still "{not json"; dialog lists only "ok".
- Pass/Fail check: Notice text matches; n9 value unchanged.

### V-0771 | Typing Delta inside math produces \Delta
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:87
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys D, e, l, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Delta`.
- Pass/Fail check: field value exactly `\Delta`.

### V-0772 | On a fresh start the editor already has keyboard focus so typed characters appear without clicking
- Conventions: set 2
- Manual-only: no
- Area: Startup / focus
- Source: src/editor/noteSwitch.ts:111-135 (view.focus), src/state/workspace.ts:311-341
- Preconditions: Fresh start.
- Steps:
  1. Observe `document.activeElement`.
  2. Press the keys a, b, c one at a time.
  3. Observe the editor paragraph text.
- Expected: Before typing, the active element is the `.ProseMirror` div; after typing, the first paragraph reads `abc`.
- Pass/Fail check: `document.activeElement.classList.contains('ProseMirror')` is true and `document.querySelector('#editor .ProseMirror p').textContent === 'abc'`.

### V-0773 | Ctrl+Shift+C while a math field has been emptied by deletion omits that math from the copied text even though the document still holds its old value
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / math commit
- Source: src/commands/exportCommands.ts:12-19
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"v "},{"type":"mathInline","attrs":{"latex":"xy"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press Ctrl+A
  4. Press Backspace
  5. Press Ctrl+Shift+C
  6. Wait 250 ms
  7. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Clipboard "v " (text with its trailing space, no math); the document still contains latex "xy".
- Pass/Fail check: Clipboard === `v ` (two characters); JSON still has mathInline "xy".

### V-0774 | In inline math, typing ket produces a Dirac ket around a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:52, src/editor/mathlive/shortcutCatalog.ts:124
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, e, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left|\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left|\placeholder{}\right\rangle` exactly.

### V-0775 | An imported note whose document does not fit the schema opens empty with the 원본은 보관 notice and its original is kept as :broken
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:625, src/editor/noteSwitch.ts:72-97
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file h.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n2","title":"H","titleEdited":false,"doc":{"type":"doc","content":[{"type":"heading","content":[{"type":"text","text":"H"}]}]},"updatedAt":1800000000000}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file h.json and confirm
  5. Click OK
  6. Observe the text of `.status [data-status="mode"] .notice`
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  8. Press the key z
  9. Wait 700 ms
  10. Observe `localStorage.getItem('simplelatex:note:n2:broken')` in the DevTools console
- Expected: Notice about reading failure; empty doc; after editing the :broken key holds the imported heading note.
- Pass/Fail check: :broken exists and contains "heading".

### V-0776 | Copy all drops an inline math whose only content is a bare \error without argument
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation
- Source: src/editor/serialize/normalize.ts:164-176, src/editor/serialize/toLatex.ts:16-20
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-0777 | Typing dag inside math produces the dagger superscript ^{\dagger}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:56
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, a, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `^{\dagger}`.
- Pass/Fail check: field value exactly that string.

### V-0778 | Opening the dialog from inside math lists the current note with its latest math title and keeps focus in the math
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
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

### V-0779 | Small Ctrl+wheel deltas (touchpad) are accumulated to one step of 50 px
- Conventions: set 1
- Manual-only: no
- Area: zoom wheel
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

### V-0780 | Typing ln inside math produces \ln
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ln`.
- Pass/Fail check: field value exactly `\ln`.

### V-0781 | Ctrl+C inside an inline math field copies the selection as $...$ text
- Conventions: set 1
- Manual-only: no
- Area: math field copy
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

### V-0782 | Typing csc in an inline math field converts it to \csc
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, s, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\csc`.
- Pass/Fail check: `document.activeElement.value` equals `\csc` exactly (read before the final Escape).

### V-0783 | Typing + after hat x exits the hat accent: hat x + 1 gives \hat{x}+1
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys h, a, t, x, +, 1 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\hat{x}+1`.
- Pass/Fail check: `document.activeElement.value` equals `\hat{x}+1` exactly (read before the final Escape).

### V-0784 | F2 pressed while the open-note dialog is open closes the dialog and starts renaming the active tab
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog / shortcuts
- Source: src/commands/commands.ts:133-137, src/state/workspace.ts:501-505
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press F2
  3. Observe whether `.open-dialog` exists
  4. Observe `document.activeElement.className`
- Expected: Dialog closed; rename box focused.
- Pass/Fail check: `.open-dialog` absent; activeElement class "tab-rename".

### V-0785 | Inside a vec accent a typed equals sign leaves the accent so vec F = ma gives \vec{F}=ma
- Conventions: set 2
- Manual-only: no
- Area: Accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:39-51
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, =, m, a one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\vec{F}=ma`.
- Pass/Fail check: value equals `\vec{F}=ma`.

### V-0786 | When a note cannot be written the save cell shows 저장 실패 in warning style and recovers on the next successful save
- Conventions: set 2
- Manual-only: no
- Area: Persistence / save failure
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

### V-0787 | A trailing space at the 40-character cut of the auto title is removed
- Conventions: set 3
- Manual-only: no
- Area: Titles / auto title
- Source: src/state/notes.ts:44
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert the text "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa bbbb" (39 a, a space, then bbbb) at the caret
  2. Observe the `title` attribute of `.tab.on`
- Expected: Title is 39 a's with no trailing space.
- Pass/Fail check: Title === "a" repeated 39 times.

### V-0788 | Typing x^2 in math produces x with superscript 2
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:36, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, ^, 2 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `x^2`.
- Pass/Fail check: `document.activeElement.value` equals `x^2` exactly (read before the final Escape).

### V-0789 | The disabled MathLive shortcut uu does not convert when typed in math (input uu), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys u, u one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `uu` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `uu`.

### V-0790 | Typing tilde in an inline math field converts it to \tilde{\placeholder{}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:50, src/editor/mathlive/shortcutCatalog.ts:122, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, i, l, d, e one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tilde{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\tilde{\placeholder{}}` exactly (read before the final Escape).

### V-0791 | Ctrl+Enter inside inline math is blocked and does not add a MathLive row or \displaylines
- Conventions: set 3
- Manual-only: no
- Area: Inline math / key handling
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press Ctrl+Enter
  4. Press the key y
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Focus is still in the math field and its value is "xy" (no \displaylines, no placeholder row).
- Pass/Fail check: `document.activeElement.value === "xy"`.

### V-0792 | Reloading the page within 500 ms of typing still keeps the typed text because the save is flushed on page hide
- Conventions: set 3
- Manual-only: no
- Area: Autosave / flush
- Source: src/state/workspace.ts:318-329
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys q, u, i, c, k one at a time
  2. Immediately press F5 (reload) within 200 ms
  3. Observe the editor text
- Expected: Editor shows "quick" after the reload.
- Pass/Fail check: Editor text "quick".

### V-0793 | Ctrl+= zooms the editor to 110% and sets the editor font size to 16.5px
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+=.
  2. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `110%`, `16.5px`.
- Pass/Fail check: Values exactly as stated.

### V-0794 | Clicking another tab while the rename box is open commits the typed title and then switches to the clicked tab
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/shell/TabBar.tsx:18-23, src/shell/TabBar.tsx:97-100
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys Z, e, d one at a time
  3. Left-click `.tab[data-note-id="n3"]`
  4. Wait 100 ms
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, Zed, *third.
- Pass/Fail check: Tab list ["first","Zed","*third"].

### V-0795 | Typing inside inline math writes the latex into the document while still editing
- Conventions: set 1
- Manual-only: no
- Area: inline math commit
- Source: src/editor/nodes/mathNodeView.ts:229,414-435
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, +, b one at a time.
  3. Wait 200 ms.
  4. Observe the editor JSON.
- Expected: mathInline `attrs.latex` is `a+b` while the field still has focus.
- Pass/Fail check: JSON latex `a+b`; activeElement is `MATH-FIELD`.

### V-0796 | Ctrl + one mouse wheel notch down zooms out by 10%
- Conventions: set 3
- Manual-only: no
- Area: Zoom / wheel
- Source: src/commands/keymap.ts:72-81
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. With the mouse over the editor text, hold Ctrl and turn the mouse wheel down by one notch (deltaY +100)
  2. Observe the text of `.status [data-status="zoom"]`
- Expected: "90%".
- Pass/Fail check: As stated.

### V-0797 | Ctrl+Z pressed while a just-inserted empty inline math has focus removes the math and returns to the text without undoing earlier typing
- Conventions: set 2
- Manual-only: no
- Area: Undo / empty math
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

### V-0798 | A block math node counts as one line in the status bar line number
- Conventions: set 1
- Manual-only: no
- Area: status bar / block math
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

### V-0799 | Pressing Esc in an empty block math inserted at the end of the last paragraph should not leave an extra empty paragraph behind
- Conventions: set 3
- Manual-only: no
- Area: Block math / empty math cleanup
- Source: src/editor/nodes/mathKeymap.ts:56-58, src/editor/nodes/mathKeymap.ts:67-68, src/editor/nodes/mathNodeView.ts:61-74
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+Shift+M
  3. Press Escape
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  5. Observe the text of `.status [data-status="position"]`
- Expected: Expected by a user: the document is back to a single paragraph "abc" with the caret at its end.
- Pass/Fail check: JSON content should be exactly one paragraph "abc"; position "줄 1, 열 4".

### V-0800 | The auto title is cut to 40 characters
- Conventions: set 3
- Manual-only: no
- Area: Titles / auto title
- Source: src/state/notes.ts:17, src/state/notes.ts:44
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert the text "0123456789012345678901234567890123456789ABCDEF" (46 characters) at the caret (paste it as plain text or type it)
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "0123456789012345678901234567890123456789" (40 characters).
- Pass/Fail check: Title length === 40 and does not contain "A".
