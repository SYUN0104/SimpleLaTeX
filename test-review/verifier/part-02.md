# Verifier items V-0101 to V-0200

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0101 | Typing Sigma inside math produces \Sigma
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys S, i, g, m, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Sigma`.
- Pass/Fail check: field value exactly `\Sigma`.

### V-0102 | Typing lim in math converts to a limit with placeholders for variable and target
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, i, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\lim_{\placeholder{}\to\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\lim_{\placeholder{}\to\placeholder{}}` exactly (read before the final Escape).

### V-0103 | A failed session write shows 저장 실패 and clears on the next successful session write
- Conventions: set 3
- Manual-only: no
- Area: Save failure / session
- Source: src/state/workspace.ts:116-122
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "simplelatex:session") throw new DOMException("full", "QuotaExceededError"); return window.__origSet.call(this, k, v); }`
  2. Press Ctrl+=
  3. Observe the text of `.status [data-status="save"]`
  4. In the DevTools console run `Storage.prototype.setItem = window.__origSet`
  5. Press Ctrl+-
  6. Observe the text of `.status [data-status="save"]`
  7. Observe `localStorage.getItem('simplelatex:session')` in the DevTools console
- Expected: "저장 실패" then "자동 저장됨"; session zoom 100.
- Pass/Fail check: Readings as stated; session JSON has "zoom":100.

### V-0104 | ArrowDown twice then Enter in the open-note dialog opens the third listed note
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:37-41
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Observe the order of `.open-item` data-note-id values
  3. Press ArrowDown
  4. Press ArrowDown
  5. Press Enter
  6. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  7. Observe whether `.open-dialog` exists
- Expected: Rows are n3, n2, n1 (newest first); after two ArrowDown and Enter the dialog closes and the existing tab "first" becomes active.
- Pass/Fail check: Dialog absent; tab list ["*first","second","third"].

### V-0105 | Typing abs inside math produces absolute value bars around a placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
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

### V-0106 | Alt+N creates a new note while the Korean IME is in Korean mode
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / Korean IME
- Source: src/editor/keys.ts:7-13, src/commands/keymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Alt+N
  2. Observe the number of `.tabs .tab`
  3. Observe the editor text
- Expected: 2 tabs; no jamo (ㅜ) inserted.
- Pass/Fail check: As stated.

### V-0107 | Copy all omits an aligned block math whose lines are all empty
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:251-259, src/editor/serialize/toLatex.ts:17-20
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-0108 | A note edited in an earlier year shows the year in the open-note list
- Conventions: set 1
- Manual-only: no
- Area: open dialog / time
- Source: src/state/notes.ts:70-76
- Preconditions: Storage holds a note `Old` with `updatedAt` = 1700000000000 (2023-11-14); reloaded.
- Steps:
  1. Press Ctrl+O.
  2. Observe the `.open-time` of `Old`.
- Expected: the date includes the year (e.g. `2023년 11월 14일`) so it cannot be confused with this year.
- Pass/Fail check: PASS if a year is shown; FAIL if only `11월 14일`.

### V-0109 | Ctrl+Shift+C works while a Korean IME composition is in progress in text
- Conventions: set 1
- Manual-only: yes
- Area: global keymap / IME
- Source: src/editor/keys.ts:7-13, src/commands/keymap.ts:41
- Preconditions: Real Chrome; Korean IME; Fresh start.
- Steps:
  1. Press the keys g, k (composing 하).
  2. Press Ctrl+Shift+C.
  3. Paste into another app.
- Expected: the clipboard contains `하`; the notice appears.
- Pass/Fail check: as stated.

### V-0110 | Typing cot inside math produces \cot
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\cot`.
- Pass/Fail check: field value exactly `\cot`.

### V-0111 | Typing 3rad inside math produces 3\mathrm{rad}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / units
- Source: src/editor/mathlive/shortcuts.ts:76
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, r, a, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `3\mathrm{rad}`.
- Pass/Fail check: field value exactly that string.

### V-0112 | Ctrl+Shift+M in the middle of a paragraph splits it and inserts the block math between the halves
- Conventions: set 2
- Manual-only: no
- Area: Block math / insert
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

### V-0113 | In multi-line block math the End key moves to the end of the last line instead of the current line (documented limitation)
- Conventions: set 2
- Manual-only: no
- Area: Block math / known limitation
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

