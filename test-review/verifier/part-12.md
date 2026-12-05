# Verifier items V-1101 to V-1200

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-1101 | Typing Gamma in an inline math field converts it to the Greek letter \Gamma
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:86, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys G, a, m, m, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Gamma`.
- Pass/Fail check: `document.activeElement.value` equals `\Gamma` exactly (read before the final Escape).

### V-1102 | Typing braket inside math produces ⟨□|□⟩ as listed in the shortcut panel
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:54, src/editor/mathlive/shortcutCatalog.ts:126
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, r, a, k, e, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle`.
- Pass/Fail check: PASS if the value equals that string; FAIL otherwise.

### V-1103 | Clicking a rendered inline math with the mouse enters it for editing and the status bar shows 수식 모드 with the math position
- Conventions: set 3
- Manual-only: no
- Area: Inline math / mouse
- Source: src/editor/nodes/mathNodeView.ts:239, src/editor/nodes/mathNodeView.ts:559-561, src/state/workspace.ts:297-308
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc "},{"type":"mathInline","attrs":{"latex":"x+y"}},{"type":"text","text":" end"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click once on the rendered formula inside `.math-inline math-field`
  2. Wait 200 ms
  3. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  4. Observe the text of `.status [data-status="position"]` and the text of `.status [data-status="mode"]`
- Expected: The math field is focused; position reads "줄 1, 열 5" (the math is the 5th column after "abc "); mode reads "수식 모드".
- Pass/Fail check: activeElement tag MATH-FIELD; position "줄 1, 열 5"; mode "수식 모드".

### V-1104 | In inline math, typing plus then minus produces the plus-minus sign
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:135
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys +, - one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\pm`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\pm` exactly.

### V-1105 | Choosing 밝게 sets the light theme with a white background
- Conventions: set 3
- Manual-only: no
- Area: Settings / theme
- Source: src/state/workspace.ts:138-142, src/styles/theme.css:1-51
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-theme-choice="light"]`
  3. Observe `document.documentElement.dataset.theme`
  4. Observe `getComputedStyle(document.body).backgroundColor`
- Expected: "light"; rgb(255, 255, 255).
- Pass/Fail check: As stated.

### V-1106 | Pasting plain LaTeX text into a math field inserts it as math
- Conventions: set 1
- Manual-only: no
- Area: math paste
- Source: MathLive paste handling
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press Ctrl+V with `x^2+1` on the clipboard (automation: dispatch a composed `paste` ClipboardEvent on the field's shadow `[part=keyboard-sink]` with text/plain `x^2+1`).
  3. Observe the math value and the editor JSON.
- Expected: `x^2+1` in both.
- Pass/Fail check: as stated.

### V-1107 | Letters and Backspace typed while the open-note dialog is open are blocked and do not change the note behind it
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog / key blocking
- Source: src/shell/OpenNoteDialog.tsx:43-47
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press the keys z, z one at a time
  3. Press Backspace
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Note "second" unchanged.
- Pass/Fail check: JSON text "second".

### V-1108 | Ctrl+C on a text selection puts Markdown+LaTeX in text/plain and the slice JSON in the internal type, with no text/html
- Conventions: set 1
- Manual-only: no
- Area: selection copy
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

### V-1109 | Esc closes the settings popover and the editor keeps focus
- Conventions: set 3
- Manual-only: no
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:41-45, src/shell/SettingsPopover.tsx:57-58
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Press Escape
  3. Observe whether `.settings` exists
  4. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: Closed; editor focused.
- Pass/Fail check: As stated.

### V-1110 | In inline math, typing perp produces \perp
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:68, src/editor/mathlive/shortcutCatalog.ts:144
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, e, r, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\perp`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\perp` exactly.

### V-1111 | Ctrl+Shift+C does not open the Chrome DevTools element picker
- Conventions: set 1
- Manual-only: yes
- Area: global keymap / browser
- Source: src/commands/keymap.ts:64
- Preconditions: Real Chrome with DevTools closed; Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+C.
  3. Observe the browser.
- Expected: no DevTools window; the copy notice appears.
- Pass/Fail check: as stated.

### V-1112 | Typing -> inside math produces \to
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, > one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\to`.
- Pass/Fail check: field value exactly `\to`.

