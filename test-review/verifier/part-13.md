# Verifier items V-1201 to V-1300

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-1201 | Two browser tabs of the app open at the same time overwrite each other's saves
- Conventions: set 1
- Manual-only: yes
- Area: multi-instance
- Source: README.md:98 (Known limitations), src/state/workspace.ts:311-341 (no storage event handling)
- Preconditions: Real Chrome; Fresh start in tab 1.
- Steps:
  1. In tab 1, press the keys o, n, e one at a time.
  2. Open http://localhost:5173/ in a second browser tab (tab 2).
  3. In tab 2, left-click the end of the text in the editor.
  4. Press the keys t, w, o one at a time.
  5. Wait 1 s.
  6. Left-click browser tab 1.
  7. Left-click the end of the text in the editor.
  8. Press the key X.
  9. Wait 1 s.
  10. Reload tab 2.
  11. Observe the note text in tab 2.
- Expected: no edit is lost silently: either both edits survive or the user is warned. (As coded, the last writer wins: tab 2 shows `oneX` and `two` is gone without a warning.)
- Pass/Fail check: FAIL if tab 2 shows `oneX` without `two` and no warning was shown.

### V-1202 | Pasting multi-line plain text creates one paragraph per line and keeps dollar-delimited text as literal text
- Conventions: set 2
- Manual-only: no
- Area: Paste / plain text
- Source: src/editor/serialize/clipboard.ts:50-52 (no internal MIME → default paste)
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Paste clipboard text `line1\nline2 $x$` (only `text/plain`), e.g. by writing it to the clipboard and pressing Ctrl+V, or by dispatching a synthetic paste event.
  3. Observe the document JSON.
- Expected: Two paragraphs: `aline1` and `line2 $x$`; no math node is created.
- Pass/Fail check: `getJSON().content` has 2 paragraphs with those texts and no `mathInline`.

### V-1203 | Ctrl+S on an empty note downloads 제목 없음.md containing a single line feed
- Conventions: set 2
- Manual-only: no
- Area: Export / Ctrl+S
- Source: src/commands/exportCommands.ts:45-50, src/state/notes.ts:61-65
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed; in automation read the file name from the anchor `download` attribute (hook `HTMLAnchorElement.prototype.click`) because headless Chrome reports non-ASCII names as `download`.
- Steps:
  1. Press Ctrl+S.
  2. Observe the download file name and content.
- Expected: File name `제목 없음.md`; content is exactly one line feed.
- Pass/Fail check: Anchor `download` attribute equals `제목 없음.md`; file content equals `\n`.

### V-1204 | Typing min in an inline math field converts it to \min
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\min`.
- Pass/Fail check: `document.activeElement.value` equals `\min` exactly (read before the final Escape).

### V-1205 | Copy all keeps \unicode for a surrogate code point and warns about an unknown command
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / unicode
- Source: src/editor/serialize/normalize.ts:61-64
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\unicode{\"D800}"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard and `[data-status="mode"]`.
- Expected: Clipboard `$\unicode{"D800}$`; warning notice with 1개.
- Pass/Fail check: both match; no exception in the console.

### V-1206 | In inline math, typing an opening bracket produces an auto-sized bracket pair
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys [ one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\left\lbrack\right\rbrack`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\left\lbrack\right\rbrack` exactly.

### V-1207 | Alt+N while renaming commits the name and opens a new note
- Conventions: set 1
- Manual-only: no
- Area: rename / global keys
- Source: src/commands/keymap.ts:35, src/shell/TabBar.tsx:61-65
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press F2.
  3. Press the keys N, N one at a time.
  4. Press Alt+N.
  5. Observe the tabs.
- Expected: `NN`, `*제목 없음`.
- Pass/Fail check: as stated.

### V-1208 | Typing bmat in math converts to a 2x2 bracketed matrix with four placeholders
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:14, src/editor/mathlive/shortcutCatalog.ts:44, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, m, a, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}`.
- Pass/Fail check: `document.activeElement.value` equals `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}` exactly (read before the final Escape).

### V-1209 | In real Chrome Ctrl+S downloads the note as .md and does not open Chrome's Save page as dialog
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / browser defaults
- Source: src/commands/keymap.ts:40, src/commands/keymap.ts:64
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"hello","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press Ctrl+S
  2. Observe the Chrome download bubble and whether a Save page dialog opened
- Expected: hello.md is downloaded; no Save page dialog.
- Pass/Fail check: As stated.

### V-1210 | Copy all doubles a backslash in text that would otherwise escape a following dollar sign
- Conventions: set 2
- Manual-only: no
- Area: Copy all / escaping
- Source: src/editor/serialize/toLatex.ts:47-51
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the keys a, \, $, b one at a time.
  2. Press Ctrl+Shift+C.
  3. Wait 200 ms.
  4. Observe the clipboard text.
- Expected: `a\\\$b` (the user's backslash doubled, then the escaped dollar).
- Pass/Fail check: clipboard equals the 6-character string a, \, \, \, $, b.

### V-1211 | Typing arctanh in an inline math field converts it to \operatorname{arctanh}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, t, a, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arctanh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arctanh}` exactly (read before the final Escape).