### V-0114 | Esc in the settings popover opened while editing math closes only the popover and keeps editing the math
- Conventions: set 3
- Manual-only: no
- Area: Settings / math
- Source: src/shell/SettingsPopover.tsx:57-58
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  4. Press Escape
  5. Press the key y
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "xy".
- Pass/Fail check: As stated.

### V-0115 | Typing 1/2 inside math creates the fraction \frac12 and it copies as $\frac12$
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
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

### V-0116 | Ctrl+Z pressed inside an inline math undoes the last committed input from the document history and keeps focus in the math
- Conventions: set 3
- Manual-only: no
- Area: Undo / inside math
- Source: src/editor/nodes/mathNodeView.ts:331-337, src/editor/nodes/mathNodeView.ts:441-467
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Wait 700 ms
  4. Press the keys +, 1 one at a time
  5. Wait 300 ms
  6. Press Ctrl+Z
  7. Wait 200 ms
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  9. Observe the text of `.status [data-status="mode"]`
- Expected: The math latex goes back to "x" and the field still has focus (수식 모드).
- Pass/Fail check: mathInline latex "x"; mode "수식 모드"; activeElement MATH-FIELD.

### V-0117 | Typing NN in an inline math field converts it to \mathbb{N}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys N, N one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{N}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{N}` exactly (read before the final Escape).

### V-0118 | Typing psi inside math produces \psi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:84
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, s, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\psi`.
- Pass/Fail check: field value exactly `\psi`.

### V-0119 | ArrowDown on the last line of a block math leaves it into the paragraph below
- Conventions: set 2
- Manual-only: no
- Area: Block math / arrow exit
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

### V-0120 | Clicking the zoom percentage while editing math resets the zoom and keeps typing in the math
- Conventions: set 3
- Manual-only: no
- Area: Zoom / status bar
- Source: src/shell/StatusBar.tsx:20
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+=
  2. Press Ctrl+M
  3. Press the key a
  4. Left-click `.status [data-status="zoom"]`
  5. Press the key b
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "ab".
- Pass/Fail check: As stated.

### V-0121 | Copying omits an empty inline math node entirely
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/toLatex.ts:31-37, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":""}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `ab`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `ab` (byte for byte).

### V-0122 | The 파일·편집 group lists the menu commands that have keys plus 선택 영역을 LaTeX로 복사 Ctrl+C
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read `.keys-row[data-group="파일·편집"]`.
- Expected: 새 노트 Alt+N, 노트 열기 Ctrl+O, 이름 바꾸기 F2, 파일로 내보내기 Ctrl+S, 실행 취소 Ctrl+Z, 다시 실행 Ctrl+Y, 전체를 LaTeX로 복사 Ctrl+Shift+C, 선택 영역을 LaTeX로 복사 Ctrl+C (8 rows; 노트 삭제 absent).
- Pass/Fail check: As stated.

### V-0123 | A backup copy of a note that is older than the local copy is not imported
- Conventions: set 1
- Manual-only: no
- Area: backup import merge
- Source: src/state/backup.ts:60-69
- Preconditions: A note with id `n1`, text `new`, updatedAt T is in storage; a backup file holds `n1` with text `old`, updatedAt T-1000.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice and the note text.
- Expected: `가져올 새 노트가 없습니다`; text `new`.
- Pass/Fail check: as stated.

### V-0124 | Filling localStorage close to its quota with real data makes autosave show 저장 실패
- Conventions: set 3
- Manual-only: no
- Area: Save failure / quota
- Source: src/state/storage.ts:18-25
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the console fill storage completely with shrinking chunks: `let n = 0; for (const size of [100000, 10000, 1000, 100, 10, 1]) { try { for (;;) localStorage.setItem("fill" + n++, "x".repeat(size)); } catch (e) {} }`
  2. Press the keys a, b, c one at a time
  3. Wait 700 ms
  4. Observe the text of `.status [data-status="save"]`
  5. In the console remove the fill keys: `Object.keys(localStorage).filter(k => k.startsWith("fill")).forEach(k => localStorage.removeItem(k))`
  6. Press the key d
  7. Wait 700 ms
  8. Observe the text of `.status [data-status="save"]`
- Expected: "저장 실패", then "자동 저장됨".
- Pass/Fail check: As stated.

### V-0125 | F2 pressed in the rename box does not restart the rename or lose the typed text
- Conventions: set 2
- Manual-only: no
- Area: Keyboard shortcuts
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

### V-0126 | Ctrl+S in the search box neither exports the note nor opens the browser save-page dialog
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/commands/keymap.ts:59-63
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Press Ctrl+/
  3. Left-click the search box `.keys input`
  4. Press Ctrl+S
  5. Observe whether a download started or a save dialog opened
- Expected: Nothing happens.
- Pass/Fail check: No download, no dialog.

### V-0127 | Edit menu → 인라인 수식 넣기 inserts an inline math and focuses it
- Conventions: set 3
- Manual-only: no
- Area: Menus / math
- Source: src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "편집"
  2. Left-click `.dd-item[data-command="edit.inlineMath"]`
  3. Press the key x
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "x".
- Pass/Fail check: As stated.

### V-0128 | Typing cth inside math stays the letters cth because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `cth`.
- Pass/Fail check: field value exactly `cth`.

### V-0129 | After storage recovers, the save cell keeps showing 저장 실패 until the next note edit even if another setting is saved successfully
- Conventions: set 1
- Manual-only: no
- Area: autosave failure recovery
- Source: src/state/workspace.ts:107-123,193-200
- Preconditions: Fresh start; then keys h, i typed; 600 ms waited; `Storage.prototype.setItem` replaced by a throwing function (keep the original in `window.__orig = Storage.prototype.setItem` before replacing); key x typed; 700 ms waited (save cell shows `저장 실패`).
- Steps:
  1. Run `Storage.prototype.setItem = window.__orig`.
  2. Press Ctrl+=.
  3. Wait 100 ms.
  4. Observe `[data-status="save"]`.
- Expected: (as coded) still `저장 실패`, because only a note save or flush retries failed notes; the session save succeeds.
- Pass/Fail check: text `저장 실패`; `simplelatex:session` zoom is 110.

### V-0130 | Typing vec a + inside math (operator typed as a symbol) exits the accent before +
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, a, + one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\vec{a}+`.
- Pass/Fail check: field value exactly that string.

