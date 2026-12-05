# Verifier items V-0801 to V-0900

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0801 | Backspace, Delete, Tab, Ctrl+V and Ctrl+X pressed while the open-note dialog is shown do not change the note
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:26-48
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-0802 | Enter in inline math exits the math to the text after it instead of adding a line
- Conventions: set 1
- Manual-only: no
- Area: inline math exit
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

### V-0803 | The character count excludes the content of math nodes
- Conventions: set 2
- Manual-only: no
- Area: Status bar / character count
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

### V-0804 | After an import replaced the open note, Ctrl+Z does not bring back the old content
- Conventions: set 1
- Manual-only: no
- Area: backup import / undo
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

### V-0805 | Typing in inside empty math produces \in
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:73
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\in`.
- Pass/Fail check: field value exactly `\in`.

### V-0806 | Enter pressed to confirm a Hangul syllable in the rename box does not commit the rename early
- Conventions: set 2
- Manual-only: yes
- Area: Tabs / rename
- Source: src/shell/TabBar.tsx:51-53
- Preconditions: Real Chrome at http://localhost:5173/ after `localStorage.clear()` and reload; Korean IME on.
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

### V-0807 | Closing the active middle tab with its × selects the tab to its right and keeps the closed note in storage
- Conventions: set 3
- Manual-only: no
- Area: Tabs / close
- Source: src/state/workspace.ts:418-442, src/shell/TabBar.tsx:106-112
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab.on .tab-close` (the × of "second")
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `Object.keys(localStorage)`
- Expected: Tabs first, *third; key simplelatex:note:n2 still exists.
- Pass/Fail check: Tab list ["first","*third"]; `localStorage.getItem("simplelatex:note:n2") !== null`.

### V-0808 | Alt+N in the search box creates a new note and moves focus to the editor
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/commands/keymap.ts:17-24
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press Alt+N
  4. Observe the number of `.tabs .tab`
  5. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: 2 tabs; editor focused.
- Pass/Fail check: As stated.

### V-0809 | Ctrl+NumpadAdd zooms in by 10%
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+NumpadAdd
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "110%"; font size 16.5px.
- Pass/Fail check: Zoom cell text === "110%" and fontSize === "16.5px".

### V-0810 | Typing pi inside math produces \pi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:77
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\pi`.
- Pass/Fail check: field value exactly `\pi`.

### V-0811 | Ctrl+Z inside aligned block math first undoes the typing on the new line and then removes the added line
- Conventions: set 2
- Manual-only: no
- Area: Block math / undo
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

### V-0812 | Typing +- in an inline math field converts it to \pm
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:135, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys +, - one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\pm`.
- Pass/Fail check: `document.activeElement.value` equals `\pm` exactly (read before the final Escape).

### V-0813 | Importing a JSON file whose app is not simplelatex shows 백업 파일을 읽지 못했습니다
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/backup.ts:41
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file other.json on disk with exactly this content: `{"app":"other","version":1,"notes":[]}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file other.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "백업 파일을 읽지 못했습니다".
- Pass/Fail check: As stated.

### V-0814 | ArrowDown from an empty first-row cell moves to the end of the same cell on the next row
- Conventions: set 1
- Manual-only: no
- Area: block math navigation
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

### V-0815 | A note edited on another day shows M월 D일
- Conventions: set 1
- Manual-only: no
- Area: open dialog / time
- Source: src/state/notes.ts:75
- Preconditions: Storage holds note `n1` (title `Old`, titleEdited true, a doc with text `x`, `updatedAt` = local 2026-03-07 10:00 as ms) and a session opening only another note or none; reloaded.
- Steps:
  1. Press Ctrl+O.
  2. Observe the `.open-time` of `Old`.
- Expected: `3월 7일`.
- Pass/Fail check: exact text.

### V-0816 | Typing varepsilon inside math produces \varepsilon
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:96
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, a, r, e, p, s, i, l, o, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\varepsilon`.
- Pass/Fail check: field value exactly `\varepsilon`.