### V-1113 | Copy-all output pasted into Notion keeps the LaTeX text intact
- Conventions: set 2
- Manual-only: yes
- Area: Copy all / external apps
- Source: src/commands/exportCommands.ts:22-39
- Preconditions: Real Chrome at http://localhost:5173/ after `localStorage.clear()`; Notion page open.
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

### V-1114 | Copy all drops empty paragraphs and paragraphs containing only spaces
- Conventions: set 1
- Manual-only: no
- Area: output format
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

### V-1115 | Typing arcsech inside math produces \operatorname{arcsech}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, e, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcsech}`.
- Pass/Fail check: field value exactly `\operatorname{arcsech}`.

### V-1116 | Enter in the rename box commits the name with inner whitespace collapsed and ends trimmed, then returns focus to the editor
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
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

### V-1117 | In inline math, typing in at the start of a math field produces the element-of sign \in
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:73, src/editor/mathlive/shortcutCatalog.ts:146
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\in`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\in` exactly.

### V-1118 | Copying converts MathLive's \questeq to \overset{?}{=}
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\questeq b"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$a\overset{?}{=} b$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$a\overset{?}{=} b$` (byte for byte).

### V-1119 | Three lines a=b, =c, =d in block math are stored as one aligned with three rows
- Conventions: set 1
- Manual-only: no
- Area: block math rows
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

### V-1120 | Renaming to an empty string returns the note to its automatic title from the content
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/state/workspace.ts:519-521
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"Custom","titleEdited":true,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second body"}]}]},"updatedAt":1700000000000}`. After the reload tabs "first" and "Custom" (active, content "second body") are open; editor focused. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press Delete
  3. Press Enter
  4. Wait 100 ms
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  6. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
- Expected: Tab title "second body"; stored titleEdited false.
- Pass/Fail check: Active tab title "second body"; stored `"titleEdited":false`.

### V-1121 | The auto title of aligned block math should be readable, but it shows raw aligned markup cut mid-word
- Conventions: set 2
- Manual-only: no
- Area: Notes / auto title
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