### V-0131 | 보기 → 상태 표시줄 hides the status bar and stores the choice
- Conventions: set 2
- Manual-only: no
- Area: View / status bar
- Source: src/state/workspace.ts:539-542, src/App.tsx:26
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기`.
  2. Click `상태 표시줄`.
  3. Count `.status`.
  4. Read the stored session `statusBarVisible`.
- Expected: 0; false.
- Pass/Fail check: As stated.

### V-0132 | A plain notice in the status bar disappears after about 2 seconds
- Conventions: set 2
- Manual-only: no
- Area: Status bar / notices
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

### V-0133 | Copying converts 30\degree to the standard 30^{\circ}
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:202-208, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"30\\degree"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$30^{\circ}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$30^{\circ}$` (byte for byte).

### V-0134 | With the status bar hidden, save failures and notices are not visible anywhere
- Conventions: set 1
- Manual-only: no
- Area: status bar visibility (known limitation)
- Source: README.md:97 (Known limitations), src/App.tsx:26
- Preconditions: Fresh start; status bar hidden via 보기 → 상태 표시줄.
- Steps:
  1. Run `Storage.prototype.setItem = function () { throw new Error('full'); }`.
  2. Press the keys a, b one at a time.
  3. Wait 700 ms.
  4. Observe whether any element in the page contains the text `저장 실패`.
- Expected: (documented limitation) no visible indication.
- Pass/Fail check: `document.body.innerText.includes('저장 실패') === false` confirms the limitation is still present.

### V-0135 | Typing tanh inside math produces \tanh
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, a, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\tanh`.
- Pass/Fail check: field value exactly `\tanh`.

### V-0136 | Typing sum in math converts to a summation with lower and upper limit placeholders
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:101, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, u, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sum_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\sum_{\placeholder{}}^{\placeholder{}}` exactly (read before the final Escape).

### V-0137 | Typing a->b in an inline math field converts it to a\to b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:138, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, -, >, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\to b`.
- Pass/Fail check: `document.activeElement.value` equals `a\to b` exactly (read before the final Escape).

### V-0138 | Zooming while editing math keeps the focus in the math field
- Conventions: set 1
- Manual-only: no
- Area: zoom / math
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

### V-0139 | Typing sec in an inline math field converts it to \sec
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, e, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sec`.
- Pass/Fail check: `document.activeElement.value` equals `\sec` exactly (read before the final Escape).

### V-0140 | Typing Korean with a real IME inside math shows the notice when composition starts and inserts nothing
- Conventions: set 1
- Manual-only: yes
- Area: IME guard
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

### V-0141 | Typing Pi inside math produces \Pi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:91
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys P, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Pi`.
- Pass/Fail check: field value exactly `\Pi`.

