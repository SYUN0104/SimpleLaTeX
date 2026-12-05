# Verifier items V-0901 to V-1000

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0901 | Typing sec inside math produces \sec
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, e, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sec`.
- Pass/Fail check: field value exactly `\sec`.

### V-0902 | Closing the active tab when it is the rightmost selects the tab to its left
- Conventions: set 2
- Manual-only: no
- Area: Tabs / close
- Source: src/state/workspace.ts:417-436
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A1`.
  2. Press Alt+N.
  3. Type `C3`.
  4. Click the ✕ of the active (rightmost) tab.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: One tab `A1`, active.
- Pass/Fail check: As stated.

### V-0903 | Holding Alt+N down creates only one new note
- Conventions: set 2
- Manual-only: no
- Area: Tabs / keymap
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `r`.
  2. Hold Alt+N for about 2 seconds so the key auto-repeats (automation: dispatch three keydown events `{key:"n", code:"KeyN", altKey:true}`, the 2nd and 3rd with `repeat:true`).
  3. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Exactly two tabs: `r` and `제목 없음` (active).
- Pass/Fail check: `.tab` count equals 2.

### V-0904 | Typing in the search box filters rows by name or key text, ignoring case
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel search
- Source: src/shell/ShortcutPanel.tsx:56-59,86-87
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Press the keys S, Q, R, T one at a time (with Shift).
  3. Observe the `.keys-row` texts.
- Expected: only rows whose name or keys contain `sqrt` (e.g. the square-root row); headings of groups with no matching rows are hidden.
- Pass/Fail check: every visible row contains `sqrt` case-insensitively; only the groups with matches have `h3`.

### V-0905 | Typing x_1 in math produces x with subscript 1
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:36, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, _, 1 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `x_1`.
- Pass/Fail check: `document.activeElement.value` equals `x_1` exactly (read before the final Escape).

### V-0906 | Ctrl+/ pressed again closes the shortcut panel
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Press Ctrl+/.
  3. Count `.keys`.
- Expected: 0.
- Pass/Fail check: As stated.

### V-0907 | Ctrl+M pressed inside block math leaves the block to the paragraph after it
- Conventions: set 2
- Manual-only: no
- Area: Block math / exit
- Source: src/editor/nodes/mathNodeView.ts:343-345
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press Ctrl+M.
  4. Press the key y.
  5. Observe the document JSON.
- Expected: `[mathBlock "x", paragraph "y"]` and no inline math created.
- Pass/Fail check: JSON as stated.

### V-0908 | Delete from text right before an inline math enters the math at its start
- Conventions: set 1
- Manual-only: no
- Area: entering math from text
- Source: src/editor/nodes/mathKeymap.ts:121,125-127
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowLeft.
  5. Press ArrowLeft.
  6. Wait 100 ms.
  7. Press Delete.
  8. Press the key z.
  9. Observe the editor JSON.
- Expected: math latex `zx`, focus in math; nothing deleted.
- Pass/Fail check: JSON `[text 'ab', math 'zx']`.

### V-0909 | Typing arcsinh in an inline math field converts it to \operatorname{arcsinh}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:19, src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, s, i, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcsinh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcsinh}` exactly (read before the final Escape).

### V-0910 | Copying turns a placeholder right after ^ into an empty group x^{} so the output stays valid
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:137-139, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x^\\placeholder{}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$x^{}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$x^{}$` (byte for byte).

### V-0911 | Typing sigma inside math produces \sigma
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:79
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, g, m, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sigma`.
- Pass/Fail check: field value exactly `\sigma`.

### V-0912 | ArrowUp from an empty cell of the second line moves the caret to the end of the same cell on the first line
- Conventions: set 2
- Manual-only: no
- Area: Block math / row navigation
- Source: src/editor/mathlive/align.ts:145-167, src/editor/nodes/mathNodeView.ts:373-383
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press ArrowUp.
  5. Press the key Z.
  6. Wait 100 ms.
  7. Observe the math value.
- Expected: `Z` appended to the first line's right cell: value `\begin{aligned}a & =bZ\\  & \end{aligned}` (MathLive spacing).
- Pass/Fail check: the first row's right cell ends with `=bZ` and the second row is empty.

### V-0913 | Deleting a note while editing math in it does not leave the math or the note behind
- Conventions: set 1
- Manual-only: no
- Area: delete note / math
- Source: src/state/workspace.ts:485-492
- Preconditions: Fresh start; dialogs accepted.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press Ctrl+M.
  4. Press the key x.
  5. Left-click `.bar .menu` with text `파일`.
  6. Left-click `.dd-item[data-command="note.delete"]`.
  7. Wait 600 ms.
  8. Observe the tabs, storage and page errors.
- Expected: tabs `*A`; only note A in storage; no errors.
- Pass/Fail check: as stated.

