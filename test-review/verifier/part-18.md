# Verifier items V-1701 to V-1800

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-1701 | Copy all separates two adjacent inline maths with a space so they are not read as $$
- Conventions: set 2
- Manual-only: no
- Area: Copy all / adjacent math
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

### V-1702 | Ctrl+Y after undoing an inline math insertion restores the math with its committed content
- Conventions: set 3
- Manual-only: no
- Area: Undo / redo
- Source: src/commands/commands.ts:45-52
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Wait 700 ms
  3. Press Ctrl+M
  4. Press the keys x, +, 1 one at a time
  5. Press Escape
  6. Wait 700 ms
  7. Press Ctrl+Z
  8. Wait 150 ms
  9. Press Ctrl+Y
  10. Wait 150 ms
  11. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Math "x+1" reappears after "ab".
- Pass/Fail check: Paragraph content `[{"type":"text","text":"ab"},{"type":"mathInline","attrs":{"latex":"x+1"}}]`.

### V-1703 | Ctrl+C of a selection containing math unknown to KaTeX shows the unknown-command warning
- Conventions: set 1
- Manual-only: no
- Area: selection copy / validation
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

### V-1704 | Choosing 어둡게 switches to the dark theme immediately and keeps the popover open
- Conventions: set 1
- Manual-only: no
- Area: theme
- Source: src/state/workspace.ts:138-142,556-560, src/styles/theme.css:2-17
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-theme-choice="dark"]`.
  3. Observe `document.documentElement.dataset.theme`, the computed background of `#editor`, and `.settings`.
- Expected: `dark`; `rgb(39, 39, 39)`; popover still open with 어둡게 checked.
- Pass/Fail check: as stated.

### V-1705 | The menu bar shows the three menus 파일, 편집, 보기 in this order
- Conventions: set 1
- Manual-only: no
- Area: menu bar
- Source: src/commands/commands.ts:113-123, src/shell/MenuBar.tsx:61-94
- Preconditions: Fresh start.
- Steps:
  1. Observe the text of every `.bar .menu` element in DOM order.
- Expected: `파일`, `편집`, `보기`.
- Pass/Fail check: array of texts equals `['파일','편집','보기']`.

### V-1706 | Typing sech in an inline math field converts it to \operatorname{sech}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, e, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{sech}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{sech}` exactly (read before the final Escape).

### V-1707 | Escape inside inline math exits to the text immediately after the math so the next typed character lands after it
- Conventions: set 2
- Manual-only: no
- Area: Inline math / exit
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

### V-1708 | Choosing 어둡게 sets data-theme dark on the root and keeps the popover open
- Conventions: set 2
- Manual-only: no
- Area: Settings / theme
- Source: src/state/workspace.ts:138-142, src/state/workspace.ts:556-560
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `어둡게`.
  3. Read `document.documentElement.dataset.theme` and count `.settings`.
- Expected: `dark`; popover still open.
- Pass/Fail check: As stated.

### V-1709 | Clicking the inline math icon while already editing an inline math exits it instead of nesting
- Conventions: set 3
- Manual-only: no
- Area: Menus / icons
- Source: src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Left-click `[data-command="edit.inlineMath"]`
  4. Observe the text of `.status [data-status="mode"]`
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Per observed behaviour the math is committed and the mode returns to 문장 모드 (one mathInline "x").
- Pass/Fail check: Exactly one mathInline.

### V-1710 | Esc in the rename box cancels the rename and keeps the old title
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/shell/TabBar.tsx:56-59
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys R, e, n, a, m, e, d one at a time
  3. Press Escape
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  5. Observe `document.activeElement.className`
- Expected: Title stays "second"; editor focused.
- Pass/Fail check: Tab list ["first","*second","third"].

### V-1711 | ArrowUp on the first line of the paragraph below a block math enters the block at its end
- Conventions: set 1
- Manual-only: no
- Area: entering block math from text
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