### V-0142 | Typing omega inside math produces \omega
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:85
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, m, e, g, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\omega`.
- Pass/Fail check: field value exactly `\omega`.

### V-0143 | An unknown theme value in the session falls back to 시스템 따름
- Conventions: set 3
- Manual-only: no
- Area: Session restore / theme
- Source: src/state/session.ts:44
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"blue","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"z","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `document.documentElement.dataset.theme`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Observe which `.settings-item` has class `on`
- Expected: No data-theme attribute; 시스템 따름 checked.
- Pass/Fail check: dataset.theme undefined; `.settings-item.on` data-theme-choice "system".

### V-0144 | Typing cbrt inside math produces a cube root
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:38
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, b, r, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sqrt[3]{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.

### V-0145 | With completely empty storage the app opens one new 제목 없음 tab and writes only the session
- Conventions: set 3
- Manual-only: no
- Area: Loading
- Source: src/state/workspace.ts:171
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  2. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: One tab *제목 없음; keys ["simplelatex:session"].
- Pass/Fail check: As stated.

### V-0146 | Typing 3km, Backspace, g inside math gives the unit kg (3\operatorname{\mathrm{kg}})
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / shortcut Backspace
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

### V-0147 | Ctrl+Shift+M in an empty paragraph turns that paragraph into block math followed by an empty paragraph and focuses the math
- Conventions: set 2
- Manual-only: no
- Area: Block math / insert
- Source: src/editor/nodes/mathKeymap.ts:41-75
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Observe the document JSON, `document.activeElement` and `[data-status="mode"]`.
- Expected: Document `[{"type":"mathBlock","attrs":{"latex":""}},{"type":"paragraph"}]` (no empty paragraph before the block); focus `MATH-FIELD` inside `.math-block`; mode `수식 모드`.
- Pass/Fail check: JSON content length 2 with mathBlock first; activeElement inside `.math-block`.

### V-0148 | Typing phi in an inline math field converts it to the Greek letter \phi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:82, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, h, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\phi`.
- Pass/Fail check: `document.activeElement.value` equals `\phi` exactly (read before the final Escape).

### V-0149 | The disabled MathLive shortcut xx does not convert when typed in math (input xx), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `xx` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `xx`.

### V-0150 | Reloading while a math field is being edited saves the math being typed
- Conventions: set 3
- Manual-only: no
- Area: Autosave / flush
- Source: src/state/workspace.ts:318-322, src/state/workspace.ts:264-267
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, Space one at a time
  2. Press Ctrl+M
  3. Press the keys x, ^, 2 one at a time
  4. Immediately press F5 (reload)
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Document: text "a " + mathInline "x^2".
- Pass/Fail check: JSON contains a mathInline with latex "x^2".

### V-0151 | Typing Re inside math produces \operatorname{Re}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:58
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys R, e one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{Re}`.
- Pass/Fail check: field value exactly `\operatorname{Re}`.

### V-0152 | Typing lg in an inline math field converts it to \lg
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:51, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\lg`.
- Pass/Fail check: `document.activeElement.value` equals `\lg` exactly (read before the final Escape).

### V-0153 | Clearing a block math with Ctrl+A and Backspace keeps the old latex in the document until exit, then Esc deletes the block
- Conventions: set 1
- Manual-only: no
- Area: block math commit rules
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

### V-0154 | Typing a backslash command in math (\alpha) and pressing Esc completes the command and keeps focus in the math; a second Esc exits
- Conventions: set 3
- Manual-only: no
- Area: Math / LaTeX command mode
- Source: src/editor/nodes/mathNodeView.ts:339-342, src/editor/nodes/mathNodeView.ts:505-508
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key \ (Backslash)
  3. Press the keys b, e, t, a one at a time
  4. Press Escape
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console and `document.activeElement.mode`
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: After the first Esc the field value is "\beta" in mode "math" and still focused; after the second Esc the math is committed with latex "\beta".
- Pass/Fail check: First observation value `\beta`, mode `math`; final JSON mathInline latex `\beta`.

### V-0155 | Double-clicking a tab's × does not open the rename box
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/shell/TabBar.tsx:101-103
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Double-click `.tab.on .tab-close` (×)
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe whether any `input.tab-rename` exists
- Expected: The first click closes "second" and activates "third"; the second click lands on the × of "third" and closes it too; no rename box appears.
- Pass/Fail check: `document.querySelector(".tab-rename") === null`.

