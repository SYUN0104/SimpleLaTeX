# Verifier items V-0301 to V-0400

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0301 | Clicking an item in the dialog opens that note
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/shell/OpenNoteDialog.tsx:81
- Preconditions: Fresh start; tabs A and B, B active.
- Steps:
  1. Press Ctrl+O.
  2. Left-click the `.open-item` with title `A`.
  3. Observe the tabs and the focused element.
- Expected: A active; editor focused.
- Pass/Fail check: as stated.

### V-0302 | Leaving the search box with Escape returns focus to the math field that was being edited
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
  5. Type `x`.
  6. Press Escape.
  7. Press Escape.
  8. Wait 100 ms.
  9. Observe focus.
  10. Type `c`.
  11. Read the math values.
- Expected: Focus MATH-FIELD; math `abc`.
- Pass/Fail check: As stated.

### V-0303 | Typing ii inside math stays the letters ii because the built-in imaginary-unit shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:89
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ii`.
- Pass/Fail check: field value exactly `ii`.

### V-0304 | 파일 → 이름 바꾸기 opens the rename box of the active tab
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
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

### V-0305 | Typing :. in an inline math field converts it to \therefore
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:145, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys :, . one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\therefore`.
- Pass/Fail check: `document.activeElement.value` equals `\therefore` exactly (read before the final Escape).

### V-0306 | Typing ee inside math stays the letters ee because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:89
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, e one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `ee`.
- Pass/Fail check: field value exactly `ee`.

### V-0307 | Ctrl+Y inside block math after undoing a line add restores the empty second line and keeps focus in the math
- Conventions: set 2
- Manual-only: no
- Area: Block math / redo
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