### V-1122 | A block math counts as one line in the status bar position, so the paragraph after it is reported as the next line
- Conventions: set 3
- Manual-only: no
- Area: Status bar / position
- Source: src/editor/cursorInfo.ts:23-40
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]},{"type":"mathBlock","attrs":{"latex":"x=1"}},{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowDown
  2. Press ArrowDown
  3. Observe the text of `.status [data-status="position"]`
- Expected: After entering and then leaving the block downward the caret is in "z": position "줄 3, 열 1".
- Pass/Fail check: Position text "줄 3, 열 1".

### V-1123 | In real Chrome Alt+N creates a note and does not open the Chrome menu or any browser shortcut
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / browser defaults
- Source: src/commands/keymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows.
- Steps:
  1. Press Alt+N
  2. Observe the tab count and whether any Chrome menu opened
- Expected: Two tabs; no browser UI.
- Pass/Fail check: As stated.

### V-1124 | A backup file larger than 20 MB is rejected with 백업 파일을 읽지 못했습니다 without being read
- Conventions: set 3
- Manual-only: yes
- Area: Backup / import
- Source: src/shell/SettingsPopover.tsx:17, src/shell/SettingsPopover.tsx:87-90
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. A file big.json larger than 20 MB (e.g. 21 MB of spaces) on disk.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  3. In the file chooser select the file big.json and confirm
  4. Observe the text of `.status [data-status="mode"] .notice`
  5. Observe that the tab did not freeze
- Expected: Notice "백업 파일을 읽지 못했습니다" immediately.
- Pass/Fail check: As stated.

### V-1125 | Backspace right after the arrow shortcut -> leaves a single minus sign
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / Backspace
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

### V-1126 | Ctrl+Shift+Z inside a math field redoes the undone input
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
  8. Press Ctrl+Shift+Z.
  9. Wait 200 ms.
  10. Observe the math value and `document.activeElement`.
- Expected: Value `xy`; focus still the math field.
- Pass/Fail check: math value `xy`; activeElement `MATH-FIELD`.

### V-1127 | 모든 노트 내보내기 downloads simplelatex-backup-YYYY-MM-DD.json named with the local date
- Conventions: set 2
- Manual-only: no
- Area: Backup / export
- Source: src/shell/SettingsPopover.tsx:22-27, src/state/backup.ts:11-13
- Preconditions: Browser at http://localhost:5173/ on 2026-12-05 local time; downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Click the gear icon.
  5. Click `모든 노트 내보내기…`.
  6. Observe the download file name.
- Expected: `simplelatex-backup-2026-12-05.json`.
- Pass/Fail check: Exact name.

### V-1128 | Typing a*b in math converts the asterisk to a multiplication dot
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:134, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, *, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\cdot b`.
- Pass/Fail check: `document.activeElement.value` equals `a\cdot b` exactly (read before the final Escape).

### V-1129 | In inline math, typing braket should produce a bra-ket with a middle bar
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:54, src/editor/mathlive/shortcutCatalog.ts:126
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, r, a, k, e, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle` exactly.

### V-1130 | The tab title follows the first line of text as you type, with whitespace runs collapsed to one space
- Conventions: set 3
- Manual-only: no
- Area: Titles / auto title
- Source: src/state/workspace.ts:279-291, src/state/notes.ts:41-47
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys H, e, l, l, o, Space, Space, Space, w, o, r, l, d one at a time
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe the `title` attribute of `.tab.on`
- Expected: Tab text and tooltip "Hello world".
- Pass/Fail check: `.tab.on .tab-title` text === "Hello world" and `.tab.on` title === "Hello world".

### V-1131 | Typing bra in math converts to a bra ⟨□|
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:53, src/editor/mathlive/shortcutCatalog.ts:125, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, r, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\langle\placeholder{}\right|`.
- Pass/Fail check: `document.activeElement.value` equals `\left\langle\placeholder{}\right|` exactly (read before the final Escape).

### V-1132 | Typing shows 저장 중… in the status bar and about half a second after the last key it changes to 자동 저장됨 with the note written to localStorage
- Conventions: set 3
- Manual-only: no
- Area: Autosave
- Source: src/state/workspace.ts:66, src/state/workspace.ts:184-205, src/shell/StatusBar.tsx:5-9
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Observe the text of `.status [data-status="save"]`
  3. Wait 700 ms
  4. Observe the text of `.status [data-status="save"]`
  5. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: "저장 중…" right after typing, then "자동 저장됨"; a key simplelatex:note:<uuid> now exists whose doc holds "abc".
- Pass/Fail check: First reading "저장 중…", second "자동 저장됨"; one note key present.

### V-1133 | Starting Hangul composition while the settings popover is open closes the popover
- Conventions: set 2
- Manual-only: yes
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:65-69
- Preconditions: Real Chrome at http://localhost:5173/; Korean IME on.
- Steps:
  1. Click the gear icon.
  2. Type ㄱ with the Korean IME.
  3. Observe the popover.
- Expected: The popover closes.
- Pass/Fail check: `.settings` absent.

### V-1134 | Closing the last remaining tab opens a fresh empty note tab
- Conventions: set 1
- Manual-only: no
- Area: tabs / close
- Source: src/state/workspace.ts:427-431
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Left-click `.tab.on .tab-close`.
  3. Observe the tabs and the editor.
- Expected: one tab `*제목 없음`; empty editor; the note `A` stays in storage.
- Pass/Fail check: tab title; storage still has a note with title `A`.

### V-1135 | The backup export includes text typed in a math field that was not yet committed
- Conventions: set 3
- Manual-only: no
- Area: Backup / export
- Source: src/state/workspace.ts:569-570
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key y
  4. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  5. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  6. Open the downloaded JSON file in a text editor (or capture it via the download)
  7. Observe the doc of note n2 in notes
- Expected: n2 doc contains text "second" and mathInline "y".
- Pass/Fail check: As stated.

### V-1136 | Each tab keeps its own scroll position
- Conventions: set 1
- Manual-only: no
- Area: tabs / switch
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

### V-1137 | After 3km and Backspace, typing g yields the kg unit (3 kg) because the input history matches the screen
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, k, m one at a time
  3. Press Backspace
  4. Press the key g
  5. Wait 150 ms
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  7. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{kg}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{kg}}` exactly (read before the final Escape).

### V-1138 | In inline math, typing two slashes should produce a literal slash according to the shortcut table
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:83
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, /, /, b one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `a/b`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `a/b` exactly.

### V-1139 | Zoom changes only the editor text size, not the menu bar, tab bar or status bar
- Conventions: set 3
- Manual-only: no
- Area: Zoom / scope
- Source: src/state/zoom.ts:22, src/styles/app.css:67
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `getComputedStyle(document.querySelector(".tabs .tab")).fontSize` and `getComputedStyle(document.querySelector(".status")).fontSize`
  2. Press Ctrl+=
  3. Press Ctrl+=
  4. Press Ctrl+=
  5. Observe the same two values again
  6. Observe the browser page zoom indicator in the address bar
- Expected: Tab and status font sizes unchanged; the browser page zoom stays at 100% (no zoom icon in the address bar).
- Pass/Fail check: Both values identical before and after.

### V-1140 | In inline math, typing :: stays as the plain characters : : because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys :, : one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `::`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `::` exactly.

### V-1141 | Typing dot in an inline math field converts it to \dot{\placeholder{}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:47, src/editor/mathlive/shortcutCatalog.ts:119, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\dot{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\dot{\placeholder{}}` exactly (read before the final Escape).

### V-1142 | Ctrl+Z inside a math field undoes the last committed input of that math and keeps focus in the math
- Conventions: set 2
- Manual-only: no
- Area: Undo / inside math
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

### V-1143 | Backspace inside a math field restored after undo does not resurrect a stale shortcut
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / Backspace after undo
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

### V-1144 | Typing mi inside math stays the letters mi because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `mi`.
- Pass/Fail check: field value exactly `mi`.

### V-1145 | Typing curl in math converts to the curl operator ∇×
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:40, src/editor/mathlive/shortcutCatalog.ts:111, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, u, r, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla\times`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla\times` exactly (read before the final Escape).

### V-1146 | The new-note plus button at the end of the tab bar has the tooltip 새 노트 (Alt+N)
- Conventions: set 1
- Manual-only: no
- Area: tab bar
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of `.tab-new`.
- Expected: `새 노트 (Alt+N)`.
- Pass/Fail check: exact string.

### V-1147 | Ctrl+S while the settings popover is open closes the popover and downloads the current note
- Conventions: set 2
- Manual-only: no
- Area: Export / settings
- Source: src/commands/commands.ts:133-137, src/shell/SettingsPopover.tsx:51-64
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `x`.
  2. Click the gear icon (`.bar-right .icon[data-command="app.settings"]`).
  3. Press Ctrl+S.
  4. Observe `.settings` and the download.
- Expected: File `x.md` downloaded; no `.settings` element.
- Pass/Fail check: Download present and `.settings` count 0.

### V-1148 | Typing bmat inside math produces a 2x2 bmatrix of placeholders
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcuts.ts:14
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, m, a, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}`.
- Pass/Fail check: field value exactly that string.

### V-1149 | Clicking outside an open menu closes it
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/shell/MenuBar.tsx:38-40
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click in the editor area
  3. Observe whether `.dd` exists
- Expected: Closed.
- Pass/Fail check: As stated.

### V-1150 | Typing div inside math produces divergence \nabla\cdot
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:39
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, i, v one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla\cdot`.
- Pass/Fail check: field value exactly that string.