### V-0156 | A block math copies as $$...$$ on its own paragraph
- Conventions: set 1
- Manual-only: no
- Area: output format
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

### V-0157 | A stored note that is not valid JSON is skipped with a notice and left in storage
- Conventions: set 2
- Manual-only: no
- Area: Persistence / corrupt data
- Source: src/state/notes.ts:81-92, src/state/notes.ts:135-161, src/state/workspace.ts:175
- Preconditions: Browser at http://localhost:5173/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{oops`.
  3. Reload the page and wait 300 ms.
  4. Read the status bar mode cell `[data-status="mode"]`.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Mode cell `문장 모드 · 읽을 수 없는 노트 1개를 건너뛰었습니다`; one tab `제목 없음`; the bad key is left in storage untouched.
- Pass/Fail check: Notice text exact; `localStorage.getItem(key)` unchanged.

### V-0158 | Typing nabla in an inline math field converts it to \nabla
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:109, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, a, b, l, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla` exactly (read before the final Escape).

### V-0159 | Ctrl+Shift+M pressed inside math does nothing
- Conventions: set 2
- Manual-only: no
- Area: Inline math / blocked keys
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

### V-0160 | In inline math, typing sup produces the supremum \sup rather than the superset symbol
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:23, src/editor/mathlive/shortcutCatalog.ts:54
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, u, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sup`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sup` exactly.

### V-0161 | Ctrl+NumpadSubtract zooms out by 10%
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+NumpadSubtract
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "90%"; font size 13.5px.
- Pass/Fail check: Zoom cell text === "90%" and fontSize === "13.5px".

### V-0162 | ArrowRight at the end of the last line of a multi-line block math exits the block to the paragraph after it
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line navigation
- Source: src/editor/nodes/mathNodeView.ts:374-380, src/editor/mathlive/align.ts:131-143
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press the keys =, c one at a time
  5. Press ArrowRight
  6. Observe the text of `.status [data-status="mode"]`
  7. Press the key T
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Mode 문장 모드 on line 2; T goes into the paragraph after the block.
- Pass/Fail check: Position "줄 2, 열 1" before typing; the paragraph after the mathBlock contains "T".

### V-0163 | Deleting a note also deletes its :broken original backup key
- Conventions: set 3
- Manual-only: no
- Area: Delete note
- Source: src/state/workspace.ts:488, src/state/notes.ts:209-211
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n2:broken` = `RAW`. After the reload tabs "first" and "second" (active) are open. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.delete"]`
  3. Click OK in the confirm dialog
  4. Observe `Object.keys(localStorage)`
- Expected: Keys: simplelatex:session and simplelatex:note:n1 only.
- Pass/Fail check: No key containing "n2".

### V-0164 | The chosen theme is restored after a reload
- Conventions: set 1
- Manual-only: no
- Area: theme persistence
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

### V-0165 | Typing norm in math converts to double norm bars with an empty placeholder inside
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:12, src/editor/mathlive/shortcutCatalog.ts:42, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, o, r, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\|\placeholder{}\right\|`.
- Pass/Fail check: `document.activeElement.value` equals `\left\|\placeholder{}\right\|` exactly (read before the final Escape).

### V-0166 | Typing arctan inside math produces \arctan
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, t, a, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\arctan`.
- Pass/Fail check: field value exactly `\arctan`.

### V-0167 | Typing arccsc inside math produces \operatorname{arccsc}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, s, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccsc}`.
- Pass/Fail check: field value exactly `\operatorname{arccsc}`.

### V-0168 | The auto title shows inline math as its normalised LaTeX source
- Conventions: set 2
- Manual-only: no
- Area: Notes / auto title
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

### V-0169 | A digit typed at the end of a hat accent goes after the accent so hat x 2 gives \hat{x}2
- Conventions: set 2
- Manual-only: no
- Area: Accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:39-51
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, a, t, x, 2 one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\hat{x}2`.
- Pass/Fail check: value equals `\hat{x}2`.

### V-0170 | Clicking the copy icon while editing math copies the whole note including the uncommitted math and keeps focus in the math
- Conventions: set 2
- Manual-only: no
- Area: Copy all / icon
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

### V-0171 | In inline math, typing exclamation mark then equals produces \ne
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys !, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ne`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ne` exactly.

### V-0172 | Ctrl+S joins paragraphs with a blank line, drops empty paragraphs and ends the file with exactly one line feed
- Conventions: set 2
- Manual-only: no
- Area: Export / Ctrl+S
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

### V-0173 | Typing prod in math converts to a product with lower and upper limit placeholders
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:102, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, r, o, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\prod_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\prod_{\placeholder{}}^{\placeholder{}}` exactly (read before the final Escape).

