# Verifier items V-0201 to V-0300

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0201 | Ctrl+= zooms the editor text in by 10% to 110% (16.5px font)
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+=
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "110%"; font size 16.5px.
- Pass/Fail check: Zoom cell text === "110%" and fontSize === "16.5px".

### V-0202 | The shortcut panel shows group headings 모드, 파일·편집, 보기, 구조, 함수, 그리스 문자, 미적분·벡터해석, 물리 표기, 관계·연산 기호, 단위 in that order
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read all `.keys h3`.
- Expected: Exactly those ten headings in that order.
- Pass/Fail check: As stated.

### V-0203 | A line with \le is aligned at \le when Enter is pressed
- Conventions: set 1
- Manual-only: no
- Area: block math alignment
- Source: src/editor/serialize/aligned.ts:8-12,197-217
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, <, =, b one at a time.
  3. Press Enter.
  4. Wait 100 ms.
  5. Observe the mathBlock latex.
- Expected: `\begin{aligned}a&\le b\\&\end{aligned}` (split before `\le`).
- Pass/Fail check: the first row's left cell is `a` and the right cell starts with `\le`.

### V-0204 | Typing nu in an inline math field converts it to the Greek letter \nu
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:75, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, u one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nu`.
- Pass/Fail check: `document.activeElement.value` equals `\nu` exactly (read before the final Escape).

### V-0205 | Ctrl+0 resets the zoom to 100%
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+= twice.
  2. Press Ctrl+0.
  3. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `100%`, `15px`.
- Pass/Fail check: Values exactly as stated.

### V-0206 | Ctrl+M with a text selection inserts the math at the selection end and leaves the selected text unchanged
- Conventions: set 1
- Manual-only: no
- Area: inline math insert
- Source: src/editor/nodes/mathKeymap.ts:18-39
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Shift+Home.
  3. Press Ctrl+M.
  4. Press the key x.
  5. Press Escape.
  6. Observe the editor JSON.
- Expected: text `hello` followed by math `x` (selection not replaced, not converted).
- Pass/Fail check: JSON `[text 'hello', math 'x']`.

### V-0207 | Importing JSON whose app field is not simplelatex shows 백업 파일을 읽지 못했습니다
- Conventions: set 1
- Manual-only: no
- Area: backup import errors
- Source: src/state/backup.ts:40-41
- Preconditions: Fresh start; a file containing `{"app":"other","version":1,"notes":[]}`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice.
- Expected: `백업 파일을 읽지 못했습니다`.
- Pass/Fail check: as stated.

### V-0208 | Ctrl+Enter and Alt+Enter inside inline math do nothing (no new row and no exit)
- Conventions: set 2
- Manual-only: no
- Area: Inline math / blocked keys
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Ctrl+Enter.
  4. Press Alt+Enter.
  5. Wait 200 ms.
  6. Observe the math value and `document.activeElement`.
- Expected: Value still `x` (no `\displaylines`, no placeholder row); focus remains in the math field.
- Pass/Fail check: math value `x`; activeElement `MATH-FIELD`.

### V-0209 | Leading and trailing spaces in the search query are ignored
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel search
- Source: src/shell/ShortcutPanel.tsx:86
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Press Space.
  3. Press the keys s, q, r, t one at a time.
  4. Press Space.
  5. Observe the row count.
- Expected: same count as for `sqrt`.
- Pass/Fail check: counts equal.

### V-0210 | Typing coth inside math produces \coth
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, o, t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\coth`.
- Pass/Fail check: field value exactly `\coth`.

### V-0211 | Cancelling the import confirmation changes nothing
- Conventions: set 3
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:607-610
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file b.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n5","title":"fifth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fifth"}]}]},"updatedAt":1700000000500}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file b.json and confirm
  5. Click Cancel
  6. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: No simplelatex:note:n5 key.
- Pass/Fail check: As stated.

### V-0212 | Typing approx in an inline math field converts it to \approx
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:63, src/editor/mathlive/shortcutCatalog.ts:140, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, p, p, r, o, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\approx`.
- Pass/Fail check: `document.activeElement.value` equals `\approx` exactly (read before the final Escape).

### V-0213 | Ctrl+A followed by Ctrl+M inserts inline math at the end of the last paragraph
- Conventions: set 2
- Manual-only: no
- Area: Inline math / insert with select-all
- Source: src/editor/nodes/mathKeymap.ts:18-24
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d one at a time.
  4. Press Ctrl+A.
  5. Press Ctrl+M.
  6. Press the key x.
  7. Press Escape.
  8. Observe the document JSON.
- Expected: Paragraphs `ab` and `cd` + math `x` (math at the end of the second paragraph); the text is not replaced.
- Pass/Fail check: second paragraph content ends with `{"type":"mathInline","attrs":{"latex":"x"}}`; first paragraph still `ab`.

### V-0214 | A stored session that is not valid JSON is ignored without a notice
- Conventions: set 2
- Manual-only: no
- Area: Persistence / session sanitising
- Source: src/state/session.ts:34-41
- Preconditions: Browser at http://localhost:5173/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:session` to `{bad`.
  3. Reload the page and wait 300 ms.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
  5. Read the status bar mode cell `[data-status="mode"]`.
  6. Read the stored session.
- Expected: One tab `제목 없음`; mode cell `문장 모드` with no notice; the session key is rewritten as valid JSON with version 1.
- Pass/Fail check: As stated.