### V-1151 | A note whose first block is block math gets that formula's LaTeX as its auto title
- Conventions: set 3
- Manual-only: no
- Area: Titles / auto title
- Source: src/state/notes.ts:24-25
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys x, /, y one at a time
  3. Press Escape
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "\frac{x}{y}".
- Pass/Fail check: Active tab title === "\frac{x}{y}".

### V-1152 | In inline math, typing ker produces \ker
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:28, src/editor/mathlive/shortcutCatalog.ts:56
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, e, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ker`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ker` exactly.

### V-1153 | The 상태 표시줄 menu item shows a check mark only while the status bar is visible
- Conventions: set 3
- Manual-only: no
- Area: Status bar / visibility
- Source: src/commands/commands.ts:113-123
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "보기"
  2. Observe the `.dd-item[data-command="view.statusBar"]` markup for a check indicator
  3. Left-click it
  4. Left-click "보기"
  5. Observe the item again
- Expected: Some on/off indication that differs between the two states.
- Pass/Fail check: The two observations differ.

### V-1154 | Switching tabs while an empty inline math has focus deletes the empty math
- Conventions: set 2
- Manual-only: no
- Area: Tabs / math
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

### V-1155 | Copying doubles a backslash at the end of text that is directly followed by math, so it cannot escape the opening $
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/toLatex.ts:47-51, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a\\"},{"type":"mathInline","attrs":{"latex":"x"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `a\\$x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `a\\$x$` (byte for byte).

