# Verifier items V-1801 to V-1834

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-1801 | Shift+Home in a paragraph containing inline math selects from the caret back to the start of the line
- Conventions: set 2
- Manual-only: no
- Area: Text editing / selection
- Source: src/editor/nodes/mathKeymap.ts:104 (modified keys are not intercepted)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Press Shift+Home.
  7. Observe the editor selection JSON.
- Expected: `{"type":"text","anchor":6,"head":1}`; focus stays in `.ProseMirror` (the math is not entered).
- Pass/Fail check: anchor 6, head 1; activeElement `.ProseMirror`.

### V-1802 | Enter in the rename box saves the new title and returns focus to the editor
- Conventions: set 1
- Manual-only: no
- Area: rename
- Source: src/shell/TabBar.tsx:51-55, src/state/workspace.ts:510-528
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press F2.
  3. Press the keys M, y one at a time.
  4. Press Enter.
  5. Press the key d.
  6. Observe the tab title, the editor text and the stored note.
- Expected: title `My`; editor `abcd`; stored `title:"My"`, `titleEdited:true`.
- Pass/Fail check: as stated.

### V-1803 | Ctrl+C inside an inline math field copies the selected formula as $...$ text
- Conventions: set 3
- Manual-only: no
- Area: Copy inside math
- Source: src/editor/mathlive/setup.ts:29-34
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"\\frac{1}{2}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press Ctrl+A
  4. Dispatch a composed `copy` ClipboardEvent on the math field's `[part=keyboard-sink]` (manually: press Ctrl+C)
  5. Observe `getData("text/plain")`
- Expected: text/plain "$\frac{1}{2}$".
- Pass/Fail check: text/plain === `$\frac{1}{2}$`.

### V-1804 | Typing rm then N inside math gives upright \mathrm{N}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / styled placeholders
- Source: src/editor/mathlive/styledPlaceholder.ts:16,58-64, src/editor/mathlive/shortcuts.ts:59
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, m one at a time (about 35 ms apart).
  3. Press the key N.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathrm{N}`.
- Pass/Fail check: field value exactly that string.

### V-1805 | A stored note whose id does not match its storage key is skipped as unreadable
- Conventions: set 2
- Manual-only: no
- Area: Persistence / corrupt data
- Source: src/state/notes.ts:81-92, src/state/notes.ts:135-161, src/state/workspace.ts:175
- Preconditions: Browser at http://localhost:5173/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ddd","title":"C","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"c"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Read the status bar mode cell `[data-status="mode"]`.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Mode cell `문장 모드 · 읽을 수 없는 노트 1개를 건너뛰었습니다`; one tab `제목 없음`; the bad key is left in storage untouched.
- Pass/Fail check: Notice text exact; `localStorage.getItem(key)` unchanged.

### V-1806 | Ctrl+C with an empty selection in the text is not intercepted by the app
- Conventions: set 3
- Manual-only: no
- Area: Copy selection
- Source: src/editor/serialize/clipboard.ts:27
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a synthetic `copy` ClipboardEvent with a fresh DataTransfer on `document.activeElement` (automation workaround; manually press Ctrl+C)
  2. Observe whether the event was defaultPrevented and `getData("text/plain")`
- Expected: Not prevented; nothing written by the app.
- Pass/Fail check: `defaultPrevented === false`; text/plain "".

### V-1807 | Ctrl+Shift+C inside a math field whose content was all deleted omits that math and keeps focus in the field
- Conventions: set 2
- Manual-only: no
- Area: Copy all / emptied math
- Source: src/commands/exportCommands.ts:7-19
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the key t.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Wait 100 ms.
  5. Press Backspace.
  6. Press Backspace.
  7. Press Ctrl+Shift+C.
  8. Wait 200 ms.
  9. Observe the clipboard, the document JSON and `document.activeElement`.
- Expected: Clipboard `t`; the document still holds the last committed latex (`x`) because empty values are not committed; focus `MATH-FIELD`.
- Pass/Fail check: clipboard `t`; activeElement `MATH-FIELD`.

### V-1808 | Math fields switch to light-on-dark colours in the dark theme
- Conventions: set 3
- Manual-only: no
- Area: Settings / theme
- Source: src/styles/theme.css:1-51, src/styles/app.css:72-86
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"dark","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x^2"}}]}]},"updatedAt":1700000000000}`. Reload; dark theme active. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `getComputedStyle(document.querySelector("math-field")).color`
  2. Look at the rendered x² on screen
- Expected: A light text colour; the formula is readable against the dark background.
- Pass/Fail check: Computed colour is light (each RGB channel > 150).

### V-1809 | Typing argmax in an inline math field converts it to \operatorname*{\mathrm{arg~max}}_{\placeholder{}}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, g, m, a, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}` exactly (read before the final Escape).

### V-1810 | Typing a-+b inside math produces a\mp b
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:62
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, -, +, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `a\mp b`.
- Pass/Fail check: field value exactly that string.