### V-0817 | A block math that holds only empty aligned cells is treated as empty and removed when it loses focus
- Conventions: set 3
- Manual-only: no
- Area: Block math / empty math cleanup
- Source: src/editor/nodes/mathNodeView.ts:298-303, src/editor/nodes/mathNodeView.ts:401-405
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key t
  2. Press Enter
  3. Press Ctrl+Shift+M
  4. Press the key a
  5. Press Enter
  6. Press ArrowUp
  7. Press Backspace
  8. Left-click on the text "t" in the first paragraph
  9. Wait 100 ms
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: If the block only holds empty cells after deleting "a", it is removed on blur; otherwise it keeps its remaining content.
- Pass/Fail check: No mathBlock with empty/whitespace-only aligned cells remains in the JSON.

### V-0818 | Typing a//b in math should produce a plain slash a/b as configured for the // shortcut
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:83, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, /, /, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a/b`.
- Pass/Fail check: `document.activeElement.value` equals `a/b` exactly (read before the final Escape).

### V-0819 | After a failed save, typing again once storage works clears 저장 실패 and stores the latest text
- Conventions: set 1
- Manual-only: no
- Area: autosave failure recovery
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

### V-0820 | Text copied with Ctrl+C from a selection pastes into Notion and the $...$ parts become inline equations
- Conventions: set 3
- Manual-only: yes
- Area: Copy selection / interoperability
- Source: src/editor/serialize/clipboard.ts:17-19
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"let "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" be"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+C
  3. Switch to a Notion page and click into an empty block
  4. Press Ctrl+V
  5. Observe the result
- Expected: Notion shows text with an inline equation x² (or the literal $x^2$ depending on Notion's paste rules); math is not lost.
- Pass/Fail check: The formula x^2 is present (rendered or as $x^2$).

### V-0821 | In inline math, typing xin produces x \in through a MathLive built-in shortcut
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, i, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `x \in`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `x \in` exactly.

### V-0822 | 파일 → 파일로 내보내기 from the menu downloads the .md file
- Conventions: set 1
- Manual-only: no
- Area: File menu
- Source: src/commands/commands.ts:70-78,114
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.export"]`.
  4. Observe the download.
- Expected: `ab.md` with content `ab\n`.
- Pass/Fail check: file name and content.

### V-0823 | Typing mu in an inline math field converts it to the Greek letter \mu
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:74, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, u one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mu`.
- Pass/Fail check: `document.activeElement.value` equals `\mu` exactly (read before the final Escape).

### V-0824 | The disabled MathLive shortcut sh does not convert when typed in math (input sh), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `sh` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `sh`.

### V-0825 | The auto title of a note that starts with single-line block math is the formula
- Conventions: set 2
- Manual-only: no
- Area: Notes / auto title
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

### V-0826 | Typing limsup in math, which the shortcut panel lists, should produce \limsup
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, i, m, s, u, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\limsup`.
- Pass/Fail check: `document.activeElement.value` equals `\limsup` exactly (read before the final Escape).

### V-0827 | With no saved notes the open-note dialog shows 저장된 노트가 없습니다 and Enter closes it
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:39-41, src/shell/OpenNoteDialog.tsx:70-71
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+O.
  2. Read `.open-dialog` text.
  3. Press Enter.
  4. Count `.open-dialog` and observe focus.
- Expected: Text `저장된 노트가 없습니다`; after Enter 0 dialogs and focus `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0828 | Ctrl+M inside block math exits the block to the following paragraph
- Conventions: set 1
- Manual-only: no
- Area: block math exit
- Source: src/editor/nodes/mathNodeView.ts:343-345
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key y.
  3. Press Ctrl+M.
  4. Observe focus and the `position` cell.
- Expected: focus in text, `줄 2, 열 1`; block `y` kept.
- Pass/Fail check: as stated.

### V-0829 | Clicking a row in the panel does not take the focus out of the editor or math
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel focus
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

### V-0830 | Typing arcsec in an inline math field converts it to \operatorname{arcsec}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, s, e, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcsec}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcsec}` exactly (read before the final Escape).

