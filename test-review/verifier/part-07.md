# Verifier items V-0601 to V-0700

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0601 | Typing pdv inside math produces the partial derivative fraction ∂□/∂□
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:37
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, d, v one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\frac{\partial\placeholder{}}{\partial\placeholder{}}`.
- Pass/Fail check: field value exactly that string.

### V-0602 | Converting an empty paragraph to block math, typing, exiting and pressing Ctrl+Z returns to a single empty paragraph
- Conventions: set 3
- Manual-only: no
- Area: Undo / block insert grouping
- Source: src/editor/nodes/mathNodeView.ts:42-46, src/editor/nodes/mathNodeView.ts:318-322
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the key x
  3. Press Escape
  4. Press Ctrl+Z
  5. Wait 150 ms
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Document is one empty paragraph (no empty block math left).
- Pass/Fail check: JSON = `{"type":"doc","content":[{"type":"paragraph"}]}`.

### V-0603 | Typing while the settings popover is open does not change the note
- Conventions: set 2
- Manual-only: no
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:51-64
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Press the keys a, b, c.
  3. Observe the document JSON and `.settings`.
- Expected: Document still empty; popover still open.
- Pass/Fail check: As stated.

### V-0604 | Typing lim inside math produces \lim with a subscript x→a placeholder pair and copies as $\lim_{\to}$
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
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

### V-0605 | Ctrl+/ in the search box closes the panel and returns focus to the editor
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel / keys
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

### V-0606 | Clicking in the editor while the rename box is open commits the typed title
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/shell/TabBar.tsx:63-65
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys Z, e, d one at a time
  3. Left-click in the editor area below the text
  4. Wait 100 ms
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  6. Observe `document.activeElement.className`
- Expected: Title "Zed"; editor focused.
- Pass/Fail check: Active tab title "Zed".

### V-0607 | Typing arcsech in an inline math field converts it to \operatorname{arcsech}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, s, e, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcsech}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcsech}` exactly (read before the final Escape).

### V-0608 | In inline math, typing ang produces \angle
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:70, src/editor/mathlive/shortcutCatalog.ts:144
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, n, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\angle`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\angle` exactly.

### V-0609 | The 파일 menu lists its items with their shortcuts and separators
- Conventions: set 1
- Manual-only: no
- Area: menu bar
- Source: src/commands/commands.ts:113-114, src/shell/MenuBar.tsx:70-92
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Observe each `.dd-item` label and shortcut text, and the positions of `.dd-sep`.
- Expected: 새 노트 Alt+N; 노트 열기 Ctrl+O; 이름 바꾸기 F2; separator; 파일로 내보내기 Ctrl+S; separator; 노트 삭제 (no shortcut).
- Pass/Fail check: exact order.

### V-0610 | Zooming in stops at 300%
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/state/zoom.ts:3-14
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+=
  3. Press Ctrl+=
  4. Press Ctrl+=
  5. Press Ctrl+=
  6. Press Ctrl+=
  7. Press Ctrl+=
  8. Press Ctrl+=
  9. Press Ctrl+=
  10. Press Ctrl+=
  11. Press Ctrl+=
  12. Press Ctrl+=
  13. Press Ctrl+=
  14. Press Ctrl+=
  15. Press Ctrl+=
  16. Press Ctrl+=
  17. Press Ctrl+=
  18. Press Ctrl+=
  19. Press Ctrl+=
  20. Press Ctrl+=
  21. Press Ctrl+=
  22. Press Ctrl+=
  23. Press Ctrl+=
  24. Press Ctrl+=
  25. Press Ctrl+=
  26. Press Ctrl+=
  27. Observe the text of `.status [data-status="zoom"]`
  28. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "300%"; font size 45px.
- Pass/Fail check: Zoom cell text === "300%" and fontSize === "45px".

### V-0611 | Importing a file that is not JSON shows 백업 파일을 읽지 못했습니다
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/backup.ts:32-38, src/state/workspace.ts:595-599
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file bad.json on disk with exactly this content: `hello`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file bad.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
  6. Observe whether `.settings` exists
- Expected: Notice "백업 파일을 읽지 못했습니다"; popover closed.
- Pass/Fail check: As stated.

### V-0612 | ArrowRight at the end of the last line of a multi-line block math exits after the block
- Conventions: set 1
- Manual-only: no
- Area: block math navigation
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