### V-0215 | Shift+Backspace after a shortcut is left to MathLive and does not apply the go-back rule
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:65
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, l, p, h, a one at a time
  3. Press Shift+Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is ``.
- Pass/Fail check: `document.activeElement.value` equals `` exactly (read before the final Escape).

### V-0216 | Math holding only an empty bold placeholder (typed bf) is treated as empty and removed on Esc
- Conventions: set 1
- Manual-only: no
- Area: empty math detection
- Source: src/editor/nodes/mathNodeView.ts:28,298-303
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, f one at a time.
  3. Press Escape.
  4. Observe the editor JSON.
- Expected: no mathInline node (the empty `\bm{}` group counts as empty).
- Pass/Fail check: JSON has an empty paragraph.

### V-0217 | In inline math, typing curl produces the curl operator \nabla\times
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:40, src/editor/mathlive/shortcutCatalog.ts:111
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, u, r, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\nabla\times`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\nabla\times` exactly.

### V-0218 | Typing avg in an inline math field converts it to \left\langle\placeholder{}\right\rangle
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:55, src/editor/mathlive/shortcutCatalog.ts:127, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, v, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\langle\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.value` equals `\left\langle\placeholder{}\right\rangle` exactly (read before the final Escape).

### V-0219 | In inline math, typing liminf, which the shortcut panel lists, should produce \liminf
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, i, m, i, n, f one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\liminf`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\liminf` exactly.

### V-0220 | Error notices such as 백업 파일을 읽지 못했습니다 stay visible for about 4 seconds
- Conventions: set 2
- Manual-only: no
- Area: Status bar / notices
- Source: src/state/workspace.ts:596-599, src/editor/status.ts:38-43
- Preconditions: Fresh start; a file `bad.json` containing exactly `{not json` on disk.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]` (`가져오기…`).
  3. In the file chooser select `bad.json`.
  4. Wait 2500 ms.
  5. Observe `[data-status="mode"]`.
  6. Wait 2000 ms.
  7. Observe `[data-status="mode"]`.
- Expected: Step 5 `문장 모드 · 백업 파일을 읽지 못했습니다`; step 7 `문장 모드`.
- Pass/Fail check: mode text as stated.

### V-0221 | Opening the open-note dialog while typing in a math field saves first, so the current note is listed with its latest title
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog / math commit
- Source: src/state/workspace.ts:452-461
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key q
  3. Press Ctrl+O
  4. Observe the `.open-title` texts
  5. Observe `document.activeElement.tagName`
- Expected: One row titled "q"; the math field keeps focus.
- Pass/Fail check: `.open-title` texts === ["q"]; activeElement MATH-FIELD.

### V-0222 | The 모드 group lists inline math, block math, exit math and add line in block math with their keys
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel content
- Source: src/shell/ShortcutPanel.tsx:15-18,42-46
- Preconditions: Fresh start; panel open.
- Steps:
  1. Observe the label and `kbd` texts of each `.keys-row[data-group="모드"]`.
- Expected: `인라인 수식` Ctrl+M; `블록 수식` Ctrl+Shift+M; `수식에서 나가기` Esc; `블록 수식에서 줄 추가` Enter.
- Pass/Fail check: exact rows in order.

### V-0223 | Ctrl+O with key Process (IME composing) on the physical O key opens the dialog
- Conventions: set 1
- Manual-only: no
- Area: global keymap / Korean layout
- Source: src/editor/keys.ts:8-12
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Dispatch on `window` a keydown `{key:'Process', code:'KeyO', ctrlKey:true}`.
  3. Observe `.open-dialog`.
- Expected: shown.
- Pass/Fail check: as stated.

### V-0224 | Closing an inactive tab removes only that tab and keeps the current note, caret and focus
- Conventions: set 2
- Manual-only: no
- Area: Tabs / close
- Source: src/state/workspace.ts:438-442, src/shell/TabBar.tsx:106-114
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A1`.
  2. Press Alt+N.
  3. Type `B2`.
  4. Hover over the first tab.
  5. Click the ✕ of the first tab.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
  7. Observe the document JSON and `document.activeElement`.
- Expected: One tab `B2`, active; document `B2`; focus on `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0225 | Reloading the page while a backslash command is being typed saves the completed command
- Conventions: set 2
- Manual-only: no
- Area: Persistence / LaTeX command entry
- Source: src/state/workspace.ts:319-323, src/editor/nodes/mathNodeView.ts:119-122
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, g, a, m, m, a one at a time.
  3. Immediately reload the page (F5), within 500 ms of the last key.
  4. Wait 300 ms.
  5. Observe the document JSON.
- Expected: The note holds math `\gamma`.
- Pass/Fail check: `mathInline` latex `\gamma`.

### V-0226 | Clicking elsewhere while a non-empty inline math has focus keeps the math with its typed content
- Conventions: set 2
- Manual-only: no
- Area: Inline math / blur commit
- Source: src/editor/nodes/mathNodeView.ts:393-406,414-435
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, x, t one at a time.
  2. Press Ctrl+M.
  3. Press the keys y, z one at a time.
  4. Left-click inside the paragraph text near its left edge.
  5. Wait 200 ms.
  6. Observe the document JSON.
- Expected: Paragraph `txt` followed by math `yz`.
- Pass/Fail check: `mathInline` with latex `yz` present.

### V-0227 | Typing min inside math produces \min
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:53
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\min`.
- Pass/Fail check: field value exactly `\min`.

### V-0228 | Hovering a tab shows its full title as a tooltip
- Conventions: set 1
- Manual-only: no
- Area: tabs
- Source: src/shell/TabBar.tsx:96
- Preconditions: Fresh start.
- Steps:
  1. Press the keys l, o, n, g, Space, t, i, t, l, e one at a time.
  2. Observe the `title` attribute of `.tab.on`.
- Expected: `long title`.
- Pass/Fail check: attribute equals the tab title.

### V-0229 | Ctrl+O pressed again closes the open-note dialog
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/commands/commands.ts:68
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+O.
  2. Press Ctrl+O.
  3. Observe `.open-dialog`.
- Expected: absent.
- Pass/Fail check: no `.open-dialog`.

### V-0230 | Esc in block math exits to the paragraph after the block
- Conventions: set 1
- Manual-only: no
- Area: block math exit
- Source: src/editor/nodes/mathNodeView.ts:486-489
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Escape.
  4. Press the keys t, x, t one at a time.
  5. Observe the editor JSON.
- Expected: `[mathBlock 'a=b', paragraph 'txt']`.
- Pass/Fail check: JSON as stated.

### V-0231 | Home moves the caret to the line start even when the caret is right after an inline math node at the end of the paragraph
- Conventions: set 1
- Manual-only: no
- Area: text editing / caret around math
- Source: src/editor/nodes/mathNodeView.ts:209-211 (contentEditable=false span with shadow DOM), src/editor/nodes/mathKeymap.ts:99-140
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Wait 100 ms.
  6. Press Home.
  7. Observe `window.__simplelatex.editor.state.selection.from`.
- Expected: selection.from is 1 (start of the paragraph).
- Pass/Fail check: PASS if `selection.from === 1`; FAIL if it stays at 4.

### V-0232 | Scrolling the shortcut panel keeps the title and search box pinned at the top
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / layout
- Source: src/shell/ShortcutPanel.tsx:96-124
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Viewport 1200x500.
- Steps:
  1. Press Ctrl+/
  2. Scroll the mouse wheel down five notches over `.keys`
  3. Observe `.keys-top` getBoundingClientRect().top relative to `.keys` top
- Expected: The header stays at the top edge of the panel.
- Pass/Fail check: Difference is 0 (±1).

### V-0233 | 편집 → 실행 취소 from the menu undoes like Ctrl+Z
- Conventions: set 1
- Manual-only: no
- Area: Edit menu undo
- Source: src/commands/commands.ts:44-52,80
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 600 ms.
  3. Left-click `.bar .menu` with text `편집`.
  4. Left-click `.dd-item[data-command="edit.undo"]`.
  5. Observe the editor text and focus.
- Expected: editor empty; focus on `.ProseMirror`.
- Pass/Fail check: textContent `''`; activeElement `.ProseMirror`.

### V-0234 | Ctrl+C inside a block math field copies the selected formula as $$...$$ text
- Conventions: set 3
- Manual-only: no
- Area: Copy inside math
- Source: src/editor/mathlive/setup.ts:29-34
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\frac{1}{2}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Press Ctrl+A
  3. Dispatch a composed `copy` ClipboardEvent on the block math field's `[part=keyboard-sink]` (manually: press Ctrl+C)
  4. Observe `getData("text/plain")`
- Expected: text/plain "$$\frac{1}{2}$$".
- Pass/Fail check: text/plain === `$$\frac{1}{2}$$`.

### V-0235 | Clicking the gear while the open-note dialog is shown replaces the dialog with the settings popover
- Conventions: set 2
- Manual-only: no
- Area: Settings
- Source: src/state/workspace.ts:544-549
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+O.
  2. Click the gear icon.
  3. Count `.settings` and `.open-dialog`.
- Expected: 1 and 0.
- Pass/Fail check: As stated.

### V-0236 | Pressing Ctrl+M a second time while editing inline math exits the math and places the caret right after it
- Conventions: set 3
- Manual-only: no
- Area: Inline math / exit
- Source: src/editor/nodes/mathNodeView.ts:343-345, src/editor/keys.ts:7-13
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key y
  3. Press Ctrl+M
  4. Press the key z
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The math keeps "y" and the letter z is inserted as text after the math.
- Pass/Fail check: Paragraph content equals `[{"type":"mathInline","attrs":{"latex":"y"}},{"type":"text","text":"z"}]`.

### V-0237 | The disabled MathLive shortcut tg does not convert when typed in math (input tg), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `tg` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `tg`.

### V-0238 | Typing tau in an inline math field converts it to the Greek letter \tau
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:80, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, a, u one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tau`.
- Pass/Fail check: `document.activeElement.value` equals `\tau` exactly (read before the final Escape).

### V-0239 | Backspace on an empty second line of a block math deletes that line and puts the caret at the end of the line above
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line
- Source: src/editor/nodes/mathNodeView.ts:348-349, src/editor/nodes/mathNodeView.ts:386-391, src/editor/mathlive/align.ts:207-225
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press Backspace
  5. Press the key c
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The empty line is removed; c is typed at the end of the first line; on exit the block is "a=bc".
- Pass/Fail check: mathBlock latex "a=bc".

### V-0240 | Ctrl+M on an AZERTY layout uses the M letter key, not the comma on the physical M position
- Conventions: set 1
- Manual-only: yes
- Area: shortcut letter mapping
- Source: src/editor/keys.ts:1-13
- Preconditions: Real Chrome with a French AZERTY layout; Fresh start.
- Steps:
  1. Press Ctrl together with the key labeled M on the AZERTY keyboard.
  2. Observe whether an inline math is inserted.
  3. Press Escape.
  4. Press Ctrl together with the key labeled `,` (physical KeyM position).
  5. Observe whether an inline math is inserted.
- Expected: the M key inserts math; the comma key does not.
- Pass/Fail check: `#editor .math-inline` appears only after step 1.

### V-0241 | Typing ZZ in an inline math field converts it to \mathbb{Z}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys Z, Z one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{Z}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{Z}` exactly (read before the final Escape).

### V-0242 | Switching the browser window away and back while editing a math field keeps the math focused with its content, so typing continues inside it
- Conventions: set 3
- Manual-only: yes
- Area: Math / window focus
- Source: src/editor/nodes/mathNodeView.ts:393-406
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome window with another application available.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, + one at a time
  3. Press Alt+Tab
  4. Wait 2 seconds in the other application
  5. Press Alt+Tab
  6. Press the key 1
  7. Press Escape
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The math contains "x+1"; it was neither deleted nor exited during the window switch.
- Pass/Fail check: mathInline latex "x+1".

### V-0243 | Backspace while typing a backslash command deletes the typed characters one by one and does not delete the math node
- Conventions: set 3
- Manual-only: no
- Area: Math / LaTeX command mode
- Source: src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press the key \ (Backslash)
  4. Press the keys a, l one at a time
  5. Press Backspace
  6. Press Backspace
  7. Press Backspace
  8. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  9. Observe the text of `.status [data-status="mode"]`
- Expected: The three Backspaces remove l, a and the backslash; the field still exists with value "x" and focus.
- Pass/Fail check: Field value "x"; mode "수식 모드"; document still contains the mathInline.

### V-0244 | Esc closes the open-note dialog and the editor keeps keyboard focus
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:20-25, src/shell/OpenNoteDialog.tsx:42
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press Escape
  3. Observe whether `.open-dialog` exists
  4. Observe `document.activeElement.className`
- Expected: Dialog gone; editor focused.
- Pass/Fail check: `.open-dialog` absent; activeElement class contains ProseMirror.

### V-0245 | Typing sinh inside math produces \sinh
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:49
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sinh`.
- Pass/Fail check: field value exactly `\sinh`.

### V-0246 | Ctrl + one mouse wheel notch up zooms in by 10% and does not change the browser page zoom
- Conventions: set 3
- Manual-only: no
- Area: Zoom / wheel
- Source: src/commands/keymap.ts:72-81
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. With the mouse over the editor text, hold Ctrl and turn the mouse wheel up by one notch (deltaY -100)
  2. Observe the text of `.status [data-status="zoom"]`
  3. Observe the browser page zoom indicator
- Expected: "110%"; page zoom unchanged.
- Pass/Fail check: As stated.

### V-0247 | In inline math, typing two tildes produces \approx
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:139
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys ~, ~ one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\approx`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\approx` exactly.

### V-0248 | While a block math node in the second block is being edited the status bar shows line 2 column 1
- Conventions: set 2
- Manual-only: no
- Area: Status bar / position in block math
- Source: src/editor/cursorInfo.ts:27-38, src/state/workspace.ts:297-308
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key x.
  4. Observe `[data-status="position"]`.
- Expected: `줄 2, 열 1` (the block math is the second top-level block).
- Pass/Fail check: position text equals `줄 2, 열 1`.

### V-0249 | Closing a tab whose note is empty and untitled deletes that note from storage and from the open-note list
- Conventions: set 3
- Manual-only: no
- Area: Tabs / close
- Source: src/state/workspace.ts:405-415
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+N
  2. Press the key x
  3. Wait 700 ms
  4. Press Backspace
  5. Wait 700 ms
  6. Left-click `.tab.on .tab-close`
  7. Press Ctrl+O
  8. Observe the rows `.open-item`
  9. Observe `Object.keys(localStorage)`
- Expected: The emptied note is gone: the dialog lists only "second" and "first"; only n1, n2 and the session are stored.
- Pass/Fail check: Exactly 2 `.open-item` rows; localStorage has 3 keys.

### V-0250 | Typing sqrt inside math produces a square root with an empty placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:37
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, q, r, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sqrt{\placeholder{}}`.
- Pass/Fail check: field value exactly that string.

### V-0251 | Ctrl+A then Backspace in text deletes text and math together, and Ctrl+Z restores both
- Conventions: set 1
- Manual-only: no
- Area: selection editing
- Source: src/editor/Editor.tsx:23, prosemirror-history
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, Space one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowRight.
  5. Press the keys Space, c, d one at a time.
  6. Wait 700 ms.
  7. Press Ctrl+A.
  8. Press Backspace.
  9. Observe the editor JSON.
  10. Press Ctrl+Z.
  11. Press Ctrl+Shift+C.
  12. Observe the clipboard.
- Expected: step 9 one empty paragraph; step 12 `ab $x$ cd`.
- Pass/Fail check: as stated.

### V-0252 | After deleting all content of a math field with Backspace, Ctrl+Z restores the last committed content into the field
- Conventions: set 2
- Manual-only: no
- Area: Undo / emptied math
- Source: src/editor/nodes/mathNodeView.ts:444-449,414-419
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, y one at a time.
  3. Wait 300 ms.
  4. Press Backspace.
  5. Press Backspace.
  6. Wait 100 ms.
  7. Observe the math value and the document JSON.
  8. Press Ctrl+Z.
  9. Wait 150 ms.
  10. Observe the math value and `document.activeElement`.
- Expected: Step 7: field value empty while the document still holds latex `x` (empty values are never committed). Step 10: field value `x`, focus still in the math field.
- Pass/Fail check: values as stated.

### V-0253 | Typing kappa inside math produces \kappa
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:72
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys k, a, p, p, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\kappa`.
- Pass/Fail check: field value exactly `\kappa`.

### V-0254 | Typing infty in an inline math field converts it to \infty
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:113, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n, f, t, y one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\infty`.
- Pass/Fail check: `document.activeElement.value` equals `\infty` exactly (read before the final Escape).

### V-0255 | Backspace right after the -> arrow shortcut goes back to the minus sign
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys -, > one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `-`.
- Pass/Fail check: `document.activeElement.value` equals `-` exactly (read before the final Escape).

### V-0256 | Escape with the settings popover open while editing math closes only the popover and stays in math
- Conventions: set 2
- Manual-only: no
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:57-58
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Click the gear icon.
  4. Press Escape.
  5. Wait 150 ms.
  6. Count `.settings`; observe focus and the mode cell.
- Expected: 0; MATH-FIELD; `수식 모드`.
- Pass/Fail check: As stated.

### V-0257 | Ctrl+Shift+M at the start of a non-empty paragraph inserts block math before that paragraph
- Conventions: set 1
- Manual-only: no
- Area: block math insert
- Source: src/editor/nodes/mathKeymap.ts:59-61
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Home.
  3. Press Ctrl+Shift+M.
  4. Press the key y.
  5. Press Escape.
  6. Observe the editor JSON and the `position` cell.
- Expected: `[mathBlock 'y', paragraph 'hello']`; caret at `줄 2, 열 1`.
- Pass/Fail check: JSON and position as stated.

### V-0258 | 편집 → 블록 수식 넣기 from the menu inserts block math
- Conventions: set 1
- Manual-only: no
- Area: Edit menu
- Source: src/commands/commands.ts:83,117
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `편집`.
  2. Left-click `.dd-item[data-command="edit.blockMath"]`.
  3. Observe the editor JSON and focus.
- Expected: a mathBlock with an empty paragraph after; `MATH-FIELD` focused.
- Pass/Fail check: as stated.

### V-0259 | A backup exported from the app restores the note after storage has been wiped
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:564-640
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `keepme`.
  2. Wait 600 ms.
  3. Click the gear icon.
  4. Click `모든 노트 내보내기…` and keep the file.
  5. Run `localStorage.clear()`.
  6. Reload the page.
  7. Click the gear icon.
  8. Click `가져오기…`.
  9. Select the kept file.
  10. Click OK.
  11. Press Ctrl+O.
  12. Press Enter.
  13. Observe the `.tab` elements in order (titles, and which has class `on`).
  14. Observe the document JSON.
- Expected: Notice `노트 1개를 가져왔습니다`; dialog lists `keepme`; after Enter tabs `제목 없음`, `keepme` (active) with text `keepme`.
- Pass/Fail check: As stated.

### V-0260 | Ctrl+N, Ctrl+T and Ctrl+W are taken by the browser and do not create or close notes inside the app
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / browser reserved
- Source: README.md "Usage" notes, src/commands/keymap.ts:33-47
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome window (not an app window).
- Steps:
  1. Press Ctrl+N
  2. Observe that Chrome opens a new window; close it and return to the app tab
  3. Press Ctrl+T
  4. Observe that Chrome opens a new tab; close it and return
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Browser handles the keys; app tab list unchanged (one tab). Ctrl+W would close the browser tab (do not press it on unsaved work).
- Pass/Fail check: App still shows one tab "제목 없음".

### V-0261 | Pasting an internal slice whose math latex is not a string is rejected and falls back to plain text
- Conventions: set 1
- Manual-only: no
- Area: internal paste robustness
- Source: src/editor/serialize/clipboard.ts:58-68
- Preconditions: Fresh start.
- Steps:
  1. Dispatch on `#editor .ProseMirror` a `paste` event with `application/x-simplelatex+json` = `{"content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":5}}]}],"openStart":1,"openEnd":1}` and `text/plain` = `plain`.
  2. Observe the editor JSON.
- Expected: `plain` inserted; no math node with a numeric latex.
- Pass/Fail check: JSON has no mathInline; text `plain`.

### V-0262 | While editing an inline math the status bar position shows the line and column of the math node itself
- Conventions: set 3
- Manual-only: no
- Area: Status bar / position
- Source: src/state/workspace.ts:297-308, src/editor/cursorInfo.ts:27-40
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"},{"type":"mathInline","attrs":{"latex":"x"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Observe the text of `.status [data-status="position"]`
  4. Observe the text of `.status [data-status="mode"]`
- Expected: Position "줄 1, 열 4" (math right after 3 characters); mode "수식 모드" with class mode-math.
- Pass/Fail check: Position text exactly "줄 1, 열 4"; mode "수식 모드".

### V-0263 | Ctrl+- zooms the editor text out by 10% to 90%
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+-
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "90%"; font size 13.5px.
- Pass/Fail check: Zoom cell text === "90%" and fontSize === "13.5px".

### V-0264 | The disabled MathLive shortcut ctg does not convert when typed in math (input ctg), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, t, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ctg` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ctg`.

### V-0265 | Korean text typed outside math, in the normal text area, is inserted normally and counted in the character count
- Conventions: set 3
- Manual-only: no
- Area: Text editing / Korean
- Source: src/editor/cursorInfo.ts:43-50
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert the text "가나" into the editor (automation: `page.keyboard.insertText("가나")`; manually type with the Korean IME)
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  3. Observe the text of `.status [data-status="chars"]` and the text of `.status [data-status="position"]`
- Expected: Paragraph text "가나"; chars "2자"; position "줄 1, 열 3"; no Korean notice.
- Pass/Fail check: JSON text "가나"; chars cell "2자"; mode cell exactly "문장 모드".

### V-0266 | Ctrl+A inside a math field selects only the math content, and typing replaces it
- Conventions: set 1
- Manual-only: no
- Area: math selection
- Source: MathLive default
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Press Ctrl+A.
  5. Press the key z.
  6. Observe the editor JSON.
- Expected: text `ab` kept; math `z`.
- Pass/Fail check: as stated.

### V-0267 | Formatting shortcuts such as Ctrl+B have no effect because the editor has no formatting marks
- Conventions: set 1
- Manual-only: no
- Area: text editing (minimal schema)
- Source: src/editor/Editor.tsx:23
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+B.
  3. Press the keys c, d one at a time.
  4. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: one text node `abcd` with no `marks`.
- Pass/Fail check: no `marks` property anywhere in the JSON.

### V-0268 | Ctrl plus one mouse-wheel notch up zooms in one step
- Conventions: set 2
- Manual-only: no
- Area: View / zoom wheel
- Source: src/commands/keymap.ts:49-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Mouse over the editor at (400, 300).
- Steps:
  1. Hold Ctrl.
  2. Scroll the wheel up one notch (deltaY −100).
  3. Wait 50 ms.
  4. Read the zoom cell.
- Expected: `110%`.
- Pass/Fail check: Zoom cell as stated.

### V-0269 | Backspace right after the unit shortcut 3km returns to 3k
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / shortcut Backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:12-14,59-93
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 3, k, m one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `3k`.
- Pass/Fail check: field value exactly `3k`.

### V-0270 | Holding Ctrl+= repeats the zoom step
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Hold Ctrl+= so it auto-repeats twice (automation: three keydown events `{key:"=", code:"Equal", ctrlKey:true}`, the 2nd and 3rd with `repeat:true`).
  2. Read the zoom cell.
- Expected: `130%`.
- Pass/Fail check: Values exactly as stated.

### V-0271 | Typing nn inside math stays the letters nn because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `nn`.
- Pass/Fail check: field value exactly `nn`.

### V-0272 | Ctrl+Shift+M at the end of a non-empty paragraph inserts the block math after that paragraph
- Conventions: set 2
- Manual-only: no
- Area: Block math / insert
- Source: src/editor/nodes/mathKeymap.ts:56-58
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key x.
  4. Press Escape.
  5. Observe the document JSON.
- Expected: `[paragraph "abc", mathBlock "x", empty paragraph]`.
- Pass/Fail check: JSON content types `paragraph, mathBlock, paragraph`; first paragraph text `abc`; block latex `x`.

### V-0273 | In inline math, typing th stays as the plain characters t h because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `th`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `th` exactly.

### V-0274 | Typing plain text updates the character count in the status bar
- Conventions: set 2
- Manual-only: no
- Area: Status bar / character count
- Source: src/editor/cursorInfo.ts:42-50, src/state/workspace.ts:297-308
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Observe `[data-status="chars"]` and `[data-status="position"]`.
- Expected: `5자` and `줄 1, 열 6`.
- Pass/Fail check: chars text `5자`; position text `줄 1, 열 6`.

### V-0275 | The disabled MathLive shortcut arctg does not convert when typed in math (input arctg), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, t, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `arctg` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `arctg`.

### V-0276 | Copying leaves \operatorname* from argmax untouched
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:144-162, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\operatorname*{\\mathrm{arg~max}}_{x}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\operatorname*{\mathrm{arg~max}}_{x}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\operatorname*{\mathrm{arg~max}}_{x}$` (byte for byte).

### V-0277 | When writing to the clipboard fails, copy all shows 복사하지 못했습니다
- Conventions: set 1
- Manual-only: no
- Area: copy all failure
- Source: src/commands/exportCommands.ts:27-38
- Preconditions: Fresh start.
- Steps:
  1. Run `navigator.clipboard.writeText = () => Promise.reject(new Error('denied'))`.
  2. Press the keys a, b one at a time.
  3. Press Ctrl+Shift+C.
  4. Wait 150 ms.
  5. Observe the `mode` cell.
- Expected: ` · 복사하지 못했습니다`.
- Pass/Fail check: notice text.

### V-0278 | Typing +- inside math produces \pm
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:135
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys +, - one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\pm`.
- Pass/Fail check: field value `\pm`.

### V-0279 | Esc closes an open menu without leaving the math being edited
- Conventions: set 1
- Manual-only: no
- Area: menu bar / math
- Source: src/shell/MenuBar.tsx:41-45
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Left-click `.bar .menu` with text `편집`.
  4. Press Escape.
  5. Press the key y.
  6. Observe `.dd`, the focused element and the math value.
- Expected: dropdown gone; `MATH-FIELD`; `xy`.
- Pass/Fail check: as stated.

### V-0280 | Two aligned lines typed in block math copy as \begin{aligned} a &=b \\ &=c \end{aligned} inside $$
- Conventions: set 2
- Manual-only: no
- Area: Block math / multi-line copy
- Source: src/editor/serialize/aligned.ts:260-266, src/editor/serialize/toLatex.ts:72-78
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Wait 200 ms.
  8. Observe the clipboard text.
- Expected: `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`.
- Pass/Fail check: clipboard equals that string.

### V-0281 | Ctrl+S on a note with unknown math commands still downloads and warns with the number of invalid formulas
- Conventions: set 2
- Manual-only: no
- Area: Export / validation
- Source: src/commands/exportCommands.ts:45-50, src/editor/serialize/validate.ts:10-28
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted. Downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"\\foo"}},{"type":"mathInline","attrs":{"latex":"\\bar{x}"}},{"type":"mathInline","attrs":{"latex":"\\baz"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+S.
  6. Wait 100 ms.
  7. Observe the download and the status bar mode cell.
- Expected: A file `S.md` is downloaded with content `a$\foo$ $\bar{x}$ $\baz$\n`; the mode cell reads `문장 모드 · 수식 2개에 알 수 없는 명령이 있습니다` (\bar{x} is valid).
- Pass/Fail check: Download happened and the notice text names 2 formulas.

### V-0282 | Alt+N while the rename box is open commits the typed name and opens a new note
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
- Source: src/shell/TabBar.tsx:61-65, src/commands/keymap.ts:53-68
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `one`.
  2. Press F2.
  3. Type `R`.
  4. Press Alt+N.
  5. Wait 200 ms.
  6. Observe the `.tab` elements in order (titles, and which has class `on`).
  7. Count `.tab-rename`.
- Expected: Tabs `R`, `제목 없음` (active); no rename box; focus on `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0283 | Importing a backup asks for confirmation, adds missing notes, replaces older ones and opens no new tabs
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Browser at http://localhost:5173/; a file `ok.json` containing `{"app":"simplelatex","version":1,"exportedAt":1,"notes":[{"version":1,"id":"aaa","title":"Alpha2","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha new"}]}]},"updatedAt":2000},{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta"}]}]},"updatedAt":1500},{"bad":1}],"broken":{"ccc":"raw-c","x:y":"no"}}`.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha old"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Click the gear icon.
  5. Click `가져오기…`.
  6. In the file chooser select the file.
  7. Read the confirm text and click OK.
  8. Wait 300 ms.
  9. Read the status bar mode cell `[data-status="mode"]`.
  10. Observe the `.tab` elements in order (titles, and which has class `on`).
  11. List localStorage keys.
  12. Press Ctrl+O and read the titles.
- Expected: Confirm `노트 2개를 가져올까요? 같은 노트가 있으면 더 최근에 고친 쪽을 남깁니다.`; notice `노트 2개를 가져왔습니다`; tabs unchanged (`제목 없음`); keys include `simplelatex:note:aaa`, `simplelatex:note:bbb`, `simplelatex:note:ccc:broken` and nothing for `x:y`; dialog lists `Alpha2`, `Beta`.
- Pass/Fail check: As stated.

### V-0284 | Typing a<=b in an inline math field converts it to a\le b
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:137, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, <, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\le b`.
- Pass/Fail check: `document.activeElement.value` equals `a\le b` exactly (read before the final Escape).

### V-0285 | Typing chi inside math produces \chi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:83
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, h, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\chi`.
- Pass/Fail check: field value exactly `\chi`.

### V-0286 | Inline math in the first line appears in the auto title as its normalised LaTeX
- Conventions: set 3
- Manual-only: no
- Area: Titles / auto title
- Source: src/state/notes.ts:21-29
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, ^, 2 one at a time
  3. Press Escape
  4. Press the keys Space, i, s one at a time
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "x^2 is".
- Pass/Fail check: Active tab title === "x^2 is".

### V-0287 | The disabled MathLive shortcut mi does not convert when typed in math (input mi), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `mi` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `mi`.

### V-0288 | Clicking the zoom cell in the status bar resets the zoom to 100%
- Conventions: set 1
- Manual-only: no
- Area: status bar / zoom
- Source: src/shell/StatusBar.tsx:31-37
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+=.
  2. Press Ctrl+=.
  3. Observe `[data-status="zoom"]`.
  4. Left-click `[data-status="zoom"]`.
  5. Observe `[data-status="zoom"]` and `#editor` style `font-size`.
- Expected: `120%`, then `100%` and `15px`.
- Pass/Fail check: texts and `document.getElementById('editor').style.fontSize === '15px'`.

### V-0289 | Importing a newer copy of a note open in an inactive tab updates that tab's title and content
- Conventions: set 1
- Manual-only: no
- Area: backup import
- Source: src/state/workspace.ts:624-628
- Preconditions: Notes `n1` (active, text `one`) and `n2` (inactive tab, text `two`, updatedAt T) are open; a backup has `n2` titled `TWO` text `TWO` at T+100000; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the second tab's title.
  5. Left-click the second `.tab`.
  6. Observe the editor text.
- Expected: tab `TWO`; editor `TWO`.
- Pass/Fail check: as stated.

### V-0290 | In inline math, typing hat produces a hat accent over a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:46, src/editor/mathlive/shortcutCatalog.ts:118
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys h, a, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\hat{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\hat{\placeholder{}}` exactly.

### V-0291 | Ctrl+Shift+M with the caret in the middle of a paragraph splits the paragraph and inserts the block math between the halves
- Conventions: set 3
- Manual-only: no
- Area: Block math / insertion
- Source: src/editor/nodes/mathKeymap.ts:62-66
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c, d, e, f one at a time
  2. Press ArrowLeft
  3. Press ArrowLeft
  4. Press ArrowLeft
  5. Press Ctrl+Shift+M
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph "abc", mathBlock "", paragraph "def".
- Pass/Fail check: JSON content = [paragraph "abc", mathBlock "", paragraph "def"].

### V-0292 | Typing ( in math inserts an auto-sized pair of parentheses
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:40, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key (
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left(\right)`.
- Pass/Fail check: `document.activeElement.value` equals `\left(\right)` exactly (read before the final Escape).

### V-0293 | With the real Korean IME active Alt+N creates a new note
- Conventions: set 2
- Manual-only: yes
- Area: Tabs / keymap
- Source: src/editor/keys.ts, src/commands/keymap.ts:35
- Preconditions: Real Chrome at http://localhost:5173/ after `localStorage.clear()` and reload; Windows Korean IME installed.
- Steps:
  1. Type `abc`.
  2. Press the 한/영 key to switch to Korean input.
  3. Press Alt+N.
  4. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: A new active `제목 없음` tab appears to the right; no jamo is inserted into the note.
- Pass/Fail check: Two tabs; first note text is still `abc`.

### V-0294 | In real Chrome Ctrl+Shift+C copies the note and does not open the DevTools element picker
- Conventions: set 2
- Manual-only: yes
- Area: Copy all / browser
- Source: src/commands/keymap.ts:41, src/commands/keymap.ts:64
- Preconditions: Real Chrome at http://localhost:5173/, DevTools closed.
- Steps:
  1. Type `abc`.
  2. Press Ctrl+Shift+C.
  3. Observe the screen.
  4. Paste into any text field outside the app.
- Expected: DevTools does not open; the paste shows `abc`.
- Pass/Fail check: No DevTools window appears.

### V-0295 | The close icon of a tab is hidden on an inactive tab that is not hovered and visible on the active tab and on hover
- Conventions: set 1
- Manual-only: no
- Area: tab bar styling
- Source: src/styles/app.css:17-18
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Alt+N.
  3. Move the mouse to the center of the editor (away from the tab bar).
  4. Observe `getComputedStyle(document.querySelectorAll('.tab')[0].querySelector('.tab-close')).visibility`.
  5. Observe the same property for `.tab.on .tab-close`.
  6. Move the mouse over the first `.tab`.
  7. Observe the same property for the first tab's `.tab-close`.
- Expected: inactive unhovered: `hidden`; active: `visible`; hovered inactive: `visible`.
- Pass/Fail check: the three computed visibility values in order `hidden`, `visible`, `visible`.

### V-0296 | A manually renamed title no longer follows the note content when the content changes
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/state/workspace.ts:283-289
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys C, u, s one at a time
  3. Press Enter
  4. Press End
  5. Press the key Z
  6. Wait 100 ms
  7. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title stays "Cus".
- Pass/Fail check: Active tab title === "Cus".

### V-0297 | Typing sin inside math produces the function \sin
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, i, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\sin`.
- Pass/Fail check: field value exactly `\sin`.

### V-0298 | Pressing Enter while typing a backslash command completes the command and does not exit the inline math
- Conventions: set 3
- Manual-only: no
- Area: Math / LaTeX command mode
- Source: src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key \ (Backslash)
  3. Press the keys b, e, t, a one at a time
  4. Press Enter
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console and `document.activeElement.mode`
  6. Observe the text of `.status [data-status="mode"]`
- Expected: Value "\beta", mode "math", focus still in the field, status 수식 모드.
- Pass/Fail check: Field value `\beta`; mode cell "수식 모드".

### V-0299 | An aligned with one real line and one empty line is output as the single line without aligned
- Conventions: set 1
- Manual-only: no
- Area: normalize / aligned tidy
- Source: src/editor/serialize/aligned.ts:250-258, src/editor/serialize/normalize.ts:256-260
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}a&=b\\&\end{aligned}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$a=b$`.
- Pass/Fail check: exact string.

### V-0300 | Letters, Enter and Ctrl+Z typed while the settings popover is open do not reach the note
- Conventions: set 3
- Manual-only: no
- Area: Settings / key blocking
- Source: src/shell/SettingsPopover.tsx:51-64
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Wait 700 ms
  3. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  4. Press the keys z, z one at a time
  5. Press Enter
  6. Press Ctrl+Z
  7. Press Escape
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Note still "ab".
- Pass/Fail check: As stated.