### V-1712 | Typing nabla inside math produces \nabla
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcutCatalog.ts:109
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, a, b, l, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla`.
- Pass/Fail check: field value exactly `\nabla`.

### V-1713 | Typing therefore inside math produces \therefore
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:71, src/editor/mathlive/shortcutCatalog.ts:145
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h, e, r, e, f, o, r, e one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\therefore`.
- Pass/Fail check: field value exactly `\therefore`.

### V-1714 | The zoom level is stored in the session and restored after a reload
- Conventions: set 3
- Manual-only: no
- Area: Zoom / persistence
- Source: src/state/workspace.ts:532-537, src/state/session.ts:48
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+=
  2. Press Ctrl+=
  3. Press F5
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe `localStorage.getItem('simplelatex:session')` in the DevTools console
- Expected: "120%"; session has "zoom":120.
- Pass/Fail check: As stated.

### V-1715 | In inline math, typing vec produces a vector arrow accent over a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:44, src/editor/mathlive/shortcutCatalog.ts:116
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\vec{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\vec{\placeholder{}}` exactly.

### V-1716 | 편집 → 전체를 LaTeX로 복사 from the menu copies the whole note
- Conventions: set 1
- Manual-only: no
- Area: Edit menu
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

### V-1717 | In inline math, typing an opening parenthesis produces an auto-sized pair \left(\right)
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys ( one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left(\right)`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left(\right)` exactly.

### V-1718 | The bf shortcut keeps the bold style on the typed letter so bf F gives \mathbf{F}
- Conventions: set 2
- Manual-only: no
- Area: Styled placeholder fix
- Source: src/editor/mathlive/styledPlaceholder.ts:3-66
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, f, F one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\mathbf{F}`.
- Pass/Fail check: value equals `\mathbf{F}`.

### V-1719 | The auto title collapses runs of spaces and trims both ends
- Conventions: set 1
- Manual-only: no
- Area: auto title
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

### V-1720 | Ctrl+Shift+= (Ctrl++) also zooms in by 10%
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+Shift+=
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "110%"; font size 16.5px.
- Pass/Fail check: Zoom cell text === "110%" and fontSize === "16.5px".

### V-1721 | Typing exists in an inline math field converts it to \exists
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:146, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, x, i, s, t, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\exists`.
- Pass/Fail check: `document.activeElement.value` equals `\exists` exactly (read before the final Escape).

### V-1722 | Clicking another menu title while a menu is open switches to that menu
- Conventions: set 1
- Manual-only: no
- Area: menu bar
- Source: src/shell/MenuBar.tsx:67
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Left-click `.bar .menu` with text `편집`.
  3. Observe which `.menu` has `.open` and the number of `.dd`.
- Expected: only `편집` open; one `.dd`.
- Pass/Fail check: as stated.

### V-1723 | Typing del inside math produces \partial
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:38, src/editor/mathlive/shortcutCatalog.ts:108
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\partial`.
- Pass/Fail check: field value exactly `\partial`.

### V-1724 | Home moves the caret to the line start when the paragraph begins with an inline math node
- Conventions: set 1
- Manual-only: no
- Area: text editing / caret around math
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

### V-1725 | Ctrl+S downloads the note as a .md file whose name is the title with forbidden characters replaced by _ and whose content ends with one newline
- Conventions: set 3
- Manual-only: no
- Area: Export to file
- Source: src/commands/exportCommands.ts:45-62, src/state/notes.ts:62-65, src/commands/commands.ts:70-78
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"Title: a/b?","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Title: a/b?"}]},{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x^2"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+S
  2. Observe the downloaded file name and its content
- Expected: File "Title_ a_b_.md" containing "Title: a/b?\n\n$x^2$\n".
- Pass/Fail check: File name === "Title_ a_b_.md"; content === "Title: a/b?" + "\n\n" + "$x^2$" + "\n".

### V-1726 | Ctrl+/ pressed in the search box closes the panel and returns focus to the editor
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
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

### V-1727 | Clicking an open menu label again closes its dropdown
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/shell/MenuBar.tsx:67
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click "파일" again
  3. Observe whether `.dd` exists
- Expected: Closed.
- Pass/Fail check: As stated.

### V-1728 | Copy all simplifies a unit typed as 3mm to 3\mathrm{mm}
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / units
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

### V-1729 | Clicking an open menu's title again closes its dropdown
- Conventions: set 1
- Manual-only: no
- Area: menu bar
- Source: src/shell/MenuBar.tsx:67
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Left-click `.bar .menu` with text `파일`.
  3. Observe `.dd`.
- Expected: absent.
- Pass/Fail check: as stated.

### V-1730 | A broken original in a backup does not overwrite an existing :broken key with the same id
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/notes.ts:203-206
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n7:broken` = `LOCAL`. Reload; tabs "first" and "second" (active). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file br.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[],"broken":{"n7":"FROMFILE"}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file br.json and confirm
  5. Observe `localStorage.getItem('simplelatex:note:n7:broken')` in the DevTools console
- Expected: "LOCAL".
- Pass/Fail check: As stated.

### V-1731 | Ctrl+M exits math even while the Korean IME is active
- Conventions: set 1
- Manual-only: yes
- Area: shortcut letter mapping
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

### V-1732 | In inline math, typing mint yields \min followed by t and never an integral after the letter m
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:32
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\min t`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\min t` exactly.

### V-1733 | Ctrl+Shift+= (Ctrl++ on US layouts) also zooms in
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+Shift+=.
  2. Read the zoom cell.
- Expected: `110%`.
- Pass/Fail check: Values exactly as stated.

### V-1734 | Typing Lambda in an inline math field converts it to the Greek letter \Lambda
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:89, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys L, a, m, b, d, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Lambda`.
- Pass/Fail check: `document.activeElement.value` equals `\Lambda` exactly (read before the final Escape).

### V-1735 | Copying turns \operatorname{\mathrm{km}} produced by unit shortcuts into \mathrm{km}
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:144-162, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"3\\operatorname{\\mathrm{km}}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$3\mathrm{km}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$3\mathrm{km}$` (byte for byte).

### V-1736 | Typing yrad inside math does not convert rad after a letter
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / units
- Source: src/editor/mathlive/shortcuts.ts:76
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys y, r, a, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `yrad` (no `\mathrm{rad}`).
- Pass/Fail check: field value has no `\mathrm{rad}`.

### V-1737 | Typing inch inside math becomes \in ch because the inch unit is disabled but in still converts
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:73,92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: by intent of disabling `inch`: plain letters `inch`; observed `\in ch`.
- Pass/Fail check: Record the value. PASS if `inch`; FAIL if `\in ch`.

### V-1738 | The 파일 menu lists 새 노트 Alt+N, 노트 열기 Ctrl+O, 이름 바꾸기 F2, a separator, 파일로 내보내기 Ctrl+S, a separator and 노트 삭제
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Read the children of `.dd`.
- Expected: Exactly that order with two `.dd-sep`; 노트 삭제 shows no key.
- Pass/Fail check: As stated.

### V-1739 | Esc closes an open menu and the editor keeps focus
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/shell/MenuBar.tsx:41-45
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Left-click the menu label "파일"
  3. Press Escape
  4. Observe whether `.dd` exists
  5. Press the key b
  6. Observe the editor text
- Expected: Closed; text "ab".
- Pass/Fail check: As stated.

### V-1740 | Letters and Ctrl+Z typed while the settings popover is open do not reach the editor
- Conventions: set 1
- Manual-only: no
- Area: settings / key blocking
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

### V-1741 | Backspace, Delete, ArrowLeft and ArrowUp at the very start of an empty document do nothing and raise no error
- Conventions: set 2
- Manual-only: no
- Area: Text editing / boundaries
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

### V-1742 | Ctrl+Shift+M in an empty paragraph between two block maths replaces it and adds a paragraph after the new block
- Conventions: set 2
- Manual-only: no
- Area: Block math / insert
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

### V-1743 | A note containing a node type the editor does not know opens empty with a notice and the original is backed up on the first edit
- Conventions: set 2
- Manual-only: no
- Area: Persistence / corrupt data
- Source: src/editor/noteSwitch.ts:71-97, src/state/workspace.ts:215-228, src/state/notes.ts:168-180
- Preconditions: Browser at http://localhost:5173/ with any state.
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

### V-1744 | Inserting block math at the end of a paragraph that is followed by another block math adds an empty paragraph after the new block
- Conventions: set 3
- Manual-only: no
- Area: Block math / insertion
- Source: src/editor/nodes/mathKeymap.ts:67-68
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]},{"type":"mathBlock","attrs":{"latex":"y"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+Shift+M
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Content: paragraph "abc", mathBlock "x", empty paragraph, mathBlock "y", empty paragraph.
- Pass/Fail check: JSON content has those five blocks in that order.

### V-1745 | One Ctrl+Z after inserting and filling an inline math removes the whole math in a single step
- Conventions: set 1
- Manual-only: no
- Area: undo grouping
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

### V-1746 | In inline math, typing arccoth produces \operatorname{arccoth}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:21, src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, t, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{arccoth}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{arccoth}` exactly.

### V-1747 | Switching to another window while renaming does not commit or close the rename box
- Conventions: set 1
- Manual-only: yes
- Area: rename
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

### V-1748 | Block math lines are aligned at a command relation such as \le typed with the <= shortcut
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line export
- Source: src/editor/serialize/aligned.ts:8-12, src/editor/serialize/aligned.ts:198-217
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys x, <, =, y one at a time
  3. Press Enter
  4. Press the keys <, =, z one at a time
  5. Press Escape
  6. Press Ctrl+Shift+C
  7. Wait 250 ms
  8. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard `$$\begin{aligned} x &\le y \\ &\le z \end{aligned}$$`.
- Pass/Fail check: Clipboard equals exactly that string.

### V-1749 | Backspace right after the shortcut sinh returns to the function \sin
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / shortcut Backspace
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

### V-1750 | After vec F, typing the times shortcut moves the converted × out of the accent, giving \vec{F}\times B
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:58-74
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, t, i, m, e, s, B one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{F}\times B`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{F}\times B` exactly (read before the final Escape).

### V-1751 | The 파일 menu lists 새 노트 Alt+N, 노트 열기 Ctrl+O, 이름 바꾸기 F2, 파일로 내보내기 Ctrl+S and 노트 삭제 with separators
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/commands/commands.ts:113-123, src/shell/MenuBar.tsx:62-93
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Observe `[...document.querySelectorAll(".dd > *")].map(e => e.className === "dd-sep" ? "---" : e.textContent)`
- Expected: ["새 노트Alt+N","노트 열기Ctrl+O","이름 바꾸기F2","---","파일로 내보내기Ctrl+S","---","노트 삭제"].
- Pass/Fail check: As stated.

### V-1752 | Typing iota inside math produces \iota
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:71
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, o, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\iota`.
- Pass/Fail check: field value exactly `\iota`.

### V-1753 | An underscore typed at the end of a vec accent subscripts the whole accent so vec v _0 gives \vec{v}_0
- Conventions: set 2
- Manual-only: no
- Area: Accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:39-51
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, v, _, 0 one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\vec{v}_0`.
- Pass/Fail check: value equals `\vec{v}_0`.

### V-1754 | Clicking the zoom cell resets the zoom to 100% and keeps focus in the editor
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+= three times.
  2. Click `[data-status="zoom"]`.
  3. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
  4. Observe `document.activeElement`.
- Expected: `100%`; focus `.ProseMirror`.
- Pass/Fail check: Values exactly as stated.

### V-1755 | A math field holding only an empty fraction is kept and copies as $\frac{}{}$
- Conventions: set 2
- Manual-only: no
- Area: Inline math / empty detection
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

### V-1756 | Typing x_ then rm then max inside math converts max to \max inside the subscript
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / styled placeholders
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

### V-1757 | Typing x>>y inside math produces x\gg y
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:66
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, >, >, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x\gg y`.
- Pass/Fail check: field value exactly `x\gg y`.

### V-1758 | Typing ch inside math stays the two letters ch because the cosh abbreviation is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ch`.
- Pass/Fail check: field value exactly `ch`.

### V-1759 | Escape while typing a backslash command completes the command and stays in math; a second Escape leaves the math
- Conventions: set 2
- Manual-only: no
- Area: Inline math / LaTeX command entry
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

### V-1760 | In inline math, typing sim produces \sim
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:64, src/editor/mathlive/shortcutCatalog.ts:141
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sim`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sim` exactly.

### V-1761 | Undo (Ctrl+Z) after an inline shortcut conversion does not leave stale shortcut history that re-creates the symbol on the next key
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:100-110, src/editor/nodes/mathNodeView.ts:252-256
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Wait 700 ms
  4. Press the keys a, l, p, h, a one at a time
  5. Wait 300 ms
  6. Press Ctrl+Z
  7. Wait 200 ms
  8. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  9. Press Backspace
  10. Press the key q
  11. Wait 150 ms
  12. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: After Ctrl+Z the field is "x"; Backspace deletes x; q gives "q" (no \alpha comes back).
- Pass/Fail check: Second observed value is "q".

### V-1762 | Pasting an invalid internal JSON payload falls back to pasting the text/plain content
- Conventions: set 3
- Manual-only: no
- Area: Paste / robustness
- Source: src/editor/serialize/clipboard.ts:50-76
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a `paste` ClipboardEvent on the editor with text/plain "fallback" and application/x-simplelatex+json "{bad"
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Text "fallback" inserted; no error.
- Pass/Fail check: JSON paragraph text "fallback"; no uncaught error in the console.

### V-1763 | The keyboard icon in the menu bar toggles the panel
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel
- Source: src/commands/commands.ts:127
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="view.shortcuts"]`.
  2. Observe `.keys`.
  3. Left-click `.icon[data-command="view.shortcuts"]`.
  4. Observe `.keys`.
- Expected: shown, then absent.
- Pass/Fail check: as stated.

### V-1764 | The 보기 menu lists 단축키 일람, 확대, 축소, 원래 크기 and 상태 표시줄
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/commands/commands.ts:113-123
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "보기"
  2. Observe `[...document.querySelectorAll(".dd > *")].map(e => e.className === "dd-sep" ? "---" : e.textContent)`
- Expected: 단축키 일람 Ctrl+/, ---, 확대 Ctrl++, 축소 Ctrl+-, 원래 크기 Ctrl+0, ---, 상태 표시줄.
- Pass/Fail check: As stated.

### V-1765 | A slash typed at the end of a vec accent uses the whole accent as the numerator giving \frac{\vec{F}}{m}
- Conventions: set 2
- Manual-only: no
- Area: Accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:45-47
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, /, m one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\frac{\vec{F}}{m}`.
- Pass/Fail check: value equals `\frac{\vec{F}}{m}`.

### V-1766 | The status bar character count counts text characters plus one per math and updates as you type
- Conventions: set 3
- Manual-only: no
- Area: Status bar / count
- Source: src/editor/cursorInfo.ts:43-50
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":"cd"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="chars"]`
  2. Press End
  3. Press the key e
  4. Observe the text of `.status [data-status="chars"]`
- Expected: Count per the code (e.g. "5자" if math counts as 1); then one more after typing e.
- Pass/Fail check: Second reading is first + 1.

### V-1767 | Typing hbar inside math produces \hbar
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:57
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, b, a, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\hbar`.
- Pass/Fail check: field value exactly `\hbar`.

### V-1768 | The status bar column counts an inline math node as one column
- Conventions: set 1
- Manual-only: no
- Area: status bar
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

### V-1769 | When a backup holds the same note id several times only the copy with the latest time is imported
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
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

### V-1770 | The accumulated Ctrl+wheel amount is reset after a 300 ms pause
- Conventions: set 3
- Manual-only: no
- Area: Zoom / wheel
- Source: src/commands/keymap.ts:75-76
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a Ctrl+wheel with deltaY 30 over the editor
  2. Wait 400 ms
  3. Dispatch another Ctrl+wheel with deltaY 30
  4. Observe the text of `.status [data-status="zoom"]`
- Expected: "100%".
- Pass/Fail check: As stated.

### V-1771 | Typing ^ after vec F exits the accent so the superscript applies to the whole vector: \vec{F}^2
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, ^, 2 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{F}^2`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{F}^2` exactly (read before the final Escape).

### V-1772 | Ctrl+Shift+C in the shortcut panel search box does nothing and leaves the clipboard unchanged
- Conventions: set 2
- Manual-only: no
- Area: Copy all / shortcut panel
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

### V-1773 | Cancelling the file chooser of 가져오기… keeps the settings popover open
- Conventions: set 3
- Manual-only: yes
- Area: Backup / import
- Source: src/shell/SettingsPopover.tsx:77-80
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="import"]`
  3. Press Esc or click Cancel in the operating system file chooser
  4. Observe whether `.settings` is still shown
- Expected: Popover still open.
- Pass/Fail check: `.settings` present.

### V-1774 | Typing varphi inside math produces \varphi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:98
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, a, r, p, h, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\varphi`.
- Pass/Fail check: field value exactly `\varphi`.

### V-1775 | Typing g after the km unit without Backspace does not turn it into kg
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / Backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:40-43,74-77
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, k, m, g one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `3\operatorname{\mathrm{km}}g`.
- Pass/Fail check: value equals `3\operatorname{\mathrm{km}}g`.

### V-1776 | Typing iiint in an inline math field converts it to \iiint
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:35, src/editor/mathlive/shortcutCatalog.ts:105, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, i, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\iiint`.
- Pass/Fail check: `document.activeElement.value` equals `\iiint` exactly (read before the final Escape).

### V-1777 | Typing dag in an inline math field converts it to ^{\dagger}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:56, src/editor/mathlive/shortcutCatalog.ts:128, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, a, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `^{\dagger}`.
- Pass/Fail check: `document.activeElement.value` equals `^{\dagger}` exactly (read before the final Escape).

### V-1778 | Backspace on an empty last line of aligned block math deletes the line and puts the caret at the end of the previous line
- Conventions: set 2
- Manual-only: no
- Area: Block math / delete line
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

### V-1779 | In inline math, typing csch produces \operatorname{csch}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:18, src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, s, c, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{csch}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{csch}` exactly.

### V-1780 | An explicit light theme stays light when the OS prefers dark
- Conventions: set 2
- Manual-only: no
- Area: Settings / theme
- Source: src/styles/theme.css:37-51
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). OS / emulated colour scheme dark.
- Steps:
  1. Click the gear icon.
  2. Click `밝게`.
  3. Read the computed `--surface`.