### V-0613 | The close button of the shortcut panel closes it and returns focus to the math being edited
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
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

### V-0614 | A note edited today shows its time as 오늘 HH:MM
- Conventions: set 1
- Manual-only: no
- Area: open dialog / time
- Source: src/state/notes.ts:70-74
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Ctrl+O.
  3. Observe `.open-time` of the item.
- Expected: `오늘 ` + current local hour and minute, both two digits.
- Pass/Fail check: matches `^오늘 \d{2}:\d{2}$` and the current time.

### V-0615 | Typing Re in an inline math field converts it to \operatorname{Re}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:58, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys R, e one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{Re}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{Re}` exactly (read before the final Escape).

### V-0616 | Pressing a function key such as F5 while the settings popover is open is not blocked
- Conventions: set 3
- Manual-only: no
- Area: Settings / key blocking
- Source: src/shell/SettingsPopover.tsx:59-60
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Press F5
  4. Observe that the page reloads
- Expected: Page reloads; "ab" kept.
- Pass/Fail check: As stated.

### V-0617 | Typing a digit after a letter inside the vec accent exits the accent first: vec F 2 gives \vec{F}2
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, 2 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{F}2`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{F}2` exactly (read before the final Escape).

### V-0618 | Searching the shortcut panel matches Korean labels
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Enter `분수` (Korean IME or paste).
  4. Read the visible rows.
- Expected: One row in group 구조: `분수 /`.
- Pass/Fail check: As stated.

### V-0619 | A newer backup copy of the open note replaces its content in the editor
- Conventions: set 1
- Manual-only: no
- Area: backup import merge
- Source: src/state/workspace.ts:612-631
- Preconditions: Note `n1` (text `old`, updatedAt T) is open and active; backup file holds `n1` with text `new`, updatedAt T+100000; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the editor text and tab title.
- Expected: `new`; notice `노트 1개를 가져왔습니다`.
- Pass/Fail check: as stated.

### V-0620 | Typing rm followed by kg with nothing before produces an upright kg
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / styled placeholder
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, m, k, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathrm{kg}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathrm{kg}` exactly (read before the final Escape).

### V-0621 | Typing bf then F inside math gives bold \mathbf{F}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / styled placeholders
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

### V-0622 | Typing cosh inside math produces \cosh
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, o, s, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\cosh`.
- Pass/Fail check: field value exactly `\cosh`.

### V-0623 | 시스템 따름 follows the operating system's dark or light preference
- Conventions: set 1
- Manual-only: no
- Area: theme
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

### V-0624 | Hiding the page (switching browser tab) saves immediately
- Conventions: set 1
- Manual-only: no
- Area: autosave on hide
- Source: src/state/workspace.ts:316-318
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Within 100 ms, make the page hidden (automation: override `document.visibilityState` to `hidden` and dispatch `visibilitychange`; manually: switch to another browser tab).
  3. Observe the stored note immediately.
- Expected: the stored doc contains `ab` before 500 ms have passed.
- Pass/Fail check: as stated.

### V-0625 | Typing RR in an inline math field converts it to \mathbb{R}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys R, R one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{R}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{R}` exactly (read before the final Escape).

### V-0626 | Ctrl+Z and Backspace pressed while the settings popover is open do not change the note
- Conventions: set 2
- Manual-only: no
- Area: Settings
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

### V-0627 | Typing 3+rad in math does not convert rad after a plus sign
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:76, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, +, r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3+rad`.
- Pass/Fail check: `document.activeElement.value` equals `3+rad` exactly (read before the final Escape).

### V-0628 | Alt+N while the open-note dialog is shown closes it and opens a new note
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/commands/commands.ts:133-137
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-0629 | Typing vec F, Backspace, 2 inside math keeps the digit inside the emptied accent: \vec{2}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / accent auto-exit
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

### V-0630 | Typing \alpha then Esc completes the command and stays in the math field
- Conventions: set 1
- Manual-only: no
- Area: MathLive latex mode
- Source: src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h, a one at a time.
  3. Press Escape.
  4. Observe focus and the editor JSON.
- Expected: still in the math field; latex `\alpha`.
- Pass/Fail check: activeElement `MATH-FIELD`; JSON latex `\alpha`.

### V-0631 | Copy all writes aligned block math with spaces around each cell and line separator and splits the row before \le
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-0632 | The shortcut panel has 121 rows in total
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Count `.keys-row`.
- Expected: 121.
- Pass/Fail check: As stated.

### V-0633 | Copy all joins paragraphs with a blank line and drops empty and whitespace-only paragraphs
- Conventions: set 2
- Manual-only: no
- Area: Copy all / serialisation
- Source: src/editor/serialize/toLatex.ts:56-89
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-0634 | Typing -+ in an inline math field converts it to \mp
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:62, src/editor/mathlive/shortcutCatalog.ts:136, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys -, + one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mp`.
- Pass/Fail check: `document.activeElement.value` equals `\mp` exactly (read before the final Escape).