### V-0831 | Ctrl+S writes aligned block math in the same spaced aligned format as copy all, followed by one line feed
- Conventions: set 2
- Manual-only: no
- Area: Export / Ctrl+S
- Source: src/commands/exportCommands.ts:45-50
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted. Downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&=c\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+S.
  6. Open the downloaded file.
- Expected: File name `S.md`; content `t\n\n$$\begin{aligned} a &=b \\ &=c \end{aligned}$$\n` (\n = line feed).
- Pass/Fail check: File content equals that string byte for byte.

### V-0832 | Importing while the rename box of a note that will be replaced is open cancels the rename so the imported title is kept
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:612-613
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file n2.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n2","title":"imported","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"imported"}]}]},"updatedAt":1800000000000}],"broken":{}}`
  2. Press F2
  3. Press the keys t, y, p, e, d one at a time
  4. Without pressing Enter, left-click the gear icon `[data-command="app.settings"]`
  5. Left-click `.settings-item[data-backup="import"]`
  6. Select n2.json in the file chooser
  7. Click OK
  8. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Active tab title "imported"; no rename box.
- Pass/Fail check: As stated.

### V-0833 | An aligned stored without & markers is realigned at the first relation of each line on output
- Conventions: set 1
- Manual-only: no
- Area: normalize / aligned tidy
- Source: src/editor/serialize/aligned.ts:154-171,245-258
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}a=b\\c=d\end{aligned}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\begin{aligned} a &=b \\ c &=d \end{aligned}$`.
- Pass/Fail check: exact string.

### V-0834 | Typing :: inside math stays two colons because the \Colon shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:93,95
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys :, : one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `::`.
- Pass/Fail check: field value `::`.

### V-0835 | Deleting the only block math of a document by Backspace on its empty field leaves exactly one empty paragraph
- Conventions: set 3
- Manual-only: no
- Area: Block math / empty math cleanup
- Source: src/editor/nodes/mathNodeView.ts:49-55, src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press Backspace
  3. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: Document is a single empty paragraph; mode 문장 모드.
- Pass/Fail check: JSON = `{"type":"doc","content":[{"type":"paragraph"}]}`.

### V-0836 | Opening the settings popover closes an open open-note dialog
- Conventions: set 3
- Manual-only: no
- Area: Settings / shortcuts
- Source: src/state/workspace.ts:544-549
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Observe whether `.settings` and `.open-dialog` exist
- Expected: Dialog closed; settings open.
- Pass/Fail check: As stated.

### V-0837 | Typing ft inside math stays the letters ft because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ft`.
- Pass/Fail check: field value exactly `ft`.

### V-0838 | Renaming to an empty value restores the automatic title
- Conventions: set 1
- Manual-only: no
- Area: rename
- Source: src/state/workspace.ts:519-521
- Preconditions: Fresh start; the note was renamed to `My` (keys: a, b; F2; M, y; Enter).
- Steps:
  1. Press F2.
  2. Press Backspace.
  3. Press Enter.
  4. Observe the tab title and stored `titleEdited`.
- Expected: title `ab`; `titleEdited:false`.
- Pass/Fail check: as stated.

### V-0839 | After selecting all content of a math field and deleting it, Ctrl+Z restores the previous content in the field
- Conventions: set 3
- Manual-only: no
- Area: Undo / emptied field
- Source: src/editor/nodes/mathNodeView.ts:441-449, src/editor/nodes/mathNodeView.ts:411-415
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press Ctrl+A
  4. Press Backspace
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Ctrl+Z
  7. Wait 100 ms
  8. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: After Backspace the field value is "" but the document still holds "xy"; after Ctrl+Z the field shows "xy" again.
- Pass/Fail check: First field value ""; second field value "xy"; document mathInline latex "xy".