### V-1212 | Typing dx inside math stays the letters dx because the built-in differential shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:91
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `dx`.
- Pass/Fail check: field value exactly `dx`.

### V-1213 | Alt+N while the settings popover is open closes it and creates a new note
- Conventions: set 1
- Manual-only: no
- Area: settings / global keys
- Source: src/commands/commands.ts:133-137
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Left-click `.icon[data-command="app.settings"]`.
  3. Press Alt+N.
  4. Observe `.settings` and the tabs.
- Expected: popover gone; tabs `a`, `*제목 없음`.
- Pass/Fail check: as stated.

### V-1214 | Without a session, stored notes are not opened and a new empty tab is shown
- Conventions: set 1
- Manual-only: no
- Area: session restore
- Source: src/state/workspace.ts:158,172
- Preconditions: Storage holds only `simplelatex:note:n1` (valid note titled `kept`); no session key; reloaded.
- Steps:
  1. Observe the tabs.
  2. Press Ctrl+O.
  3. Observe the list.
- Expected: tabs `*제목 없음`; list contains `kept`.
- Pass/Fail check: as stated.

### V-1215 | An unknown stored theme value falls back to 시스템 따름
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
  7. Read `document.documentElement.dataset.theme` and the stored session theme.
- Expected: No `data-theme` attribute; session theme `system`.
- Pass/Fail check: As stated.

### V-1216 | Copying converts MathLive's \exponentialE to the standard \mathrm{e}
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\exponentialE^{x}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\mathrm{e}^{x}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\mathrm{e}^{x}$` (byte for byte).

### V-1217 | Undo right after leaving a newly typed inline math removes the whole math in one step and redo restores it
- Conventions: set 2
- Manual-only: no
- Area: Undo / inline math
- Source: src/editor/nodes/mathNodeView.ts:35-46,318-322; src/editor/nodes/mathKeymap.ts:33-36
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Wait 700 ms.
  3. Press Ctrl+M.
  4. Press the keys x, y, z one at a time.
  5. Press Escape.
  6. Press Ctrl+Z.
  7. Observe the document JSON.
  8. Press Ctrl+Y.
  9. Observe the document JSON and `document.activeElement`.
- Expected: After Ctrl+Z paragraph `ab` only (no empty math left behind); after Ctrl+Y math `xyz` is back; focus `.ProseMirror`.
- Pass/Fail check: JSON after undo has no `mathInline`; after redo `mathInline` latex `xyz`.

### V-1218 | Alt+Shift+N does not create a new note
- Conventions: set 2
- Manual-only: no
- Area: Tabs / keymap
- Source: src/commands/keymap.ts:35
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `x`.
  2. Press Alt+Shift+N.
  3. Wait 100 ms.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Still one tab `x`.
- Pass/Fail check: `.tab` count equals 1.

### V-1219 | Ctrl+O while the settings popover is open closes it and opens the open-note dialog
- Conventions: set 1
- Manual-only: no
- Area: open dialog / settings
- Source: src/state/workspace.ts:452-461
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Press Ctrl+O.
  3. Observe `.settings` and `.open-dialog`.
- Expected: the settings popover closes and the open-note dialog opens.
- Pass/Fail check: `.settings` absent and `.open-dialog` present.

### V-1220 | No uncaught errors appear in the console during a typical session
- Conventions: set 1
- Manual-only: no
- Area: robustness
- Source: whole app
- Preconditions: Fresh start; console errors collected.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the keys s, q, r, t, x one at a time.
  4. Press Escape.
  5. Press Enter.
  6. Press Ctrl+Shift+M.
  7. Press the keys a, =, b one at a time.
  8. Press Enter.
  9. Press the keys =, c one at a time.
  10. Press Escape.
  11. Press Alt+N.
  12. Left-click the first `.tab`.
  13. Press Ctrl+Shift+C.
  14. Press Ctrl+Z three times.
  15. Observe collected page errors.
- Expected: none.
- Pass/Fail check: zero errors.

### V-1221 | Ctrl+0 resets the zoom to 100% after zooming in
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+=
  3. Press Ctrl+=
  4. Press Ctrl+0
  5. Observe the text of `.status [data-status="zoom"]`
  6. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "100%"; font size 15px.
- Pass/Fail check: Zoom cell text === "100%" and fontSize === "15px".

### V-1222 | Pressing Ctrl+/ while the search box has focus closes the panel and returns focus to the editor
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/shell/ShortcutPanel.tsx:78-84
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press Ctrl+/
  4. Observe whether `.keys` exists
  5. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: Panel closed; editor focused.
- Pass/Fail check: As stated.

### V-1223 | The Korean input notice in the status bar disappears about 2 seconds after it appears
- Conventions: set 3
- Manual-only: no
- Area: Status bar / notices
- Source: src/editor/status.ts:39-43
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Insert the text "가" into the focused math field (automation: `page.keyboard.insertText("가")`)
  3. Observe the text of `.status [data-status="mode"]`
  4. Wait 2300 ms
  5. Observe the text of `.status [data-status="mode"]`
- Expected: First reading contains the notice; after 2.3 s it reads just "수식 모드".
- Pass/Fail check: Second reading of the mode cell is exactly "수식 모드".

### V-1224 | Clicking the gear again closes the settings popover
- Conventions: set 1
- Manual-only: no
- Area: settings
- Source: src/shell/SettingsPopover.tsx:46-50, src/commands/commands.ts:98
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `.icon[data-command="app.settings"]`.
  3. Observe `.settings`.
- Expected: absent.
- Pass/Fail check: as stated.

### V-1225 | Backspace in an empty block math that was created from the only paragraph leaves a single empty paragraph
- Conventions: set 2
- Manual-only: no
- Area: Block math / deletion
- Source: src/editor/nodes/mathNodeView.ts:48-55,350-355
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press Backspace.
  4. Press Backspace.
  5. Wait 150 ms.
  6. Observe the document JSON, the selection JSON and `document.activeElement`.
- Expected: `{"type":"doc","content":[{"type":"paragraph"}]}`; selection anchor 1; focus `.ProseMirror`.
- Pass/Fail check: JSON and selection as stated.

### V-1226 | Typing curl inside math produces \nabla\times
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:40
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, u, r, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\nabla\times`.
- Pass/Fail check: field value exactly that string.