### V-0914 | Ctrl+Z inside a math field while the Korean IME is in Korean mode uses the document undo history
- Conventions: set 3
- Manual-only: yes
- Area: Undo / Korean layout
- Source: src/editor/nodes/mathNodeView.ts:331-338
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME available.
- Steps:
  1. Switch the IME to English
  2. Press Ctrl+M
  3. Press the key x
  4. Wait 700 ms
  5. Press the keys +, 1 one at a time
  6. Wait 300 ms
  7. Switch the IME to Korean (한)
  8. Press Ctrl+Z
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Latex returns to "x" just as in English mode.
- Pass/Fail check: mathInline latex "x".

### V-0915 | Esc in the open-note dialog opened from a math field closes only the dialog and leaves the math focused
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog / math
- Source: src/shell/OpenNoteDialog.tsx:5-7, src/shell/OpenNoteDialog.tsx:20-25
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Wait 700 ms
  3. Press Ctrl+M
  4. Press the key x
  5. Press Ctrl+O
  6. Press Escape
  7. Observe `document.activeElement.tagName`
  8. Observe the text of `.status [data-status="mode"]`
- Expected: Math field still focused; mode 수식 모드.
- Pass/Fail check: activeElement MATH-FIELD; mode "수식 모드".

### V-0916 | Clicking the + button in the tab bar opens a new 제목 없음 tab to the right of the current tab
- Conventions: set 3
- Manual-only: no
- Area: Tabs / new note
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab-new` (the + after the last tab)
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe the `title` attribute of `.tab-new`
- Expected: Tabs first, second, *제목 없음, third; + has tooltip "새 노트 (Alt+N)".
- Pass/Fail check: Tab list as stated; `.tab-new` title === "새 노트 (Alt+N)".

### V-0917 | A backup whose notes are all malformed reports a read failure rather than "no new notes"
- Conventions: set 1
- Manual-only: no
- Area: backup import errors
- Source: src/state/backup.ts:42-47 (skipped count unused), src/state/workspace.ts:602-607
- Preconditions: Fresh start; backup `{"app":"simplelatex","version":1,"notes":[{"id":"x"},{"bad":1}]}`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice.
- Expected: a message that tells the user notes could not be read (e.g. `백업 파일을 읽지 못했습니다` or a skipped count).
- Pass/Fail check: PASS if the user is told about the unreadable notes; FAIL if the notice is `가져올 새 노트가 없습니다`.

### V-0918 | Ctrl+/ opens the shortcut panel without taking focus from the editor
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Wait 100 ms.
  3. Count `.keys`; observe focus.
- Expected: 1; `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0919 | \doubleprime is output as ^{\prime\prime}
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:210-217
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `f\doubleprime`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$f^{\prime\prime}$`.
- Pass/Fail check: exact string.

### V-0920 | A display-only command such as \tag inside block math is accepted without a warning when copying
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / validation
- Source: src/editor/serialize/validate.ts:14-16
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"a\\tag{1}"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe the text of `.status [data-status="mode"]`
  4. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard `$$a\tag{1}$$`; success notice (no warning).
- Pass/Fail check: Mode cell contains "전체를 LaTeX로 복사했습니다".

### V-0921 | Missing, duplicate and non-string ids in the stored session are dropped from the tab list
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
  7. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Exactly two tabs `A`, `B`.
- Pass/Fail check: `.tab` count 2.

### V-0922 | Typing argmax inside math produces an arg max operator with a subscript placeholder and copies without a KaTeX warning
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/serialize/normalize.ts:144-162
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, g, m, a, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}`; clipboard `$\operatorname*{\mathrm{arg~max}}_{}$`; notice is the success notice, not the unknown-command warning.
- Pass/Fail check: field value, clipboard, and `[data-status="mode"] .notice` text ` · 전체를 LaTeX로 복사했습니다`.