### V-1156 | Copying converts MathLive's \mleft and \mright to the standard \left and \right
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\mleft(x\\mright)"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\left(x\right)$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\left(x\right)$` (byte for byte).

### V-1157 | A zoom stored as a string in the session falls back to 100%
- Conventions: set 3
- Manual-only: no
- Area: Session restore / zoom
- Source: src/state/session.ts:48
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":"200","theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"z","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="zoom"]`
- Expected: "100%".
- Pass/Fail check: Text "100%".

### V-1158 | The three center icons of the menu bar have tooltips naming inline math, block math and copy-all with their shortcuts
- Conventions: set 1
- Manual-only: no
- Area: menu bar icons
- Source: src/commands/commands.ts:82-92,126,140-142, src/shell/MenuBar.tsx:16-29,95-99
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of `.bar-center .icon` elements in DOM order.
- Expected: `인라인 수식 넣기 (Ctrl+M)`, `블록 수식 넣기 (Ctrl+Shift+M)`, `전체를 LaTeX로 복사 (Ctrl+Shift+C)`.
- Pass/Fail check: exact title strings; `data-command` values `edit.inlineMath`, `edit.blockMath`, `edit.copyLatex`.

### V-1159 | Clicking outside an open menu closes it
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Click the editor at (600, 500).
  3. Count `.dd`.
- Expected: 0.
- Pass/Fail check: As stated.

### V-1160 | Typing sh inside math stays the letters sh because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `sh`.
- Pass/Fail check: field value exactly `sh`.

### V-1161 | Typing _ after bar x exits the bar accent so the subscript applies to the whole symbol: \bar{x}_1
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, a, r, x, _, 1 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\bar{x}_1`.
- Pass/Fail check: `document.activeElement.value` equals `\bar{x}_1` exactly (read before the final Escape).

### V-1162 | Copy all while a math field is focused includes the latest typed value
- Conventions: set 1
- Manual-only: no
- Area: copy all with focused math
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts:110-117
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, +, b one at a time with no extra wait.
  3. Press Ctrl+Shift+C immediately.
  4. Observe the clipboard text and focus.
- Expected: `$a+b$`; focus still in the math field.
- Pass/Fail check: clipboard `$a+b$`; activeElement `MATH-FIELD`.

### V-1163 | Typing Omega in an inline math field converts it to the Greek letter \Omega
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:95, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys O, m, e, g, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Omega`.
- Pass/Fail check: `document.activeElement.value` equals `\Omega` exactly (read before the final Escape).