### V-1811 | Backspace right after the unit shortcut 3km goes back to 3k instead of deleting the whole unit
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, k, m one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `3k`.
- Pass/Fail check: `document.activeElement.value` equals `3k` exactly (read before the final Escape).

### V-1812 | The 파일·편집 group lists the menu shortcuts plus 선택 영역을 LaTeX로 복사 Ctrl+C
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel content
- Source: src/shell/ShortcutPanel.tsx:21-24,47
- Preconditions: Fresh start; panel open.
- Steps:
  1. Observe the label and `kbd` texts of each `.keys-row[data-group="파일·편집"]`.
- Expected: 새 노트 Alt+N; 노트 열기 Ctrl+O; 이름 바꾸기 F2; 파일로 내보내기 Ctrl+S; 실행 취소 Ctrl+Z; 다시 실행 Ctrl+Y; 전체를 LaTeX로 복사 Ctrl+Shift+C; 선택 영역을 LaTeX로 복사 Ctrl+C (노트 삭제 has no key and is not listed).
- Pass/Fail check: exact rows in order.

### V-1813 | Ctrl+O while the settings popover is open replaces it with the open-note dialog
- Conventions: set 2
- Manual-only: no
- Area: Settings
- Source: src/state/workspace.ts:452-461
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Press Ctrl+O.
  3. Count `.settings` and `.open-dialog`.
- Expected: 0 and 1.
- Pass/Fail check: As stated.

### V-1814 | Zoom also scales the rendered math in the editor
- Conventions: set 1
- Manual-only: no
- Area: zoom scope
- Source: src/state/zoom.ts:21-22, src/styles/app.css:67,73
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Escape.
  4. Observe the height of `.math-inline math-field`.
  5. Press Ctrl+= five times.
  6. Observe the height again.
- Expected: about 1.5× larger.
- Pass/Fail check: ratio between 1.3 and 1.7.

### V-1815 | In inline math, typing ell produces \ell
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:58, src/editor/mathlive/shortcutCatalog.ts:130
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, l, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ell`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ell` exactly.

### V-1816 | Switching to another browser tab saves pending typing immediately (visibility hidden flush)
- Conventions: set 3
- Manual-only: yes
- Area: Autosave / flush
- Source: src/state/workspace.ts:314-316
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a second browser tab open.
- Steps:
  1. Press the keys v, i, s one at a time
  2. Within 300 ms press Ctrl+Tab to switch to the other browser tab
  3. Wait 2 seconds, then press Ctrl+Shift+Tab to return to the app tab
  4. Observe `localStorage.getItem('simplelatex:session')` in the DevTools console and the note key value for the active note
- Expected: The note key holds "vis"; the save happened when the tab was hidden (the status bar shows 자동 저장됨 on return).
- Pass/Fail check: Stored doc contains "vis".

### V-1817 | Copy all puts a line without a relation operator into the right cell after the ampersand
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a+b&\\\\c&\\end{aligned}"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$\begin{aligned} &a+b \\ &c \end{aligned}$$`.
- Pass/Fail check: clipboard equals `t\n\n$$\begin{aligned} &a+b \\ &c \end{aligned}$$` where \n is a line feed.

### V-1818 | 편집 → 인라인 수식 넣기 inserts inline math, focuses it and closes the menu
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `편집` → `인라인 수식 넣기`.
  2. Wait 150 ms.
  3. Observe focus and count `.dd`.
- Expected: MATH-FIELD; 0.
- Pass/Fail check: As stated.

### V-1819 | A \command unknown to KaTeX triggers the 수식 1개에 알 수 없는 명령이 있습니다 warning on copy-all
- Conventions: set 1
- Manual-only: no
- Area: KaTeX validation
- Source: src/editor/serialize/validate.ts:23-28, src/commands/exportCommands.ts:21-39
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Escape.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard text and `[data-status="mode"] .notice`.
- Expected: clipboard `$\foo$`; notice ` · 수식 1개에 알 수 없는 명령이 있습니다`; the success notice is not shown.
- Pass/Fail check: as stated.

### V-1820 | In inline math, typing sgn produces \operatorname{sgn}
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:29, src/editor/mathlive/shortcutCatalog.ts:60
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, g, n one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{sgn}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{sgn}` exactly.

### V-1821 | Copying drops a trailing control space \ at the end of a formula together with its backslash
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:87-102, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\ "}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$a$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$a$` (byte for byte).

### V-1822 | After Enter then Esc in block math one Ctrl+Z returns to the state before the Enter
- Conventions: set 1
- Manual-only: no
- Area: undo grouping (row edits)
- Source: src/editor/nodes/mathNodeView.ts:194-200,258-277,414-435
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Wait 600 ms.
  4. Press Enter.
  5. Press Escape.
  6. Wait 100 ms.
  7. Press Ctrl+Z.
  8. Observe the mathBlock latex.
- Expected: `a=b`.
- Pass/Fail check: latex exactly `a=b`.