### V-0840 | One Ctrl+mouse-wheel notch up zooms in by one step instead of zooming the browser page
- Conventions: set 1
- Manual-only: no
- Area: zoom wheel
- Source: src/commands/keymap.ts:72-81
- Preconditions: Fresh start; pointer over the editor.
- Steps:
  1. Hold Ctrl.
  2. Scroll the mouse wheel one notch up (automation: `page.mouse.wheel(0, -100)` with Control held).
  3. Release Ctrl.
  4. Observe the `zoom` cell and `window.devicePixelRatio` (unchanged).
- Expected: `110%`; the browser page zoom is unchanged.
- Pass/Fail check: as stated.

### V-0841 | Typing xmm inside math does not convert mm because it does not follow a number
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / units
- Source: src/editor/mathlive/shortcuts.ts:75, src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, m, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `xmm`.
- Pass/Fail check: field value `xmm`.

### V-0842 | Typing exp in an inline math field converts it to \exp
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:51, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, x, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\exp`.
- Pass/Fail check: `document.activeElement.value` equals `\exp` exactly (read before the final Escape).

### V-0843 | Ctrl+Shift+C pressed while a backslash command is still being typed should include that command on the clipboard
- Conventions: set 2
- Manual-only: no
- Area: Copy all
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

### V-0844 | Committing a Korean rename with the IME and Enter stores the Korean title without a trailing jamo
- Conventions: set 3
- Manual-only: yes
- Area: Rename / Korean IME
- Source: src/shell/TabBar.tsx:51-60, src/state/workspace.ts:510-528
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press F2
  2. Type 수학 with the IME
  3. Press Enter
  4. Press Enter
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  6. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
- Expected: Title "수학".
- Pass/Fail check: As stated.

### V-0845 | Copy all turns \degree directly after a bare caret into \circ
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / degree
- Source: src/editor/serialize/normalize.ts:51-57,202-205
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-0846 | Typing erfc inside math produces \operatorname{erfc}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:59
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, r, f, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{erfc}`.
- Pass/Fail check: field value exactly `\operatorname{erfc}`.

### V-0847 | Clicking the block-math icon while editing inline math does nothing
- Conventions: set 1
- Manual-only: no
- Area: menu icon / math
- Source: src/commands/commands.ts:58-61
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click `.icon[data-command="edit.blockMath"]`.
  4. Observe focus and the editor JSON.
- Expected: still in the math field; no mathBlock.
- Pass/Fail check: activeElement `MATH-FIELD`; no `mathBlock`.

### V-0848 | With a range selection the status bar shows the position of the selection end
- Conventions: set 1
- Manual-only: no
- Area: status bar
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

### V-0849 | A stored note whose id differs from its key is skipped as unreadable
- Conventions: set 1
- Manual-only: no
- Area: corrupt notes
- Source: src/state/notes.ts:152-158
- Preconditions: `simplelatex:note:k1` holds a valid note whose `id` is `other`; reloaded.
- Steps:
  1. Observe the notice and the Ctrl+O list.
- Expected: `읽을 수 없는 노트 1개를 건너뛰었습니다`; the note is not listed.
- Pass/Fail check: as stated.

### V-0850 | Typing cross in an inline math field converts it to \times
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:51, src/editor/mathlive/shortcutCatalog.ts:123, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, r, o, s, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\times`.
- Pass/Fail check: `document.activeElement.value` equals `\times` exactly (read before the final Escape).

### V-0851 | Deleting the letter inside vec F with Backspace and typing 2 puts the 2 inside the empty accent: \vec{2}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:30-37
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F one at a time
  3. Press Backspace
  4. Press the key 2
  5. Wait 150 ms
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  7. Press Escape
- Expected: The math field value is `\vec{2}`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{2}` exactly (read before the final Escape).