### V-0923 | Closing the only tab opens a fresh 제목 없음 note while the closed note stays in storage and in the open-note list
- Conventions: set 2
- Manual-only: no
- Area: Tabs / close
- Source: src/state/workspace.ts:425-431, src/state/workspace.ts:438-442
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A1`.
  2. Wait 700 ms.
  3. Click the ✕ of the only tab.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
  5. Press Ctrl+O.
  6. Observe the `.open-item` titles.
- Expected: One tab `제목 없음` (new id); the dialog lists `A1`.
- Pass/Fail check: Tab title and list as stated; `simplelatex:note:<A1 id>` still exists.

### V-0924 | Typing 5km inside math produces the upright unit km
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / units
- Source: src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 5, k, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `5\operatorname{\mathrm{km}}`; clipboard `$5\mathrm{km}$`.
- Pass/Fail check: field value and clipboard as stated.

### V-0925 | Ctrl+O while renaming keeps the rename box focused, and Escape closes the dialog without cancelling the rename
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
- Source: src/shell/OpenNoteDialog.tsx:19-25
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `a`.
  2. Press F2.
  3. Type `zz`.
  4. Press Ctrl+O.
  5. Wait 100 ms.
  6. Observe `.open-dialog` and `document.activeElement`.
  7. Press Escape.
  8. Observe `.open-dialog`, `document.activeElement` and the rename box value.
- Expected: Dialog opens with focus still in `input.tab-rename`; after Escape the dialog is gone and the box still holds `zz`.
- Pass/Fail check: As stated.

### V-0926 | Two inline math nodes typed back to back stay two nodes and copy as $a$ $b$ with a space
- Conventions: set 1
- Manual-only: no
- Area: adjacent math
- Source: src/editor/serialize/toLatex.ts:40-46
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key a.
  3. Press Escape.
  4. Press Ctrl+M.
  5. Press the key b.
  6. Press Escape.
  7. Press Ctrl+Shift+C.
  8. Observe the clipboard text.
- Expected: `$a$ $b$`.
- Pass/Fail check: exact clipboard text.

### V-0927 | Starting a Korean IME composition inside a math field shows 영문으로 전환하세요 and no Hangul reaches the formula
- Conventions: set 3
- Manual-only: yes
- Area: Math / Korean input guard
- Source: src/editor/mathlive/imeGuard.ts:17-19
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows/macOS with a Korean IME installed and set to Korean (한) mode.
- Steps:
  1. Press Ctrl+M
  2. Press the physical keys G, K (which compose 가 in 두벌식)
  3. Press Escape
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  5. Observe the text of `.status [data-status="mode"]` right after the G key
- Expected: The notice appears when composition starts; the math stays empty and is removed on Esc (or never shows Hangul).
- Pass/Fail check: No mathInline contains Hangul; the notice "영문으로 전환하세요" was visible.

### V-0928 | The current note appears in the list with its latest title even before autosave runs
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/state/workspace.ts:452-461
- Preconditions: Fresh start.
- Steps:
  1. Press the keys q, w one at a time.
  2. Press Ctrl+O immediately (within 500 ms).
  3. Observe `.open-title`.
- Expected: `qw`.
- Pass/Fail check: exact text.

### V-0929 | Zooming in stops at 300%
- Conventions: set 1
- Manual-only: no
- Area: zoom limits
- Source: src/state/zoom.ts:4,11-14
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+= 21 times (21 separate presses).
  2. Observe the `zoom` cell and the editor font-size.
- Expected: `300%`; `45px`.
- Pass/Fail check: as stated.

### V-0930 | Typing det in an inline math field converts it to \det
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:55, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, e, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\det`.
- Pass/Fail check: `document.activeElement.value` equals `\det` exactly (read before the final Escape).

### V-0931 | Starting a Korean IME composition while the settings popover is open closes the popover
- Conventions: set 3
- Manual-only: yes
- Area: Settings / Korean IME
- Source: src/shell/SettingsPopover.tsx:65-69
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Switch the IME to Korean
  3. Press the physical key G
  4. Observe whether `.settings` exists
  5. Observe the editor text
- Expected: Popover closed; record whether the jamo lands in the note.
- Pass/Fail check: `.settings` absent.

### V-0932 | End inside a multi-line block math jumps to the end of the last line instead of the current line
- Conventions: set 1
- Manual-only: no
- Area: block math navigation (known limitation)
- Source: README.md:96 (Known limitations)
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowUp.
  6. Press End.
  7. Press the key z.
  8. Press Escape.
  9. Observe the mathBlock latex.
- Expected: (documented limitation) `z` lands at the end of line 2 (`=cz`).
- Pass/Fail check: latex contains `=cz`.

### V-0933 | Backspace at the start of a non-empty second line does not merge it with the first line
- Conventions: set 1
- Manual-only: no
- Area: block math rows (known limitation)
- Source: README.md:96 (Known limitations), src/editor/mathlive/align.ts:206-225
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowLeft.
  6. Press ArrowLeft.
  7. Press Backspace.
  8. Wait 200 ms.
  9. Observe the mathBlock latex.
- Expected: (documented limitation) still two rows; no merge.
- Pass/Fail check: latex still contains `\\` between rows.

### V-0934 | The block-math icon inserts block math after the current paragraph
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `r`.
  2. Click `.bar-center .icon[data-command="edit.blockMath"]`.
  3. Wait 150 ms.
  4. Observe the document JSON.
- Expected: Paragraph `r`, empty `mathBlock`, empty paragraph.
- Pass/Fail check: As stated.

### V-0935 | Escape in the rename box cancels the rename and keeps the old title
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
- Source: src/shell/TabBar.tsx:56-59
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Type `zzz`.
  4. Press Escape.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
  6. Observe `document.activeElement`.
