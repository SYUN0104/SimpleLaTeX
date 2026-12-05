# Verifier items V-1001 to V-1100

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-1001 | Clicking any status bar cell does not take focus away from the editor
- Conventions: set 3
- Manual-only: no
- Area: Status bar
- Source: src/shell/StatusBar.tsx:19-20
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Left-click `.status [data-status="chars"]`
  3. Press the key c
  4. Observe the editor text
- Expected: "abc".
- Pass/Fail check: As stated.

### V-1002 | Clicking the zoom percentage in the status bar resets to 100% and the editor keeps focus
- Conventions: set 3
- Manual-only: no
- Area: Zoom / status bar
- Source: src/shell/StatusBar.tsx:31-37
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+=
  2. Press Ctrl+=
  3. Left-click `.status [data-status="zoom"]`
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: "100%"; editor (ProseMirror) still focused.
- Pass/Fail check: As stated.

### V-1003 | Typing arcsin inside math produces \arcsin
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\arcsin`.
- Pass/Fail check: field value exactly `\arcsin`.

### V-1004 | Typing a>>b in an inline math field converts it to a\gg b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:66, src/editor/mathlive/shortcutCatalog.ts:143, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, >, >, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\gg b`.
- Pass/Fail check: `document.activeElement.value` equals `a\gg b` exactly (read before the final Escape).

### V-1005 | Pasting content cut inside the app restores inline and block math as math nodes
- Conventions: set 2
- Manual-only: no
- Area: Paste / internal format
- Source: src/editor/serialize/clipboard.ts:50-76
- Preconditions: Browser at http://localhost:5173/ after `localStorage.clear()`, with localStorage key `simplelatex:note:aaa` set to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" world"}]},{"type":"mathBlock","attrs":{"latex":"E=mc^2"}},{"type":"paragraph","content":[{"type":"text","text":"tail"}]}]}}` and `simplelatex:session` set to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`, then the page reloaded; the text selection runs from just after `he` in `hello` to just after `tai` in `tail` (left-click after `he`, then Shift+left-click after `tai`; or run `window.__simplelatex.editor.commands.setTextSelection({from:3,to:20})`).
- Steps:
  1. Press Ctrl+X (automation: dispatch a synthetic `cut` event at `.ProseMirror` and keep its DataTransfer values).
  2. Press Ctrl+V (in automation dispatch a synthetic `paste` event whose DataTransfer carries the cut `application/x-simplelatex+json` and `text/plain` values).
  3. Observe the document JSON.
- Expected: The original document is restored: paragraph `hello ` + `mathInline x^2` + ` world`, `mathBlock E=mc^2`, paragraph `tail`.
- Pass/Fail check: JSON equals the seeded document.

### V-1006 | Reloading the page within 500 ms of typing inside a math field still saves the typed formula
- Conventions: set 3
- Manual-only: no
- Area: Persistence / page hide
- Source: src/state/workspace.ts:264-267, 320-323
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys z, +, 1 one at a time
  3. Press F5
  4. Wait until the editor is visible again
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The note reopens with inline math "z+1".
- Pass/Fail check: mathInline latex "z+1".

### V-1007 | The gear icon opens a popover with three theme choices and two backup items, with the current theme checked
- Conventions: set 1
- Manual-only: no
- Area: settings
- Source: src/shell/SettingsPopover.tsx:94-120
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Observe `.settings`, its `[data-theme-choice]` labels, `[data-backup]` labels, and which item has `.on` / `aria-checked="true"`.
- Expected: themes `시스템 따름`, `어둡게`, `밝게`; backups `모든 노트 내보내기…`, `가져오기…`; `system` checked.
- Pass/Fail check: as stated.

### V-1008 | ArrowLeft from the text position directly after an inline math enters the math with the caret at its end
- Conventions: set 3
- Manual-only: no
- Area: Inline math / navigation
- Source: src/editor/nodes/mathKeymap.ts:128-130
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press ArrowLeft
  4. Observe the text of `.status [data-status="mode"]`
  5. Press the key z
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: After End and one ArrowLeft the caret is between the math and b; the second ArrowLeft enters the math at its end; z is appended: latex "xyz".
- Pass/Fail check: Mode "수식 모드" after the second ArrowLeft; mathInline latex "xyz"; trailing text still "b".

### V-1009 | Typing in the editor while a menu dropdown is open closes the dropdown
- Conventions: set 1
- Manual-only: no
- Area: menu bar
- Source: src/shell/MenuBar.tsx:41-45 (only Esc closes)
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `파일`.
  2. Press the keys a, b one at a time.
  3. Observe `.dd` and the editor text.
- Expected: the dropdown closes once the user types (it otherwise covers the text).
- Pass/Fail check: PASS if `.dd` is gone; FAIL if it stays open while `ab` is typed.

### V-1010 | 모든 노트 내보내기… downloads simplelatex-backup-YYYY-MM-DD.json with all non-empty notes
- Conventions: set 1
- Manual-only: no
- Area: backup export
- Source: src/shell/SettingsPopover.tsx:22-27, src/state/backup.ts:10-22
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Left-click `.icon[data-command="app.settings"]`.
  5. Left-click `[data-backup="export"]`.
  6. Observe the download name and parse its JSON.