- Expected: `#ffffff`.
- Pass/Fail check: As stated.

### V-1781 | Copy all while a focused math field has been emptied omits that math from the output
- Conventions: set 1
- Manual-only: no
- Area: copy all with focused math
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

### V-1782 | Typed text is still there after a reload once autosave has run
- Conventions: set 1
- Manual-only: no
- Area: autosave
- Source: src/state/workspace.ts:66,184-190
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Wait 600 ms.
  3. Reload the page.
  4. Observe the editor text and the tab title.
- Expected: `hello`; tab `hello`.
- Pass/Fail check: as stated.

### V-1783 | Ctrl+B, Ctrl+I and Ctrl+U do not apply any formatting
- Conventions: set 3
- Manual-only: no
- Area: Text editing
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+B
  3. Press Ctrl+I
  4. Press Ctrl+U
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: No marks on the text.
- Pass/Fail check: JSON has no "marks".

### V-1784 | Closing the active tab while its inline math is being edited commits the math before the note is closed
- Conventions: set 2
- Manual-only: no
- Area: Tabs / close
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

### V-1785 | Ctrl+Shift+= (Ctrl++ on US layouts) also zooms in
- Conventions: set 1
- Manual-only: no
- Area: zoom keys
- Source: src/commands/keymap.ts:26-27
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+=.
  2. Observe the `zoom` cell.