- Expected: Title `body`; focus on `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0936 | Deleting all text of a note and switching away removes it from storage
- Conventions: set 1
- Manual-only: no
- Area: autosave / empty notes
- Source: src/state/workspace.ts:363-368
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Wait 600 ms.
  5. Press Backspace.
  6. Left-click the first `.tab`.
  7. Observe localStorage keys starting with `simplelatex:note:`.
- Expected: only the note `A`.
- Pass/Fail check: one note key.

### V-0937 | Deleting the only open note leaves a new empty 제목 없음 tab
- Conventions: set 3
- Manual-only: no
- Area: Delete note
- Source: src/state/workspace.ts:425-431, src/state/workspace.ts:492
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"only","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"only"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.delete"]`
  3. Click OK in the confirm dialog
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  5. Observe `Object.keys(localStorage)`
- Expected: One tab *제목 없음; no note keys left.
- Pass/Fail check: Tab list ["*제목 없음"]; only simplelatex:session stored.

### V-0938 | The Home key in a paragraph that contains an inline math node fails to move the caret to the start of the line
- Conventions: set 2
- Manual-only: no
- Area: Text editing / caret movement
- Source: src/editor/nodes/mathNodeView.ts:209-211 (contentEditable=false span with a shadow-DOM math-field), src/editor/nodes/mathKeymap.ts:100-140 (Home not handled)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Press Home.
  7. Observe `JSON.stringify(window.__simplelatex.editor.state.selection.toJSON())`.
- Expected: Caret at the start of the paragraph: `{"type":"text","anchor":1,"head":1}`.
- Pass/Fail check: selection anchor and head equal 1.

### V-0939 | Ctrl+Enter inside block math does nothing
- Conventions: set 1
- Manual-only: no
- Area: block math keys
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key a.
  3. Press Ctrl+Enter.
  4. Press Escape.
  5. Observe the mathBlock latex.
- Expected: `a` (no extra row).
- Pass/Fail check: latex `a`.

### V-0940 | 파일 → 노트 삭제 asks for confirmation quoting the note title
- Conventions: set 2
- Manual-only: no
- Area: Notes / delete
- Source: src/state/workspace.ts:476-484
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `doomed`.
  2. Wait 600 ms.
  3. Click the menu `파일`.
  4. Click `노트 삭제`.
  5. Read the confirm dialog text.
- Expected: Text `"doomed" 노트를 영구 삭제할까요? 되돌릴 수 없습니다.`
- Pass/Fail check: Exact text.

### V-0941 | Importing a backup with version 2 shows 백업 파일을 읽지 못했습니다
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/backup.ts:41
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file v2.json on disk with exactly this content: `{"app":"simplelatex","version":2,"notes":[]}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file v2.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "백업 파일을 읽지 못했습니다".
- Pass/Fail check: As stated.

### V-0942 | Typing therefore in an inline math field converts it to \therefore
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:71, src/editor/mathlive/shortcutCatalog.ts:145, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, h, e, r, e, f, o, r, e one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\therefore`.
- Pass/Fail check: `document.activeElement.value` equals `\therefore` exactly (read before the final Escape).

### V-0943 | Typing ket in math converts to a ket |□⟩
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:52, src/editor/mathlive/shortcutCatalog.ts:124, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys k, e, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left|\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.value` equals `\left|\placeholder{}\right\rangle` exactly (read before the final Escape).

### V-0944 | In inline math, typing x, underscore, 1 produces the subscript x_1
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:36
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, _, 1 one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `x_1`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `x_1` exactly.

### V-0945 | Typing artanh in an inline math field converts it to \operatorname{artanh}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, t, a, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{artanh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{artanh}` exactly (read before the final Escape).

### V-0946 | Typing hat inside math produces \hat with an empty placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:46
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, a, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\hat{\placeholder{}}`.
- Pass/Fail check: field value exactly `\hat{\placeholder{}}`.

### V-0947 | ArrowDown on the last line of the paragraph above a block math enters the block at its start
- Conventions: set 2
- Manual-only: no
- Area: Block math / arrow entry
- Source: src/editor/nodes/mathKeymap.ts:131-132
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key z.
  4. Press Escape.
  5. Left-click inside the text `ab` between `a` and `b`.
  6. Press ArrowDown.
  7. Press the key w.
  8. Wait 100 ms.
  9. Observe the block math value.
- Expected: Value `wz`.
- Pass/Fail check: block value equals `wz`.

### V-0948 | Typing iota in an inline math field converts it to the Greek letter \iota
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:71, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, o, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\iota`.
- Pass/Fail check: `document.activeElement.value` equals `\iota` exactly (read before the final Escape).

### V-0949 | An aligned with only empty cells is treated as empty and omitted from the output
- Conventions: set 1
- Manual-only: no
- Area: normalize / aligned tidy
- Source: src/editor/serialize/aligned.ts:250-258
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}&\end{aligned}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `` (empty).
- Pass/Fail check: clipboard empty.