### V-0308 | A note whose document does not fit the editor schema opens empty with a notice, keeps its stored title, and its original is copied to a :broken key before the first save
- Conventions: set 3
- Manual-only: no
- Area: Loading / schema-invalid note
- Source: src/editor/noteSwitch.ts:72-97, src/state/workspace.ts:219-228
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"Head","titleEdited":false,"doc":{"type":"doc","content":[{"type":"heading","content":[{"type":"text","text":"H"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  4. Press the keys n, e, w one at a time
  5. Wait 700 ms
  6. Observe `Object.keys(localStorage).sort()` in the DevTools console
  7. Observe `localStorage.getItem('simplelatex:note:n1:broken')` in the DevTools console
- Expected: Notice "노트를 읽지 못해 빈 노트로 열었습니다 (원본은 보관)"; tab "Head"; empty doc; after typing a key simplelatex:note:n1:broken holds the original heading JSON.
- Pass/Fail check: :broken value equals the original n1 string.

### V-0309 | Ctrl+O pressed in the search box opens the open-note dialog and keeps focus in the box
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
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

### V-0310 | Typing nthroot inside math produces a root with an index placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:39
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, t, h, r, o, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sqrt[\placeholder{}]{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.

### V-0311 | \differentialD is output as \mathrm{d}
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:6-14,219-224
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\differentialD x`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\mathrm{d} x$`.
- Pass/Fail check: exact string.

### V-0312 | After pressing Enter and then Esc in a single-line block math (which tidies it back unchanged), one Ctrl+Z should undo the previous real edit
- Conventions: set 3
- Manual-only: no
- Area: Undo / multi-line
- Source: src/editor/nodes/mathNodeView.ts:194-200, src/editor/nodes/mathNodeView.ts:268-277, src/editor/nodes/mathNodeView.ts:426-431
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Wait 700 ms
  4. Press Enter
  5. Press Escape
  6. Wait 100 ms
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  8. Press Ctrl+Z
  9. Wait 200 ms
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Expected by a user: Ctrl+Z visibly undoes something (the block with a=b is removed, since inserting and typing were the last real edits).
- Pass/Fail check: After Ctrl+Z the document should no longer contain mathBlock "a=b".

### V-0313 | In inline math, typing dx stays as the plain characters d x because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `dx`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `dx` exactly.

### V-0314 | Typing lap inside math produces the Laplacian \nabla^{2}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:41
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, a, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla^{2}`.
- Pass/Fail check: field value exactly that string.

### V-0315 | A storage-full failure is shown as 저장 실패 and the text is kept in memory
- Conventions: set 1
- Manual-only: no
- Area: save failure
- Source: src/state/workspace.ts:219-227
- Preconditions: Fresh start.
- Steps:
  1. Run `Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }`.
  2. Press the keys a, b one at a time.
  3. Wait 600 ms.
  4. Press Alt+N.
  5. Left-click the first `.tab`.
  6. Observe the `save` cell and the editor text.
- Expected: `저장 실패`; text `ab` still shown.
- Pass/Fail check: as stated.

### V-0316 | Typing arcosh inside math produces \operatorname{arcosh}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, o, s, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcosh}`.
- Pass/Fail check: field value exactly `\operatorname{arcosh}`.

### V-0317 | 보기 → 단축키 일람 in the menu toggles the panel
- Conventions: set 1
- Manual-only: no
- Area: View menu
- Source: src/commands/commands.ts:93,121
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `보기`.
  2. Left-click `.dd-item[data-command="view.shortcuts"]`.
  3. Observe `.keys`.
- Expected: shown.
- Pass/Fail check: as stated.

### V-0318 | Backspace from text right after an inline math enters the math instead of deleting it
- Conventions: set 1
- Manual-only: no
- Area: entering math from text
- Source: src/editor/nodes/mathKeymap.ts:120,128-130
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Backspace.
  6. Observe the editor JSON and focus.
- Expected: math `x` still present; focus in the math field (caret at its end).
- Pass/Fail check: JSON latex `x`; activeElement `MATH-FIELD`.

### V-0319 | Pressing Cancel in the file chooser keeps the settings popover open
- Conventions: set 1
- Manual-only: yes
- Area: backup import
- Source: src/shell/SettingsPopover.tsx:76-80
- Preconditions: Real Chrome; Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Click Cancel in the operating system's file dialog.
  4. Observe the popover.
- Expected: the popover is still open.
- Pass/Fail check: as stated.

### V-0320 | In inline math, typing lb stays as the plain characters l b because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, b one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `lb`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `lb` exactly.

### V-0321 | Block math lines are aligned before \overset{?}{=} produced by the ?= shortcut
- Conventions: set 3
- Manual-only: no
- Area: Block math / alignment rules
- Source: src/editor/serialize/aligned.ts:210-214
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, ?, =, b one at a time
  3. Press Enter
  4. Press the keys ?, =, c one at a time
  5. Press Escape
  6. Press Ctrl+Shift+C
  7. Wait 250 ms
  8. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard `$$\begin{aligned} a &\overset{?}{=}b \\ &\overset{?}{=}c \end{aligned}$$`.
- Pass/Fail check: Clipboard contains `a &\overset{?}{=}b` and `&\overset{?}{=}c`.

### V-0322 | Typing rho inside math produces \rho
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:78
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, h, o one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\rho`.
- Pass/Fail check: field value exactly `\rho`.

### V-0323 | Backspace from the text position directly after an inline math enters the math at its end instead of deleting the math
- Conventions: set 3
- Manual-only: no
- Area: Inline math / navigation
- Source: src/editor/nodes/mathKeymap.ts:128-130
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Backspace
  3. Observe the text of `.status [data-status="mode"]`
  4. Press Backspace
  5. Press Escape
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The first Backspace only enters the math (수식 모드); the second deletes y inside it; the math survives with latex "x".
- Pass/Fail check: Mode cell "수식 모드" after the first Backspace; final paragraph content `[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"x"}}]`.

### V-0324 | Enter in text starts a new paragraph and the status bar line number increases
- Conventions: set 1
- Manual-only: no
- Area: text editing
- Source: src/editor/Editor.tsx:23, src/editor/cursorInfo.ts:27-40
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d one at a time.
  4. Observe `window.__simplelatex.editor.getJSON()` and the `position` cell.
- Expected: two paragraphs `ab` and `cd`; position `줄 2, 열 3`.
- Pass/Fail check: JSON content has two `paragraph` nodes with texts `ab`, `cd`; position text `줄 2, 열 3`.

### V-0325 | The auto title is cut to 40 characters and the trailing space left by the cut is removed
- Conventions: set 1
- Manual-only: no
- Area: auto title
- Source: src/state/notes.ts:17,44
- Preconditions: Fresh start.
- Steps:
  1. Type 39 characters `a` key by key (39 presses of the key a).
  2. Press Space.
  3. Press the keys b, c one at a time.
  4. Observe `.tab.on .tab-title` and its length.
- Expected: 39 `a` characters (the 40th character, a space, is trimmed).
- Pass/Fail check: title length 39, no trailing space.

### V-0326 | Returning to a tab restores its vertical scroll position in the editor area
- Conventions: set 3
- Manual-only: no
- Area: Tabs / state per note
- Source: src/editor/noteSwitch.ts:117-120, src/editor/noteSwitch.ts:132
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"line 0"}]},{"type":"paragraph","content":[{"type":"text","text":"line 1"}]},{"type":"paragraph","content":[{"type":"text","text":"line 2"}]},{"type":"paragraph","content":[{"type":"text","text":"line 3"}]},{"type":"paragraph","content":[{"type":"text","text":"line 4"}]},{"type":"paragraph","content":[{"type":"text","text":"line 5"}]},{"type":"paragraph","content":[{"type":"text","text":"line 6"}]},{"type":"paragraph","content":[{"type":"text","text":"line 7"}]},{"type":"paragraph","content":[{"type":"text","text":"line 8"}]},{"type":"paragraph","content":[{"type":"text","text":"line 9"}]},{"type":"paragraph","content":[{"type":"text","text":"line 10"}]},{"type":"paragraph","content":[{"type":"text","text":"line 11"}]},{"type":"paragraph","content":[{"type":"text","text":"line 12"}]},{"type":"paragraph","content":[{"type":"text","text":"line 13"}]},{"type":"paragraph","content":[{"type":"text","text":"line 14"}]},{"type":"paragraph","content":[{"type":"text","text":"line 15"}]},{"type":"paragraph","content":[{"type":"text","text":"line 16"}]},{"type":"paragraph","content":[{"type":"text","text":"line 17"}]},{"type":"paragraph","content":[{"type":"text","text":"line 18"}]},{"type":"paragraph","content":[{"type":"text","text":"line 19"}]},{"type":"paragraph","content":[{"type":"text","text":"line 20"}]},{"type":"paragraph","content":[{"type":"text","text":"line 21"}]},{"type":"paragraph","content":[{"type":"text","text":"line 22"}]},{"type":"paragraph","content":[{"type":"text","text":"line 23"}]},{"type":"paragraph","content":[{"type":"text","text":"line 24"}]},{"type":"paragraph","content":[{"type":"text","text":"line 25"}]},{"type":"paragraph","content":[{"type":"text","text":"line 26"}]},{"type":"paragraph","content":[{"type":"text","text":"line 27"}]},{"type":"paragraph","content":[{"type":"text","text":"line 28"}]},{"type":"paragraph","content":[{"type":"text","text":"line 29"}]},{"type":"paragraph","content":[{"type":"text","text":"line 30"}]},{"type":"paragraph","content":[{"type":"text","text":"line 31"}]},{"type":"paragraph","content":[{"type":"text","text":"line 32"}]},{"type":"paragraph","content":[{"type":"text","text":"line 33"}]},{"type":"paragraph","content":[{"type":"text","text":"line 34"}]},{"type":"paragraph","content":[{"type":"text","text":"line 35"}]},{"type":"paragraph","content":[{"type":"text","text":"line 36"}]},{"type":"paragraph","content":[{"type":"text","text":"line 37"}]},{"type":"paragraph","content":[{"type":"text","text":"line 38"}]},{"type":"paragraph","content":[{"type":"text","text":"line 39"}]},{"type":"paragraph","content":[{"type":"text","text":"line 40"}]},{"type":"paragraph","content":[{"type":"text","text":"line 41"}]},{"type":"paragraph","content":[{"type":"text","text":"line 42"}]},{"type":"paragraph","content":[{"type":"text","text":"line 43"}]},{"type":"paragraph","content":[{"type":"text","text":"line 44"}]},{"type":"paragraph","content":[{"type":"text","text":"line 45"}]},{"type":"paragraph","content":[{"type":"text","text":"line 46"}]},{"type":"paragraph","content":[{"type":"text","text":"line 47"}]},{"type":"paragraph","content":[{"type":"text","text":"line 48"}]},{"type":"paragraph","content":[{"type":"text","text":"line 49"}]},{"type":"paragraph","content":[{"type":"text","text":"line 50"}]},{"type":"paragraph","content":[{"type":"text","text":"line 51"}]},{"type":"paragraph","content":[{"type":"text","text":"line 52"}]},{"type":"paragraph","content":[{"type":"text","text":"line 53"}]},{"type":"paragraph","content":[{"type":"text","text":"line 54"}]},{"type":"paragraph","content":[{"type":"text","text":"line 55"}]},{"type":"paragraph","content":[{"type":"text","text":"line 56"}]},{"type":"paragraph","content":[{"type":"text","text":"line 57"}]},{"type":"paragraph","content":[{"type":"text","text":"line 58"}]},{"type":"paragraph","content":[{"type":"text","text":"line 59"}]},{"type":"paragraph","content":[{"type":"text","text":"line 60"}]},{"type":"paragraph","content":[{"type":"text","text":"line 61"}]},{"type":"paragraph","content":[{"type":"text","text":"line 62"}]},{"type":"paragraph","content":[{"type":"text","text":"line 63"}]},{"type":"paragraph","content":[{"type":"text","text":"line 64"}]},{"type":"paragraph","content":[{"type":"text","text":"line 65"}]},{"type":"paragraph","content":[{"type":"text","text":"line 66"}]},{"type":"paragraph","content":[{"type":"text","text":"line 67"}]},{"type":"paragraph","content":[{"type":"text","text":"line 68"}]},{"type":"paragraph","content":[{"type":"text","text":"line 69"}]},{"type":"paragraph","content":[{"type":"text","text":"line 70"}]},{"type":"paragraph","content":[{"type":"text","text":"line 71"}]},{"type":"paragraph","content":[{"type":"text","text":"line 72"}]},{"type":"paragraph","content":[{"type":"text","text":"line 73"}]},{"type":"paragraph","content":[{"type":"text","text":"line 74"}]},{"type":"paragraph","content":[{"type":"text","text":"line 75"}]},{"type":"paragraph","content":[{"type":"text","text":"line 76"}]},{"type":"paragraph","content":[{"type":"text","text":"line 77"}]},{"type":"paragraph","content":[{"type":"text","text":"line 78"}]},{"type":"paragraph","content":[{"type":"text","text":"line 79"}]}]},"updatedAt":1700000000000}`. After the reload tabs "first" and "second" (active, 80 one-line paragraphs "line 0".."line 79") are open. Viewport 1000x500. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Scroll the editor area `#editor` down with the mouse wheel until `document.getElementById("editor").scrollTop` is about 600
  2. Left-click `.tab[data-note-id="n1"]`
  3. Observe `document.getElementById("editor").scrollTop`
  4. Left-click `.tab[data-note-id="n2"]`
  5. Observe `document.getElementById("editor").scrollTop`
- Expected: 0 while on "first"; back to about 600 on "second".
- Pass/Fail check: Second reading equals the scrollTop set before switching (±1).

### V-0327 | Typing rm in an inline math field converts it to \mathrm{\placeholder{}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:59, src/editor/mathlive/shortcutCatalog.ts:131, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathrm{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathrm{\placeholder{}}` exactly (read before the final Escape).

### V-0328 | Pressing on the tab bar while editing math does not take the focus out of the math field
- Conventions: set 1
- Manual-only: no
- Area: tabs / focus
- Source: src/shell/TabBar.tsx:18-23,84
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click an empty spot of `.tabs` right of `.tab-new`.
  4. Press the key y.
  5. Observe the focused element and the math value.
- Expected: `MATH-FIELD` focused; math `xy`.
- Pass/Fail check: as stated.

### V-0329 | When a copied formula contains a command KaTeX cannot render, Ctrl+Shift+C still copies but shows 수식 1개에 알 수 없는 명령이 있습니다 instead of the success notice
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / validation
- Source: src/editor/serialize/validate.ts:10-28, src/commands/exportCommands.ts:22-25
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\foo{x}"}}]},{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\bar{y}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: Clipboard `$\foo{x}$` + blank line + `$\bar{y}$`; mode cell "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".
- Pass/Fail check: Clipboard === "$\foo{x}$\n\n$\bar{y}$"; mode cell contains "수식 1개에 알 수 없는 명령이 있습니다" and not "복사했습니다".

### V-0330 | Clicking the empty area of the editor below the text gives the editor focus
- Conventions: set 2
- Manual-only: no
- Area: Editor / focus
- Source: src/styles/app.css:67-68 (.ProseMirror min-height 100%)
- Preconditions: Fresh start.
- Steps:
  1. Press the key x.
  2. Left-click the `.tab-new` button (opens a second empty tab).
  3. Left-click the editor area at viewport point (600, 600), well below the first line.
  4. Observe `document.activeElement`.
- Expected: The `.ProseMirror` div has focus.
- Pass/Fail check: `document.activeElement.classList.contains('ProseMirror')`.

### V-0331 | In inline math, typing Gamma with a capital G produces the capital Greek letter \Gamma
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:86
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys G, a, m, m, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\Gamma`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\Gamma` exactly.

### V-0332 | Typing sup inside math produces \sup and not \supset
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:23
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, u, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sup`.
- Pass/Fail check: field value exactly `\sup`.

### V-0333 | Ctrl+Shift+C copies the whole note as text mixed with $...$ math and shows the notice 전체를 LaTeX로 복사했습니다
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX
- Source: src/commands/exportCommands.ts:22-39, src/editor/serialize/toLatex.ts:23-54
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c, Space one at a time
  2. Press Ctrl+M
  3. Press the keys x, ^, 2 one at a time
  4. Press Escape
  5. Press Ctrl+Shift+C
  6. Wait 250 ms
  7. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  8. Observe the text of `.status [data-status="mode"]`
- Expected: Clipboard "abc $x^2$"; mode cell "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard === `abc $x^2$`; mode cell text === "문장 모드 · 전체를 LaTeX로 복사했습니다".

### V-0334 | Typing max inside math produces \max
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:53
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, a, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\max`.
- Pass/Fail check: field value exactly `\max`.

### V-0335 | Typing nthroot in math converts to an n-th root with placeholders for index and radicand
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:39, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, t, h, r, o, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sqrt[\placeholder{}]{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\sqrt[\placeholder{}]{\placeholder{}}` exactly (read before the final Escape).

### V-0336 | Searching the shortcut panel is case-insensitive
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Type `SQRT`.
  4. Read the visible rows.
- Expected: One row `제곱근 sqrt`.
- Pass/Fail check: As stated.

### V-0337 | Ctrl+M in text inserts an empty inline math node at the caret and focuses its math field
- Conventions: set 1
- Manual-only: no
- Area: inline math insert
- Source: src/editor/nodes/mathKeymap.ts:27-39,146-151, src/editor/mathlive/setup.ts:66-71
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press Space.
  3. Press Ctrl+M.
  4. Observe `document.activeElement.tagName`, the `mode` cell and `window.__simplelatex.editor.getJSON()`.
- Expected: `MATH-FIELD`; `수식 모드`; paragraph = text `abc ` + mathInline with latex `''`.
- Pass/Fail check: as stated; `#editor .math-inline math-field` exists.

### V-0338 | Typing prod inside math produces \prod with limit placeholders
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcutCatalog.ts:102
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\prod_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.

### V-0339 | With an empty workspace the backup export produces a file with an empty notes array
- Conventions: set 3
- Manual-only: no
- Area: Backup / export
- Source: src/state/workspace.ts:568-585
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  3. Open the downloaded JSON file in a text editor (or capture it via the download)
  4. Observe notes and broken
- Expected: notes [] and broken {}.
- Pass/Fail check: As stated.

### V-0340 | Ctrl+S while the rename box is open exports using the old title and leaves the rename box open with the typed text
- Conventions: set 3
- Manual-only: no
- Area: Rename / export interaction
- Source: src/commands/keymap.ts:54-67, src/commands/commands.ts:70-78
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys N, e, w one at a time
  3. Press Ctrl+S
  4. Observe the downloaded file name
  5. Observe `document.querySelector(".tab-rename")?.value`
- Expected: File "second.md"; rename box still shows "New".
- Pass/Fail check: File name "second.md"; rename value "New".

### V-0341 | The × close button of an inactive tab is hidden until the tab is hovered, while the active tab always shows its ×
- Conventions: set 3
- Manual-only: no
- Area: Tabs / styling
- Source: src/styles/app.css:17-18
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `getComputedStyle(document.querySelector('.tab[data-note-id="n1"] .tab-close')).visibility` with the mouse away from the tab bar
  2. Observe the same for `.tab.on .tab-close`
  3. Move the mouse over `.tab[data-note-id="n1"]`
  4. Observe the visibility of its `.tab-close` again
- Expected: Inactive: hidden, then visible on hover; active: visible.
- Pass/Fail check: Values "hidden", "visible", "visible".

### V-0342 | A renamed title has its surrounding spaces trimmed and inner whitespace runs collapsed
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/state/workspace.ts:514
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys Space, Space, a, Space, Space, Space, b, Space, Space one at a time
  3. Press Enter
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "a b".
- Pass/Fail check: Active tab title === "a b".

### V-0343 | Pressing Esc in an empty block math inserted at the start of a paragraph leaves the document exactly as it was
- Conventions: set 3
- Manual-only: no
- Area: Block math / empty math cleanup
- Source: src/editor/nodes/mathKeymap.ts:59-61, src/editor/nodes/mathNodeView.ts:517-530
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Home
  3. Press Ctrl+Shift+M
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  6. Observe the text of `.status [data-status="position"]`
- Expected: Single paragraph "abc"; caret at line 1, column 1.
- Pass/Fail check: JSON = one paragraph "abc"; position "줄 1, 열 1".

### V-0344 | Very long notes (5,000 paragraphs) still type without visible lag and autosave completes
- Conventions: set 3
- Manual-only: no
- Area: Performance
- Source: src/state/workspace.ts:251-261
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"para 0"}]},{"type":"paragraph","content":[{"type":"text","text":"para 1"}]},{"type":"paragraph","content":[{"type":"text","text":"para 2"}]}]},"updatedAt":1700000000000}`. Then in the console run `window.__simplelatex.editor.commands.setContent({type:"doc",content:Array.from({length:5000},(_, i)=>({type:"paragraph",content:[{type:"text",text:"paragraph "+i+" with some text"}]}))})`. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+End
  2. Press the keys a, b, c, d, e, f, g, h, i, j one at a time
  3. Wait 1000 ms
  4. Observe the status bar save cell
  5. Observe whether typing felt delayed
- Expected: 자동 저장됨; typing responsive (each key appears immediately).
- Pass/Fail check: Save cell "자동 저장됨".

### V-0345 | The focused math field shows an accent-coloured outline and light background while unfocused math looks like plain text
- Conventions: set 3
- Manual-only: no
- Area: Math / styling
- Source: src/styles/app.css:72-86
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":" b "},{"type":"mathInline","attrs":{"latex":"y"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Observe `getComputedStyle(document.querySelectorAll("math-field")[1]).outlineStyle` and the same for index 0
- Expected: The focused second field has a solid 1px outline; the first has outline-style none.
- Pass/Fail check: Index 1 outlineStyle "solid"; index 0 outlineStyle "none".

### V-0346 | Ctrl+= typed in the shortcut panel search box still zooms and keeps focus in the box
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Press Ctrl+=.
  4. Read the zoom cell and focus.
- Expected: `110%`; focus on `.keys input`.
- Pass/Fail check: Values exactly as stated.

### V-0347 | Zooming out stops at 50%
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/state/zoom.ts:3-14
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+-
  3. Press Ctrl+-
  4. Press Ctrl+-
  5. Press Ctrl+-
  6. Press Ctrl+-
  7. Press Ctrl+-
  8. Press Ctrl+-
  9. Press Ctrl+-
  10. Observe the text of `.status [data-status="zoom"]`
  11. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "50%"; font size 7.5px.
- Pass/Fail check: Zoom cell text === "50%" and fontSize === "7.5px".

### V-0348 | Pressing Enter on an unchanged name does not mark the title as manually edited
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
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

### V-0349 | Typing arccot inside math produces \operatorname{arccot}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:17
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccot}`.
- Pass/Fail check: field value exactly that string.