- Expected: `simplelatex-backup-<today local date>.json`; `{app:'simplelatex', version:1, exportedAt:<number>, notes:[2 notes], broken:{}}`; the popover is closed.
- Pass/Fail check: as stated.

### V-1011 | Clicking the + button at the end of the tab bar opens a new note tab
- Conventions: set 1
- Manual-only: no
- Area: tabs / new note
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.tab-new`.
  3. Observe the tabs and the focused element.
- Expected: tabs `ab`, `*제목 없음`; the editor is focused (the click does not take focus away).
- Pass/Fail check: tab count 2; activeElement is `.ProseMirror`.

### V-1012 | A session with another version number is ignored
- Conventions: set 1
- Manual-only: no
- Area: session restore
- Source: src/state/session.ts:42
- Preconditions: Session `{"version":2,"openTabIds":["n1"],"activeTabId":"n1","zoom":200}`, valid note `n1`; reloaded.
- Steps:
  1. Observe the tabs and the zoom cell.
- Expected: `*제목 없음`; `100%`.
- Pass/Fail check: as stated.

### V-1013 | Ctrl+O, Ctrl+S and Ctrl+Shift+C work while the Korean IME is in Korean mode (physical key fallback)
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / Korean IME
- Source: src/editor/keys.ts:7-13
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Ctrl+O
  2. Observe whether `.open-dialog` exists
  3. Press Escape
  4. Press Ctrl+S
  5. Observe whether hello.md downloaded
  6. Press Ctrl+Shift+C
  7. Paste into a plain-text editor
- Expected: Dialog opens; file downloads; "hello" copied.
- Pass/Fail check: All three actions happen.

### V-1014 | Backspace at the start of the paragraph after a block math enters the block at its end without deleting anything
- Conventions: set 2
- Manual-only: no
- Area: Block math / Backspace entry
- Source: src/editor/nodes/mathKeymap.ts:128-130
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys x, y one at a time.
  3. Press Escape.
  4. Press Backspace.
  5. Wait 100 ms.
  6. Observe `document.activeElement` and the document JSON.
- Expected: Focus `MATH-FIELD` (block); document unchanged `[mathBlock "xy", paragraph]`.
- Pass/Fail check: activeElement inside `.math-block`; JSON unchanged.

### V-1015 | Clicking an inactive tab switches the editor to that note and focuses the editor
- Conventions: set 3
- Manual-only: no
- Area: Tabs / switching
- Source: src/state/workspace.ts:378-386, src/shell/TabBar.tsx:97-100
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the title of `.tab[data-note-id="n1"]`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  4. Observe `document.activeElement.className`
- Expected: Tabs *first, second, third; document text "first"; editor focused.
- Pass/Fail check: Tab list as stated; JSON text "first"; activeElement class contains ProseMirror.

### V-1016 | A stored note with broken JSON is skipped with the notice 읽을 수 없는 노트 1개를 건너뛰었습니다 and its key is kept
- Conventions: set 1
- Manual-only: no
- Area: corrupt notes
- Source: src/state/workspace.ts:175, src/state/notes.ts:140-161
- Preconditions: `simplelatex:note:bad` = `{broken`; reloaded.
- Steps:
  1. Observe the `mode` cell.
  2. Observe whether `simplelatex:note:bad` still exists.
- Expected: ` · 읽을 수 없는 노트 1개를 건너뛰었습니다` (about 4 s); key kept.
- Pass/Fail check: as stated.

### V-1017 | Ctrl+Z undoes typed text in the text editor
- Conventions: set 1
- Manual-only: no
- Area: undo/redo (text)
- Source: src/editor/Editor.tsx:23 (UndoRedo), src/commands/commands.ts:44-52
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 600 ms.
  3. Press Ctrl+Z.
  4. Observe the editor text.
- Expected: the editor is empty.
- Pass/Fail check: textContent `''`.

### V-1018 | Typing epsilon inside math produces \epsilon
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:67
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, p, s, i, l, o, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\epsilon`.
- Pass/Fail check: field value exactly `\epsilon`.

### V-1019 | Typing cosh in an inline math field converts it to \cosh
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, s, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\cosh`.
- Pass/Fail check: `document.activeElement.value` equals `\cosh` exactly (read before the final Escape).

### V-1020 | In inline math, typing grad produces \nabla
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:109
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys g, r, a, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\nabla`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\nabla` exactly.

### V-1021 | Typing arcsinh inside math produces \operatorname{arcsinh} even though arcsin converts first
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:19
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, i, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcsinh}`.
- Pass/Fail check: field value exactly that string (not `\arcsin h`).

### V-1022 | ArrowDown past the last item of the open-note dialog keeps the last item selected
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:37
- Preconditions: Browser at http://localhost:5173/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Press ArrowDown four times.
  8. Read `.open-item.sel .open-title`.
- Expected: `Gamma`.
- Pass/Fail check: As stated.

### V-1023 | Ctrl+M inside inline math exits the math (toggle) and places the caret after it
- Conventions: set 1
- Manual-only: no
- Area: inline math exit
- Source: src/editor/nodes/mathNodeView.ts:343-345
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+M.
  4. Press the key y.
  5. Observe the editor JSON.
- Expected: math `x` followed by text `y`.
- Pass/Fail check: JSON content `[mathInline x, text y]`.

### V-1024 | The disabled MathLive shortcut >->> does not convert when typed in math (input x>->>), so the characters stay as typed apart from other still-enabled shortcuts
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, >, -, >, > one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `x>\twoheadrightarrow` (only other, still-enabled shortcuts convert).
- Pass/Fail check: `document.activeElement.value` equals `x>\twoheadrightarrow`.

### V-1025 | Typing ket inside math produces |□⟩
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:52
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, e, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left|\placeholder{}\right\rangle`.
- Pass/Fail check: field value exactly that string.

### V-1026 | Left-clicking on a rendered inline math enters it for editing
- Conventions: set 1
- Manual-only: no
- Area: inline math mouse
- Source: src/editor/nodes/mathNodeView.ts:559-561 (stopEvent), MathLive focus
- Preconditions: Fresh start.
- Steps:
  1. Press the keys f, i, r, s, t one at a time.
  2. Press Ctrl+M.
  3. Press the keys q, +, r one at a time.
  4. Press Escape.
  5. Left-click near the right edge inside `#editor .math-inline math-field`.
  6. Wait 200 ms.
  7. Observe focus and the `mode` cell.
- Expected: `MATH-FIELD` focused, `수식 모드`.
- Pass/Fail check: as stated.

### V-1027 | Typing lcm inside math produces \operatorname{lcm}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:57
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, c, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{lcm}`.
- Pass/Fail check: field value exactly `\operatorname{lcm}`.

### V-1028 | Notes with an id containing characters outside letters, digits, _ and - are treated as unreadable
- Conventions: set 3
- Manual-only: no
- Area: Loading / ids
- Source: src/state/notes.ts:101-102, src/state/notes.ts:152-158
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"a","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:bad id` = `{"version":1,"id":"bad id","title":"bad id","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"x"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다".
- Pass/Fail check: Notice matches.

### V-1029 | Copying keeps \unicode{"24} unchanged because the dollar sign is a special character, and warns about it
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:60-72, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\unicode{\"24}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\unicode{"24}$`; the mode cell shows "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".
- Pass/Fail check: Clipboard text === `$\unicode{"24}$` (byte for byte); the mode cell shows "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".

### V-1030 | The open-note dialog does not list empty untitled notes but does list an empty note that was given a title
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog / filtering
- Source: src/state/workspace.ts:445-450, src/state/notes.ts:59
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+N
  2. Press F2
  3. Press the keys N, a, m, e, d one at a time
  4. Press Enter
  5. Press Ctrl+O
  6. Observe the `.open-title` texts
- Expected: One row "Named" (the other empty untitled note is not listed).
- Pass/Fail check: `.open-title` texts === ["Named"].

### V-1031 | The plus button at the end of the tab bar has the tooltip 새 노트 (Alt+N)
- Conventions: set 2
- Manual-only: no
- Area: Tab bar
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Fresh start.
- Steps:
  1. Observe the `title` attribute of `.tab-new`.
- Expected: `새 노트 (Alt+N)`.
- Pass/Fail check: `document.querySelector('.tab-new').title === '새 노트 (Alt+N)'`.

### V-1032 | Typing sin in an inline math field converts it to \sin
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sin`.
- Pass/Fail check: `document.activeElement.value` equals `\sin` exactly (read before the final Escape).

### V-1033 | Typing bf F = m keeps only F bold and m upright italic: \mathbf{F}=m
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / styled placeholder
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, f, F, =, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbf{F}=m`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbf{F}=m` exactly (read before the final Escape).

### V-1034 | The settings popover lists 테마 with three choices, a separator and 백업 with two actions
- Conventions: set 2
- Manual-only: no
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:94-120
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Read the children of `.settings` (class, text, aria-checked).
- Expected: `테마`; `시스템 따름` (aria-checked true, class on); `어둡게`; `밝게`; separator; `백업`; `모든 노트 내보내기…`; `가져오기…`.
- Pass/Fail check: Order and texts exact.

### V-1035 | Typing lambda inside math produces \lambda
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:73
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, a, m, b, d, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\lambda`.
- Pass/Fail check: field value exactly `\lambda`.

### V-1036 | Pressing End right after leaving an inline math placed mid-line moves the caret to the end of the line
- Conventions: set 3
- Manual-only: no
- Area: Text editing / caret after math
- Source: src/editor/nodes/mathNodeView.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abcd"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowRight
  2. Press ArrowRight
  3. Press Ctrl+M
  4. Press the key x
  5. Press Escape
  6. Press End
  7. Observe the text of `.status [data-status="position"]`
- Expected: "줄 1, 열 6".
- Pass/Fail check: As stated.

### V-1037 | Typing prop in an inline math field converts it to \propto
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:142, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, r, o, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\propto`.
- Pass/Fail check: `document.activeElement.value` equals `\propto` exactly (read before the final Escape).

### V-1038 | Typing psi in an inline math field converts it to the Greek letter \psi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:84, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, s, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\psi`.
- Pass/Fail check: `document.activeElement.value` equals `\psi` exactly (read before the final Escape).

### V-1039 | Cmd (Meta) works like Ctrl for the global shortcuts
- Conventions: set 2
- Manual-only: no
- Area: Keyboard shortcuts
- Source: src/commands/keymap.ts, src/editor/keys.ts
- Preconditions: Browser at http://localhost:5173/ with one saved note `bbb`; clipboard permission granted.
- Steps:
  1. Seed or create one saved note.
  2. Press Meta+O.
  3. Count `.open-dialog`.
- Expected: 1.
- Pass/Fail check: As stated.

### V-1040 | While an inline math field is being edited the status bar position shows the column where that math node starts
- Conventions: set 2
- Manual-only: no
- Area: Status bar / position in math
- Source: src/state/workspace.ts:297-308, src/editor/nodes/mathNodeView.ts:142-144
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, d one at a time.
  2. Press Ctrl+M.
  3. Observe `[data-status="position"]` and `[data-status="mode"]`.
- Expected: `줄 1, 열 5` and `수식 모드`.
- Pass/Fail check: position text `줄 1, 열 5`; mode text starts with `수식 모드`.

### V-1041 | Typing sqrt then 2 inside math puts 2 under the root
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:37
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, q, r, t one at a time (about 35 ms apart).
  3. Press the key 2.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sqrt2` (MathLive serializes a single-character radicand without braces; renders the same as `\sqrt{2}`).
- Pass/Fail check: field value `\sqrt2` or `\sqrt{2}`.

### V-1042 | The display-only command \tag inside inline math triggers the unknown-command warning when copying
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / validation
- Source: src/editor/serialize/validate.ts:14-16
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\tag{1}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe the text of `.status [data-status="mode"]`
- Expected: Mode cell "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".
- Pass/Fail check: Mode cell contains "수식 1개에".

### V-1043 | A renamed title no longer follows the note's first line
- Conventions: set 1
- Manual-only: no
- Area: rename
- Source: src/state/workspace.ts:283-289
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press F2.
  3. Press the keys M, y one at a time.
  4. Press Enter.
  5. Press Home.
  6. Press the keys z, z one at a time.
  7. Observe the tab title.
- Expected: `My`.
- Pass/Fail check: exact text.

### V-1044 | Merely hovering another menu label while a menu is open does not switch menus
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/shell/MenuBar.tsx:62-69
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Move the mouse over the menu label "편집" without clicking
  3. Observe which `.menu` has class `open`
- Expected: 파일 stays open (no hover switching in the code). Record whether this feels natural.
- Pass/Fail check: `.menu.open` text starts with "파일".

### V-1045 | The copy icon in the centre of the menu bar copies the whole note as LaTeX just like Ctrl+Shift+C
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / toolbar
- Source: src/commands/commands.ts:126, src/shell/MenuBar.tsx:16-29
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"doc "},{"type":"mathInline","attrs":{"latex":"\\mathbf{F}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the icon `.icon[data-command="edit.copyLatex"]`
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: Clipboard "doc $\mathbf{F}$"; success notice.
- Pass/Fail check: Clipboard === `doc $\mathbf{F}$`.

### V-1046 | Typing NN inside math produces \mathbb{N}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys N, N one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{N}`.
- Pass/Fail check: field value exactly `\mathbb{N}`.

### V-1047 | In inline math, typing x then dag produces the adjoint superscript x^{\dagger}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:56, src/editor/mathlive/shortcutCatalog.ts:128
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, d, a, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `x^{\dagger}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `x^{\dagger}` exactly.

### V-1048 | In inline math, typing Re produces \operatorname{Re}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:58
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys R, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{Re}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{Re}` exactly.

### V-1049 | Cancelling the delete confirmation keeps the note and returns focus to the editor
- Conventions: set 1
- Manual-only: no
- Area: delete note
- Source: src/state/workspace.ts:481-484
- Preconditions: Fresh start; dialogs dismissed automatically.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.delete"]`.
  4. Press the key c.
  5. Observe the tabs and the editor text.
- Expected: tab `abc`; editor `abc`.
- Pass/Fail check: as stated.

### V-1050 | Ctrl+Shift+C copies the whole note as LaTeX and shows 전체를 LaTeX로 복사했습니다
- Conventions: set 2
- Manual-only: no
- Area: Copy all
- Source: src/commands/exportCommands.ts:22-39, src/commands/keymap.ts:41
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the keys a, b, c, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard text and `[data-status="mode"]`.
- Expected: Clipboard `abc $x^2$`; mode `문장 모드 · 전체를 LaTeX로 복사했습니다`.
- Pass/Fail check: both strings match.

### V-1051 | Enter in the dialog switches to the selected note's tab when it is already open
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/state/workspace.ts:464-470
- Preconditions: Fresh start; tabs A and B open, B active (keys: A; Alt+N; B).
- Steps:
  1. Press Ctrl+O.
  2. Press ArrowDown.
  3. Press Enter.
  4. Observe the tabs and the dialog.
- Expected: tabs `*A`, `B` (no duplicate tab); dialog closed.
- Pass/Fail check: two tabs; A active.

### V-1052 | A status bar notice disappears about 2 seconds after it appears
- Conventions: set 1
- Manual-only: no
- Area: status bar / notices
- Source: src/editor/status.ts:38-43
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+C.
  3. Wait 300 ms.
  4. Observe `[data-status="mode"] .notice`.
  5. Wait 2000 ms.
  6. Observe `[data-status="mode"] .notice`.
- Expected: first ` · 전체를 LaTeX로 복사했습니다`, then no `.notice` element.
- Pass/Fail check: `.notice` exists with that text, then `document.querySelector('[data-status="mode"] .notice') === null`.

### V-1053 | A stored statusBarVisible false hides the status bar on load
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
  7. Count `.status`.
- Expected: 0.
- Pass/Fail check: As stated.

### V-1054 | Enter in an empty block math does nothing
- Conventions: set 1
- Manual-only: no
- Area: block math rows
- Source: src/editor/mathlive/align.ts:179-182, src/editor/nodes/mathNodeView.ts:360-364
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press Enter.
  3. Wait 100 ms.
  4. Observe `document.activeElement.value` and the editor JSON.
- Expected: field still empty, no `aligned`; focus in math.
- Pass/Fail check: value `''`; JSON mathBlock latex `''`.

### V-1055 | When many tabs overflow the tab bar, the newly selected tab is scrolled into view
- Conventions: set 3
- Manual-only: no
- Area: Tabs / overflow
- Source: src/shell/TabBar.tsx:78-80, src/styles/app.css:13
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Viewport 700x600.
- Steps:
  1. Press Alt+N
  2. Press Alt+N
  3. Press Alt+N
  4. Press Alt+N
  5. Press Alt+N
  6. Press Alt+N
  7. Press Alt+N
  8. Press Alt+N
  9. Press Alt+N
  10. Press Alt+N
  11. Observe whether `.tab.on` lies fully inside the visible box of `.tabs` (compare getBoundingClientRect of both) and `.tabs.scrollLeft`
- Expected: The active (last created) tab is fully visible; `.tabs` is scrolled (scrollLeft > 0).
- Pass/Fail check: `.tab.on` rect left >= `.tabs` rect left and right <= `.tabs` rect right.

### V-1056 | The auto title is cut to 40 characters
- Conventions: set 2
- Manual-only: no
- Area: Notes / auto title
- Source: src/state/notes.ts:17, src/state/notes.ts:41-47
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `abcdefghij` four times, then `XYZ`.
  2. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Title `abcdefghijabcdefghijabcdefghijabcdefghij` (40 characters, no `XYZ`).
- Pass/Fail check: Title length 40.

### V-1057 | Pasting multi-line plain text creates one paragraph per line
- Conventions: set 1
- Manual-only: no
- Area: paste
- Source: src/editor/serialize/clipboard.ts:50-52 (non-internal paste falls through to ProseMirror default)
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` ClipboardEvent whose clipboardData has `text/plain` = `line1\nline2` (no other types).
  2. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: two paragraphs `line1` and `line2`.
- Pass/Fail check: JSON paragraphs texts `['line1','line2']`.

### V-1058 | A note whose first block is block math gets the math latex as its auto title
- Conventions: set 1
- Manual-only: no
- Area: auto title
- Source: src/state/notes.ts:21-29,36-47
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys E, =, m, c, ^, 2 one at a time.
  3. Press Escape.
  4. Observe `.tab.on .tab-title`.
- Expected: `E=mc^2`.
- Pass/Fail check: exact title.

### V-1059 | Ctrl+S typed in the shortcut panel search box neither downloads a file nor opens the browser save dialog
- Conventions: set 2
- Manual-only: no
- Area: Export / shortcut panel
- Source: src/commands/keymap.ts:59-63
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `x`.
  2. Press Ctrl+/.
  3. Click the search box `.keys input`.
  4. Press Ctrl+S.
  5. Wait 1 s.
  6. Observe downloads and `document.activeElement`.
- Expected: No download; no browser "Save page as" dialog; focus stays in the search box.
- Pass/Fail check: No download event within 1 s; active element is the `.keys input`.

### V-1060 | In inline math, typing inch (a removed unit shortcut) yields \in followed by c, h
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:73,92
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, c, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\in ch`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\in ch` exactly.

### V-1061 | Ctrl+M inserts and exits inline math while the Korean input mode is active
- Conventions: set 2
- Manual-only: yes
- Area: Inline math / Korean input mode
- Source: src/editor/keys.ts:7-13, src/editor/nodes/mathNodeView.ts:343-345, src/editor/nodes/mathKeymap.ts:146-151
- Preconditions: Real desktop Chrome with a Korean IME; fresh start; IME switched to Korean.
- Steps:
  1. Press Ctrl+M.
  2. Observe `document.activeElement`.
  3. Switch the IME to English, press the key x, switch back to Korean.
  4. Press Ctrl+M.
  5. Observe `document.activeElement` and the document.
- Expected: Step 2 focus in a new math field; step 5 focus back in text, math `x` kept.
- Pass/Fail check: as stated.

### V-1062 | The disabled MathLive shortcut inch does not convert when typed in math (input inch), so the characters stay as typed apart from other still-enabled shortcuts
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `\in ch` (only other, still-enabled shortcuts convert).
- Pass/Fail check: `document.activeElement.value` equals `\in ch`.

### V-1063 | Typing ( inside math produces auto-sized parentheses \left(\right)
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key (.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left(\right)`.
- Pass/Fail check: field value exactly that string.

### V-1064 | Typing coth in an inline math field converts it to \coth
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\coth`.
- Pass/Fail check: `document.activeElement.value` equals `\coth` exactly (read before the final Escape).

### V-1065 | Zoom out stops at 50% (7.5px)
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+- twelve times.
  2. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `50%`, `7.5px`.
- Pass/Fail check: Values exactly as stated.

### V-1066 | Typing a-=b in an inline math field converts it to a\equiv b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:139, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, -, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\equiv b`.
- Pass/Fail check: `document.activeElement.value` equals `a\equiv b` exactly (read before the final Escape).

### V-1067 | In inline math, typing lap produces the Laplacian \nabla^{2}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:41, src/editor/mathlive/shortcutCatalog.ts:112
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, a, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\nabla^{2}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\nabla^{2}` exactly.

### V-1068 | Enter in a non-empty block math converts it to an aligned environment with a new empty second line aligned at the first relation operator
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line
- Source: src/editor/nodes/mathNodeView.ts:356-364, src/editor/mathlive/align.ts:180-204, src/editor/serialize/aligned.ts:220-229
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b, +, c one at a time
  3. Press Enter
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Field value `\begin{aligned}a&=b+c\\&\end{aligned}`; caret on the empty second line.
- Pass/Fail check: `document.activeElement.value` equals `\begin{aligned}a&=b+c\\&\end{aligned}` exactly.

### V-1069 | Clicking a row of the shortcut panel does not take focus from the editor
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Type `a`.
  3. Click the fourth `.keys-row`.
  4. Type `b`.
  5. Observe the document JSON.
- Expected: Text `ab`.
- Pass/Fail check: As stated.

### V-1070 | Clicking an item in the open-note dialog opens that note
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:73-85
- Preconditions: Browser at http://localhost:5173/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Click the item `Beta`.
  8. Wait 100 ms.
  9. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: A new active tab `Beta` right of `제목 없음`.
- Pass/Fail check: As stated.

### V-1071 | Copy all ignores a relation operator nested inside braces when choosing the alignment point
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}{a=b}=c&\\\\d&=e\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} {a=b} &=c \\ d &=e \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} {a=b} &=c \\ d &=e \end{aligned}$$` where \n is a line feed.

### V-1072 | Typing a~~b in an inline math field converts it to a\approx b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:139, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, ~, ~, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\approx b`.
- Pass/Fail check: `document.activeElement.value` equals `a\approx b` exactly (read before the final Escape).

### V-1073 | Ctrl+S uses a manually set note title rather than the text of the note for the file name
- Conventions: set 2
- Manual-only: no
- Area: Export / Ctrl+S
- Source: src/commands/commands.ts:70-78, src/state/workspace.ts:495-497
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted. Downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"\\foo"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+S.
  6. Observe the download file name.
- Expected: File name `S.md` (the stored title with titleEdited=true), not `a\foo.md`.
- Pass/Fail check: File name equals `S.md`.

### V-1074 | Esc closes the dialog and the next key types into the editor
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/shell/OpenNoteDialog.tsx:20-25,42
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+O.
  3. Press Escape.
  4. Press the key b.
  5. Observe the dialog and the editor text.
- Expected: dialog gone; `ab`.
- Pass/Fail check: as stated.

### V-1075 | Math holding only an empty square root placeholder (typed sqrt) is kept on Esc and copies as \sqrt{}
- Conventions: set 1
- Manual-only: no
- Area: empty math detection
- Source: src/editor/nodes/mathNodeView.ts:294-303, src/editor/serialize/normalize.ts:124-142
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, q, r, t one at a time.
  3. Press Escape.
  4. Press Ctrl+Shift+C.
  5. Observe the editor JSON and the clipboard text.
- Expected: math node kept with latex `\sqrt{\placeholder{}}`; clipboard `$\sqrt{}$`.
- Pass/Fail check: as stated.

### V-1076 | Typing phi inside math produces \phi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:82
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, h, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\phi`.
- Pass/Fail check: field value exactly `\phi`.

### V-1077 | After Ctrl+A in text the status bar position reports the end of the last paragraph
- Conventions: set 2
- Manual-only: no
- Area: Status bar / selection
- Source: src/editor/cursorInfo.ts:27-36
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d, e one at a time.
  4. Press Ctrl+A.
  5. Observe `[data-status="position"]`.
- Expected: `줄 2, 열 4`.
- Pass/Fail check: position text equals `줄 2, 열 4`.

### V-1078 | Ctrl+Z undoes text typed after a pause of more than 500 ms as a separate step and Ctrl+Y redoes it
- Conventions: set 2
- Manual-only: no
- Area: Undo / text
- Source: src/editor/Editor.tsx:23 (UndoRedo), src/commands/commands.ts:45-52
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 700 ms.
  3. Press the keys d, e, f one at a time.
  4. Press Ctrl+Z.
  5. Observe the paragraph text.
  6. Press Ctrl+Y.
  7. Observe the paragraph text.
- Expected: After Ctrl+Z `abc`; after Ctrl+Y `abcdef`.
- Pass/Fail check: `#editor .ProseMirror p` textContent `abc`, then `abcdef`.

### V-1079 | Backspace on an empty second line deletes the line and puts the caret at the end of the first line
- Conventions: set 1
- Manual-only: no
- Area: block math rows
- Source: src/editor/mathlive/align.ts:206-225, src/editor/nodes/mathNodeView.ts:348-349,385-391
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press Backspace.
  5. Press the key x.
  6. Press Escape.
  7. Observe the mathBlock latex.
- Expected: `a=bx` (row removed, caret at end of row 1, aligned dropped on exit).
- Pass/Fail check: latex `a=bx`.

### V-1080 | Right-clicking a tab shows only the browser context menu and changes nothing in the app
- Conventions: set 3
- Manual-only: no
- Area: Tabs / mouse
- Source: src/shell/TabBar.tsx:73-127
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Right-click `.tab[data-note-id="n1"]`
  2. Press Escape
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs unchanged ("second" still active).
- Pass/Fail check: As stated.

### V-1081 | Copy all removes \placeholder with an optional argument and keeps its body
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / placeholders
- Source: src/editor/serialize/normalize.ts:124-142
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\placeholder[x]{y}+1"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$y+1$`.
- Pass/Fail check: clipboard equals `$y+1$`.

### V-1082 | Clicking an empty area of the tab bar while the search box has focus leaves keyboard focus nowhere
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / focus
- Source: src/shell/TabBar.tsx:73-127, src/shell/ShortcutPanel.tsx:112-115
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Left-click an empty area of `.tabs` to the right of the + button
  4. Observe `document.activeElement.tagName` and `document.activeElement.className`
  5. Press the key a
  6. Observe the editor text
- Expected: Focus should go back to the editor (or stay in the search box), so typing goes somewhere visible.
- Pass/Fail check: activeElement is the editor or the search box.

### V-1083 | Ctrl+S while typing in a math field commits the math first, so both the file content and the auto title include it, and focus stays in the math
- Conventions: set 3
- Manual-only: no
- Area: Export to file / math commit
- Source: src/commands/exportCommands.ts:41-50
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys y, =, 2 one at a time
  3. Press Ctrl+S
  4. Observe the downloaded file name and content
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: File "y=2.md" with content "$y=2$\n"; the math field still has focus.
- Pass/Fail check: File name "y=2.md"; content "$y=2$\n"; activeElement MATH-FIELD.

### V-1084 | Typing tan in an inline math field converts it to \tan
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, a, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tan`.
- Pass/Fail check: `document.activeElement.value` equals `\tan` exactly (read before the final Escape).

### V-1085 | \operatorname{\mathrm{kg}} is output as \mathrm{kg}
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:144-162
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\operatorname{\mathrm{kg}}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\mathrm{kg}$`.
- Pass/Fail check: exact string.

### V-1086 | Ctrl+O while renaming keeps the rename box focused, and opening a note commits the name
- Conventions: set 1
- Manual-only: no
- Area: rename / open dialog
- Source: src/shell/OpenNoteDialog.tsx:20-25
- Preconditions: Fresh start; one other saved but closed note `Z` (keys: Z; Alt+N; then close the `Z` tab with its X).
- Steps:
  1. Press the key A.
  2. Press F2.
  3. Press the keys N, N one at a time.
  4. Press Ctrl+O.
  5. Observe the focused element (`.tab-rename`).
  6. Left-click the `.open-item` titled `Z`.
  7. Observe the tabs.
- Expected: step 5 the rename box is still focused; step 7 tabs `NN`, `*Z`.
- Pass/Fail check: as stated.

### V-1087 | Alt+N while the dialog is open closes it and opens a new note
- Conventions: set 1
- Manual-only: no
- Area: open dialog / global keys
- Source: src/commands/commands.ts:133-137
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+O.
  3. Press Alt+N.
  4. Observe the dialog and the tabs.
- Expected: dialog gone; tabs `a`, `*제목 없음`.
- Pass/Fail check: as stated.

### V-1088 | Pressing Ctrl+M while typing a backslash command completes the command, commits it and exits the inline math
- Conventions: set 3
- Manual-only: no
- Area: Math / LaTeX command mode
- Source: src/editor/nodes/mathNodeView.ts:342-345, src/editor/nodes/mathNodeView.ts:470-475
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press the key \ (Backslash)
  4. Press the keys b, e, t, a one at a time
  5. Press Ctrl+M
  6. Press the key t
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  8. Observe the text of `.status [data-status="mode"]`
- Expected: The math holds "x\beta" and t is typed as text after it; mode 문장 모드.
- Pass/Fail check: Paragraph content `[{"type":"mathInline","attrs":{"latex":"x\\beta"}},{"type":"text","text":"t"}]`.

### V-1089 | F2 while the settings popover is open closes the popover and opens the rename box
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
- Source: src/commands/commands.ts:133-137
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `a`.
  2. Click the gear icon.
  3. Press F2.
  4. Wait 100 ms.
  5. Observe `.settings` and `document.activeElement`.
- Expected: No `.settings`; `input.tab-rename` focused.
- Pass/Fail check: As stated.

### V-1090 | A trailing control space (backslash space) is removed with its backslash on output
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:87-102
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `a\ ` (a, backslash, space), and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$a$`.
- Pass/Fail check: exact string (not `$a\$`, not `$a\ $`).

### V-1091 | An operator produced by a letter shortcut at the end of an accent is moved out so vec F times B gives \vec{F}\times B
- Conventions: set 2
- Manual-only: no
- Area: Accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:53-74
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, t, i, m, e, s, B one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\vec{F}\times B`.
- Pass/Fail check: value equals `\vec{F}\times B`.

### V-1092 | The 편집 menu lists undo, redo, both math inserts and copy-all with shortcuts
- Conventions: set 1
- Manual-only: no
- Area: menu bar
- Source: src/commands/commands.ts:115-118
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `편집`.
  2. Observe the `.dd-item` texts.
- Expected: 실행 취소 Ctrl+Z; 다시 실행 Ctrl+Y; separator; 인라인 수식 넣기 Ctrl+M; 블록 수식 넣기 Ctrl+Shift+M; separator; 전체를 LaTeX로 복사 Ctrl+Shift+C.
- Pass/Fail check: exact order.

### V-1093 | Typing arccos inside math produces \arccos
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, o, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\arccos`.
- Pass/Fail check: field value exactly `\arccos`.

### V-1094 | In dev mode window.__simplelatex exposes the editor and read-only note state
- Conventions: set 1
- Manual-only: no
- Area: dev handle (test contract)
- Source: src/editor/Editor.tsx:28-30, src/state/workspace.ts:655-659
- Preconditions: Fresh start (dev server).
- Steps:
  1. Observe `typeof window.__simplelatex.editor.getJSON`.
  2. Observe `window.__simplelatex.notes.openIds()` and `window.__simplelatex.notes.activeId()`.
  3. Observe `window.__simplelatex.notes.list()`.
- Expected: `function`; `openIds()` is a one-element array whose element equals `activeId()`; `list()` is `[]` (empty notes are excluded).
- Pass/Fail check: the three values as stated.

### V-1095 | Typing vartheta in an inline math field converts it to the Greek letter \vartheta
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:97, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, a, r, t, h, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vartheta`.
- Pass/Fail check: `document.activeElement.value` equals `\vartheta` exactly (read before the final Escape).

### V-1096 | Shift+Backspace right after a shortcut does not trigger the partial restore to the typed letters
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / shortcut Backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:65
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time (about 35 ms apart).
  3. Press Shift+Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: value is not `alph` (the shortcut-Backspace handler ignores Shift).
- Pass/Fail check: field value is not `alph`; record what it is.

### V-1097 | Typing ang inside math produces \angle
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:70
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, n, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\angle`.
- Pass/Fail check: field value exactly `\angle`.

### V-1098 | Ctrl+S in the search box neither exports the note nor opens the browser save dialog
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel / keys
- Source: src/commands/keymap.ts:59-63
- Preconditions: Fresh start; panel open; `HTMLAnchorElement.prototype.click` wrapped to count calls.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press Ctrl+S.
  4. Observe the click count and whether the keydown was default-prevented.
- Expected: no download; default prevented (no Save Page dialog in real Chrome).
- Pass/Fail check: count 0.

### V-1099 | Copying converts \degree directly after a superscript to {}^{\circ} so it does not create a double superscript
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:37-49, src/editor/serialize/normalize.ts:202-208, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x^2\\degree"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$x^2{}^{\circ}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$x^2{}^{\circ}$` (byte for byte).

### V-1100 | Importing a backup whose notes do not fit in localStorage reports how many could not be saved
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:621-634
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file b.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n5","title":"fifth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fifth"}]}]},"updatedAt":1700000000500},{"id":"n6","title":"sixth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"sixth"}]}]},"updatedAt":1700000000600}],"broken":{}}`
  2. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }`
  3. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  4. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  5. In the file chooser select the file b.json and confirm
  6. Click OK
  7. Observe the text of `.status [data-status="mode"] .notice`
  8. Observe the text of `.status [data-status="save"]`
  9. In the DevTools console run `Storage.prototype.setItem = window.__origSet`
- Expected: Notice "노트 2개를 가져왔지만 2개는 저장하지 못했습니다"; status 저장 실패.
- Pass/Fail check: As stated.