### V-0174 | Ctrl+A followed by Ctrl+M does nothing when the document ends with a block math node
- Conventions: set 2
- Manual-only: no
- Area: Inline math / insert with select-all
- Source: src/editor/nodes/mathKeymap.ts:18-24 (Selection.near can return a NodeSelection of the block, whose head is not in a paragraph), src/editor/noteSwitch.ts:91-96 (a trailing paragraph is added only when no textblock exists)
- Preconditions: Browser at http://localhost:5173/.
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

### V-0175 | Typing perp inside math produces \perp
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:68
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, e, r, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\perp`.
- Pass/Fail check: field value exactly `\perp`.

### V-0176 | Enter after a=b in block math creates an aligned second line with the caret in its right cell
- Conventions: set 1
- Manual-only: no
- Area: block math rows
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

### V-0177 | A failed note save is retried when another note saves successfully, so the first note's latest text reaches storage
- Conventions: set 3
- Manual-only: no
- Area: Save failure / retry
- Source: src/state/workspace.ts:231-261
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }`
  2. Press End
  3. Press the key X
  4. Wait 700 ms
  5. In the DevTools console run `Storage.prototype.setItem = window.__origSet`
  6. Left-click `.tab[data-note-id="n1"]`
  7. Press End
  8. Press the key Z
  9. Wait 700 ms
  10. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
  11. Observe the text of `.status [data-status="save"]`
- Expected: Stored n2 holds "secondX"; status 자동 저장됨.
- Pass/Fail check: Stored n2 text "secondX".

### V-0178 | The right-hand menu-bar icons carry the tooltips 단축키 일람 (Ctrl+/) and 설정
- Conventions: set 2
- Manual-only: no
- Area: Menu bar icons
- Source: src/commands/commands.ts:93,98,127; src/shell/MenuBar.tsx:100-104
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of each `.bar-right .icon`.
- Expected: `단축키 일람 (Ctrl+/)` then `설정` (no shortcut in parentheses for settings).
- Pass/Fail check: titles equal the two strings; `data-command` values `view.shortcuts`, `app.settings`.

### V-0179 | The × in the shortcut panel header closes the panel
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx:100-102
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click `.keys-close`
  3. Observe whether `.keys` exists
- Expected: Panel hidden.
- Pass/Fail check: As stated.

### V-0180 | Backspace right after the sinh shortcut goes back to the sin function
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, n, h one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `\sin`.
- Pass/Fail check: `document.activeElement.value` equals `\sin` exactly (read before the final Escape).

### V-0181 | Closing the active tab in the middle selects the tab to its right
- Conventions: set 2
- Manual-only: no
- Area: Tabs / close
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

### V-0182 | Home on the third line of a multi-line block math jumps to the start of the whole formula instead of the start of that line
- Conventions: set 1
- Manual-only: no
- Area: block math navigation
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

### V-0183 | When localStorage.setItem throws, the save cell shows 저장 실패 with the warn style
- Conventions: set 1
- Manual-only: no
- Area: autosave failure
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

### V-0184 | Stored empty notes that are not open are deleted at startup
- Conventions: set 1
- Manual-only: no
- Area: startup cleanup
- Source: src/state/workspace.ts:165-171
- Preconditions: Note `e1` with an empty doc, `titleEdited:false`; session without `e1`; reloaded.
- Steps:
  1. Observe whether `simplelatex:note:e1` exists.
- Expected: removed.
- Pass/Fail check: as stated.

### V-0185 | Enter in an empty block math does nothing
- Conventions: set 2
- Manual-only: no
- Area: Block math / multi-line
- Source: src/editor/mathlive/align.ts:180-182
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press Enter.
  3. Wait 100 ms.
  4. Observe the math value and `document.activeElement`.
- Expected: Value empty; focus still the math field.
- Pass/Fail check: value `''`; activeElement `MATH-FIELD`.