- Expected: `110%`.
- Pass/Fail check: exact text.

### V-1786 | Typing EE inside math stays the letters EE because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys E, E one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `EE`.
- Pass/Fail check: field value exactly `EE`.

### V-1787 | An imported note with no content is reachable after import
- Conventions: set 1
- Manual-only: no
- Area: backup import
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

### V-1788 | Clicking the search box while editing math and pressing Esc returns to the same math field
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel / math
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

### V-1789 | Copy-all output pasted into Obsidian renders inline and display math
- Conventions: set 2
- Manual-only: yes
- Area: Copy all / external apps
- Source: README.md, src/editor/serialize/toLatex.ts
- Preconditions: Real Chrome at http://localhost:5173/ after `localStorage.clear()`; Obsidian open with an empty note.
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

### V-1790 | Esc with a menu open while editing math closes only the menu and keeps the math open
- Conventions: set 3
- Manual-only: no
- Area: Menus / math
- Source: src/shell/MenuBar.tsx:43
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Left-click the menu label "편집"
  4. Press Escape
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Observe the text of `.status [data-status="mode"]`
- Expected: MATH-FIELD "x"; 수식 모드.
- Pass/Fail check: As stated.

### V-1791 | In inline math, typing RR produces the blackboard-bold real numbers \mathbb{R}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys R, R one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\mathbb{R}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\mathbb{R}` exactly.