### V-0852 | Ctrl+wheel over the menu bar, tab bar or shortcut panel also zooms the editor instead of the page
- Conventions: set 3
- Manual-only: no
- Area: Zoom / wheel
- Source: src/commands/keymap.ts:84
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. With the mouse over the shortcut panel, hold Ctrl and turn the wheel up one notch
  3. Observe the text of `.status [data-status="zoom"]`
  4. With the mouse over the tab bar, hold Ctrl and turn the wheel up one notch
  5. Observe the text of `.status [data-status="zoom"]`
- Expected: "110%", then "120%".
- Pass/Fail check: As stated.

### V-0853 | Ctrl+C with an empty selection in text does not overwrite the clipboard
- Conventions: set 1
- Manual-only: no
- Area: selection copy
- Source: src/editor/serialize/clipboard.ts:24-27
- Preconditions: Fresh start; clipboard holds `seed`.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+C (real Chrome) or dispatch a `copy` event (automation).
  3. Observe the clipboard (real) or whether the event was default-prevented (automation).
- Expected: clipboard still `seed`; synthetic event not prevented.
- Pass/Fail check: as stated.

### V-0854 | Holding Ctrl+S down (auto-repeat) downloads only one file
- Conventions: set 2
- Manual-only: no
- Area: Export / keymap
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `rep`.
  2. Press and hold Ctrl+S for about 2 seconds so the key auto-repeats (automation: dispatch three keydown events `{key:"s", code:"KeyS", ctrlKey:true}` on window, the 2nd and 3rd with `repeat:true`).
  3. Release the keys.
  4. Count the downloads.
- Expected: Exactly one file `rep.md` is downloaded.
- Pass/Fail check: Download count equals 1.

### V-0855 | A letter typed after the upright d of the dv template is not made upright
- Conventions: set 2
- Manual-only: no
- Area: Styled placeholder fix / onInsertStyle
- Source: src/editor/mathlive/setup.ts:24-27
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, v, y one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\frac{\mathrm{d}y}{\mathrm{d}\placeholder{}}` (y italic, not `\mathrm{dy}`).
- Pass/Fail check: value contains `\mathrm{d}y` and not `\mathrm{dy}`.

### V-0856 | Closing the only open tab replaces it with a new empty 제목 없음 tab and the closed note stays in storage
- Conventions: set 3
- Manual-only: no
- Area: Tabs / close
- Source: src/state/workspace.ts:425-431
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"only","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"only"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab.on .tab-close`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `Object.keys(localStorage)`
- Expected: One tab *제목 없음; simplelatex:note:n1 still stored.
- Pass/Fail check: Tab list ["*제목 없음"]; key simplelatex:note:n1 present.

### V-0857 | Ctrl+Shift+M at the start of a non-empty paragraph inserts the block math before that paragraph
- Conventions: set 2
- Manual-only: no
- Area: Block math / insert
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

### V-0858 | A math field holding only an empty bold placeholder from the bf shortcut counts as empty and is deleted on Escape
- Conventions: set 2
- Manual-only: no
- Area: Inline math / empty detection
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

### V-0859 | Typing sgn in an inline math field converts it to \operatorname{sgn}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:29, src/editor/mathlive/shortcutCatalog.ts:60, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, g, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{sgn}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{sgn}` exactly (read before the final Escape).

### V-0860 | 파일 → 새 노트 from the menu opens a new note tab
- Conventions: set 1
- Manual-only: no
- Area: File menu
- Source: src/commands/commands.ts:67,114
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.new"]`.
  4. Observe the tabs.
- Expected: tabs `ab`, `*제목 없음`; the dropdown is closed.
- Pass/Fail check: as stated.

### V-0861 | Clicking outside the open-note dialog closes it
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:49-51
- Preconditions: Browser at http://localhost:5173/ (window 1280x800).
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

### V-0862 | When only the session cannot be written the save cell shows 저장 실패 and recovers after the next state change
- Conventions: set 2
- Manual-only: no
- Area: Persistence / save failure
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

### V-0863 | In inline math, typing log then x gives \log followed by x outside any subscript
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:22
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, o, g, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\log x`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\log x` exactly.

