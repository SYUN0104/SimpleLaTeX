# Verifier items V-1401 to V-1500

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-1401 | Pasting content copied inside the app restores math nodes as math
- Conventions: set 1
- Manual-only: no
- Area: internal paste
- Source: src/editor/serialize/clipboard.ts:50-76
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press ArrowRight.
  5. Press the keys Space, e, n, d one at a time.
  6. Press Shift+ArrowLeft six times (six separate key presses).
  7. Press Ctrl+X (automation: dispatch a `cut` ClipboardEvent on `#editor .ProseMirror` and keep its `application/x-simplelatex+json` data).
  8. Press Home.
  9. Press Ctrl+V (automation: dispatch a `paste` event whose clipboardData has `application/x-simplelatex+json` = the kept data and `text/plain` = `ignored`).
  10. Press Ctrl+Shift+C.
  11. Observe the clipboard text.
- Expected: ` $x^2$ endab` — the math comes back as math; `ignored` is not inserted.
- Pass/Fail check: exact string.

### V-1402 | When saving failed, the backup contains the current text from memory rather than the stale stored text
- Conventions: set 1
- Manual-only: no
- Area: backup export
- Source: src/state/workspace.ts:572-576
- Preconditions: Fresh start.
- Steps:
  1. Press the keys o, l, d one at a time.
  2. Wait 600 ms.
  3. Run `const s = Storage.prototype.setItem; window.__s = s; Storage.prototype.setItem = function (k, v) { if (k.startsWith('simplelatex:note:')) throw new Error('full'); return s.call(this, k, v); }`.
  4. Press the keys n, e, w one at a time.
  5. Wait 600 ms.
  6. Left-click `.icon[data-command="app.settings"]`.
  7. Left-click `[data-backup="export"]`.
  8. Observe the note text in the file.
- Expected: `oldnew`.
- Pass/Fail check: as stated.

### V-1403 | The open state of the shortcut panel is saved and restored after a reload
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel
- Source: src/state/workspace.ts:551-554
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Press F5
  3. Observe whether `.keys` exists
- Expected: Panel shown.
- Pass/Fail check: As stated.

### V-1404 | The auto title of a multi-line block math uses the exported aligned form and is cut at 40 characters
- Conventions: set 1
- Manual-only: no
- Area: auto title
- Source: src/state/notes.ts:21,36-47, src/editor/serialize/normalize.ts:256-260
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Escape.
  6. Observe `.tab.on .tab-title` and its `title` attribute.
- Expected: `\begin{aligned} a &=b \\ &=c \end{aligned}` cut to its first 40 code points: `\begin{aligned} a &=b \\ &=c \end{aligne`.
- Pass/Fail check: title equals `\begin{aligned} a &=b \\ &=c \end{aligne`.

### V-1405 | A stored note with an updatedAt that is negative or not an integer is skipped as unreadable
- Conventions: set 3
- Manual-only: no
- Area: Loading / broken note
- Source: src/state/notes.ts:110
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n7` = `{"version":1,"id":"n7","title":"n7","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"neg"}]}]},"updatedAt":-5}`; `simplelatex:note:n8` = `{"version":1,"id":"n8","title":"n8","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"frac"}]}]},"updatedAt":1.5}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "읽을 수 없는 노트 2개를 건너뛰었습니다".
- Pass/Fail check: Notice text matches.

### V-1406 | Typing pi in an inline math field converts it to the Greek letter \pi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:77, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\pi`.
- Pass/Fail check: `document.activeElement.value` equals `\pi` exactly (read before the final Escape).

### V-1407 | In inline math, typing prop produces \propto
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:142
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, r, o, p one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\propto`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\propto` exactly.

### V-1408 | Pressing Ctrl+M twice in a row inserts and then deletes an empty inline math leaving the text unchanged
- Conventions: set 2
- Manual-only: no
- Area: Inline math / empty deletion
- Source: src/editor/nodes/mathNodeView.ts:343-345,470-479
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press Ctrl+M.
  4. Observe the document JSON.
- Expected: Paragraph `ab`, no math node; focus `.ProseMirror`.
- Pass/Fail check: JSON has no `mathInline`.

### V-1409 | Ctrl+- zooms out to 90% and the editor font shrinks to 13.5px
- Conventions: set 1
- Manual-only: no
- Area: zoom
- Source: src/state/zoom.ts:16-22, src/commands/keymap.ts:28-29
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+-.
  2. Observe the `zoom` cell and the editor font-size.
- Expected: `90%`; `13.5px`.
- Pass/Fail check: as stated.

### V-1410 | Delete in the text directly before an inline math enters the math at its start instead of deleting it
- Conventions: set 2
- Manual-only: no
- Area: Inline math / Delete entry
- Source: src/editor/nodes/mathKeymap.ts:124-127
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Press Escape.
  5. Press ArrowLeft (enters the math at its end).
  6. Press Escape (exits after the math).
  7. Left-click between the letter `a` and the math (right edge of `a`).
  8. Press Delete.
  9. Press the key w.
  10. Observe the math value.
- Expected: After Delete focus is the `MATH-FIELD`; math value `wxy`.
- Pass/Fail check: math value `wxy`; text `a` still present.