### V-1823 | Ctrl+wheel deltas separated by more than 300 ms are not added together
- Conventions: set 1
- Manual-only: no
- Area: zoom wheel
- Source: src/commands/keymap.ts:75-76
- Preconditions: Fresh start.
- Steps:
  1. Hold Ctrl.
  2. Wheel by deltaY +30.
  3. Wait 400 ms.
  4. Wheel by deltaY +30.
  5. Release Ctrl.
  6. Observe the `zoom` cell.
- Expected: `100%`.
- Pass/Fail check: exact text.

### V-1824 | Backspace after an ordinary typed letter (no shortcut) deletes only that letter
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:75-77
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, b one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `a`.
- Pass/Fail check: `document.activeElement.value` equals `a` exactly (read before the final Escape).

### V-1825 | Typing vec F / m inside math makes the whole accent the numerator: \frac{\vec{F}}{m}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:45-47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, /, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\frac{\vec{F}}{m}`.
- Pass/Fail check: field value exactly that string.

### V-1826 | Typing a digit into the still-empty vec accent puts the digit inside the accent: vec 2 gives \vec{2}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:30-37
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, 2 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{2}`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{2}` exactly (read before the final Escape).

### V-1827 | Copying a selection also writes the internal application/x-simplelatex+json format
- Conventions: set 2
- Manual-only: no
- Area: Copy selection / internal format
- Source: src/editor/serialize/clipboard.ts:7-8,30-33
- Preconditions: Browser at http://localhost:5173/ after `localStorage.clear()`, with localStorage key `simplelatex:note:aaa` set to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" world"}]},{"type":"mathBlock","attrs":{"latex":"E=mc^2"}},{"type":"paragraph","content":[{"type":"text","text":"tail"}]}]}}` and `simplelatex:session` set to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`, then the page reloaded; the text selection runs from just after `he` in `hello` to just after `tai` in `tail` (left-click after `he`, then Shift+left-click after `tai`; or run `window.__simplelatex.editor.commands.setTextSelection({from:3,to:20})`).
- Steps:
  1. Dispatch a synthetic `copy` ClipboardEvent (with a new DataTransfer) at the `.ProseMirror` element.
  2. Observe `clipboardData.getData('application/x-simplelatex+json')` and `event.defaultPrevented`.
- Expected: A JSON string starting with `{"content":[{"type":"paragraph"` that contains a `mathInline` and a `mathBlock`; defaultPrevented true.
- Pass/Fail check: `JSON.parse(data).content` exists; defaultPrevented true.

### V-1828 | After typing text, pausing, inserting and filling an inline math and exiting, a single Ctrl+Z removes the whole math including its content
- Conventions: set 3
- Manual-only: no
- Area: Undo / math insert grouping
- Source: src/editor/nodes/mathNodeView.ts:42-46, src/editor/nodes/mathNodeView.ts:318-322, src/editor/nodes/mathKeymap.ts:35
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
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The document returns to text "ab" only (insertion and first commit form one undo unit; no empty math left behind).
- Pass/Fail check: Document JSON = one paragraph with text "ab" and no mathInline.

### V-1829 | The X button in the panel header closes the panel
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel
- Source: src/shell/ShortcutPanel.tsx:100
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys-close`.
  2. Observe `.keys`.
- Expected: absent.
- Pass/Fail check: as stated.

### V-1830 | Typing str inside math does not convert the trailing tr because it follows a letter
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / context rules
- Source: src/editor/mathlive/shortcuts.ts:5-6,25
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, t, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `str` (plain letters).
- Pass/Fail check: field value `str` with no `\operatorname`.

### V-1831 | An empty new tab is not restored after a reload and the selection falls back to the first tab
- Conventions: set 1
- Manual-only: no
- Area: session restore
- Source: src/state/workspace.ts:166-173
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Wait 600 ms.
  4. Reload the page.
  5. Observe the tabs.
- Expected: `*A` only.
- Pass/Fail check: as stated.

### V-1832 | When every localStorage call throws, the app still starts and shows 저장 실패
- Conventions: set 1
- Manual-only: no
- Area: storage unavailable
- Source: src/state/storage.ts:9-25
- Preconditions: An init script makes `Storage.prototype.getItem`, `setItem`, `removeItem` and `key` throw.
- Steps:
  1. Load the page.
  2. Press the keys a, b one at a time.
  3. Wait 600 ms.
  4. Observe the editor and the `save` cell.
- Expected: the editor works (`ab`); `저장 실패`.
- Pass/Fail check: as stated.

### V-1833 | Typing chi in an inline math field converts it to the Greek letter \chi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:83, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, h, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\chi`.
- Pass/Fail check: `document.activeElement.value` equals `\chi` exactly (read before the final Escape).

### V-1834 | Typing lb inside math stays the letters lb because the built-in unit shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:92
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `lb`.
- Pass/Fail check: field value exactly `lb`.