### V-0864 | Ctrl+O opens the open-note dialog listing saved notes newest first with their modified time, and the first row is selected
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog
- Source: src/state/workspace.ts:445-450, src/shell/OpenNoteDialog.tsx:69-88, src/state/notes.ts:70-76
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`; `simplelatex:note:n4` = `{"version":1,"id":"n4","title":"fourth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fourth"}]}]},"updatedAt":<the number Date.now() - 60000, i.e. one minute ago>}`. After the reload three tabs "first", "second" (active), "third" are open; note n4 "fourth" exists in storage but is not open; the editor has focus. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Observe each `.open-item` (data-note-id, `.open-title`, `.open-time`, and which has class `sel`)
- Expected: Rows in order fourth (time "오늘 HH:MM", selected), third, second, first (each "11월 14일" in a UTC+x locale where 1700000000000 falls on Nov 14).
- Pass/Fail check: Order n4, n3, n2, n1; n4 row has class `sel`; n4 time starts with "오늘 ".

### V-0865 | Typing erfc in an inline math field converts it to \operatorname{erfc}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:59, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, r, f, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{erfc}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{erfc}` exactly (read before the final Escape).

### V-0866 | Typing oo inside math produces \infty
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcutCatalog.ts:113
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, o one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\infty`.
- Pass/Fail check: field value exactly `\infty`.

### V-0867 | Malformed notes in an otherwise valid backup are skipped silently while the valid notes are imported
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/backup.ts:43-48
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file mix.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n5","title":"fifth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fifth"}]}]},"updatedAt":1700000000500},{"id":"n6"}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file mix.json and confirm
  5. Observe the confirm text
  6. Click OK
  7. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Confirm "노트 1개를 가져올까요? …"; notice "노트 1개를 가져왔습니다".
- Pass/Fail check: As stated.

### V-0868 | The 보기 menu lists the shortcut panel, zoom items and the status bar toggle
- Conventions: set 1
- Manual-only: no
- Area: menu bar
- Source: src/commands/commands.ts:119-122
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `보기`.
  2. Observe the `.dd-item` texts.
- Expected: 단축키 일람 Ctrl+/; separator; 확대 Ctrl++; 축소 Ctrl+-; 원래 크기 Ctrl+0; separator; 상태 표시줄 (no shortcut).
- Pass/Fail check: exact order.

### V-0869 | Typing lap in math converts to the Laplacian ∇²
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:41, src/editor/mathlive/shortcutCatalog.ts:112, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, a, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla^{2}`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla^{2}` exactly (read before the final Escape).

### V-0870 | Ctrl+Z pressed while the open-note dialog is open does not undo anything in the note behind it
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog / key blocking
- Source: src/shell/OpenNoteDialog.tsx:28-34
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press the key X
  3. Wait 700 ms
  4. Press Ctrl+O
  5. Press Ctrl+Z
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Text still "secondX".
- Pass/Fail check: JSON text "secondX".

### V-0871 | The open state of the shortcut panel survives a reload
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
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

### V-0872 | The backup lists notes most recently edited first and leaves out empty notes
- Conventions: set 1
- Manual-only: no
- Area: backup export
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

### V-0873 | Clicking an open menu title again closes the menu
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Click `파일`.
  3. Count `.dd`.
- Expected: 0.
- Pass/Fail check: As stated.

### V-0874 | Typing ang in an inline math field converts it to \angle
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:70, src/editor/mathlive/shortcutCatalog.ts:144, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, n, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\angle`.
- Pass/Fail check: `document.activeElement.value` equals `\angle` exactly (read before the final Escape).