### V-0350 | Typing pdv in math converts to a partial derivative fraction ∂□/∂□
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:37, src/editor/mathlive/shortcutCatalog.ts:107, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, d, v one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\frac{\partial\placeholder{}}{\partial\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\frac{\partial\placeholder{}}{\partial\placeholder{}}` exactly (read before the final Escape).

### V-0351 | Emptying a note whose earlier save failed and then restoring storage removes the old stored content instead of leaving stale text
- Conventions: set 3
- Manual-only: no
- Area: Save failure / empty
- Source: src/state/workspace.ts:241-244
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ab","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }`
  2. Press End
  3. Press Backspace
  4. Press Backspace
  5. Wait 700 ms
  6. In the DevTools console run `Storage.prototype.setItem = window.__origSet`
  7. Press Alt+N, type "z", wait 700 ms (another successful save triggers the retry)
  8. Observe `localStorage.getItem('simplelatex:note:n1')` in the DevTools console
- Expected: null: the emptied untitled note is removed rather than left as "ab".
- Pass/Fail check: Value === null.

### V-0352 | Typing xrad in math does not convert rad after a letter
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:76, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `xrad`.
- Pass/Fail check: `document.activeElement.value` equals `xrad` exactly (read before the final Escape).

### V-0353 | The inline math icon in the menu bar inserts an inline math at the caret
- Conventions: set 3
- Manual-only: no
- Area: Menus / icons
- Source: src/shell/MenuBar.tsx:95-99
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Left-click `[data-command="edit.inlineMath"]` (icon in the centre)
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph "a" + mathInline "x".
- Pass/Fail check: As stated.

### V-0354 | The rm shortcut keeps several typed letters upright
- Conventions: set 2
- Manual-only: no
- Area: Styled placeholder fix
- Source: src/editor/mathlive/styledPlaceholder.ts:16,62-64
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, m, a, b, c one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\mathrm{abc}` (all three letters upright).
- Pass/Fail check: value equals `\mathrm{abc}`.

### V-0355 | The rename collapses inner whitespace runs and trims both ends
- Conventions: set 1
- Manual-only: no
- Area: rename
- Source: src/state/workspace.ts:514
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press F2.
  3. Press Space.
  4. Press the keys x one time.
  5. Press Space three times.
  6. Press the key y.
  7. Press Space.
  8. Press Enter.
  9. Observe the tab title.
- Expected: `x y`.
- Pass/Fail check: exact text.

### V-0356 | The shortcut panel lists 121 rows in 10 groups in a fixed order
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel content
- Source: src/shell/ShortcutPanel.tsx:40-54
- Preconditions: Fresh start; panel open (Ctrl+/).
- Steps:
  1. Observe the number of `.keys-row` elements.
  2. Observe the texts of `.keys h3` in order.
- Expected: 121 rows; groups `모드`, `파일·편집`, `보기`, `구조`, `함수`, `그리스 문자`, `미적분·벡터해석`, `물리 표기`, `관계·연산 기호`, `단위`.
- Pass/Fail check: as stated.

### V-0357 | Search text with leading and trailing spaces is trimmed before matching
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/shell/ShortcutPanel.tsx:86
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys Space, s, q, r, t, Space one at a time
  4. Observe the visible rows, `[...document.querySelectorAll(".keys-row")].map(r => r.textContent)`
- Expected: Same rows as for "sqrt".
- Pass/Fail check: One row 제곱근 sqrt.

### V-0358 | Pasting plain text that contains $x^2$ from outside the app inserts it as literal text without converting it to math
- Conventions: set 3
- Manual-only: no
- Area: Paste / plain text
- Source: src/editor/serialize/clipboard.ts:50-53
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a `paste` ClipboardEvent on the editor with text/plain "see $x^2$ here\n\nline2" only (manually: copy that text in Notepad and press Ctrl+V)
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Two paragraphs "see $x^2$ here" and "line2"; no math nodes.
- Pass/Fail check: JSON has no mathInline and the first paragraph text is exactly "see $x^2$ here".

### V-0359 | The two right-hand icons of the menu bar have tooltips 단축키 일람 (Ctrl+/) and 설정
- Conventions: set 1
- Manual-only: no
- Area: menu bar icons
- Source: src/commands/commands.ts:93,98,127, src/shell/MenuBar.tsx:100-104
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of `.bar-right .icon` elements in DOM order.
- Expected: `단축키 일람 (Ctrl+/)`, `설정` (no shortcut in parentheses).
- Pass/Fail check: exact titles; `data-command` values `view.shortcuts`, `app.settings`.

### V-0360 | Typing grad in an inline math field converts it to \nabla
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:109, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys g, r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla` exactly (read before the final Escape).

### V-0361 | Ctrl+N, Ctrl+T and Ctrl+W keep their browser meaning and are not used by the app
- Conventions: set 2
- Manual-only: yes
- Area: Keyboard shortcuts
- Source: src/commands/keymap.ts, src/editor/keys.ts
- Preconditions: Real Chrome at http://localhost:5173/.
- Steps:
  1. Press Ctrl+N.
  2. Observe whether a new browser window opens.
  3. Close it.
  4. Press Ctrl+T.
  5. Observe a new browser tab.
  6. Close it.
- Expected: The browser handles them; the app does not create a note (the app's new-note key is Alt+N).
- Pass/Fail check: As stated.

### V-0362 | The search query is cleared when the panel is closed and opened again
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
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

### V-0363 | Typing QQ in an inline math field converts it to \mathbb{Q}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys Q, Q one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{Q}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{Q}` exactly (read before the final Escape).

### V-0364 | The unknown-command warning counts every invalid formula: one invalid inline and one invalid block math give 수식 2개에 알 수 없는 명령이 있습니다
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / validation
- Source: src/editor/serialize/validate.ts:10-28
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\foo"}}]},{"type":"mathBlock","attrs":{"latex":"\\baz"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe the text of `.status [data-status="mode"]`
  4. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Mode cell "문장 모드 · 수식 2개에 알 수 없는 명령이 있습니다"; clipboard `$\foo$` blank line `$$\baz$$`.
- Pass/Fail check: Mode cell contains "수식 2개에".

### V-0365 | Ctrl+/ opens the shortcut panel on the right without taking the focus from the editor
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel
- Source: src/shell/ShortcutPanel.tsx:61-62,92-94, src/commands/commands.ts:93
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+/.
  3. Press the key b.
  4. Observe `.keys`, its position relative to `#editor`, and the editor text.
- Expected: `.keys` shown to the right of the editor; editor `ab`.
- Pass/Fail check: `.keys` left edge ≥ editor right edge; text `ab`.

### V-0366 | In inline math, typing less-than then equals produces \le
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\le`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\le` exactly.

### V-0367 | In a multi-line block math, End moves to the end of the last line rather than the current line (documented known limitation)
- Conventions: set 3
- Manual-only: no
- Area: Block math / known limitation
- Source: README.md "Known limitations"
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press the keys =, c one at a time
  5. Press ArrowUp
  6. Press Home
  7. Press End
  8. Press the key Q
  9. Press Escape
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: As documented: Q lands at the end of the last line ("=cQ").
- Pass/Fail check: mathBlock latex ends with `=cQ\end{aligned}`.

### V-0368 | Typing 3rad in math converts rad after the number to an upright unit \mathrm{rad}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:76, src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\mathrm{rad}`.
- Pass/Fail check: `document.activeElement.value` equals `3\mathrm{rad}` exactly (read before the final Escape).

### V-0369 | A corrupt session string starts with a single new empty tab and default settings
- Conventions: set 1
- Manual-only: no
- Area: session restore
- Source: src/state/session.ts:37-41
- Preconditions: `simplelatex:session` = `{not json`; a valid note `n1` stored; reloaded.
- Steps:
  1. Observe the tabs, the zoom cell and page errors.
- Expected: `*제목 없음`; `100%`; no errors; note `n1` still in storage.
- Pass/Fail check: as stated.

### V-0370 | Typing <=> inside math produces \iff
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, =, > one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\iff`.
- Pass/Fail check: field value exactly `\iff`.

### V-0371 | Ctrl+S of a note with math unknown to KaTeX still downloads and shows the warning
- Conventions: set 1
- Manual-only: no
- Area: export .md validation
- Source: src/commands/exportCommands.ts:45-50
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Escape.
  4. Press Escape.
  5. Press Ctrl+S.
  6. Observe the download and the notice.
- Expected: the auto title is `\foo` and `\` is replaced, so the file is `_foo.md`; content `$\foo$\n`; notice `수식 1개에 알 수 없는 명령이 있습니다`.
- Pass/Fail check: file name `_foo.md`; content; notice text.

### V-0372 | In inline math, typing a, slash, b produces the fraction \frac{a}{b}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:35
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, /, b one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\frac{a}{b}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\frac{a}{b}` exactly.

### V-0373 | Changing the operating system between light and dark mode while the app is open with 시스템 따름 switches the app theme live
- Conventions: set 3
- Manual-only: yes
- Area: Settings / theme
- Source: src/styles/theme.css:1-51
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome; OS appearance currently light.
- Steps:
  1. Switch the OS appearance to dark
  2. Look at the app without reloading
- Expected: The app turns dark immediately.
- Pass/Fail check: Body background dark.

### V-0374 | In inline math, typing sqrt then x produces the square root \sqrt{x}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:37
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, q, r, t, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sqrt{x}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sqrt{x}` exactly.

### V-0375 | The backup export includes the in-memory content of a note whose save failed
- Conventions: set 3
- Manual-only: no
- Area: Backup / export
- Source: src/state/workspace.ts:572-575
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }`
  2. Press End
  3. Press the key X
  4. Wait 700 ms
  5. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  6. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  7. Open the downloaded JSON file in a text editor (or capture it via the download)
  8. In the DevTools console run `Storage.prototype.setItem = window.__origSet`
  9. Observe the n2 text in notes
- Expected: n2 text "secondX" (not the stale "second").
- Pass/Fail check: As stated.

### V-0376 | Ctrl+S keeps Hangul characters of the title in the file name
- Conventions: set 2
- Manual-only: no
- Area: Export / Ctrl+S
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

### V-0377 | Copying text that contains \$ doubles the backslash and escapes the dollar
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/toLatex.ts:47-51, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"p\\$q"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `p\\\$q`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `p\\\$q` (byte for byte).

### V-0378 | A second Esc after completing a \command exits the math to the text
- Conventions: set 1
- Manual-only: no
- Area: MathLive latex mode
- Source: src/editor/nodes/mathNodeView.ts:339-345
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h, a one at a time.
  3. Press Escape.
  4. Press Escape.
  5. Observe focus and the `position` cell.
- Expected: focus on `.ProseMirror`; `줄 1, 열 2`; math `\alpha` kept.
- Pass/Fail check: as stated.

### V-0379 | Typing { inside math produces auto-sized braces \left\lbrace\right\rbrace
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key {.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\lbrace\right\rbrace`.
- Pass/Fail check: field value exactly that string.

### V-0380 | Typing csch in an inline math field converts it to \operatorname{csch}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:18, src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, s, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{csch}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{csch}` exactly (read before the final Escape).

### V-0381 | In inline math, typing a, asterisk, b produces a centred multiplication dot
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:134
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, *, b one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `a\cdot b`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `a\cdot b` exactly.

### V-0382 | Ctrl+Z inside a math field after selecting all and deleting restores the last committed value
- Conventions: set 1
- Manual-only: no
- Area: undo inside math
- Source: src/editor/nodes/mathNodeView.ts:443-449
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b, c one at a time.
  3. Wait 300 ms.
  4. Press Ctrl+A.
  5. Press Backspace.
  6. Press Ctrl+Z.
  7. Observe `document.activeElement.value` and focus.
- Expected: value `abc`, still in the math field with the caret at its end.
- Pass/Fail check: value `abc`; activeElement `MATH-FIELD`.

### V-0383 | Undoing the deletion of a non-empty inline math restores it with its content, not as an empty math
- Conventions: set 1
- Manual-only: no
- Area: undo after delete
- Source: src/editor/nodes/mathNodeView.ts:408-419,517-530
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Wait 700 ms.
  3. Press Ctrl+M.
  4. Press the keys x, y one at a time.
  5. Wait 700 ms.
  6. Press Escape.
  7. Wait 700 ms.
  8. Press ArrowLeft (enter the math at its end).
  9. Press Backspace.
  10. Press Backspace.
  11. Wait 700 ms.
  12. Press Backspace (removes the empty math).
  13. Wait 700 ms.
  14. Press Ctrl+Z.
  15. Observe the editor JSON.
- Expected: text `ab` + math `xy`.
- Pass/Fail check: JSON latex `xy`.

### V-0384 | Malformed note entries in a backup should be reported, but they are skipped silently
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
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

### V-0385 | Preserved originals in a backup are restored under :broken keys, and invalid ids are skipped
- Conventions: set 1
- Manual-only: no
- Area: backup import
- Source: src/state/backup.ts:49-52, src/state/workspace.ts:646-652
- Preconditions: Fresh start; backup `{"app":"simplelatex","version":1,"notes":[],"broken":{"zzz":"raw","a:b":"x","ok":5}}`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe localStorage keys.
- Expected: `simplelatex:note:zzz:broken` = `raw`; no key for `a:b` or `ok`; notice `가져올 새 노트가 없습니다`.
- Pass/Fail check: as stated.

### V-0386 | In inline math, typing tr directly after a letter (s, t, r) is not converted to the trace operator
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:5-6,25
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, t, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `str`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `str` exactly.

### V-0387 | Closing the tab of a note whose save failed keeps the note in memory and it is written once storage works again
- Conventions: set 3
- Manual-only: no
- Area: Save failure / close
- Source: src/state/workspace.ts:405-442, src/state/workspace.ts:231-248
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }`
  2. Press End
  3. Press the key X
  4. Wait 700 ms
  5. Left-click `.tab.on .tab-close`
  6. In the DevTools console run `Storage.prototype.setItem = window.__origSet`
  7. Press End
  8. Press the key Z
  9. Wait 700 ms
  10. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
  11. Press Ctrl+O
  12. Observe the `.open-title` texts
- Expected: Stored n2 holds "secondX"; the dialog lists "firstZ" and "secondX".
- Pass/Fail check: Stored n2 doc text "secondX".

### V-0388 | Typing erf in an inline math field converts it to \operatorname{erf}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:59, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, r, f one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{erf}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{erf}` exactly (read before the final Escape).

### V-0389 | Holding Ctrl+S (key repeat) downloads only one file
- Conventions: set 1
- Manual-only: no
- Area: global keymap repeat
- Source: src/commands/keymap.ts:11,66
- Preconditions: Fresh start; `HTMLAnchorElement.prototype.click` wrapped to count calls in `window.__n`.
- Steps:
  1. Press the keys a, b one at a time.
  2. Dispatch on `window` a keydown `{key:'s', code:'KeyS', ctrlKey:true, repeat:false}`.
  3. Dispatch the same with `repeat:true` twice.
  4. Observe `window.__n`.
- Expected: 1.
- Pass/Fail check: `window.__n === 1`.

### V-0390 | In the shortcut panel the Greek row for epsilon shows the glyph that \epsilon actually renders
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / catalog labels
- Source: src/editor/mathlive/shortcutCatalog.ts:67, src/editor/mathlive/shortcutCatalog.ts:96
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys e, p, s, i, l, o, n one at a time
  4. Observe the rows `.keys-row` (label text and kbd text)
- Expected: The epsilon row should show ϵ (U+03F5), the glyph of \epsilon; the varepsilon row should show ε.
- Pass/Fail check: Label of the row whose kbd is "epsilon" equals "ϵ".

### V-0391 | Ctrl+Shift+C pressed in the tab rename box copies the note and keeps the rename box focused
- Conventions: set 2
- Manual-only: no
- Area: Copy all / rename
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

### V-0392 | Typing prop inside math produces \propto
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:65, src/editor/mathlive/shortcutCatalog.ts:142
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\propto`.
- Pass/Fail check: field value exactly `\propto`.

### V-0393 | An empty unedited note that is not open is deleted from storage at startup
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
  7. List localStorage keys.
- Expected: Keys `simplelatex:session`, `simplelatex:note:aaa`, `simplelatex:note:bbb`; no `simplelatex:note:eee`.
- Pass/Fail check: As stated.

### V-0394 | Delete at the end of the paragraph before a block math enters the block at its start
- Conventions: set 2
- Manual-only: no
- Area: Block math / Delete entry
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

### V-0395 | Typing eta inside math produces \eta
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:69
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\eta`.
- Pass/Fail check: field value exactly `\eta`.

### V-0396 | The status bar character count excludes math content
- Conventions: set 1
- Manual-only: no
- Area: status bar
- Source: src/editor/cursorInfo.ts:42-50
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, +, y one at a time.
  4. Press Escape.
  5. Observe the `chars` cell.
- Expected: `2자` (only `ab`).
- Pass/Fail check: chars text `2자`.

### V-0397 | In inline math, typing in directly after a letter (a, i, n) is not converted to \in
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:72-73
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, i, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ain`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ain` exactly.

### V-0398 | Typing with the Korean IME in a math field shows 영문으로 전환하세요 and inserts no Hangul
- Conventions: set 2
- Manual-only: yes
- Area: Inline math / Korean IME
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

### V-0399 | Switching tabs while an empty math field has focus deletes the empty math so it does not remain in the note
- Conventions: set 3
- Manual-only: no
- Area: Tabs / switching with math
- Source: src/editor/nodes/mathNodeView.ts:511-514
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Left-click `.tab[data-note-id="n1"]`
  4. Wait 100 ms
  5. Left-click `.tab[data-note-id="n2"]`
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Note n2 is just text "second".
- Pass/Fail check: JSON has no mathInline.

### V-0400 | Typing tau inside math produces \tau
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:80
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, a, u one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\tau`.
- Pass/Fail check: field value exactly `\tau`.