### V-0950 | Typing arctan in an inline math field converts it to \arctan
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, t, a, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\arctan`.
- Pass/Fail check: `document.activeElement.value` equals `\arctan` exactly (read before the final Escape).

### V-0951 | Typing a>=b in an inline math field converts it to a\ge b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:137, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, >, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\ge b`.
- Pass/Fail check: `document.activeElement.value` equals `a\ge b` exactly (read before the final Escape).

### V-0952 | Backspace right after the shortcut -> returns to a minus sign
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / shortcut Backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:13,83-84
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, > one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `-`.
- Pass/Fail check: field value `-`.

### V-0953 | In inline math, typing greater-than then equals produces \ge
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:137
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ge`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ge` exactly.

### V-0954 | 편집 → 전체를 LaTeX로 복사 copies the whole note and closes the menu
- Conventions: set 2
- Manual-only: no
- Area: Copy all / menu
- Source: src/commands/commands.ts:84-92
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `q`.
  2. Click the menu `편집`.
  3. Click `전체를 LaTeX로 복사`.
  4. Wait 200 ms.
  5. Read the clipboard and observe `.dd`.
- Expected: Clipboard `q`; notice 전체를 LaTeX로 복사했습니다; no dropdown.
- Pass/Fail check: Clipboard equals `q` and `.dd` count 0.

### V-0955 | Typing gcd inside math produces \gcd
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:57
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys g, c, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\gcd`.
- Pass/Fail check: field value exactly `\gcd`.

### V-0956 | Backspace right after the alpha shortcut goes back to the letters alph
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, l, p, h, a one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `alph`.
- Pass/Fail check: `document.activeElement.value` equals `alph` exactly (read before the final Escape).

### V-0957 | Zoom changes only the editor text size, not the tab bar, menu bar or status bar
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Read computed font sizes of `.bar`, `.tab`, `.status` and `#editor`.
  2. Press Ctrl+= three times.
  3. Read them again.
- Expected: Before `12px`, `12px`, `11px`, `15px`; after `12px`, `12px`, `11px`, `19.5px`.
- Pass/Fail check: Values exactly as stated.

### V-0958 | Typing while a menu is open still types into the note and leaves the menu open
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Press the keys z, z.
  3. Observe the document JSON and `.dd`.
- Expected: Text `zz`; menu still open.
- Pass/Fail check: As stated.

### V-0959 | In inline math, typing ft stays as the plain characters f t because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ft`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ft` exactly.

### V-0960 | Typing a character over a selection that contains math replaces the whole selection
- Conventions: set 1
- Manual-only: no
- Area: selection editing
- Source: ProseMirror default
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowRight.
  5. Press the keys Space, c, d one at a time.
  6. Press Ctrl+A.
  7. Press the key Z.
  8. Observe the editor JSON.
- Expected: one paragraph with text `Z` and no math.
- Pass/Fail check: as stated.

### V-0961 | A math whose latex is only \placeholder{} is omitted from the output
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:124-142, src/editor/serialize/toLatex.ts:16-20
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\placeholder{}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `` (empty).
- Pass/Fail check: clipboard empty string.

### V-0962 | Starting a Korean IME composition while the open-note dialog is open closes the dialog
- Conventions: set 3
- Manual-only: yes
- Area: Open-note dialog / Korean IME
- Source: src/shell/OpenNoteDialog.tsx:53
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with the Korean IME in Korean mode.
- Steps:
  1. Press Ctrl+O
  2. Press the physical key G (starts composing ㅎ)
  3. Observe whether `.open-dialog` exists
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Dialog closes as composition starts; whether the jamo lands in the note is to be recorded.
- Pass/Fail check: `.open-dialog` absent.

### V-0963 | Ctrl+Shift+C pressed while the open-note dialog is open closes the dialog and copies the note
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog / shortcuts
- Source: src/commands/commands.ts:133-137
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press Ctrl+Shift+C
  3. Wait 250 ms
  4. Observe whether `.open-dialog` exists
  5. Observe `await navigator.clipboard.readText()`
- Expected: Dialog closed; clipboard "second".
- Pass/Fail check: Clipboard === "second".

### V-0964 | The chosen theme survives a reload
- Conventions: set 2
- Manual-only: no
- Area: Settings / theme
- Source: src/state/session.ts
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click `밝게`.
  3. Press Escape.
  4. Reload the page.
  5. Read `data-theme`.
- Expected: `light`.
- Pass/Fail check: As stated.

### V-0965 | Typing ddot in an inline math field converts it to \ddot{\placeholder{}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:48, src/editor/mathlive/shortcutCatalog.ts:120, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, d, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\ddot{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\ddot{\placeholder{}}` exactly (read before the final Escape).

### V-0966 | Closing the active rightmost tab selects the tab to its left
- Conventions: set 1
- Manual-only: no
- Area: tabs / close
- Source: src/state/workspace.ts:422
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Left-click `.tab.on .tab-close`.
  5. Observe the tabs.
- Expected: `*A`.
- Pass/Fail check: one tab, title `A`, active.