### V-1411 | The tab title follows the first line of the note as it is typed
- Conventions: set 1
- Manual-only: no
- Area: auto title
- Source: src/state/workspace.ts:279-291, src/state/notes.ts:36-47
- Preconditions: Fresh start.
- Steps:
  1. Press the keys H, i one at a time.
  2. Observe `.tab.on .tab-title`.
  3. Press Enter.
  4. Press the keys t, w, o one at a time.
  5. Observe `.tab.on .tab-title`.
- Expected: `Hi` both times.
- Pass/Fail check: exact text.

### V-1412 | Typing upsilon in an inline math field converts it to the Greek letter \upsilon
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:81, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys u, p, s, i, l, o, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\upsilon`.
- Pass/Fail check: `document.activeElement.value` equals `\upsilon` exactly (read before the final Escape).

### V-1413 | Deleting all content of an inline math and pressing Esc removes the math, and Ctrl+Z brings it back with its last non-empty content
- Conventions: set 3
- Manual-only: no
- Area: Undo / emptied field
- Source: src/editor/nodes/mathNodeView.ts:408-415, src/editor/nodes/mathNodeView.ts:470-479
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press Ctrl+A
  4. Press Backspace
  5. Press Escape
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  7. Press Ctrl+Z
  8. Wait 200 ms
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: After Esc the document is text "a" only; after Ctrl+Z the math returns with latex "xy" (not an empty math).
- Pass/Fail check: First JSON: paragraph text "a" only; second JSON: paragraph `[text "a", mathInline "xy"]`.

### V-1414 | Clicking a status bar cell while editing math keeps the focus and caret in the math field
- Conventions: set 1
- Manual-only: no
- Area: status bar / focus
- Source: src/shell/StatusBar.tsx:11-12,19-20
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key z.
  3. Left-click `[data-status="chars"]`.
  4. Press the key 2.
  5. Observe `document.activeElement.tagName` and `document.activeElement.value`.
- Expected: `MATH-FIELD`, value `z2`.
- Pass/Fail check: as stated.

### V-1415 | Typing beta in an inline math field converts it to the Greek letter \beta
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:64, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\beta`.
- Pass/Fail check: `document.activeElement.value` equals `\beta` exactly (read before the final Escape).

### V-1416 | A backup file larger than 20 MB is refused without being read
- Conventions: set 1
- Manual-only: no
- Area: backup import limits
- Source: src/shell/SettingsPopover.tsx:17,83-91
- Preconditions: Fresh start; a 21 MB file (e.g. 21,000,000 spaces) named `big.json`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose `big.json`.
  4. Observe the notice and that the page stays responsive.
- Expected: `백업 파일을 읽지 못했습니다`.
- Pass/Fail check: as stated.

### V-1417 | Typing x/y in math turns x into the numerator of a fraction and y into its denominator
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:35, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, /, y one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\frac{x}{y}`.
- Pass/Fail check: `document.activeElement.value` equals `\frac{x}{y}` exactly (read before the final Escape).

### V-1418 | Choosing 시스템 따름 removes the data-theme attribute
- Conventions: set 2
- Manual-only: no
- Area: Settings / theme
- Source: src/state/workspace.ts:138-142
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `밝게`.
  3. Click `시스템 따름`.
  4. Read `document.documentElement.dataset.theme`.
- Expected: undefined (attribute absent).
- Pass/Fail check: As stated.

### V-1419 | Ctrl+C inside a math field holding an unknown command shows the unknown-command warning
- Conventions: set 2
- Manual-only: no
- Area: Copy inside math / validation
- Source: src/editor/mathlive/setup.ts:29-34, src/editor/serialize/validate.ts:24-28
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Enter.
  4. Press Ctrl+C.
  5. Observe `[data-status="mode"]`.
- Expected: `수식 모드 · 수식 1개에 알 수 없는 명령이 있습니다`.
- Pass/Fail check: notice text present.

### V-1420 | Typing defint inside math produces \int with lower and upper limit placeholders
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcutCatalog.ts:104
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, f, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\int_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.

### V-1421 | Middle-clicking a tab does not close it
- Conventions: set 3
- Manual-only: no
- Area: Tabs / mouse
- Source: src/shell/TabBar.tsx:73-127
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Middle-click `.tab[data-note-id="n1"]`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Three tabs remain (no middle-click handler).
- Pass/Fail check: As stated.

### V-1422 | Switching tabs while typing a \command completes it and saves it in the left note
- Conventions: set 1
- Manual-only: no
- Area: MathLive latex mode / note switch
- Source: src/state/workspace.ts:363-368, src/editor/nodes/mathNodeView.ts:510-514
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Alt+N.
  3. Left-click the first `.tab`.
  4. Press End.
  5. Press Ctrl+M.
  6. Press the keys \, g, a, m, m, a one at a time.
  7. Left-click the second `.tab`.
  8. Left-click the first `.tab`.
  9. Observe the editor JSON.
- Expected: first note has text `ab` + math `\gamma`.
- Pass/Fail check: JSON latex `\gamma`.

### V-1423 | Session tab ids that have no stored note are dropped and duplicates are removed
- Conventions: set 1
- Manual-only: no
- Area: session restore
- Source: src/state/session.ts:43-46, src/state/workspace.ts:164
- Preconditions: Storage: note `n1` (`one`); session `openTabIds:["n1","ghost","n1"]`, `activeTabId:"n1"`; reloaded.
- Steps:
  1. Observe the tabs.
- Expected: one tab `*one`.
- Pass/Fail check: as stated.

### V-1424 | Ctrl+O pressed while the open-note dialog is shown closes it
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/commands/commands.ts:68
- Preconditions: Browser at http://localhost:5173/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Wait 100 ms.
  8. Press Ctrl+O.
  9. Count `.open-dialog`.
- Expected: 0.
- Pass/Fail check: As stated.

### V-1425 | A dollar sign in text is escaped as \$ in the copied LaTeX
- Conventions: set 1
- Manual-only: no
- Area: output escaping
- Source: src/editor/serialize/toLatex.ts:47-51
- Preconditions: Fresh start.
- Steps:
  1. Press the keys c, o, s, t, s, Space, $, 5 one at a time.
  2. Press Ctrl+Shift+C.
  3. Observe the clipboard text.
- Expected: `costs \$5`.
- Pass/Fail check: exact string.

### V-1426 | Esc in the search box first clears the query and a second Esc returns focus to the editor
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/shell/ShortcutPanel.tsx:116-122
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys s, q one at a time
  4. Press Escape
  5. Observe the search box value and `document.activeElement.tagName`
  6. Press Escape
  7. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: Empty value with focus still in INPUT; then the editor has focus.
- Pass/Fail check: As stated.

### V-1427 | Typing bar inside math produces \bar with an empty placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, a, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\bar{\placeholder{}}`.
- Pass/Fail check: field value exactly `\bar{\placeholder{}}`.