### V-1227 | Typing e^x inside math produces e^{x}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:36
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, ^, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `e^{x}`.
- Pass/Fail check: field value `e^{x}`.

### V-1228 | Copy all drops a row-gap option such as [2pt] that follows an aligned line break
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\[2pt]&=c\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} a &=b \\ &=c \end{aligned}$$` where \n is a line feed.

### V-1229 | The disabled MathLive shortcut ii does not convert when typed in math (input ii), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ii` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ii`.

### V-1230 | A search with no match shows 찾는 단축키가 없습니다 and hides all group headings
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/shell/ShortcutPanel.tsx:125-144
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys q, q, q, q one at a time
  4. Observe `.keys-empty` text and the number of `.keys h3`
- Expected: "찾는 단축키가 없습니다"; 0 headings.
- Pass/Fail check: As stated.

### V-1231 | In inline math, typing times produces \times
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:134
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, i, m, e, s one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\times`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\times` exactly.

### V-1232 | In inline math, typing dot produces a dot accent over a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:47, src/editor/mathlive/shortcutCatalog.ts:119
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, o, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\dot{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\dot{\placeholder{}}` exactly.

### V-1233 | Clicking into the editor while renaming commits the typed name
- Conventions: set 1
- Manual-only: no
- Area: rename
- Source: src/shell/TabBar.tsx:61-65
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press F2.
  3. Press the keys N, N one at a time.
  4. Left-click inside `#editor .ProseMirror` after the text.
  5. Observe the tab title.
- Expected: `NN`.
- Pass/Fail check: exact text.

### V-1234 | Typing para in an inline math field converts it to \parallel
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:69, src/editor/mathlive/shortcutCatalog.ts:144, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, a, r, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\parallel`.
- Pass/Fail check: `document.activeElement.value` equals `\parallel` exactly (read before the final Escape).

### V-1235 | Importing a newer copy of the note being renamed cancels the rename and shows the imported title
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:612-614
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). A backup file whose single note has the current note's id, title `imported`, text `imp`, updatedAt 9000000000000 (prepare it after step 2 using `window.__simplelatex.notes.activeId()`).
- Steps:
  1. Type `abc`.
  2. Wait 600 ms.
  3. Press F2.
  4. Type `zz`.
  5. Click the gear icon.
  6. Click `가져오기…`.
  7. In the file chooser select the file.
  8. Click OK.
  9. Wait 500 ms.
  10. Count `.tab-rename`.
  11. Observe the `.tab` elements in order (titles, and which has class `on`).
  12. Observe the document JSON and focus.
- Expected: No rename box; tab `imported`; document `imp`; focus `.ProseMirror`.
- Pass/Fail check: As stated.

### V-1236 | A backslash at the end of text right before inline math is doubled so it does not escape the opening $
- Conventions: set 1
- Manual-only: no
- Area: output escaping
- Source: src/editor/serialize/toLatex.ts:47-51
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, \ one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Observe the clipboard text.
- Expected: `a\\$x$` (two backslashes, then `$x$`).
- Pass/Fail check: exact string.

### V-1237 | Typing alpha inside math produces \alpha
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:63
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\alpha`.
- Pass/Fail check: field value exactly `\alpha`.

### V-1238 | Backspace after an ordinary letter typed right after a shortcut deletes only that letter
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / Backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:40-43,74-77
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, k, m, x one at a time.
  3. Press Backspace.
  4. Wait 100 ms.
  5. Observe the math field value.