### V-0635 | A manually entered title has no length limit, unlike the 40-character automatic title
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/state/workspace.ts:510-528, src/state/notes.ts:17
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Type or paste 100 letters "L" into the rename box
  3. Press Enter
  4. Observe `document.querySelector(".tab.on").title.length`
- Expected: Per the code the full 100-character title is kept (tab shows an ellipsis). Consider whether a cap like the auto title's 40 is intended, since it also becomes the export file name.
- Pass/Fail check: Title length === 100.

### V-0636 | Ctrl+Enter in block math does not add a MathLive placeholder row
- Conventions: set 2
- Manual-only: no
- Area: Block math / blocked keys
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

### V-0637 | The README example 원의 방정식은 plus x^2+y^2=r^2 copies as 원의 방정식은 $x^2+y^2=r^2$
- Conventions: set 2
- Manual-only: no
- Area: End-to-end / README example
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

### V-0638 | The session zoom is snapped to the nearest step of 10 and clamped to 50–300 on load
- Conventions: set 3
- Manual-only: no
- Area: Session restore / zoom
- Source: src/state/session.ts:48, src/state/zoom.ts:11-14
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":155,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"z","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="zoom"]`
  2. Observe `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
  3. Set the session zoom to 9999 (edit the stored JSON) and reload
  4. Observe the text of `.status [data-status="zoom"]`
- Expected: "160%" and 24px; then "300%".
- Pass/Fail check: Readings as stated.

### V-0639 | Ctrl+X on a selection containing text and math removes the selection and puts its LaTeX on the clipboard
- Conventions: set 3
- Manual-only: no
- Area: Cut
- Source: src/editor/serialize/clipboard.ts:24-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":" b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Dispatch a synthetic `cut` ClipboardEvent with a fresh DataTransfer on `document.activeElement` (automation workaround; manually press Ctrl+X)
  3. Observe `getData("text/plain")` of the DataTransfer
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: text/plain "a $x$ b"; document becomes one empty paragraph.
- Pass/Fail check: text/plain === `a $x$ b`; JSON `{"type":"doc","content":[{"type":"paragraph"}]}`.

### V-0640 | ArrowLeft at the start of an inline math leaves the math to the text before it
- Conventions: set 2
- Manual-only: no
- Area: Inline math / arrow exit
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

### V-0641 | Typing forall inside math produces \forall
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:146
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, o, r, a, l, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\forall`.
- Pass/Fail check: field value exactly `\forall`.

### V-0642 | Typing arg in an inline math field converts it to \arg
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:58, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\arg`.
- Pass/Fail check: `document.activeElement.value` equals `\arg` exactly (read before the final Escape).

### V-0643 | Deleting a note also removes its :broken backup copy
- Conventions: set 2
- Manual-only: no
- Area: Notes / delete
- Source: src/state/workspace.ts:487-488, src/state/notes.ts:208-211
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-0644 | An unknown backslash command is kept and Ctrl+Shift+C warns 수식 1개에 알 수 없는 명령이 있습니다 instead of the success notice
- Conventions: set 2
- Manual-only: no
- Area: Copy all / KaTeX validation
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

### V-0645 | The caret position is restored when returning to a tab
- Conventions: set 1
- Manual-only: no
- Area: tabs / switch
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