### V-1428 | In inline math, typing minus then greater-than produces the arrow \to
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\to`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\to` exactly.

### V-1429 | The 보기 group lists 단축키 일람, 확대, 축소, 원래 크기 and 확대·축소 Ctrl+휠
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel content
- Source: src/shell/ShortcutPanel.tsx:23,48
- Preconditions: Fresh start; panel open.
- Steps:
  1. Observe the rows of `.keys-row[data-group="보기"]`.
- Expected: 단축키 일람 Ctrl+/; 확대 Ctrl++; 축소 Ctrl+-; 원래 크기 Ctrl+0; 확대·축소 Ctrl+휠 (상태 표시줄 has no key and is not listed).
- Pass/Fail check: exact rows.

### V-1430 | The save cell shows 저장 중… right after typing and 자동 저장됨 about 500 ms later
- Conventions: set 1
- Manual-only: no
- Area: autosave / status bar
- Source: src/state/workspace.ts:66,107-111,184-205
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, i one at a time.
  2. Observe `[data-status="save"]` immediately.
  3. Wait 600 ms.
  4. Observe `[data-status="save"]`.
- Expected: `저장 중…` then `자동 저장됨`.
- Pass/Fail check: exact texts in order.

### V-1431 | Typing log inside math produces plain \log without a subscript placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:22
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, o, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\log`.
- Pass/Fail check: field value exactly `\log` (MathLive's default would be `\log_{\placeholder{}}`).

### V-1432 | Ctrl+Y pressed inside an inline math redoes like Ctrl+Shift+Z and keeps focus in the math
- Conventions: set 3
- Manual-only: no
- Area: Undo / inside math
- Source: src/editor/nodes/mathNodeView.ts:334-337
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Wait 700 ms
  4. Press the keys +, 1 one at a time
  5. Wait 300 ms
  6. Press Ctrl+Z
  7. Wait 200 ms
  8. Press Ctrl+Y
  9. Wait 200 ms
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  11. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Latex "x+1"; focus still in the math field.
- Pass/Fail check: mathInline latex "x+1"; activeElement MATH-FIELD.

### V-1433 | Ctrl+Shift+M at the end of a non-empty paragraph inserts block math after that paragraph
- Conventions: set 1
- Manual-only: no
- Area: block math insert
- Source: src/editor/nodes/mathKeymap.ts:56-58
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key y.
  4. Press Escape.
  5. Observe the editor JSON.
- Expected: `[paragraph 'hello', mathBlock 'y', paragraph '']`.
- Pass/Fail check: JSON as stated.

### V-1434 | Deleting a note while its math is being edited removes the note and selects the neighbouring tab
- Conventions: set 2
- Manual-only: no
- Area: Notes / delete
- Source: src/state/workspace.ts:476-493
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `keep`.
  2. Press Alt+N.
  3. Type `gone`.
  4. Press Ctrl+M.
  5. Press the key x.
  6. Click `파일` → `노트 삭제`.
  7. Click OK.
  8. Wait 800 ms.
  9. Observe the `.tab` elements in order (titles, and which has class `on`).
  10. Read `window.__simplelatex.notes.list()` titles and the number of localStorage keys.
- Expected: Tabs `keep` (active); list `["keep"]`; two storage keys (session and keep).
- Pass/Fail check: As stated; nothing named `gonex` is re-saved afterwards.

### V-1435 | Clipboard permission denied by the browser makes Ctrl+Shift+C show 복사하지 못했습니다
- Conventions: set 3
- Manual-only: yes
- Area: Copy / permissions
- Source: src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with clipboard permission for the site set to Block (Site settings).
- Steps:
  1. Press Ctrl+Shift+C
  2. Observe the status bar notice
- Expected: Notice "복사하지 못했습니다" (or the copy succeeds because writeText does not need the permission in a focused page; record which).
- Pass/Fail check: Notice shown or clipboard holds "hello".

### V-1436 | Typing bra inside math produces ⟨□|
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:53
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, r, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\langle\placeholder{}\right|`.
- Pass/Fail check: field value exactly that string.