### V-0875 | A session with broken JSON or another version is ignored and a new 제목 없음 tab opens
- Conventions: set 3
- Manual-only: no
- Area: Session restore
- Source: src/state/session.ts:34-42, src/state/workspace.ts:157
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{oops`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"kept","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"kept"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  2. Press Ctrl+O
  3. Observe the `.open-title` texts
- Expected: One tab *제목 없음; the stored note "kept" is still listed in the dialog.
- Pass/Fail check: Tab list ["*제목 없음"]; dialog lists "kept".

### V-0876 | In inline math, typing two greater-than signs produces \gg
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:66, src/editor/mathlive/shortcutCatalog.ts:143
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\gg`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\gg` exactly.

### V-0877 | Ctrl+Shift+Z redoes in the text editor
- Conventions: set 1
- Manual-only: no
- Area: undo/redo (text)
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

### V-0878 | Typing vec a = b inside math exits the accent before = so the result is \vec{a}=b
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:39-51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, a, =, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\vec{a}=b`.
- Pass/Fail check: field value exactly `\vec{a}=b`.

### V-0879 | A non-boolean stored shortcutPanelOpen is treated as closed
- Conventions: set 2
- Manual-only: no
- Area: Persistence / session sanitising
- Source: src/state/session.ts:34-53, src/state/workspace.ts:151-177
- Preconditions: Browser at http://localhost:5173/ with any state.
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

### V-0880 | Typing 2e3 inside math is converted about one second later to 2\times10^{3}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / MathLive default
- Source: src/editor/mathlive/shortcutBackspace.ts:17,37-38 (MathLive auto exponent)
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 2, e, 3 one at a time (about 35 ms apart).
  3. Wait 1300 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `2\times10^{3}` after ~1 s (immediately after typing it is `2e3`).
- Pass/Fail check: field value after the 1300 ms wait.

### V-0881 | Typing sup in math converts to the supremum operator \sup and not to the subset symbol \supset
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:23, src/editor/mathlive/shortcutCatalog.ts:54, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, u, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sup`.
- Pass/Fail check: `document.activeElement.value` equals `\sup` exactly (read before the final Escape).

### V-0882 | ArrowRight at the very end of inline math moves the caret out to the text position just after the math
- Conventions: set 3
- Manual-only: no
- Area: Inline math / navigation
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Press ArrowLeft
  3. Press Ctrl+M
  4. Press the key x
  5. Press ArrowRight
  6. Observe the text of `.status [data-status="mode"]`
  7. Press the key Q
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Mode becomes 문장 모드 and Q is inserted right after the math, before b.
- Pass/Fail check: Paragraph content `[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":"Qb"}]`.

### V-0883 | Holding Alt+N down (key auto-repeat) creates only one new note
- Conventions: set 3
- Manual-only: no
- Area: Tabs / new note
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press and hold Alt
  2. Press and hold N for about 1 second so the key repeats
  3. Release N
  4. Release Alt
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Exactly two tabs: 제목 없음, *제목 없음.
- Pass/Fail check: Number of `.tabs .tab` === 2.

### V-0884 | In inline math, typing cbrt then x produces the cube root \sqrt[3]{x}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:38
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, b, r, t, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sqrt[3]{x}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sqrt[3]{x}` exactly.

### V-0885 | Ctrl+S on an untitled empty note offers the file name 제목 없음.md with content of a single newline
- Conventions: set 3
- Manual-only: no
- Area: Export to file
- Source: src/state/notes.ts:15, src/state/notes.ts:62-65
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console wrap `HTMLAnchorElement.prototype.click` to log `this.download` (optional, to see the requested name)
  2. Press Ctrl+S
  3. Observe the downloaded file name and content
- Expected: Requested name "제목 없음.md"; content "\n".
- Pass/Fail check: The anchor's download attribute === "제목 없음.md"; file content === "\n".

### V-0886 | Typing arccsch in an inline math field converts it to \operatorname{arccsch}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, s, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccsch}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccsch}` exactly (read before the final Escape).

### V-0887 | A new note tab is inserted immediately to the right of the current tab, not at the end
- Conventions: set 1
- Manual-only: no
- Area: tabs / order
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

### V-0888 | After Enter then Escape in block math a single Ctrl+Z returns to the state before the Enter
- Conventions: set 2
- Manual-only: no
- Area: Block math / undo grouping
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

### V-0889 | ArrowLeft from text right after an inline math enters the math with the caret at its end
- Conventions: set 1
- Manual-only: no
- Area: entering math from text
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

### V-0890 | After adding a second block-math line with Enter and typing =c, the first Ctrl+Z removes only the typed =c and keeps the empty second line
- Conventions: set 3
- Manual-only: no
- Area: Undo / multi-line
- Source: src/editor/nodes/mathNodeView.ts:194-200, src/editor/nodes/mathNodeView.ts:421-432
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Wait 700 ms
  4. Press Enter
  5. Press the keys =, c one at a time
  6. Wait 700 ms
  7. Press Escape
  8. Press Ctrl+Z
  9. Wait 200 ms
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  11. Press Ctrl+Z
  12. Wait 200 ms
  13. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: First Ctrl+Z: block latex `\begin{aligned}a&=b\\&\end{aligned}` (line add kept, input undone). Second Ctrl+Z: block latex "a=b".
- Pass/Fail check: First JSON mathBlock latex has two lines with an empty second line and no "c"; second JSON mathBlock latex exactly "a=b".

### V-0891 | In inline math, typing theta produces \theta
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:70
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h, e, t, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\theta`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\theta` exactly.

### V-0892 | In inline math, typing abs produces auto-sized absolute value bars around a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:11, src/editor/mathlive/shortcutCatalog.ts:41
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b, s one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left|\placeholder{}\right|`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left|\placeholder{}\right|` exactly.

### V-0893 | Ctrl+Y inside a math field redoes the undone input
- Conventions: set 2
- Manual-only: no
- Area: Undo / inside math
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

### V-0894 | Typing Pi in an inline math field converts it to the Greek letter \Pi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:91, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys P, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Pi`.
- Pass/Fail check: `document.activeElement.value` equals `\Pi` exactly (read before the final Escape).

### V-0895 | Ctrl+Shift+M with the caret at the end of a non-empty paragraph inserts the block math after that paragraph
- Conventions: set 3
- Manual-only: no
- Area: Block math / insertion
- Source: src/editor/nodes/mathKeymap.ts:56-58
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+Shift+M
  3. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph "abc", then mathBlock "", then an empty paragraph.
- Pass/Fail check: JSON content = [paragraph "abc", mathBlock latex "", empty paragraph].

### V-0896 | Leaving an empty untitled note for a new note keeps its tab open but does not store it
- Conventions: set 2
- Manual-only: no
- Area: Tabs / persistence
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

### V-0897 | Ctrl+Shift+Z after undoing a math insertion brings the filled math back
- Conventions: set 1
- Manual-only: no
- Area: undo/redo
- Source: src/editor/nodes/mathNodeView.ts:332-337
- Preconditions: Fresh start; then keys a, b, Space typed; 600 ms wait; Ctrl+M; keys x, +, 1; Escape; Ctrl+Z (document is `ab `).
- Steps:
  1. Press Ctrl+Shift+Z.
  2. Observe the editor JSON.
- Expected: text `ab ` + math `x+1`.
- Pass/Fail check: JSON as stated.

### V-0898 | \mleft and \mright are output as \left and \right
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:12-13
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\mleft(x\mright)`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\left(x\right)$`.
- Pass/Fail check: exact string.

### V-0899 | Continuous typing keeps postponing the save so nothing is written until 500 ms after the last keystroke
- Conventions: set 3
- Manual-only: no
- Area: Autosave
- Source: src/state/workspace.ts:184-190
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Wait 300 ms
  3. Press the key b
  4. Wait 300 ms
  5. Press the key c
  6. Wait 300 ms
  7. Observe `Object.keys(localStorage).sort()` in the DevTools console
  8. Wait 400 ms
  9. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: Only simplelatex:session in the first reading; a note key appears in the second.
- Pass/Fail check: First reading has no simplelatex:note: key; second has one.

### V-0900 | Importing a JSON file from another app is rejected as unreadable
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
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