### V-1164 | ArrowUp in a block math that is the first block exits upward without a console error
- Conventions: set 1
- Manual-only: no
- Area: block math navigation
- Source: src/editor/nodes/mathNodeView.ts:230-234,490-495
- Preconditions: Fresh start; a listener collecting `pageerror` / console errors is attached (or DevTools console open).
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key y.
  3. Press ArrowUp.
  4. Observe the editor JSON, focus and the console.
- Expected: an empty paragraph is created before the block, caret in it, and no error is logged.
- Pass/Fail check: JSON `[paragraph, mathBlock 'y', paragraph]`; console has no uncaught error.

### V-1165 | Copy all turns 30\degree into 30^{\circ}
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / degree
- Source: src/editor/serialize/normalize.ts:202-208
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-1166 | The 모드 group lists 인라인 수식 Ctrl+M, 블록 수식 Ctrl+Shift+M, 수식에서 나가기 Esc and 블록 수식에서 줄 추가 Enter
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / content
- Source: src/shell/ShortcutPanel.tsx:40-46
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Observe the `.keys-row[data-group="모드"]` texts
- Expected: Four rows as stated.
- Pass/Fail check: As stated.

### V-1167 | Importing a newer copy of the note in the active tab replaces the editor content and clears its undo history
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Browser at http://localhost:5173/; a file containing a backup with one note `{"id":"aaa","title":"AlphaNew","titleEdited":false,"updatedAt":9000000000000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha replaced"}]}]}}` (app simplelatex, version 1).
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

### V-1168 | Typing f'' in math produces f with a standard double prime superscript ^{\prime\prime}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:79, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys f, ', ' one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `f^{\prime\prime}`.
- Pass/Fail check: `document.activeElement.value` equals `f^{\prime\prime}` exactly (read before the final Escape).

### V-1169 | Typing ker inside math produces \ker
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:28
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, e, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ker`.
- Pass/Fail check: field value exactly `\ker`.

### V-1170 | Pressing Tab in the editor moves keyboard focus out of the editor so the next typed characters are lost
- Conventions: set 2
- Manual-only: no
- Area: Text editing / focus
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

### V-1171 | Ctrl+O lists saved notes with the most recently edited first and the first item selected
- Conventions: set 1
- Manual-only: no
- Area: open dialog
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

### V-1172 | Inline math in the first line appears in the auto title as its LaTeX
- Conventions: set 1
- Manual-only: no
- Area: auto title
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

### V-1173 | Importing a newer copy of the active note while typing in its math field replaces the note and discards the math typing and the undo history
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:614-620
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key q
  4. Create a file n2.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n2","title":"imported","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"imported"}]}]},"updatedAt":1800000000000}],"broken":{}}`
  5. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  6. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  7. In the file chooser select the file n2.json and confirm
  8. Click OK
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  10. Press Ctrl+Z
  11. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Document "imported"; Ctrl+Z leaves it "imported".
- Pass/Fail check: Both JSON readings have text "imported" and no mathInline.

### V-1174 | An autosaved note is stored under simplelatex:note:<id> with version 1, id, title, titleEdited, doc and updatedAt
- Conventions: set 2
- Manual-only: no
- Area: Persistence / format
- Source: src/state/notes.ts:130-133
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Note the time t0 = `Date.now()`.
  2. Type `hi`.
  3. Wait 700 ms.
  4. Read the `simplelatex:note:*` key and parse its value.
- Expected: Keys exactly version, id, title, titleEdited, doc, updatedAt; version 1; id equals the key suffix; title `hi`; titleEdited false; updatedAt ≥ t0; doc `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hi"}]}]}`.
- Pass/Fail check: All fields as stated.

### V-1175 | Clicking the already active tab gives keyboard focus back to the editor
- Conventions: set 3
- Manual-only: no
- Area: Tabs / switching
- Source: src/state/workspace.ts:380-383
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `document.activeElement.blur()`
  2. Left-click `.tab.on`
  3. Observe `document.activeElement.className`