- Expected: `3\operatorname{\mathrm{km}}` (only `x` removed; the unit is untouched).
- Pass/Fail check: value equals `3\operatorname{\mathrm{km}}`.

### V-1239 | Typing argmin in an inline math field converts it to \operatorname*{\mathrm{arg~min}}_{\placeholder{}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, g, m, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname*{\mathrm{arg~min}}_{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname*{\mathrm{arg~min}}_{\placeholder{}}` exactly (read before the final Escape).

### V-1240 | Esc in the search box clears the query first and a second Esc returns focus to the editor
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel search
- Source: src/shell/ShortcutPanel.tsx:116-122
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press the key a (in the editor).
  2. Left-click `.keys input`.
  3. Press the keys s, q one at a time.
  4. Press Escape.
  5. Observe the input value and the focused element.
  6. Press Escape.
  7. Press the key b.
  8. Observe the focused element and editor text.
- Expected: step 5 value `` and input focused; step 8 editor focused, text `ab`.
- Pass/Fail check: as stated.

### V-1241 | Typing inf in an inline math field converts it to \inf
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:24, src/editor/mathlive/shortcutCatalog.ts:54, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n, f one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\inf`.
- Pass/Fail check: `document.activeElement.value` equals `\inf` exactly (read before the final Escape).

### V-1242 | F2 opens an inline rename box on the active tab with the whole title selected, and Enter saves the new title and returns focus to the editor
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/state/workspace.ts:501-528, src/shell/TabBar.tsx:26-60, src/commands/keymap.ts:36
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Observe `document.activeElement.className`, `.value`, `.selectionStart`, `.selectionEnd`
  3. Press the keys R, e, n, a, m, e, d one at a time
  4. Press Enter
  5. Wait 200 ms
  6. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  7. Observe `document.activeElement.className`
  8. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
- Expected: Rename box `input.tab-rename` focused with "second" fully selected; after Enter the tab reads "Renamed", the editor has focus, and the stored note has title "Renamed" and titleEdited true.
- Pass/Fail check: Tab list ["first","*Renamed","third"]; stored JSON has `"title":"Renamed","titleEdited":true`.

### V-1243 | Ctrl+Shift+C on an empty note copies an empty string and still shows the success notice
- Conventions: set 2
- Manual-only: no
- Area: Copy all / empty document
- Source: src/commands/exportCommands.ts:22-39
- Preconditions: Fresh start; clipboard permission granted; write the text `old` to the clipboard first.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Wait 200 ms.
  3. Observe the clipboard and `[data-status="mode"]`.
- Expected: Clipboard `` (empty); notice `전체를 LaTeX로 복사했습니다`.
- Pass/Fail check: clipboard empty string; notice present.

### V-1244 | Ctrl+C inside a block math field copies as $$...$$
- Conventions: set 1
- Manual-only: no
- Area: math field copy
- Source: src/editor/mathlive/setup.ts:29-34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys c, =, d one at a time.
  3. Press Ctrl+A.
  4. Press Ctrl+C (synthetic composed `copy` event on the keyboard sink in automation).
  5. Observe text/plain.
- Expected: `$$c=d$$`.
- Pass/Fail check: exact string.

### V-1245 | In inline math, typing question mark then equals produces \overset{?}{=} instead of MathLive's \questeq
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:82
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys ?, = one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\overset{?}{=}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\overset{?}{=}` exactly.

### V-1246 | ArrowDown from the start of an empty first-line cell moves the caret to the same cell of the second line
- Conventions: set 2
- Manual-only: no
- Area: Block math / row navigation
- Source: src/editor/mathlive/align.ts:145-167
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys x, +, 1 one at a time (no relation: the left cell of line 1 stays empty).
  3. Press Enter.
  4. Press the keys =, 2 one at a time.
  5. Press ArrowUp (moves to line 1).
  6. Press Home (start of line 1).
  7. Press ArrowDown.
  8. Press the key Q.
  9. Wait 100 ms.
  10. Observe the math value.
- Expected: `Q` lands on line 2 (not on line 1 and the caret did not stay put).
- Pass/Fail check: second row of the value contains `Q`; first row unchanged `x+1`.

### V-1247 | Undo history is kept per note across tab switches
- Conventions: set 1
- Manual-only: no
- Area: per-note history
- Source: src/editor/noteSwitch.ts:1-2,111-135
- Preconditions: Fresh start.
- Steps:
  1. Press the keys o, n, e one at a time.
  2. Wait 600 ms.
  3. Press Alt+N.
  4. Press the keys t, w, o one at a time.
  5. Wait 600 ms.
  6. Left-click the first `.tab`.
  7. Press Ctrl+Z.
  8. Observe the editor text.
  9. Left-click the second `.tab`.
  10. Observe the editor text.
  11. Left-click the first `.tab`.
  12. Press Ctrl+Y.
  13. Observe the editor text.
- Expected: first note empty after undo; second note still `two`; first note `one` after redo.
- Pass/Fail check: texts `''`, `two`, `one`.