### V-0646 | Light theme, hidden status bar and an open shortcut panel stored in the session are all restored on load
- Conventions: set 3
- Manual-only: no
- Area: Session restore
- Source: src/state/workspace.ts:158-162
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"light","shortcutPanelOpen":true,"statusBarVisible":false}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"z","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `document.documentElement.dataset.theme`
  2. Observe whether `.status` exists
  3. Observe whether `.keys` (shortcut panel) exists
- Expected: data-theme "light"; no status bar; panel shown.
- Pass/Fail check: As stated.

### V-0647 | Searching a group heading such as 그리스 finds no rows and shows 찾는 단축키가 없습니다
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel search
- Source: src/shell/ShortcutPanel.tsx:57-58,127,144
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Type `그리스` (insertText in automation; IME in real Chrome).
  3. Observe `.keys-row` count and `.keys-empty`.
- Expected: 0 rows; `찾는 단축키가 없습니다`.
- Pass/Fail check: as stated.

### V-0648 | Typing times in an inline math field converts it to \times
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:134, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, i, m, e, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\times`.
- Pass/Fail check: `document.activeElement.value` equals `\times` exactly (read before the final Escape).

### V-0649 | In inline math, typing 2rad produces 2 with an upright rad unit
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:76, src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 2, r, a, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `2\mathrm{rad}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `2\mathrm{rad}` exactly.

### V-0650 | In inline math, typing bra produces a Dirac bra around a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:53, src/editor/mathlive/shortcutCatalog.ts:125
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, r, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\langle\placeholder{}\right|`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\langle\placeholder{}\right|` exactly.

### V-0651 | In inline math, typing partial produces \partial
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:38, src/editor/mathlive/shortcutCatalog.ts:108
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, a, r, t, i, a, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\partial`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\partial` exactly.

### V-0652 | Typing CC inside math produces \mathbb{C}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys C, C one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{C}`.
- Pass/Fail check: field value exactly `\mathbb{C}`.

### V-0653 | Ctrl+Z inside a math field undoes in the document history and leaves the math when the node disappears
- Conventions: set 1
- Manual-only: no
- Area: undo inside math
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

### V-0654 | Confirming delete of the only note removes it from storage and opens a new empty note
- Conventions: set 2
- Manual-only: no
- Area: Notes / delete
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

### V-0655 | An inline math node counts as one column in the status bar position
- Conventions: set 2
- Manual-only: no
- Area: Status bar / position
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

### V-0656 | Ctrl+Shift+S does not export the note
- Conventions: set 3
- Manual-only: no
- Area: Keyboard shortcuts
- Source: src/commands/keymap.ts:40
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+S
  2. Observe whether a download started
- Expected: No download from the app.
- Pass/Fail check: As stated.

### V-0657 | Typing sinh in an inline math field converts it to \sinh
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sinh`.
- Pass/Fail check: `document.activeElement.value` equals `\sinh` exactly (read before the final Escape).

### V-0658 | Typing tr at the start of a math field converts to the trace operator \operatorname{tr}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:25, src/editor/mathlive/shortcutCatalog.ts:56, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{tr}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{tr}` exactly (read before the final Escape).

### V-0659 | Clicking outside the settings popover closes it and keeps focus in the editor
- Conventions: set 2
- Manual-only: no
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:46-50
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click the editor at (400, 400).
  3. Wait 100 ms.
  4. Count `.settings` and observe focus.
- Expected: 0; `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0660 | Typing varepsilon in an inline math field converts it to the Greek letter \varepsilon
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:96, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, a, r, e, p, s, i, l, o, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\varepsilon`.
- Pass/Fail check: `document.activeElement.value` equals `\varepsilon` exactly (read before the final Escape).

### V-0661 | ArrowUp in a block math with a paragraph above moves the caret to the end of that paragraph
- Conventions: set 1
- Manual-only: no
- Area: block math navigation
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

### V-0662 | Deleting a note also removes its preserved unreadable original
- Conventions: set 1
- Manual-only: no
- Area: delete note / storage
- Source: src/state/workspace.ts:488
- Preconditions: Storage holds `simplelatex:note:n1` with a valid note `t` and `simplelatex:note:n1:broken` = `{broken`; session opens n1; reloaded; dialogs accepted.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Left-click `.dd-item[data-command="note.delete"]`.
  3. Observe localStorage keys.
- Expected: neither `simplelatex:note:n1` nor `simplelatex:note:n1:broken` exists.
- Pass/Fail check: as stated.