- Expected: The ProseMirror editor has focus.
- Pass/Fail check: activeElement class contains "ProseMirror".

### V-1176 | Pasting text copied from SimpleLaTeX into another app keeps the $...$ LaTeX
- Conventions: set 1
- Manual-only: yes
- Area: interop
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

### V-1177 | F2 in the search box does not start renaming the note
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel / keys
- Source: src/commands/keymap.ts:36
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press F2.
  4. Observe `.tab-rename` and the focused element.
- Expected: no rename box; search input still focused.
- Pass/Fail check: as stated.

### V-1178 | Typing hat in an inline math field converts it to \hat{\placeholder{}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:46, src/editor/mathlive/shortcutCatalog.ts:118, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys h, a, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\hat{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\hat{\placeholder{}}` exactly (read before the final Escape).

### V-1179 | Copy all does not treat the angle brackets of \left< and \right> as relation operators when aligning
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-1180 | Shortcuts still work with Caps Lock on (Ctrl+O, Alt+N)
- Conventions: set 3
- Manual-only: no
- Area: Keyboard shortcuts / Caps Lock
- Source: src/editor/keys.ts:8
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Caps Lock on.
- Steps:
  1. Press Ctrl+O
  2. Observe whether `.open-dialog` exists
  3. Press Escape
  4. Press Alt+N
  5. Observe the number of tabs
- Expected: Dialog opens; 3 tabs.
- Pass/Fail check: As stated.

### V-1181 | Typing Phi in an inline math field converts it to the Greek letter \Phi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:93, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys P, h, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Phi`.
- Pass/Fail check: `document.activeElement.value` equals `\Phi` exactly (read before the final Escape).

### V-1182 | 편집 → 블록 수식 넣기 inserts block math after the current paragraph and focuses it
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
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

### V-1183 | Ctrl+Shift+M pressed while editing inline math does nothing: no block math is inserted and typing continues inside the inline math
- Conventions: set 3
- Manual-only: no
- Area: Inline math / key handling
- Source: src/editor/nodes/mathNodeView.ts:346-347, src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press Ctrl+Shift+M
  4. Press the key y
  5. Press Escape
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Single inline math with latex "xy"; no mathBlock in the document.
- Pass/Fail check: Document JSON = one paragraph with one mathInline latex "xy" and no node of type mathBlock.

### V-1184 | After deleting the letter inside a vec accent a digit typed next stays inside the accent giving \vec{2}
- Conventions: set 2
- Manual-only: no
- Area: Accent auto-exit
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

### V-1185 | Ctrl+S while editing math includes the math and names the file after the committed auto title
- Conventions: set 1
- Manual-only: no
- Area: export .md with focused math
- Source: src/commands/exportCommands.ts:41-50
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys E, =, m, c, ^, 2 one at a time.
  3. Press Ctrl+S immediately.
  4. Observe the file name and content.
- Expected: file `E=mc^2.md`; content `$E=mc^2$\n`; focus still in the math field.
- Pass/Fail check: as stated.

### V-1186 | 편집 → 다시 실행 from the menu redoes like Ctrl+Y
- Conventions: set 1
- Manual-only: no
- Area: Edit menu redo
- Source: src/commands/commands.ts:44-52,81
- Preconditions: Fresh start; keys a, b, c typed; 600 ms waited; Ctrl+Z pressed (editor empty).
- Steps:
  1. Left-click `.bar .menu` with text `편집`.
  2. Left-click `.dd-item[data-command="edit.redo"]`.
  3. Observe the editor text.
- Expected: `abc`.
- Pass/Fail check: textContent `abc`.

### V-1187 | Letters typed while the open-note dialog is shown do not reach the note behind it
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:43-47
- Preconditions: Browser at http://localhost:5173/.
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