### V-1248 | Typing xi in an inline math field converts it to the Greek letter \xi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:76, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\xi`.
- Pass/Fail check: `document.activeElement.value` equals `\xi` exactly (read before the final Escape).

### V-1249 | Copying omits empty and whitespace-only paragraphs and separates the remaining paragraphs with one blank line
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/toLatex.ts:57-89, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"one"}]},{"type":"paragraph","content":[{"type":"text","text":"   "}]},{"type":"paragraph"},{"type":"paragraph","content":[{"type":"text","text":"two"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `one\n\ntwo`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `one\n\ntwo` (byte for byte; \n stands for a newline character).

### V-1250 | Typing erf inside math produces \operatorname{erf}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:59
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, r, f one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{erf}`.
- Pass/Fail check: field value exactly that string.

### V-1251 | Copy all treats \overset{def}{=} as a relation and aligns the row before it
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\c&\\overset{def}{=}d\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} a &=b \\ c &\overset{def}{=}d \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} a &=b \\ c &\overset{def}{=}d \end{aligned}$$` where \n is a line feed.

### V-1252 | Zooming out stops at 50%
- Conventions: set 1
- Manual-only: no
- Area: zoom limits
- Source: src/state/zoom.ts:3
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+- 6 times.
  2. Observe the `zoom` cell.
- Expected: `50%`.
- Pass/Fail check: exact text.

### V-1253 | Clicking outside the open-note dialog closes it
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:49-51
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Left-click in the editor area at the bottom of the window (outside `.open-dialog`)
  3. Observe whether `.open-dialog` exists
- Expected: Dialog closed.
- Pass/Fail check: `.open-dialog` absent.

### V-1254 | Inserting a Hangul character into math is blocked and the status bar shows 영문으로 전환하세요
- Conventions: set 1
- Manual-only: no
- Area: IME guard
- Source: src/editor/mathlive/imeGuard.ts:3,10-16, src/editor/nodes/mathNodeView.ts:23,242
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Insert the text `가` at the caret without composition (Playwright `page.keyboard.insertText('가')`).
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` and `[data-status="mode"]`.
- Expected: value stays `x`; mode cell `수식 모드 · 영문으로 전환하세요`.
- Pass/Fail check: as stated.

### V-1255 | Typing theta inside math produces \theta
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:70
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\theta`.
- Pass/Fail check: field value exactly `\theta`.

### V-1256 | Ctrl+O while renaming opens the open-note dialog without ending the rename, and Esc closes only the dialog
- Conventions: set 3
- Manual-only: no
- Area: Rename / dialog interaction
- Source: src/shell/OpenNoteDialog.tsx:20-25
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys N, n one at a time
  3. Press Ctrl+O
  4. Observe `document.activeElement.className`
  5. Press Escape
  6. Observe `document.activeElement.className`
  7. Press the key X
  8. Press Enter
  9. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Rename box keeps focus throughout; title becomes "NnX"; dialog closed.
- Pass/Fail check: Both focus observations "tab-rename"; tab list ["first","*NnX"].

### V-1257 | Typing infty inside math produces \infty
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcutCatalog.ts:113
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, f, t, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\infty`.
- Pass/Fail check: field value exactly `\infty`.

### V-1258 | Alt+N works when the Korean IME turns the key into a Hangul jamo because the physical key code is used
- Conventions: set 2
- Manual-only: no
- Area: Tabs / keymap
- Source: src/editor/keys.ts, src/commands/keymap.ts:35
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Dispatch on `document.activeElement` a keydown `{key:"ㅜ", code:"KeyN", altKey:true, bubbles:true, cancelable:true}` (what Alt+N sends with the Korean IME on).
  2. Wait 100 ms.
  3. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Two tabs; the new `제목 없음` tab is active.
- Pass/Fail check: `.tab` count equals 2.

### V-1259 | Shift+Alt+N and Ctrl+Alt+O do not trigger the new-note or open-note commands
- Conventions: set 1
- Manual-only: no
- Area: global keymap
- Source: src/commands/keymap.ts:35-38
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Shift+Alt+N.
  3. Press Ctrl+Alt+O.
  4. Observe the tab count and `.open-dialog`.
- Expected: one tab; no dialog.
- Pass/Fail check: as stated.

### V-1260 | Pressing Esc while composing Korean in the shortcut search box finishes the composition without clearing the query
- Conventions: set 3
- Manual-only: yes
- Area: Shortcut panel / Korean IME
- Source: src/shell/ShortcutPanel.tsx:116-122
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Type the physical keys Q, J, S (composing 분)
  4. Press Escape
  5. Observe the search box value
- Expected: The composed text (e.g. "분") remains; the query is not cleared by that Esc.
- Pass/Fail check: Value non-empty.

### V-1261 | Typing x^2+y inside math keeps only 2 in the superscript and puts +y on the baseline
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:36 (MathLive smart superscript)
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, ^, 2, +, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x^2+y`.
- Pass/Fail check: field value `x^2+y` (not `x^{2+y}`).

### V-1262 | In inline math, typing tr at the start of a math field produces \operatorname{tr}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:25, src/editor/mathlive/shortcutCatalog.ts:56
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, r one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{tr}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{tr}` exactly.

### V-1263 | Enter that confirms a Korean IME composition in the rename box does not commit the rename
- Conventions: set 1
- Manual-only: yes
- Area: rename / IME
- Source: src/shell/TabBar.tsx:52
- Preconditions: Real Chrome; Korean IME; Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press F2.
  3. Press the 한/영 key to switch the IME to Korean.
  4. Press the keys g, k, s one at a time (composing 한).
  5. Press Enter once.
  6. Observe the rename box.
  7. Press Enter again.
  8. Observe the tab title.
- Expected: after step 5 the box is still open with `한`; after step 7 the title is `한`.
- Pass/Fail check: as stated.

### V-1264 | Typing dot inside math produces \dot with an empty placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\dot{\placeholder{}}`.
- Pass/Fail check: field value exactly `\dot{\placeholder{}}`.

### V-1265 | Undoing after a filled block math was emptied and removed restores the block with its last content
- Conventions: set 1
- Manual-only: no
- Area: undo after delete
- Source: src/editor/nodes/mathNodeView.ts:318-322,408-419
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys c, =, d one at a time.
  3. Wait 700 ms.
  4. Press Ctrl+A.
  5. Press Backspace.
  6. Wait 700 ms.
  7. Press Escape.
  8. Wait 700 ms.
  9. Press Ctrl+Z.
  10. Observe the editor JSON.
- Expected: `[mathBlock 'c=d', paragraph]`.
- Pass/Fail check: JSON as stated.

### V-1266 | Typing vv inside math stays the letters vv because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, v one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `vv`.
- Pass/Fail check: field value exactly `vv`.

### V-1267 | On a fresh start the status bar reads 줄 1, 열 1 · 0자 · 문장 모드 · 100% · 자동 저장됨
- Conventions: set 2
- Manual-only: no
- Area: Status bar
- Source: src/shell/StatusBar.tsx:15-42, src/editor/status.ts:15
- Preconditions: Browser at http://localhost:5173/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Reload the page.
  3. Wait 300 ms.
  4. Observe the text of the five `[data-status]` cells.
- Expected: position `줄 1, 열 1`, chars `0자`, mode `문장 모드`, zoom `100%`, save `자동 저장됨`.
- Pass/Fail check: Each `[data-status="…"]` textContent equals the listed value exactly.

### V-1268 | Escape closes an open menu
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `파일`.
  2. Press Escape.
  3. Count `.dd`.
- Expected: 0.
- Pass/Fail check: As stated.

### V-1269 | Typing 5cm inside math produces the upright unit cm
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / units
- Source: src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 5, c, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `5\operatorname{\mathrm{cm}}`; clipboard `$5\mathrm{cm}$`.
- Pass/Fail check: field value and clipboard as stated.

### V-1270 | Typing omega in an inline math field converts it to the Greek letter \omega
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:85, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys o, m, e, g, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\omega`.
- Pass/Fail check: `document.activeElement.value` equals `\omega` exactly (read before the final Escape).

### V-1271 | Typing arccoth in an inline math field converts it to \operatorname{arccoth}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:21, src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, o, t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccoth}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccoth}` exactly (read before the final Escape).

### V-1272 | Ctrl+S and Ctrl+O work when the Korean IME reports Hangul jamo keys because the physical key code is used
- Conventions: set 2
- Manual-only: no
- Area: Keyboard shortcuts
- Source: src/commands/keymap.ts, src/editor/keys.ts
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `hs`.
  2. Dispatch keydown `{key:"ㄴ", code:"KeyS", ctrlKey:true}` on the active element.
  3. Observe the download.
  4. Dispatch keydown `{key:"ㅐ", code:"KeyO", ctrlKey:true}`.
  5. Count `.open-dialog`.
- Expected: File `hs.md` with `hs` + LF; dialog count 1.
- Pass/Fail check: As stated.

### V-1273 | Typing RR inside math produces \mathbb{R}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys R, R one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{R}`.
- Pass/Fail check: field value exactly `\mathbb{R}`.

### V-1274 | Typing bf in math inserts a bold-style placeholder
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:45, src/editor/mathlive/shortcutCatalog.ts:117, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, f one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbf{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbf{\placeholder{}}` exactly (read before the final Escape).

### V-1275 | The disabled MathLive shortcut ee does not convert when typed in math (input ee), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, e one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ee` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ee`.

### V-1276 | Ctrl+0 resets the zoom to 100%
- Conventions: set 1
- Manual-only: no
- Area: zoom
- Source: src/state/zoom.ts:17
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+=.
  2. Press Ctrl+=.
  3. Press Ctrl+0.
  4. Observe the `zoom` cell.
- Expected: `100%`.
- Pass/Fail check: exact text.

### V-1277 | Typing AA inside math stays the letters AA because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys A, A one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `AA`.
- Pass/Fail check: field value exactly `AA`.

### V-1278 | Escape right after adding an empty line in block math removes the empty line and returns to the single-line form
- Conventions: set 2
- Manual-only: no
- Area: Block math / tidy on exit
- Source: src/editor/nodes/mathNodeView.ts:267-277, src/editor/mathlive/align.ts:227-241
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press Escape.
  5. Wait 100 ms.
  6. Observe the document JSON.
- Expected: Block latex `a=b`.
- Pass/Fail check: `mathBlock` latex equals `a=b`.

### V-1279 | Importing over a note that could not be read first backs up its original to the :broken key
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:219-228, src/state/workspace.ts:646-652
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"a","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n9` = `{bad`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file n9.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n9","title":"fixed","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fixed"}]}]},"updatedAt":1700000000500}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file n9.json and confirm
  5. Click OK
  6. Observe `localStorage.getItem('simplelatex:note:n9:broken')` in the DevTools console
  7. Observe `localStorage.getItem('simplelatex:note:n9')` in the DevTools console
- Expected: :broken = "{bad"; n9 now holds the imported note.
- Pass/Fail check: As stated.

### V-1280 | Ctrl+Z inside a math field works while the Korean input mode is active
- Conventions: set 2
- Manual-only: yes
- Area: Undo / Korean input mode
- Source: src/editor/keys.ts:7-13, src/editor/nodes/mathNodeView.ts:331-338
- Preconditions: Real desktop Chrome with a Korean IME; fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Wait 700 ms.
  4. Press the key y.
  5. Wait 300 ms.
  6. Switch the IME to Korean (한/영).
  7. Press Ctrl+Z.
  8. Observe the math value.
- Expected: Value `x` (the document history is used even though `e.key` is a jamo or `Process`).
- Pass/Fail check: math value `x`.

### V-1281 | Typing inf inside math produces \inf
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:24
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, f one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\inf`.
- Pass/Fail check: field value `\inf`.

### V-1282 | Typing ell in an inline math field converts it to \ell
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:58, src/editor/mathlive/shortcutCatalog.ts:130, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, l, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\ell`.
- Pass/Fail check: `document.activeElement.value` equals `\ell` exactly (read before the final Escape).

### V-1283 | Changing only the selection (arrow keys or clicks) does not trigger a save
- Conventions: set 3
- Manual-only: no
- Area: Autosave
- Source: src/state/workspace.ts:279-291
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console (note the updatedAt)
  2. Press End
  3. Press Home
  4. Press ArrowRight
  5. Wait 700 ms
  6. Observe the text of `.status [data-status="save"]`
  7. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
- Expected: Status always 자동 저장됨; updatedAt unchanged.
- Pass/Fail check: updatedAt equals the first reading.

### V-1284 | Choosing 어둡게 switches to the dark theme immediately, keeps the popover open, and is saved in the session
- Conventions: set 3
- Manual-only: no
- Area: Settings / theme
- Source: src/state/workspace.ts:556-560, src/state/workspace.ts:138-142
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-theme-choice="dark"]`
  3. Observe `document.documentElement.dataset.theme`
  4. Observe `getComputedStyle(document.body).backgroundColor`
  5. Observe whether `.settings` exists
  6. Observe `localStorage.getItem('simplelatex:session')` in the DevTools console
- Expected: "dark"; background rgb(39, 39, 39); popover still open; session theme "dark".
- Pass/Fail check: As stated.

### V-1285 | Typing 5kg in an inline math field converts it to 5\operatorname{\mathrm{kg}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 5, k, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `5\operatorname{\mathrm{kg}}`.
- Pass/Fail check: `document.activeElement.value` equals `5\operatorname{\mathrm{kg}}` exactly (read before the final Escape).

### V-1286 | Pressing Tab in the text editor moves the focus out of the editor so subsequently typed characters are lost
- Conventions: set 1
- Manual-only: no
- Area: text editing / focus
- Source: src/editor/Editor.tsx:23 (no Tab handling), src/commands/keymap.ts:33-47
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Tab.
  3. Observe `document.activeElement`.
  4. Press the keys c, d one at a time.
  5. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: (by a Notepad-like design) focus stays in the editor (Tab inserted or ignored) and `cd` is typed.
- Pass/Fail check: PASS if `document.activeElement` is still `.ProseMirror` and the text is `abcd` (or `ab\tcd`); FAIL if focus moved (e.g., to `BODY`) and the text is `ab`.

### V-1287 | In inline math, typing pmat produces a 2x2 parenthesised matrix of placeholders
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:13, src/editor/mathlive/shortcutCatalog.ts:43
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, m, a, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}` exactly.

### V-1288 | Typing sigma in an inline math field converts it to the Greek letter \sigma
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:79, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, g, m, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sigma`.
- Pass/Fail check: `document.activeElement.value` equals `\sigma` exactly (read before the final Escape).

### V-1289 | Clicking the already active tab keeps typing in the editor at the caret
- Conventions: set 2
- Manual-only: no
- Area: Tabs / switching
- Source: src/state/workspace.ts:378-383, src/shell/TabBar.tsx:18-23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `abc`.
  2. Click the active tab.
  3. Wait 100 ms.
  4. Type `d`.
  5. Observe the document JSON.
- Expected: Paragraph text `abcd`; focus stayed on `.ProseMirror`.
- Pass/Fail check: Text equals `abcd`.

### V-1290 | Ctrl+Z inside math uses the document history even while a Hangul composition is in progress
- Conventions: set 1
- Manual-only: yes
- Area: undo inside math with IME
- Source: src/editor/nodes/mathNodeView.ts:331-338
- Preconditions: Real Chrome with Korean IME; Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, b one at a time.
  3. Wait 700 ms.
  4. Press 한/영 to switch to Korean.
  5. Press the key r (starts a composition).
  6. Press Ctrl+Z.
  7. Observe the editor JSON.
- Expected: the document's undo runs (the whole math insert is undone); MathLive's own undo is not used.
- Pass/Fail check: JSON has no mathInline (or the previous committed state).

### V-1291 | Typing Psi in an inline math field converts it to the Greek letter \Psi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:94, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys P, s, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Psi`.
- Pass/Fail check: `document.activeElement.value` equals `\Psi` exactly (read before the final Escape).

### V-1292 | Reloading within 500 ms of typing still saves the typed text
- Conventions: set 2
- Manual-only: no
- Area: Autosave / pagehide
- Source: src/state/workspace.ts:316-329
- Preconditions: Fresh start.
- Steps:
  1. Press the keys q, u, i, c, k one at a time with 10 ms between keys.
  2. Immediately reload the page (F5).
  3. Wait 300 ms.
  4. Observe the tab title and document JSON.
- Expected: Tab `quick`; paragraph `quick`.
- Pass/Fail check: `.tab.on .tab-title` text `quick`.

### V-1293 | Copy all drops a trailing control space backslash-space together with its backslash
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / trailing tokens
- Source: src/editor/serialize/normalize.ts:87-102
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\ "}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$a$` (neither `$a\$` nor `$a\ $`).
- Pass/Fail check: clipboard equals `$a$`.

### V-1294 | Clicking the inline-math icon in the menu bar while editing math exits the math
- Conventions: set 1
- Manual-only: no
- Area: menu icon / math
- Source: src/commands/commands.ts:54-64, src/shell/MenuBar.tsx:16-29,95-99
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys q, +, r one at a time.
  3. Left-click `.icon[data-command="edit.inlineMath"]`.
  4. Observe focus, `mode`, the editor JSON.
- Expected: focus on `.ProseMirror`, `문장 모드`, math `q+r` kept, caret after the math.
- Pass/Fail check: as stated; position `줄 1, 열 2`.

### V-1295 | Alt+Shift+N does not create a new note
- Conventions: set 3
- Manual-only: no
- Area: Keyboard shortcuts / new note
- Source: src/commands/keymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+Shift+N
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Still one tab.
- Pass/Fail check: Number of `.tabs .tab` === 1.

### V-1296 | ArrowUp from the first line of a paragraph directly below a block math enters the block math at its end
- Conventions: set 3
- Manual-only: no
- Area: Block math / navigation
- Source: src/editor/nodes/mathKeymap.ts:133-134
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"x"}},{"type":"paragraph","content":[{"type":"text","text":"q"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowDown
  2. Observe the text of `.status [data-status="position"]`
  3. Press ArrowUp
  4. Observe the text of `.status [data-status="mode"]`
  5. Press the key Y
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The caret starts in paragraph "q" (the document opens with the caret in the first text block); ArrowUp enters the block at its end; Y appended → "xY".
- Pass/Fail check: mathBlock latex "xY".

### V-1297 | Ctrl+Y after an undo redoes the typed text in the text editor
- Conventions: set 1
- Manual-only: no
- Area: undo/redo (text)
- Source: src/editor/Editor.tsx:23 (UndoRedo), src/commands/commands.ts:44-52
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 600 ms.
  3. Press Ctrl+Z.
  4. Press Ctrl+Y.
  5. Observe the editor text.
- Expected: `abc`.
- Pass/Fail check: textContent `abc`.

### V-1298 | Choosing another note from the dialog opened inside math commits the math in the note being left
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/state/workspace.ts:463-474
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Other","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"other"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Press Ctrl+M.
  5. Press the key w.
  6. Press Ctrl+O.
  7. Press ArrowDown.
  8. Press Enter.
  9. Wait 150 ms.
  10. Observe the `.tab` elements in order (titles, and which has class `on`).
  11. Click the first tab.
  12. Observe the document JSON.
- Expected: Dialog listed `w`, `Other`; tabs `w`, `Other` (active); first note JSON has `mathInline` latex `w`.
- Pass/Fail check: As stated.

### V-1299 | In inline math, typing tg stays as the plain characters t g because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `tg`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `tg` exactly.

### V-1300 | Typing -= inside math produces \equiv
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:139
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys -, = one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\equiv`.
- Pass/Fail check: field value exactly `\equiv`.