### V-0663 | Esc closes the settings popover without exiting the math being edited
- Conventions: set 1
- Manual-only: no
- Area: settings / math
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

### V-0664 | Ctrl+M with a text range selected inserts the inline math at the end of the selection and does not delete the selected text
- Conventions: set 3
- Manual-only: no
- Area: Inline math / insertion
- Source: src/editor/nodes/mathKeymap.ts:19-39
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys h, e, l, l, o one at a time
  2. Press Shift+Home
  3. Press Ctrl+M
  4. Press the key x
  5. Press Escape
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The text "hello" is kept and the math "x" is appended after it.
- Pass/Fail check: Paragraph content equals `[{"type":"text","text":"hello"},{"type":"mathInline","attrs":{"latex":"x"}}]`.

### V-0665 | Ctrl+M after Ctrl+A inserts the math at the end of the last paragraph
- Conventions: set 1
- Manual-only: no
- Area: inline math insert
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

### V-0666 | Ctrl+X cuts the selection, puts the LaTeX on the clipboard and removes it from the document
- Conventions: set 1
- Manual-only: no
- Area: selection cut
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

### V-0667 | In real Chrome Ctrl+/ toggles the shortcut panel and is not intercepted by the browser
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / browser defaults
- Source: src/commands/keymap.ts:42
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press Ctrl+/
  2. Observe whether `.keys` is shown
- Expected: Panel shown.
- Pass/Fail check: As stated.

### V-0668 | Typing liminf in math, which the shortcut panel lists, should produce \liminf
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, i, m, i, n, f one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\liminf`.
- Pass/Fail check: `document.activeElement.value` equals `\liminf` exactly (read before the final Escape).

### V-0669 | 편집 → 실행 취소 while editing math undoes through the math path and keeps the math focused when the node survives
- Conventions: set 1
- Manual-only: no
- Area: Edit menu undo in math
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

### V-0670 | The disabled MathLive shortcut AA does not convert when typed in math (input AA), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys A, A one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `AA` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `AA`.

### V-0671 | Typing the character ∆ in a math field produces \Delta instead of MathLive's \differentialD
- Conventions: set 2
- Manual-only: yes
- Area: Inline shortcuts / compatibility
- Source: src/editor/mathlive/shortcuts.ts:81
- Preconditions: Fresh start in real Chrome; a layout that types ∆ (macOS: Option+J).
- Steps:
  1. Press Ctrl+M.
  2. Type the character ∆ (macOS: Option+J).
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\Delta`.
- Pass/Fail check: value equals `\Delta`.

### V-0672 | Typing arcosh in an inline math field converts it to \operatorname{arcosh}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, o, s, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcosh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcosh}` exactly (read before the final Escape).

### V-0673 | The backup file holds app, version, exportedAt, notes newest first and the broken originals
- Conventions: set 2
- Manual-only: no
- Area: Backup / export
- Source: src/state/workspace.ts:564-585, src/state/backup.ts:16-22
- Preconditions: Browser at http://localhost:5173/; downloads allowed.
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

### V-0674 | A stored zoom that is not a multiple of 10 is snapped, and an out-of-range zoom is clamped
- Conventions: set 1
- Manual-only: no
- Area: session restore
- Source: src/state/zoom.ts:11-14, src/state/session.ts:48
- Preconditions: Session with `zoom:137`; reloaded.
- Steps:
  1. Observe the `zoom` cell.
  2. Set the session zoom to 9999 and reload.
  3. Observe the `zoom` cell.
- Expected: `140%`, then `300%`.
- Pass/Fail check: as stated.

### V-0675 | Block math is displayed centred in the editor
- Conventions: set 2
- Manual-only: no
- Area: Block math / layout
- Source: src/styles/app.css:96-97
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press Escape.
  4. Observe `getComputedStyle(document.querySelector('.math-block')).textAlign`.
- Expected: `center`.
- Pass/Fail check: textAlign equals `center`.

### V-0676 | Typing a<<b in an inline math field converts it to a\ll b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:67, src/editor/mathlive/shortcutCatalog.ts:143, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, <, <, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\ll b`.
- Pass/Fail check: `document.activeElement.value` equals `a\ll b` exactly (read before the final Escape).