### V-1437 | Typing Xi inside math produces \Xi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys X, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Xi`.
- Pass/Fail check: field value exactly `\Xi`.

### V-1438 | Copy all drops a trailing line break \\ that would hide the closing dollar
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / trailing tokens
- Source: src/editor/serialize/normalize.ts:239-250
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\\\"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$a$`.
- Pass/Fail check: clipboard equals `$a$`.

### V-1439 | The copy-all icon in the menu bar copies the whole note like Ctrl+Shift+C
- Conventions: set 1
- Manual-only: no
- Area: copy all icon
- Source: src/commands/commands.ts:84-92,126
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.icon[data-command="edit.copyLatex"]`.
  3. Wait 150 ms.
  4. Observe the clipboard text and focus.
- Expected: `ab`; focus remains in the editor.
- Pass/Fail check: clipboard and activeElement `.ProseMirror`.

### V-1440 | Typing dy inside math stays the letters dy because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:91
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `dy`.
- Pass/Fail check: field value exactly `dy`.

### V-1441 | ArrowUp on the first row and ArrowDown on the last row of the open-note dialog keep the selection inside the list
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:37-38
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press ArrowUp
  3. Observe `.open-item.sel` data-note-id
  4. Press ArrowDown
  5. Press ArrowDown
  6. Press ArrowDown
  7. Press ArrowDown
  8. Press ArrowDown
  9. Observe `.open-item.sel` data-note-id
- Expected: First n2 (top row), then n1 (last row).
- Pass/Fail check: Readings "n2" then "n1".

### V-1442 | The auto title counts emoji as one character each when cutting to 40 characters
- Conventions: set 3
- Manual-only: no
- Area: Titles / auto title
- Source: src/state/notes.ts:44
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert 45 copies of the emoji "😀" as text at the caret
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `[...document.querySelector(".tab.on").title].length`
- Expected: Title is exactly 40 emoji; no broken surrogate halves.
- Pass/Fail check: Code point length === 40.

### V-1443 | Shortcuts work on an AZERTY keyboard layout
- Conventions: set 2
- Manual-only: yes
- Area: Keyboard shortcuts
- Source: src/commands/keymap.ts, src/editor/keys.ts
- Preconditions: Real Chrome at http://localhost:5173/ on a machine with an AZERTY layout.
- Steps:
  1. Switch the OS keyboard to French AZERTY.
  2. Press Ctrl+M.
  3. Type `x`.
  4. Press Escape.
  5. Press Ctrl+S.
  6. Press Ctrl+/ (the physical key that produces / with Shift on AZERTY).
- Expected: Inline math is created, the file downloads, and the panel opens or the limitation is documented.
- Pass/Fail check: As stated.

### V-1444 | Typing max in an inline math field converts it to \max
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, a, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\max`.
- Pass/Fail check: `document.activeElement.value` equals `\max` exactly (read before the final Escape).

### V-1445 | Typing liminf inside math produces \liminf as listed in the shortcut panel
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/shortcuts.ts:24
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m, i, n, f one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\liminf` (or `\liminf_{...}`), as the panel row 극한 lists `liminf`.
- Pass/Fail check: PASS if the value starts with `\liminf`; FAIL if it is `\lim_{\inf\to\placeholder{}}`.

### V-1446 | Ctrl+Shift+M with the caret at the start of a non-empty paragraph inserts the block math before that paragraph
- Conventions: set 3
- Manual-only: no
- Area: Block math / insertion
- Source: src/editor/nodes/mathKeymap.ts:59-61
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Home
  3. Press Ctrl+Shift+M
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: mathBlock "" first, then paragraph "abc" (no extra empty paragraph).
- Pass/Fail check: JSON content = [mathBlock latex "", paragraph "abc"].

### V-1447 | Copy all unwraps \error{y} to its content y
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation
- Source: src/editor/serialize/normalize.ts:164-176
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\error{y}"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$y$`.
- Pass/Fail check: clipboard equals that string.

### V-1448 | Clicking outside the settings popover closes it
- Conventions: set 3
- Manual-only: no
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:46-50
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click in the editor area
  3. Observe whether `.settings` exists
- Expected: Closed.
- Pass/Fail check: As stated.

### V-1449 | In inline math, typing hbar produces \hbar
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:57, src/editor/mathlive/shortcutCatalog.ts:129
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, b, a, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\hbar`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\hbar` exactly.

### V-1450 | Text containing Hangul inserted into a math field is rejected and the notice 영문으로 전환하세요 appears
- Conventions: set 2
- Manual-only: no
- Area: Inline math / Korean guard
- Source: src/editor/mathlive/imeGuard.ts:10-24, src/editor/nodes/mathNodeView.ts:23,242
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Insert the committed text `가` into the focused math field (e.g. paste-free text insertion such as Playwright `keyboard.insertText('가')`).
  3. Wait 150 ms.
  4. Observe the math value and `[data-status="mode"]`.