### V-1792 | A \command being typed in math is completed and saved when the page is closed or reloaded
- Conventions: set 1
- Manual-only: no
- Area: autosave / latex mode
- Source: src/state/workspace.ts:320-323
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, b, e, t, a one at a time.
  3. Reload the page.
  4. Observe the editor JSON.
- Expected: latex `\beta`.
- Pass/Fail check: as stated.

### V-1793 | F2 in the search box does not start renaming the tab
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/commands/keymap.ts:36
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press F2
  4. Observe whether `input.tab-rename` exists
- Expected: No rename box.
- Pass/Fail check: As stated.

### V-1794 | A stored active tab id that is not open falls back to the first tab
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
  7. Observe which tab has class `on`.
- Expected: `A` is active.
- Pass/Fail check: As stated.

### V-1795 | The character count excludes paragraph breaks but includes spaces
- Conventions: set 2
- Manual-only: no
- Area: Status bar / character count
- Source: src/editor/cursorInfo.ts:42-50
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, Space, b one at a time.
  2. Press Enter.
  3. Press the keys c, d, e one at a time.
  4. Observe `[data-status="chars"]`.
- Expected: `6자` (`a b` = 3 including the space, `cde` = 3, the paragraph break is not counted).
- Pass/Fail check: chars text equals `6자`.