### V-0677 | With theme 시스템 따름 the app uses light colours when the OS prefers light and dark colours when the OS prefers dark
- Conventions: set 2
- Manual-only: no
- Area: Theme
- Source: src/styles/theme.css:1-51, src/state/workspace.ts:138-142
- Preconditions: Fresh start (theme `system`, no `data-theme` attribute on `<html>`).
- Steps:
  1. Set the browser/OS colour scheme to light (DevTools Rendering → Emulate CSS prefers-color-scheme: light).
  2. Observe `getComputedStyle(document.documentElement).getPropertyValue('--surface')`.
  3. Set the colour scheme to dark.
  4. Observe the same property again.
- Expected: Light → `#ffffff`; dark → `#272727`.
- Pass/Fail check: The two `--surface` values are `#ffffff` and `#272727` respectively.

### V-0678 | ArrowDown and ArrowUp move the selection in the dialog and stop at the ends
- Conventions: set 1
- Manual-only: no
- Area: open dialog / keys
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

### V-0679 | The disabled MathLive shortcut dy does not convert when typed in math (input dy), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, y one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `dy` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `dy`.

### V-0680 | A space typed inside an accent does not leave the accent
- Conventions: set 2
- Manual-only: no
- Area: Accent auto-exit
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

### V-0681 | The unknown-command warning after copy all disappears after about 2 seconds
- Conventions: set 2
- Manual-only: no
- Area: Status bar / notices
- Source: src/editor/serialize/validate.ts:24-28, src/editor/status.ts:39-43
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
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

### V-0682 | Backspace in the text directly after an inline math enters the math at its end instead of deleting it
- Conventions: set 2
- Manual-only: no
- Area: Inline math / Backspace entry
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

### V-0683 | Esc pressed in the text editor does nothing
- Conventions: set 1
- Manual-only: no
- Area: text editing
- Source: src/editor/nodes/mathNodeView.ts:343 (Esc handled only inside math)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Escape.
  3. Press the keys c, d one at a time.
  4. Observe the editor text and the focused element.
- Expected: text `abcd`, editor still focused.
- Pass/Fail check: textContent `abcd`; activeElement `.ProseMirror`.