- Expected: Value stays empty; mode `수식 모드 · 영문으로 전환하세요`.
- Pass/Fail check: math value `''`; notice text present.

### V-1451 | Closing the active tab with its X selects the tab to its right
- Conventions: set 1
- Manual-only: no
- Area: tabs / close
- Source: src/state/workspace.ts:418-436
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Press Alt+N.
  5. Press the key C.
  6. Left-click the second `.tab` (title `B`).
  7. Left-click `.tab.on .tab-close`.
  8. Observe the tabs and the editor text.
- Expected: tabs `A`, `*C`; editor `C`.
- Pass/Fail check: as stated.

### V-1452 | On a fresh start with empty storage the tab bar shows exactly one tab titled 제목 없음 and it is the active tab
- Conventions: set 2
- Manual-only: no
- Area: Startup / tab bar
- Source: src/state/workspace.ts:151-177, src/shell/TabBar.tsx:73-126
- Preconditions: Browser at http://localhost:5173/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Reload the page.
  3. Wait 300 ms.
  4. Observe all `.tab` elements and which one has class `on`.
- Expected: Exactly one `.tab`; it has class `tab on`; its `.tab-title` text is `제목 없음`.
- Pass/Fail check: `document.querySelectorAll('.tab').length === 1` and `document.querySelector('.tab.on .tab-title').textContent === '제목 없음'`.

### V-1453 | In real Chrome Ctrl+S never opens the browser Save page as dialog, only the app download
- Conventions: set 2
- Manual-only: yes
- Area: Export / browser
- Source: src/commands/keymap.ts:64
- Preconditions: Real Chrome window at http://localhost:5173/ after `localStorage.clear()` and reload; editor focused.
- Steps:
  1. Type `abc`.
  2. Press Ctrl+S.
  3. Observe the screen and the Chrome downloads bubble.
- Expected: Only `abc.md` appears in downloads; no Save page as dialog.
- Pass/Fail check: No browser dialog visible.

### V-1454 | Ctrl+Z after cancelling an empty block math that split a paragraph restores the single unsplit paragraph
- Conventions: set 3
- Manual-only: no
- Area: Undo / block insert grouping
- Source: src/editor/nodes/mathNodeView.ts:42-46, src/editor/nodes/mathKeymap.ts:71
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c, d, e, f one at a time
  2. Press ArrowLeft
  3. Press ArrowLeft
  4. Press ArrowLeft
  5. Press Ctrl+Shift+M
  6. Press Escape
  7. Press Ctrl+Z
  8. Wait 150 ms
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: One paragraph "abcdef".
- Pass/Fail check: JSON = `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abcdef"}]}]}`.

### V-1455 | Confirming the delete removes the note from storage and closes its tab
- Conventions: set 1
- Manual-only: no
- Area: delete note
- Source: src/state/workspace.ts:485-492
- Preconditions: Fresh start; dialogs accepted automatically.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Wait 600 ms.
  5. Left-click `.bar .menu` with text `파일`.
  6. Left-click `.dd-item[data-command="note.delete"]`.
  7. Observe the tabs, storage keys and the Ctrl+O list.
- Expected: tabs `*A`; no stored note with title `B`; the list does not contain `B`.
- Pass/Fail check: as stated.

### V-1456 | The disabled MathLive shortcut ch does not convert when typed in math (input ch), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ch` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ch`.

### V-1457 | Several new untitled tabs can exist at once and none of their empty notes is written to storage
- Conventions: set 3
- Manual-only: no
- Area: Tabs / empty notes
- Source: src/state/workspace.ts:363-368, src/state/notes.ts:59
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+N
  2. Press Alt+N
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  4. Observe `Object.keys(localStorage)`
- Expected: Three tabs titled 제목 없음 (last active); only simplelatex:session is stored.
- Pass/Fail check: Tab list ["제목 없음","제목 없음","*제목 없음"]; localStorage keys === ["simplelatex:session"].

### V-1458 | Clicking an inactive tab shows that note's content and focuses the editor
- Conventions: set 1
- Manual-only: no
- Area: tabs / switch
- Source: src/state/workspace.ts:371-386
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Left-click the first `.tab`.
  5. Observe the editor text, `.tab.on` and the focused element.
- Expected: editor text `A`; first tab `.on`; `.ProseMirror` focused.
- Pass/Fail check: as stated.