### V-1796 | Double-clicking an inactive tab activates it and opens its rename box
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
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

### V-1797 | 파일 → 파일로 내보내기 downloads the same Markdown file as Ctrl+S and returns focus to the editor
- Conventions: set 2
- Manual-only: no
- Area: Export / menu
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

### V-1798 | Choosing 상태 표시줄 again shows the status bar again
- Conventions: set 1
- Manual-only: no
- Area: status bar visibility
- Source: src/state/workspace.ts:539-542
- Preconditions: Fresh start; status bar hidden via 보기 → 상태 표시줄.
- Steps:
  1. Left-click `.bar .menu` with text `보기`.
  2. Left-click `.dd-item[data-command="view.statusBar"]`.
  3. Observe whether `.status` exists.
- Expected: `.status` is present.
- Pass/Fail check: `document.querySelector('.status') !== null`.

### V-1799 | Typing pin inside math converts pi and leaves n as a separate letter
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / context rules
- Source: src/editor/mathlive/shortcuts.ts:72-73
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\pi n` (the `in` shortcut does not fire after the letter i).
- Pass/Fail check: field value `\pi n`.

### V-1800 | A stored note that contains only block math opens with an empty paragraph appended and the caret in it
- Conventions: set 2
- Manual-only: no
- Area: Note loading / block-only document
- Source: src/editor/noteSwitch.ts:59-69,91-96
- Preconditions: Browser at http://localhost:5173/.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"H","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"E=mc^2"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Observe the document JSON, `[data-status="position"]` and `document.activeElement`.
- Expected: `[mathBlock "E=mc^2", paragraph]`; position `줄 2, 열 1`; focus `.ProseMirror` (text caret, not a node selection).
- Pass/Fail check: values as stated.