### V-0186 | \degree right after a superscript is output as {}^{\circ} so the superscripts do not collide
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:37-49,202-208
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `x^2\degree`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$x^2{}^{\circ}$`.
- Pass/Fail check: exact string.

### V-0187 | A round trip of export then clear storage then import restores all notes with their content and titles
- Conventions: set 3
- Manual-only: no
- Area: Backup / round trip
- Source: src/state/workspace.ts:568-640
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  3. Open the downloaded JSON file in a text editor (or capture it via the download)
  4. In the DevTools console run `localStorage.clear()` and reload
  5. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  6. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  7. In the file chooser select the file the downloaded simplelatex-backup-*.json and confirm
  8. Click OK
  9. Press Ctrl+O
  10. Observe the `.open-title` texts
- Expected: Notice "노트 3개를 가져왔습니다"; dialog lists third, second, first.
- Pass/Fail check: As stated.

### V-0188 | Typing != inside math produces \ne
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys !, = one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ne`.
- Pass/Fail check: field value exactly `\ne`.

### V-0189 | Typing xi inside math produces \xi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:76
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\xi`.
- Pass/Fail check: field value exactly `\xi`.

### V-0190 | Copy all keeps a user-typed \operatorname{abc} unchanged
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation
- Source: src/editor/serialize/normalize.ts:144-162
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-0191 | Delete at the end of the paragraph directly above a block math enters the block math at its start
- Conventions: set 3
- Manual-only: no
- Area: Block math / navigation
- Source: src/editor/nodes/mathKeymap.ts:125-127
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]},{"type":"mathBlock","attrs":{"latex":"x=1"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Delete
  3. Observe the text of `.status [data-status="mode"]`
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Observe the text of `.status [data-status="position"]`
- Expected: The block math "x=1" gets focus; position "줄 2, 열 1".
- Pass/Fail check: activeElement MATH-FIELD with value "x=1"; mode "수식 모드"; position "줄 2, 열 1".

### V-0192 | Copy all removes an empty middle line of aligned block math
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-0193 | Importing a file that is not JSON shows 백업 파일을 읽지 못했습니다
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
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

### V-0194 | Typing <= inside math produces \le
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, = one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\le`.
- Pass/Fail check: field value exactly `\le`.

### V-0195 | Shift+ArrowLeft across an inline math extends a text selection and does not enter the math
- Conventions: set 2
- Manual-only: no
- Area: Inline math / selection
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

### V-0196 | In the shortcut panel the Greek row for phi shows the glyph that \phi actually renders
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / catalog labels
- Source: src/editor/mathlive/shortcutCatalog.ts:82, src/editor/mathlive/shortcutCatalog.ts:98
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys p, h, i one at a time
  4. Observe the rows `.keys-row` (label text and kbd text)
  5. Press Escape
  6. Press Escape
  7. Press Ctrl+M
  8. Press the keys p, h, i one at a time
  9. Observe the rendered glyph in the math field
- Expected: The label next to kbd "phi" should match the rendered \phi glyph (ϕ, U+03D5) and the label next to "varphi" should be φ (U+03C6).
- Pass/Fail check: Label of the row whose kbd is "phi" equals "ϕ".

### V-0197 | ArrowRight from the text directly before an inline math enters the math with the caret at its start
- Conventions: set 2
- Manual-only: no
- Area: Inline math / arrow entry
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

### V-0198 | Copying converts \doubleprime to ^{\prime\prime}
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:210-217, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"f\\doubleprime"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$f^{\prime\prime}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$f^{\prime\prime}$` (byte for byte).

### V-0199 | A note that starts with block math is titled with that formula's LaTeX
- Conventions: set 1
- Manual-only: no
- Area: auto title
- Source: src/state/notes.ts:25
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Escape.
  4. Observe `.tab.on .tab-title`.
- Expected: `a=b`.
- Pass/Fail check: exact text.

### V-0200 | Escape on an empty block math deletes the block and leaves an empty paragraph with the caret in it
- Conventions: set 2
- Manual-only: no
- Area: Block math / empty deletion
- Source: src/editor/nodes/mathNodeView.ts:48-74,476-479
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+M.
  3. Press Escape.
  4. Observe the document JSON and `document.activeElement`.
- Expected: No `mathBlock`; document `[paragraph "ab", empty paragraph]` with the caret in the empty paragraph (the paragraph added after the block remains); focus `.ProseMirror`.
- Pass/Fail check: no mathBlock in JSON; activeElement `.ProseMirror`.