### V-0684 | In inline math, typing lim produces a limit with an x-to-a subscript template
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:52
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\lim_{\placeholder{}\to\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\lim_{\placeholder{}\to\placeholder{}}` exactly.

### V-0685 | Typing a//b inside math produces a literal slash a/b
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / KaTeX compatibility
- Source: src/editor/mathlive/shortcuts.ts:83
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, /, /, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `a/b` (the `//` shortcut is remapped to `/`).
- Pass/Fail check: PASS if the value is `a/b`; FAIL if it contains `\frac`.

### V-0686 | A backslash right before a literal dollar in text is doubled and the dollar escaped
- Conventions: set 1
- Manual-only: no
- Area: output escaping
- Source: src/editor/serialize/toLatex.ts:49-51
- Preconditions: Fresh start.
- Steps:
  1. Press the keys \, $, z one at a time.
  2. Press Ctrl+Shift+C.
  3. Observe the clipboard text.
- Expected: `\\\$z` (backslash run doubled to two, then `\$`).
- Pass/Fail check: exact string of 5 characters `\`,`\`,`\`,`$`,`z`.

### V-0687 | File menu → 노트 삭제 asks for confirmation and, when accepted, deletes the note from storage and closes its tab
- Conventions: set 3
- Manual-only: no
- Area: Delete note
- Source: src/state/workspace.ts:477-493
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.delete"]` (노트 삭제)
  3. Observe the confirm dialog text
  4. Click OK in the confirm dialog
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  6. Observe `Object.keys(localStorage)`
- Expected: Confirm text `"second" 노트를 영구 삭제할까요? 되돌릴 수 없습니다.`; tabs first, *third; key simplelatex:note:n2 gone.
- Pass/Fail check: Tab list ["first","*third"]; `localStorage.getItem("simplelatex:note:n2") === null`.

### V-0688 | Closing a tab and reopening the note starts with an empty undo history
- Conventions: set 1
- Manual-only: no
- Area: per-note history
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

### V-0689 | In inline math, typing sin produces the upright function \sin
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sin`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sin` exactly.

### V-0690 | Pasting HTML keeps only plain paragraphs and text, drops formatting, and turns span.math-inline[data-latex] into inline math
- Conventions: set 1
- Manual-only: no
- Area: paste (HTML parse rules)
- Source: src/editor/nodes/mathInline.ts:11-23, src/editor/nodes/mathBlock.ts:10-22
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` ClipboardEvent with `text/html` = `<p>pre <b>bold</b> <span class="math-inline" data-latex="x^2"></span></p><h1>Head</h1>` and `text/plain` = `pre bold x^2 Head`.
  2. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: paragraph 1 = text `pre bold ` + mathInline latex `x^2`; paragraph 2 = text `Head`; no marks.
- Pass/Fail check: JSON matches the structure above.

### V-0691 | With localStorage disabled by the browser the app still opens with an empty note and shows 저장 실패 after typing
- Conventions: set 3
- Manual-only: yes
- Area: Storage unavailable
- Source: src/state/storage.ts:9-47
- Preconditions: Real Chrome with site data blocked for the app origin (Settings → Privacy → Site settings → Cookies and site data → block for localhost), then open the app URL.
- Steps:
  1. Observe the tab bar
  2. Press the keys a, b, c one at a time
  3. Wait 700 ms
  4. Observe the text of `.status [data-status="save"]`
- Expected: App loads with one 제목 없음 tab (no crash); after typing the status shows 저장 실패.
- Pass/Fail check: Status text "저장 실패".

### V-0692 | When localStorage refuses writes the status bar shows 저장 실패 in warning style, and it returns to 자동 저장됨 once writes work again
- Conventions: set 3
- Manual-only: no
- Area: Save failure
- Source: src/state/workspace.ts:108-112, src/state/workspace.ts:219-228, src/shell/StatusBar.tsx:38-40
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }`
  2. Press End
  3. Press the key X
  4. Wait 700 ms
  5. Observe the text of `.status [data-status="save"]` and its className
  6. In the DevTools console run `Storage.prototype.setItem = window.__origSet`
  7. Press the key Y
  8. Wait 700 ms
  9. Observe the text of `.status [data-status="save"]`
  10. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
- Expected: "저장 실패" with class "status-cell warn"; after restoring, "자동 저장됨" and the stored doc holds "secondXY".
- Pass/Fail check: Readings as stated.

### V-0693 | A filled placeholder after ^ keeps its braces: x^\placeholder{y} becomes x^{y}
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:136-139
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `x^\placeholder{y}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$x^{y}$`.
- Pass/Fail check: exact string.

### V-0694 | In inline math, typing prod produces a product with limit placeholders
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:102
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\prod_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\prod_{\placeholder{}}^{\placeholder{}}` exactly.

### V-0695 | Restarting Chrome restores tabs, active tab, zoom, theme and panel state exactly as left
- Conventions: set 3
- Manual-only: yes
- Area: Session restore
- Source: src/state/workspace.ts:151-177
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press Ctrl+=
  2. Choose 어둡게 in the settings popover
  3. Press Ctrl+/
  4. Left-click the tab "third"
  5. Quit Chrome completely and start it again
  6. Open the app URL
  7. Observe tabs, active tab, zoom cell, theme and panel
- Expected: first, second, *third; 110%; dark; panel open.
- Pass/Fail check: As stated.

### V-0696 | Copy all turns \degree after an existing superscript into {}^{\circ} to avoid a double superscript
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / degree
- Source: src/editor/serialize/normalize.ts:37-49,202-208
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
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

### V-0697 | Typing tan inside math produces \tan
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, a, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\tan`.
- Pass/Fail check: field value exactly `\tan`.

### V-0698 | Typing propto in an inline math field converts it to \propto
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:65, src/editor/mathlive/shortcutCatalog.ts:142, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, r, o, p, t, o one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\propto`.
- Pass/Fail check: `document.activeElement.value` equals `\propto` exactly (read before the final Escape).

### V-0699 | Copying an aligned block math that has only one non-empty line outputs that line without the aligned environment
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/aligned.ts:251-258, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&\\end{aligned}"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$$a=b$$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$$a=b$$` (byte for byte).

### V-0700 | Backspace while typing a \command deletes typed characters one by one and only removes the math when it is truly empty
- Conventions: set 1
- Manual-only: no
- Area: MathLive latex mode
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