### V-1459 | Ctrl+Z in a brand-new tab does not undo anything from the previous tab
- Conventions: set 2
- Manual-only: no
- Area: Tabs / undo
- Source: src/editor/noteSwitch.ts:121-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A`.
  2. Press Alt+N.
  3. Press Ctrl+Z.
  4. Press Ctrl+Z.
  5. Observe the document JSON.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Current document stays one empty paragraph; tabs `A`, `제목 없음` (active).
- Pass/Fail check: First tab title remains `A`.

### V-1460 | In real Chrome a Korean title produces a download saved with the Korean file name
- Conventions: set 2
- Manual-only: yes
- Area: Export / browser
- Source: src/commands/exportCommands.ts:53-62
- Preconditions: Real Chrome at http://localhost:5173/ after `localStorage.clear()` and reload; Korean IME available.
- Steps:
  1. Switch the IME to Korean.
  2. Type 한글노트.
  3. Switch the IME to English.
  4. Press Ctrl+S.
  5. Open the downloads list (Ctrl+J).
- Expected: The downloaded file is named `한글노트.md`.
- Pass/Fail check: File name shown in Chrome downloads equals `한글노트.md`.

### V-1461 | Copying keeps a \bm{F} formula as is and KaTeX accepts it without a warning
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/validate.ts:10-21, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\bm{F}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\bm{F}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\bm{F}$` (byte for byte).

### V-1462 | Block math is horizontally centered in the editor
- Conventions: set 1
- Manual-only: no
- Area: block math styling
- Source: src/styles/app.css:96-97
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Escape.
  4. Observe `getComputedStyle(document.querySelector('.math-block')).textAlign` and the bounding boxes of `.math-block` and its `math-field`.
- Expected: `center`; the math-field's horizontal center is within a few px of the `.math-block` center.
- Pass/Fail check: textAlign `center`; |centerX(field) − centerX(block)| < 3 px.

### V-1463 | Typing mu inside math produces \mu
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:74
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, u one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mu`.
- Pass/Fail check: field value exactly `\mu`.

### V-1464 | Copy all inserts a space when joining cells would glue a control word to a following letter
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}\\alpha&x=1\\\\y&=2\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} \alpha x &=1 \\ y &=2 \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} \alpha x &=1 \\ y &=2 \end{aligned}$$` where \n is a line feed.

### V-1465 | Typing approx inside math produces \approx
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:63
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, p, p, r, o, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\approx`.
- Pass/Fail check: field value exactly `\approx`.

### V-1466 | Opening the app in two browser tabs lets the later save of one tab overwrite the other tab's edits
- Conventions: set 2
- Manual-only: no
- Area: Persistence / multi-tab
- Source: src/state/workspace.ts:250-261, README.md (Known limitations)
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `first`.
  2. Wait 700 ms.
  3. Open a second browser tab at http://localhost:5173/.
  4. In browser tab 1, click the end of the text and type `X`.
  5. Wait 700 ms.
  6. In browser tab 2, click the end of the text and type `Y`.
  7. Wait 700 ms.
  8. Reload browser tab 1.
  9. Observe the document JSON.
- Expected: Documented limitation: the note contains `firstY`; the `X` from tab 1 is lost.
- Pass/Fail check: Paragraph text after reload.

### V-1467 | Typing cos in an inline math field converts it to \cos
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\cos`.
- Pass/Fail check: `document.activeElement.value` equals `\cos` exactly (read before the final Escape).

### V-1468 | Typing braket in math, which the shortcut panel lists, should produce a single bra-ket ⟨□|□⟩
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:53-54, src/editor/mathlive/shortcutCatalog.ts:126, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, r, a, k, e, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.value` equals `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle` exactly (read before the final Escape).

### V-1469 | Esc on a just-inserted empty inline math deletes it and leaves the caret where it was
- Conventions: set 1
- Manual-only: no
- Area: empty math cleanup
- Source: src/editor/nodes/mathNodeView.ts:470-479,517-530
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press Escape.
  4. Observe the editor JSON and `position` cell.
- Expected: only text `ab`; `줄 1, 열 3`.
- Pass/Fail check: no mathInline in JSON; position text.

### V-1470 | Importing over the open note while its math is being edited replaces it cleanly
- Conventions: set 1
- Manual-only: no
- Area: backup import / math
- Source: src/state/workspace.ts:615-621
- Preconditions: Note `n1` active with a math being edited (Ctrl+M, x); a backup with a newer `n1` text `new`; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Wait 700 ms.
  5. Observe the editor text and the stored note.
- Expected: editor `new`; storage `new` (the old content does not overwrite it later).
- Pass/Fail check: as stated.

### V-1471 | Typing perp in an inline math field converts it to \perp
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:68, src/editor/mathlive/shortcutCatalog.ts:144, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, e, r, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\perp`.
- Pass/Fail check: `document.activeElement.value` equals `\perp` exactly (read before the final Escape).

### V-1472 | Opening the dialog from math and pressing Esc returns to the same math field
- Conventions: set 1
- Manual-only: no
- Area: open dialog / math
- Source: src/shell/OpenNoteDialog.tsx:10-11,20-25
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+O.
  4. Press Escape.
  5. Press the key y.
  6. Observe the dialog, the focused element and the math value.
- Expected: dialog gone; `MATH-FIELD` focused; math `xy` (Esc did not exit the math).
- Pass/Fail check: as stated.