### V-0967 | F2 opens a rename box on the active tab with the whole title selected
- Conventions: set 1
- Manual-only: no
- Area: rename
- Source: src/shell/TabBar.tsx:26-36, src/state/workspace.ts:501-505
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press F2.
  3. Observe `.tab.on .tab-rename`: its value, selectionStart, selectionEnd, selectionDirection, and the focused element.
- Expected: value `abc`; selection 0–3; direction `backward`; the input is focused.
- Pass/Fail check: as stated.

### V-0968 | Backspace in an empty inline math field deletes the math node and returns to the text
- Conventions: set 1
- Manual-only: no
- Area: empty math cleanup
- Source: src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press Backspace.
  4. Observe the editor JSON and focus.
- Expected: only text `ab`; focus on `.ProseMirror`; position `줄 1, 열 3`.
- Pass/Fail check: as stated.

### V-0969 | Esc in a non-empty block math moves the text caret to the start of the paragraph that follows the block
- Conventions: set 3
- Manual-only: no
- Area: Block math / exit
- Source: src/editor/nodes/mathNodeView.ts:486-489
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"pre"}]},{"type":"mathBlock","attrs":{"latex":"a=b"}},{"type":"paragraph","content":[{"type":"text","text":"post"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowDown
  3. Observe the text of `.status [data-status="mode"]`
  4. Press Escape
  5. Press the key T
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: ArrowDown enters the block (수식 모드); after Esc, T is inserted at the start of "post" → "Tpost".
- Pass/Fail check: Third block is paragraph "Tpost"; block latex unchanged "a=b".

### V-0970 | Pressing Enter inside inline math exits the math to the text after it without creating a new paragraph
- Conventions: set 3
- Manual-only: no
- Area: Inline math / exit
- Source: src/editor/nodes/mathNodeView.ts:356-359
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key y
  3. Press Enter
  4. Press the key z
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Still one paragraph: math "y" followed by text "z".
- Pass/Fail check: Document has exactly one paragraph whose content equals `[{"type":"mathInline","attrs":{"latex":"y"}},{"type":"text","text":"z"}]`.

### V-0971 | Each note keeps its own undo history when switching tabs, so Ctrl+Z only undoes edits of the active note
- Conventions: set 3
- Manual-only: no
- Area: Tabs / undo per note
- Source: src/editor/noteSwitch.ts:1-2, src/editor/noteSwitch.ts:111-135
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key X
  2. Wait 700 ms
  3. Left-click `.tab[data-note-id="n1"]`
  4. Press the key Y
  5. Wait 700 ms
  6. Left-click `.tab[data-note-id="n2"]`
  7. Press Ctrl+Z
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  9. Left-click `.tab[data-note-id="n1"]`
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: n2 back to "second"; n1 still "Yfirst".
- Pass/Fail check: First JSON text "second"; second JSON text "Yfirst".

### V-0972 | The auto title skips empty and blank leading lines
- Conventions: set 1
- Manual-only: no
- Area: auto title
- Source: src/state/notes.ts:41-46
- Preconditions: Fresh start.
- Steps:
  1. Press Enter.
  2. Press Space.
  3. Press Space.
  4. Press Enter.
  5. Press the keys x, y one at a time.
  6. Observe `.tab.on .tab-title`.
- Expected: `xy`.
- Pass/Fail check: exact text.

### V-0973 | Alt+N opens a new 제목 없음 tab directly to the right of the current tab, selects it and focuses the editor
- Conventions: set 3
- Manual-only: no
- Area: Tabs / new note
- Source: src/state/workspace.ts:389-399, src/commands/keymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+N
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `document.activeElement.className`
- Expected: Tabs: first, second, *제목 없음, third; the ProseMirror editor has focus.
- Pass/Fail check: Tab list === ["first","second","*제목 없음","third"]; activeElement has class ProseMirror.

### V-0974 | Typing a second letter inside the tilde accent keeps it inside: tilde ab gives \tilde{ab}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:42
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, i, l, d, e, a, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tilde{ab}`.
- Pass/Fail check: `document.activeElement.value` equals `\tilde{ab}` exactly (read before the final Escape).

### V-0975 | In real Chrome F2 renames the active tab
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / browser defaults
- Source: src/commands/keymap.ts:36
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press F2
  2. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: Rename box focused.
- Pass/Fail check: As stated.

### V-0976 | Tab inside a fraction moves from the numerator to the denominator
- Conventions: set 1
- Manual-only: no
- Area: math navigation
- Source: MathLive default keybindings (src/editor/mathlive/setup.ts:17-35 keeps them)
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key /.
  3. Press the key 1.
  4. Press Tab.
  5. Press the key 2.
  6. Observe the math value and the focused element.
- Expected: `\frac12`; `MATH-FIELD` still focused.
- Pass/Fail check: as stated.

### V-0977 | Tab at the end of an inline math leaves the math, and the next typed key goes into the text after it
- Conventions: set 1
- Manual-only: no
- Area: math navigation
- Source: MathLive default Tab behaviour, src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Tab.
  5. Press the key y.
  6. Observe the editor JSON and the focused element.
- Expected: text `a`, math `x`, text `y`; `.ProseMirror` focused (unlike Tab in plain text, nothing is lost).
- Pass/Fail check: as stated.

### V-0978 | Typing grad inside math produces \nabla
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcutCatalog.ts:109
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys g, r, a, d one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla`.
- Pass/Fail check: field value exactly `\nabla`.

### V-0979 | In inline math, typing sh stays as the plain characters s h because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `sh`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `sh` exactly.

### V-0980 | Typing a Korean query with the real IME in the shortcut search box filters the rows live
- Conventions: set 3
- Manual-only: yes
- Area: Shortcut panel / Korean IME
- Source: src/shell/ShortcutPanel.tsx:104-111, src/shell/ShortcutPanel.tsx:56-59
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Type 분수 with the IME
  4. Observe the visible `.keys-row` rows
- Expected: Row 분수 / is shown.
- Pass/Fail check: As stated.

### V-0981 | Typing ln in an inline math field converts it to \ln
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:51, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\ln`.
- Pass/Fail check: `document.activeElement.value` equals `\ln` exactly (read before the final Escape).

### V-0982 | Backspace at the start of the paragraph right after a block math enters the block at its end
- Conventions: set 1
- Manual-only: no
- Area: entering block math from text
- Source: src/editor/nodes/mathKeymap.ts:112-130
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, b one at a time.
  3. Press Escape.
  4. Press Backspace.
  5. Observe focus and the editor JSON.
- Expected: focus in the block's math field; block `ab` intact.
- Pass/Fail check: activeElement `MATH-FIELD`; latex `ab`.

### V-0983 | In inline math, typing tilde produces a tilde accent over a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:50, src/editor/mathlive/shortcutCatalog.ts:122
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, i, l, d, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\tilde{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\tilde{\placeholder{}}` exactly.

### V-0984 | Typing partial inside math produces \partial
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:38, src/editor/mathlive/shortcutCatalog.ts:108
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, a, r, t, i, a, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\partial`.
- Pass/Fail check: field value exactly `\partial`.

### V-0985 | Copying removes empty \placeholder{} boxes from a fraction, leaving \frac{}{2}
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:124-142, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\frac{\\placeholder{}}{2}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\frac{}{2}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\frac{}{2}$` (byte for byte).

### V-0986 | Typing a?=b in math produces a questioned equals \overset{?}{=} instead of MathLive's \questeq
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:82, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, ?, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\overset{?}{=}b`.
- Pass/Fail check: `document.activeElement.value` equals `a\overset{?}{=}b` exactly (read before the final Escape).

### V-0987 | Ctrl+Shift+C shows 복사하지 못했습니다 when the browser refuses to write to the clipboard
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / failure
- Source: src/commands/exportCommands.ts:26-38
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"doc"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `navigator.clipboard.writeText = () => Promise.reject(new Error("denied"))` (or deny clipboard permission for the site)
  2. Left-click inside the editor text to return focus to the editor
  3. Press Ctrl+Shift+C
  4. Wait 250 ms
  5. Observe the text of `.status [data-status="mode"]`
- Expected: Mode cell "문장 모드 · 복사하지 못했습니다".
- Pass/Fail check: Mode cell contains "복사하지 못했습니다".

### V-0988 | Ctrl+Shift+M inside block math does nothing
- Conventions: set 1
- Manual-only: no
- Area: block math keys
- Source: src/editor/nodes/mathNodeView.ts:346-347
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key y.
  3. Press Ctrl+Shift+M.
  4. Observe the editor JSON and focus.
- Expected: exactly one mathBlock; focus still in its math field.
- Pass/Fail check: JSON has one `mathBlock`; activeElement `MATH-FIELD`.

### V-0989 | Delete from the text position directly before an inline math enters the math at its start instead of deleting the math
- Conventions: set 3
- Manual-only: no
- Area: Inline math / navigation
- Source: src/editor/nodes/mathKeymap.ts:125-127
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowRight
  2. Press Delete
  3. Observe the text of `.status [data-status="mode"]`
  4. Press Delete
  5. Press Escape
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The first Delete enters the math at its start; the second deletes x; latex becomes "y".
- Pass/Fail check: Mode "수식 모드" after the first Delete; mathInline latex "y"; text "a" and "b" unchanged.

### V-0990 | On a fresh start the app shows exactly one active tab titled 제목 없음 with the caret in the empty editor
- Conventions: set 1
- Manual-only: no
- Area: startup / workspace
- Source: src/state/workspace.ts:151-177, src/editor/Editor.tsx:20-27, src/editor/noteSwitch.ts:111-135
- Preconditions: localStorage empty; browser not yet on the app.
- Steps:
  1. Load `http://localhost:5173/`.
  2. Wait until `#editor .ProseMirror` exists.
  3. Observe all `.tabs .tab` elements and their `.tab-title` text.
  4. Observe `document.activeElement`.
- Expected: one tab, class `tab on`, title `제목 없음`; the editor has focus.
- Pass/Fail check: `document.querySelectorAll('.tab').length === 1`, `.tab.on .tab-title` text is `제목 없음`, `document.activeElement` is the `.ProseMirror` div.

### V-0991 | Cmd (Meta) works in place of Ctrl for the global shortcuts
- Conventions: set 1
- Manual-only: no
- Area: global keymap
- Source: src/commands/keymap.ts:34
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Meta+O (automation: dispatch keydown `{key:'o', code:'KeyO', metaKey:true}` on `window`).
  3. Observe `.open-dialog`.
- Expected: shown.
- Pass/Fail check: as stated.

### V-0992 | In inline math, typing sum produces a summation with lower and upper limit placeholders
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:101
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, u, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sum_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sum_{\placeholder{}}^{\placeholder{}}` exactly.

### V-0993 | Cancelling the import confirmation leaves storage unchanged
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Fresh start; a valid backup file with one new note id `bbb`.
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Click Cancel in the confirm dialog.
  6. Wait 300 ms.
  7. Read the status bar mode cell `[data-status="mode"]`.
  8. List localStorage keys.
- Expected: Mode `문장 모드` without notice; keys: only `simplelatex:session`.
- Pass/Fail check: As stated.

### V-0994 | Typing arctanh inside math produces \operatorname{arctanh}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, t, a, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arctanh}`.
- Pass/Fail check: field value exactly `\operatorname{arctanh}`.

### V-0995 | A session whose active tab id is not among its open tabs selects the first tab
- Conventions: set 1
- Manual-only: no
- Area: session restore
- Source: src/state/workspace.ts:173
- Preconditions: Storage: notes `n1` (`one`), `n2` (`two`); session `openTabIds:["n1","n2"]`, `activeTabId:"zz"`; reloaded.
- Steps:
  1. Observe the tabs.
- Expected: `*one`, `two`.
- Pass/Fail check: as stated.

### V-0996 | Characters not allowed in file names are replaced by _ in the exported file name
- Conventions: set 1
- Manual-only: no
- Area: export .md
- Source: src/state/notes.ts:61-65
- Preconditions: Fresh start.
- Steps:
  1. Press the keys x, y one at a time.
  2. Press F2.
  3. Press the keys a, /, b, :, c, *, d, ?, ", e, <, f, >, g, |, h, \, i one at a time.
  4. Press Enter.
  5. Press Ctrl+S.
  6. Observe the download file name.
- Expected: `a_b_c_d__e_f_g_h_i.md`.
- Pass/Fail check: exact file name.

### V-0997 | \unicode for a LaTeX special character such as $ is left unchanged and triggers the unknown-command warning
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:67-68
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\unicode{"24}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Wait 150 ms.
  3. Observe the clipboard text and the notice.
- Expected: `$\unicode{"24}$`; notice `수식 1개에 알 수 없는 명령이 있습니다` (KaTeX lacks `\unicode`).
- Pass/Fail check: as stated.

### V-0998 | ArrowDown at the start of an empty line in a multi-line block math moves the caret to the same cell on the line below
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line navigation
- Source: src/editor/mathlive/align.ts:151-167
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&\\\\&=c\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  3. Press ArrowUp
  4. Press ArrowUp
  5. Press ArrowLeft until the caret is at the start of the empty middle line (watch the caret)
  6. Press ArrowDown
  7. Press the key Z
  8. Press Escape
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: From the empty middle line ArrowDown goes to the right cell of the third line; Z is appended there ("=cZ").
- Pass/Fail check: Final mathBlock latex `\begin{aligned}a&=b\\&=cZ\end{aligned}`.

### V-0999 | Letter keys, Backspace and Ctrl+V/Ctrl+Z are blocked from the editor while the dialog is open
- Conventions: set 1
- Manual-only: no
- Area: open dialog / key blocking
- Source: src/shell/OpenNoteDialog.tsx:28-35,43-47
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+O.
  3. Press the keys x, y one at a time.
  4. Press Backspace.
  5. Press Ctrl+Z.
  6. Press Escape.
  7. Observe the editor text.
- Expected: `ab`.
- Pass/Fail check: exact text.

### V-1000 | Clicking the active tab keeps the current note and returns focus to the editor
- Conventions: set 1
- Manual-only: no
- Area: tabs
- Source: src/state/workspace.ts:380-383
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `[data-status="position"]`.
  3. Left-click `.tab.on`.
  4. Press the key c.
  5. Observe the editor text.
- Expected: `abc`.
- Pass/Fail check: exact text.