### V-1188 | Typing pmat in math converts to a 2x2 parenthesised matrix with four placeholders
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:13, src/editor/mathlive/shortcutCatalog.ts:43, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, m, a, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}`.
- Pass/Fail check: `document.activeElement.value` equals `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}` exactly (read before the final Escape).

### V-1189 | Typing Im inside math produces \operatorname{Im}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:58
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys I, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{Im}`.
- Pass/Fail check: field value exactly `\operatorname{Im}`.

### V-1190 | Clicking a row in the shortcut panel while editing math keeps focus in the math
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx:90-95
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Press Ctrl+M
  3. Press the key x
  4. Left-click the first `.keys-row`
  5. Press the key y
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "xy".
- Pass/Fail check: As stated.

### V-1191 | Stored notes with a fractional time, a non-string title, a non-doc root or math without latex are all skipped as unreadable
- Conventions: set 2
- Manual-only: no
- Area: Persistence / corrupt data
- Source: src/state/notes.ts:105-128
- Preconditions: Browser at http://localhost:5173/ with any state.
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

### V-1192 | Typing tilde inside math produces \tilde with an empty placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, i, l, d, e one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\tilde{\placeholder{}}`.
- Pass/Fail check: field value exactly `\tilde{\placeholder{}}`.

### V-1193 | Shift+ArrowLeft across an inline math extends a text selection over the math instead of entering it
- Conventions: set 3
- Manual-only: no
- Area: Inline math / navigation
- Source: src/editor/nodes/mathKeymap.ts:104
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Shift+ArrowLeft
  3. Press Shift+ArrowLeft
  4. Observe the text of `.status [data-status="mode"]`
  5. Observe `[window.__simplelatex.editor.state.selection.from, window.__simplelatex.editor.state.selection.to]` in the DevTools console
- Expected: Focus stays in the ProseMirror editor (문장 모드); the selection covers the math and b (from 2 to 4).
- Pass/Fail check: Mode cell "문장 모드"; selection equals [2, 4]; `document.activeElement` is the `.ProseMirror` div.

### V-1194 | Cancelling the file chooser leaves the settings popover open
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/shell/SettingsPopover.tsx:77-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `가져오기…`.
  3. Cancel the file chooser.
  4. Count `.settings`.
- Expected: 1.
- Pass/Fail check: As stated.

### V-1195 | Clearing the rename box and pressing Enter returns the tab to the automatic title
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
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

### V-1196 | The document title of the browser tab is SimpleLaTeX and the html lang attribute is ko
- Conventions: set 1
- Manual-only: no
- Area: index.html
- Source: index.html:2,6
- Preconditions: Fresh start.
- Steps:
  1. Observe `document.title`.
  2. Observe `document.documentElement.lang`.
- Expected: `SimpleLaTeX`, `ko`.
- Pass/Fail check: exact values.

### V-1197 | Cancelling the delete confirmation keeps the note and returns focus to the editor
- Conventions: set 2
- Manual-only: no
- Area: Notes / delete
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

### V-1198 | Opening the open-note dialog with Ctrl+O closes an open menu dropdown
- Conventions: set 1
- Manual-only: no
- Area: menu bar / dialog
- Source: src/shell/MenuBar.tsx:36-52, src/commands/commands.ts:133-137
- Preconditions: Fresh start; one saved note.
- Steps:
  1. Press the key a.
  2. Left-click `.bar .menu` with text `파일`.
  3. Press Ctrl+O.
  4. Observe `.dd` and `.open-dialog`.
- Expected: only the dialog is shown.
- Pass/Fail check: FAIL if both `.dd` and `.open-dialog` are present.

### V-1199 | In inline math, typing minus then equals produces \equiv
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:139
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\equiv`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\equiv` exactly.

### V-1200 | F2 pressed while the rename box already has focus does not restart or cancel the rename
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/commands/keymap.ts:36, src/state/workspace.ts:502
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys a, b one at a time
  3. Press F2
  4. Press the key c
  5. Press Enter
  6. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "abc".
- Pass/Fail check: Active tab title === "abc".