### V-1473 | Typing gamma in an inline math field converts it to the Greek letter \gamma
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:65, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys g, a, m, m, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\gamma`.
- Pass/Fail check: `document.activeElement.value` equals `\gamma` exactly (read before the final Escape).

### V-1474 | ArrowDown on the last line of block math exits to the paragraph after it
- Conventions: set 1
- Manual-only: no
- Area: block math navigation
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowDown.
  6. Observe focus and `position`.
- Expected: focus in text, `줄 2, 열 1`.
- Pass/Fail check: as stated.

### V-1475 | Broken originals in a backup with an invalid id such as a:b are not restored into storage
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/backup.ts:50-52, src/state/notes.ts:101-102
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file br.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[],"broken":{"a:b":"X","n7":"RAW7"}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file br.json and confirm
  5. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: Key simplelatex:note:n7:broken = "RAW7" exists; no key containing "a:b".
- Pass/Fail check: As stated.

### V-1476 | Clicking elsewhere in the editor while an empty inline math has focus deletes the empty math node
- Conventions: set 3
- Manual-only: no
- Area: Inline math / empty math cleanup
- Source: src/editor/nodes/mathNodeView.ts:393-406
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+M
  3. Left-click once on the empty editor area below the first line (e.g. at the vertical middle of `#editor`)
  4. Wait 100 ms
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The empty math is removed; the document is text "abc" only.
- Pass/Fail check: Document JSON = `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]}]}`.

### V-1477 | The backup export leaves out empty untitled notes
- Conventions: set 3
- Manual-only: no
- Area: Backup / export
- Source: src/state/workspace.ts:576
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+N
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  4. Open the downloaded JSON file in a text editor (or capture it via the download)
  5. Observe notes[].id
- Expected: Only n2, n1.
- Pass/Fail check: notes length 2.

### V-1478 | Deleting every character of an inline math and pressing Backspace once more removes the math node
- Conventions: set 1
- Manual-only: no
- Area: empty math cleanup
- Source: src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, y one at a time.
  3. Press Backspace.
  4. Press Backspace.
  5. Observe the editor JSON (math still present with latex `xy`).
  6. Press Backspace.
  7. Observe the editor JSON and focus.
- Expected: after step 4 the node still holds `xy` (empty values are not committed); after step 6 no mathInline, focus in text.
- Pass/Fail check: JSON at both observation points.

### V-1479 | Typing arcoth inside math produces \operatorname{arcoth}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:20
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, o, t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcoth}`.
- Pass/Fail check: field value exactly that string.

### V-1480 | A math field left with an empty superscript keeps x^{} and copies as $x^{}$
- Conventions: set 2
- Manual-only: no
- Area: Inline math / placeholders
- Source: src/editor/serialize/normalize.ts:124-142
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, ^ one at a time.
  3. Press Escape.
  4. Press Ctrl+Shift+C.
  5. Wait 200 ms.
  6. Observe the document JSON and clipboard.
- Expected: Document latex `x^{}`; clipboard `$x^{}$`.
- Pass/Fail check: values as stated.

### V-1481 | Switching to another window while an empty math has focus does not delete the empty math
- Conventions: set 2
- Manual-only: yes
- Area: Inline math / window focus
- Source: src/editor/nodes/mathNodeView.ts:401-405
- Preconditions: Real desktop Chrome; fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press Alt+Tab to switch to another application.
  3. Wait 1 s.
  4. Press Alt+Tab to return to Chrome.
  5. Press the key x.
  6. Observe the math value.
- Expected: The math still exists and receives `x`.
- Pass/Fail check: math value `x`.

### V-1482 | In inline math, typing dim produces \dim
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:27, src/editor/mathlive/shortcutCatalog.ts:56
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, i, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\dim`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\dim` exactly.

### V-1483 | Copy all inserts a space when a \unicode replacement letter would merge with a preceding control word
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / name boundaries
- Source: src/editor/serialize/normalize.ts:79-85
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\pi\\unicode{\"61}"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$\pi a$` (not `\pia`).
- Pass/Fail check: clipboard equals `$\pi a$`.

### V-1484 | Closing an empty, never-renamed note tab removes it from storage
- Conventions: set 1
- Manual-only: no
- Area: tabs / close / storage
- Source: src/state/workspace.ts:405-415, src/state/notes.ts:59
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Wait 600 ms.
  5. Press Backspace.
  6. Wait 600 ms.
  7. Left-click `.tab.on .tab-close`.
  8. Observe localStorage keys starting `simplelatex:note:` and the Ctrl+O list.
- Expected: only the note `A` remains in storage and in the list.
- Pass/Fail check: one note key.

### V-1485 | Pasting an internal slice with an unknown node type falls back to plain text
- Conventions: set 1
- Manual-only: no
- Area: internal paste robustness
- Source: src/editor/serialize/clipboard.ts:56,73-75
- Preconditions: Fresh start.
- Steps:
  1. Dispatch a `paste` event with `application/x-simplelatex+json` = `{"content":[{"type":"heading","content":[{"type":"text","text":"H"}]}]}` and `text/plain` = `plain`.
  2. Observe the editor JSON.
- Expected: `plain` inserted, no exception.
- Pass/Fail check: JSON text `plain`; no page error.

### V-1486 | ArrowLeft at the start of the first line of a multi-line block math exits before the block, creating a paragraph when needed
- Conventions: set 1
- Manual-only: no
- Area: block math navigation
- Source: src/editor/mathlive/align.ts:131-143, src/editor/nodes/mathNodeView.ts:490-495
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowUp.
  6. Press ArrowLeft four times (four separate key presses).
  7. Observe the editor JSON and focus.
- Expected: an empty paragraph is inserted before the block; caret in it.
- Pass/Fail check: JSON starts with an empty `paragraph` followed by the `mathBlock`; activeElement `.ProseMirror`; position `줄 1, 열 1`.

### V-1487 | The shortcut search box has the placeholder sqrt and the accessible name 단축키 검색
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read `placeholder` and `aria-label` of `.keys input`.
- Expected: `sqrt` and `단축키 검색`.
- Pass/Fail check: As stated.

### V-1488 | Typing tanh in an inline math field converts it to \tanh
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, a, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tanh`.
- Pass/Fail check: `document.activeElement.value` equals `\tanh` exactly (read before the final Escape).

### V-1489 | Copying bold vector math typed with bf F produces $\mathbf{F}$ in the clipboard
- Conventions: set 3
- Manual-only: no
- Area: Copy / bold
- Source: src/editor/mathlive/styledPlaceholder.ts:14-17, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys v, Space one at a time
  2. Press Ctrl+M
  3. Press the keys b, f, F one at a time
  4. Press Escape
  5. Press Ctrl+Shift+C
  6. Wait 250 ms
  7. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard text "v $\mathbf{F}$".
- Pass/Fail check: Clipboard equals `v $\mathbf{F}$`.

### V-1490 | Typing :. inside math produces \therefore
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:71, src/editor/mathlive/shortcutCatalog.ts:145
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys :, . one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\therefore`.
- Pass/Fail check: field value exactly `\therefore`.

### V-1491 | Clicking the text while a backslash command is being typed completes the command instead of losing it
- Conventions: set 2
- Manual-only: no
- Area: Inline math / LaTeX command entry
- Source: src/editor/nodes/mathNodeView.ts:393-400,505-508
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, x, t one at a time.
  2. Press Ctrl+M.
  3. Press the keys \, d, e, l, t, a one at a time.
  4. Left-click the paragraph text near its left edge.
  5. Wait 200 ms.
  6. Observe the document JSON.
- Expected: Paragraph `txt` + math `\delta`.
- Pass/Fail check: `mathInline` latex `\delta` present.

### V-1492 | Reloading while a backslash command is half typed in a math field completes the command and saves it
- Conventions: set 3
- Manual-only: no
- Area: Autosave / flush
- Source: src/state/workspace.ts:318-322
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys \, a, l, p, h, a one at a time
  3. Immediately press F5 (reload) without pressing Enter or Space
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: A mathInline with latex "\alpha" is stored (not the raw text "\alpha" in a latex-mode box and not empty).
- Pass/Fail check: mathInline latex === "\alpha".

### V-1493 | Typing limsup inside math produces \limsup as listed in the shortcut panel
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/shortcuts.ts:23
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m, s, u, p one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\limsup`.
- Pass/Fail check: PASS if the value starts with `\limsup`; FAIL if it is `\lim_{\sup\to\placeholder{}}`.

### V-1494 | In inline math, typing NN produces the blackboard-bold naturals \mathbb{N}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys N, N one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\mathbb{N}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\mathbb{N}` exactly.

### V-1495 | Copy all turns \unicode{"41} and \unicode"42 into the characters A and B
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / unicode
- Source: src/editor/serialize/normalize.ts:59-72,178-200
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\unicode{\"41}\\unicode\"42"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$AB$`.
- Pass/Fail check: clipboard equals `$AB$`.

### V-1496 | A placeholder holding a letter right after a control word gets a separating space: \alpha\placeholder{b} becomes \alpha b
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:79-85
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\alpha\placeholder{b}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\alpha b$` (not `$\alphab$`).
- Pass/Fail check: exact string.

### V-1497 | The status bar column counts an emoji as one character (code points, not UTF-16 units)
- Conventions: set 1
- Manual-only: no
- Area: status bar
- Source: src/editor/cursorInfo.ts:9-21,42-50
- Preconditions: Fresh start.
- Steps:
  1. Insert the text `a😀b` at the caret (Playwright `keyboard.type('a😀b')` or OS emoji picker).
  2. Observe the `position` and `chars` cells.
- Expected: `줄 1, 열 4` and `3자`.
- Pass/Fail check: exact texts.

### V-1498 | Zoom shortcuts work while a math field has focus and keep the math focused
- Conventions: set 3
- Manual-only: no
- Area: Zoom / math
- Source: src/commands/keymap.ts:53-68
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press Ctrl+=
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: "110%"; MATH-FIELD with value "x" (no "=" typed into the math).
- Pass/Fail check: As stated.

### V-1499 | Copy all converts \capitalDifferentialD to \mathrm{D}
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation
- Source: src/editor/serialize/normalize.ts:8
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\capitalDifferentialD"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$\mathrm{D}$`.
- Pass/Fail check: clipboard equals that string.

### V-1500 | After rm N, further letters inside math stay upright: \mathrm{Ns}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / styled placeholders
- Source: src/editor/mathlive/styledPlaceholder.ts:63-65
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, m one at a time (about 35 ms apart).
  3. Press the key N.
  4. Press the key s.
  5. Wait 200 ms.
  6. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathrm{Ns}`.
- Pass/Fail check: field value exactly that string.
