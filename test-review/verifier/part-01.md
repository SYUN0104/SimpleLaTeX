# Verifier items V-0001 to V-0100

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0001 | Enter in an empty block math does nothing: no line is added and the field stays empty
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line
- Source: src/editor/mathlive/align.ts:182
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press Enter
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Block latex is plain "x" (no aligned environment).
- Pass/Fail check: mathBlock latex exactly "x".

### V-0002 | ArrowLeft at the start of the first line of aligned block math leaves the math to the end of the paragraph before it
- Conventions: set 2
- Manual-only: no
- Area: Block math / arrow exit
- Source: src/editor/nodes/mathNodeView.ts:373-380,490-492
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, o, p one at a time.
  2. Press Enter.
  3. Press Ctrl+Shift+M.
  4. Press the keys a, =, b one at a time.
  5. Press Enter.
  6. Press the keys =, c one at a time.
  7. Press ArrowUp.
  8. Press Home.
  9. Press ArrowLeft repeatedly, one press at a time, observing `document.activeElement` after each press, and stop at the first press after which it is the `.ProseMirror` div.
  10. Observe the selection JSON.
- Expected: The math is left by an ArrowLeft press (not trapped by the clamp); caret at the end of `top` (anchor 4).
- Pass/Fail check: activeElement `.ProseMirror` and selection anchor 4 at the moment focus leaves.

### V-0003 | Typing arccosh in an inline math field converts it to \operatorname{arccosh}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, o, s, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccosh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccosh}` exactly (read before the final Escape).

### V-0004 | Ctrl+/ opens the shortcut panel to the right of the editor without taking focus, and pressing it again closes the panel
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx:61-64, src/commands/keymap.ts:42
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Observe whether `.keys` exists
  3. Observe `document.activeElement.tagName` and `document.activeElement.className`
  4. Press the key a
  5. Observe the editor text
  6. Press Ctrl+/
  7. Observe whether `.keys` exists
- Expected: Panel shown; editor still focused and receives "a"; panel hidden after the second Ctrl+/.
- Pass/Fail check: As stated.

### V-0005 | The backup includes the preserved original of an unreadable note
- Conventions: set 1
- Manual-only: no
- Area: backup export
- Source: src/state/workspace.ts:578-583
- Preconditions: Storage holds a valid note `n1` and `simplelatex:note:bad` = `{broken`; reloaded.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="export"]`.
  3. Observe `broken` in the file.
- Expected: `{"bad":"{broken"}`.
- Pass/Fail check: as stated.

### V-0006 | Shift+Enter does not insert a line break inside a paragraph
- Conventions: set 3
- Manual-only: no
- Area: Text editing
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Shift+Enter
  3. Press the key c
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Per observed behaviour no hardBreak is created (the app has no line-break node).
- Pass/Fail check: No hardBreak in JSON.

### V-0007 | With a forward range selection the status bar position reports the selection end
- Conventions: set 2
- Manual-only: no
- Area: Status bar / selection
- Source: src/editor/cursorInfo.ts:23-40
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, d one at a time.
  2. Press ArrowLeft.
  3. Press ArrowLeft.
  4. Press ArrowLeft.
  5. Press ArrowLeft.
  6. Press Shift+ArrowRight.
  7. Press Shift+ArrowRight.
  8. Observe `[data-status="position"]`.
- Expected: `줄 1, 열 3` (selection `ab`, end after `b`).
- Pass/Fail check: position text equals `줄 1, 열 3`.

### V-0008 | Escape in block math moves the caret into the paragraph after the block so typing continues there
- Conventions: set 2
- Manual-only: no
- Area: Block math / exit
- Source: src/editor/nodes/mathNodeView.ts:486-489
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press Escape.
  4. Press the keys a, f, t, e, r one at a time.
  5. Observe the document JSON and `[data-status="position"]`.
- Expected: `[mathBlock "x", paragraph "after"]`; position `줄 2, 열 6`.
- Pass/Fail check: JSON and position as stated.

### V-0009 | Typing oint inside math produces \oint
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / calculus
- Source: src/editor/mathlive/shortcuts.ts:33
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, i, n, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\oint`.
- Pass/Fail check: field value exactly `\oint`.

### V-0010 | Searching for a key combination text such as ctrl+shift finds the rows whose keys contain it
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/shell/ShortcutPanel.tsx:58
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys c, t, r, l, +, s, h, i, f, t one at a time
  4. Observe the visible rows, `[...document.querySelectorAll(".keys-row")].map(r => r.textContent)`
- Expected: Rows 블록 수식 Ctrl+Shift+M and 전체를 LaTeX로 복사 Ctrl+Shift+C.
- Pass/Fail check: Exactly those two rows.

### V-0011 | Typing { in math inserts an auto-sized pair of braces
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:40, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key {
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\lbrace\right\rbrace`.
- Pass/Fail check: `document.activeElement.value` equals `\left\lbrace\right\rbrace` exactly (read before the final Escape).

### V-0012 | Typing cbrt in math converts to a cube root with an empty radicand
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:38, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, b, r, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sqrt[3]{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\sqrt[3]{\placeholder{}}` exactly (read before the final Escape).

### V-0013 | Cutting a selection with Ctrl+X removes it from the note and puts its LaTeX on the clipboard
- Conventions: set 2
- Manual-only: no
- Area: Cut
- Source: src/editor/serialize/clipboard.ts:35-37
- Preconditions: Browser at http://localhost:5173/ after `localStorage.clear()`, with localStorage key `simplelatex:note:aaa` set to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" world"}]},{"type":"mathBlock","attrs":{"latex":"E=mc^2"}},{"type":"paragraph","content":[{"type":"text","text":"tail"}]}]}}` and `simplelatex:session` set to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`, then the page reloaded; the text selection runs from just after `he` in `hello` to just after `tai` in `tail` (left-click after `he`, then Shift+left-click after `tai`; or run `window.__simplelatex.editor.commands.setTextSelection({from:3,to:20})`).
- Steps:
  1. Press Ctrl+X (in automation dispatch a synthetic `cut` ClipboardEvent at `.ProseMirror`).
  2. Observe the clipboard text/plain and the document JSON.
- Expected: Clipboard `llo $x^2$ world\n\n$$E=mc^2$$\n\ntai`; the document becomes a single paragraph `hel` (`he` before the selection joined with the `l` left over from `tail`), with no math nodes.
- Pass/Fail check: `getJSON()` equals `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hel"}]}]}`.

### V-0014 | Typing dv in math converts to a derivative fraction d□/d□ with upright d
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:36, src/editor/mathlive/shortcutCatalog.ts:106, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, v one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\frac{\mathrm{d}\placeholder{}}{\mathrm{d}\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\frac{\mathrm{d}\placeholder{}}{\mathrm{d}\placeholder{}}` exactly (read before the final Escape).

### V-0015 | The disabled MathLive shortcut EE does not convert when typed in math (input EE), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys E, E one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `EE` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `EE`.

### V-0016 | Choosing 밝게 switches to the light theme
- Conventions: set 1
- Manual-only: no
- Area: theme
- Source: src/styles/theme.css:37-51
- Preconditions: Fresh start; dark theme chosen.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]` if the popover is closed.
  2. Left-click `[data-theme-choice="light"]`.
  3. Observe `data-theme` and the editor background.
- Expected: `light`; `rgb(255, 255, 255)`.
- Pass/Fail check: as stated.

### V-0017 | Pasting an internal payload whose math latex is not a string is rejected and the plain text is pasted instead
- Conventions: set 3
- Manual-only: no
- Area: Paste / robustness
- Source: src/editor/serialize/clipboard.ts:58-68
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a `paste` ClipboardEvent on the editor with text/plain "plain" and application/x-simplelatex+json `{"content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":5}}]}]}`
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Text "plain" inserted; no mathInline with a numeric latex.
- Pass/Fail check: JSON contains text "plain" and no mathInline.

### V-0018 | The block math icon in the menu bar inserts a block math
- Conventions: set 3
- Manual-only: no
- Area: Menus / icons
- Source: src/shell/MenuBar.tsx:95-99
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `[data-command="edit.blockMath"]`
  2. Press the key y
  3. Press Escape
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: mathBlock "y".
- Pass/Fail check: As stated.

### V-0019 | Typing ~~ inside math produces \approx
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:139
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys ~, ~ one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\approx`.
- Pass/Fail check: field value exactly `\approx`.

### V-0020 | In inline math, typing para produces \parallel
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:69, src/editor/mathlive/shortcutCatalog.ts:144
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, a, r, a one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\parallel`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\parallel` exactly.

### V-0021 | Typing vec F times B inside math moves the converted \times out of the accent: \vec{F}\times B
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:53-74
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, e, c, F, t, i, m, e, s, B one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\vec{F}\times B`.
- Pass/Fail check: field value exactly that string (not `\vec{F\times B}`).

### V-0022 | Typing gcd in an inline math field converts it to \gcd
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:57, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys g, c, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\gcd`.
- Pass/Fail check: `document.activeElement.value` equals `\gcd` exactly (read before the final Escape).

### V-0023 | Copying drops a trailing line break \\ at the end of a formula so it cannot hide the closing $
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:243-250, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\\\"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$a$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$a$` (byte for byte).

### V-0024 | Backspace in an otherwise empty math field while typing a backslash command does not delete the math node
- Conventions: set 3
- Manual-only: no
- Area: Math / LaTeX command mode
- Source: src/editor/nodes/mathNodeView.ts:298-303, src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key \ (Backslash)
  3. Press the key a
  4. Press Backspace
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console and `document.activeElement.mode`
- Expected: Focus remains in the math field (mode "latex", value ""), the math node is not removed.
- Pass/Fail check: activeElement is MATH-FIELD; document still contains one mathInline.

### V-0025 | Typing in a multi-line block math while the caret is at the very end never attaches characters outside the aligned environment
- Conventions: set 3
- Manual-only: no
- Area: Block math / caret clamping
- Source: src/editor/mathlive/align.ts:112-125, src/editor/nodes/mathNodeView.ts:236-238
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&=c\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Press Ctrl+End
  3. Press the keys +, d one at a time
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The characters are inside the last cell: latex ends with `=c+d\end{aligned}` and nothing follows `\end{aligned}`.
- Pass/Fail check: mathBlock latex ends with `\end{aligned}`.

### V-0026 | Pasting an internal-format payload whose math latex is not a string falls back to the plain-text payload
- Conventions: set 2
- Manual-only: no
- Area: Paste / robustness
- Source: src/editor/serialize/clipboard.ts:58-68
- Preconditions: Fresh start.
- Steps:
  1. Dispatch a synthetic `paste` event at `.ProseMirror` with `application/x-simplelatex+json` = `{"content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":5}}]}]}` and `text/plain` = `fb2`.
  2. Observe the document JSON.
- Expected: Paragraph `fb2`; no math node with numeric latex.
- Pass/Fail check: no `mathInline` in JSON; text `fb2` present.

### V-0027 | Typing QQ inside math produces \mathbb{Q}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:147
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys Q, Q one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbb{Q}`.
- Pass/Fail check: field value exactly `\mathbb{Q}`.

### V-0028 | Typing rank in an inline math field converts it to \operatorname{rank}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:26, src/editor/mathlive/shortcutCatalog.ts:56, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, a, n, k one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{rank}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{rank}` exactly (read before the final Escape).

### V-0029 | Typing a?=b inside math produces a \overset{?}{=} b
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / KaTeX compatibility
- Source: src/editor/mathlive/shortcuts.ts:82
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, ?, =, b one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `a\overset{?}{=}b`.
- Pass/Fail check: PASS if the value contains `\overset{?}{=}`.

### V-0030 | Backspace right after the shortcut alpha returns to the letters alph
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / shortcut Backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:12-13,83-84
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, l, p, h, a one at a time (about 35 ms apart).
  3. Press Backspace.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `alph`.
- Pass/Fail check: field value `alph`.

### V-0031 | Ctrl+S downloads the note as Markdown named after the auto title with forbidden file-name characters replaced by underscores
- Conventions: set 2
- Manual-only: no
- Area: Export / Ctrl+S
- Source: src/commands/commands.ts:70-78, src/state/notes.ts:61-65
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed; in automation read the file name from the anchor `download` attribute (hook `HTMLAnchorElement.prototype.click`) because headless Chrome reports non-ASCII names as `download`.
- Steps:
  1. Type `a:b*c?` (Shift for `:`, `*`, `?`).
  2. Press Ctrl+M.
  3. Press the keys x, ^ (Shift+6), 2 one at a time.
  4. Press Ctrl+S.
  5. Open the downloaded file.
- Expected: File name `a_b_c_x^2.md`; content `a:b*c?$x^2$\n` (one trailing line feed).
- Pass/Fail check: Name and content match exactly.

### V-0032 | Typing arccsch inside math produces \operatorname{arccsch}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, c, s, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arccsch}`.
- Pass/Fail check: field value exactly `\operatorname{arccsch}`.

### V-0033 | Copying replaces \unicode{"41} with the character A
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:178-200, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\unicode{\"41}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$A$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$A$` (byte for byte).

### V-0034 | Clicking outside the settings popover closes it
- Conventions: set 1
- Manual-only: no
- Area: settings
- Source: src/shell/SettingsPopover.tsx:46-50
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click inside `#editor .ProseMirror`.
  3. Observe `.settings`.
- Expected: absent.
- Pass/Fail check: as stated.

### V-0035 | Pressing Home right after leaving an inline math with Esc moves the caret to the start of the line
- Conventions: set 3
- Manual-only: no
- Area: Text editing / caret after math
- Source: src/editor/nodes/mathNodeView.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key x
  4. Press Escape
  5. Press Home
  6. Observe the text of `.status [data-status="position"]`
- Expected: "줄 1, 열 1".
- Pass/Fail check: As stated.

### V-0036 | With a touchpad pinch or two-finger Ctrl scroll the zoom changes gradually, not on every tiny event
- Conventions: set 2
- Manual-only: yes
- Area: View / zoom
- Source: src/commands/keymap.ts:49-81
- Preconditions: Real Chrome on a laptop with a precision touchpad at http://localhost:5173/.
- Steps:
  1. Hold Ctrl.
  2. Scroll slowly with two fingers upwards for about 1 cm.
  3. Read the zoom cell.
- Expected: The zoom rises by a few 10% steps, not by tens of steps.
- Pass/Fail check: Zoom ≤ 150%.

### V-0037 | ArrowUp from the paragraph below a block math enters the block with the caret at its end
- Conventions: set 2
- Manual-only: no
- Area: Block math / arrow entry
- Source: src/editor/nodes/mathKeymap.ts:133-134
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys x, y one at a time.
  3. Press Escape.
  4. Press the keys b, e, l, o, w one at a time.
  5. Press Home.
  6. Press ArrowUp.
  7. Press the key Q.
  8. Wait 100 ms.
  9. Observe `document.activeElement` and the math value.
- Expected: Focus `MATH-FIELD`; value `xyQ`.
- Pass/Fail check: math value equals `xyQ`.

### V-0038 | ArrowRight at the end of an inline math exits to the text after it
- Conventions: set 1
- Manual-only: no
- Area: inline math navigation
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key y.
  4. Press ArrowRight.
  5. Press the key z.
  6. Observe the editor JSON.
- Expected: text `ab`, math `y`, text `z`.
- Pass/Fail check: JSON order and values.

### V-0039 | Typing hbar in an inline math field converts it to \hbar
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:57, src/editor/mathlive/shortcutCatalog.ts:129, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys h, b, a, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\hbar`.
- Pass/Fail check: `document.activeElement.value` equals `\hbar` exactly (read before the final Escape).

### V-0040 | Holding Alt+N (key repeat) creates only one new note
- Conventions: set 1
- Manual-only: no
- Area: global keymap repeat
- Source: src/commands/keymap.ts:11,66
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Dispatch on `window` a keydown `{key:'n', code:'KeyN', altKey:true, repeat:false}`.
  3. Dispatch the same with `repeat:true` twice.
  4. Observe the tab count.
- Expected: 2 tabs.
- Pass/Fail check: tab count 2.

### V-0041 | Typing delta inside math produces \delta
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:66
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, l, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\delta`.
- Pass/Fail check: field value exactly `\delta`.

### V-0042 | Clicking another tab while renaming commits the name and switches tabs
- Conventions: set 1
- Manual-only: no
- Area: rename
- Source: src/shell/TabBar.tsx:18-23
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Press F2.
  5. Press the keys N, N one at a time.
  6. Left-click the first `.tab`.
  7. Observe the tab titles and `.tab.on`.
- Expected: titles `*A`, `NN`.
- Pass/Fail check: as stated.

### V-0043 | Ctrl+M in text inserts an empty inline math node at the caret and moves keyboard focus into it
- Conventions: set 2
- Manual-only: no
- Area: Inline math / insert
- Source: src/editor/nodes/mathKeymap.ts:26-39,146-151
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, Space one at a time.
  2. Press Ctrl+M.
  3. Observe `document.activeElement`, `[data-status="mode"]` and the document JSON.
- Expected: Active element is the `MATH-FIELD` inside `.math-inline`; mode `수식 모드`; document = paragraph `abc ` followed by `{"type":"mathInline","attrs":{"latex":""}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'`; JSON as stated.

### V-0044 | Ctrl+S, Ctrl+O and Ctrl+= never open the browser's own save, open or zoom features
- Conventions: set 1
- Manual-only: yes
- Area: global keymap / browser
- Source: src/commands/keymap.ts:64
- Preconditions: Real Chrome; Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+S.
  3. Observe: only the `ab.md` download appears; no Save Page As dialog.
  4. Press Ctrl+O.
  5. Observe: the app's dialog opens; no OS file-open dialog.
  6. Press Escape.
  7. Press Ctrl+=.
  8. Observe: no browser zoom bubble in the address bar.
- Expected: as observed in steps 3, 5 and 8.
- Pass/Fail check: no browser UI appears.

### V-0045 | The status bar character count does not count the break between paragraphs
- Conventions: set 1
- Manual-only: no
- Area: status bar
- Source: src/editor/cursorInfo.ts:42-50
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d one at a time.
  4. Observe the `chars` cell.
- Expected: `4자`.
- Pass/Fail check: chars text `4자`.

### V-0046 | 편집 menu items 실행 취소 and 다시 실행 undo and redo text edits and leave focus in the editor
- Conventions: set 2
- Manual-only: no
- Area: Menu / undo
- Source: src/commands/commands.ts:44-52,80-81; src/shell/MenuBar.tsx:54-57,76-85
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Wait 700 ms.
  3. Press the keys d, e, f one at a time.
  4. Left-click the `.menu` labelled `편집`.
  5. Left-click `.dd-item[data-command="edit.undo"]` (`실행 취소`).
  6. Observe paragraph text and `document.activeElement`.
  7. Left-click `편집`.
  8. Left-click `.dd-item[data-command="edit.redo"]` (`다시 실행`).
  9. Observe paragraph text.
- Expected: After undo `abc` with focus on `.ProseMirror`; after redo `abcdef`.
- Pass/Fail check: paragraph text values as stated; activeElement is `.ProseMirror`; the dropdown `.dd` is gone after each click.

### V-0047 | Typing \alpha then Enter completes the command and stays in the math field
- Conventions: set 1
- Manual-only: no
- Area: MathLive latex mode
- Source: src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h, a one at a time.
  3. Press Enter.
  4. Observe focus and the editor JSON.
- Expected: still in math; latex `\alpha`.
- Pass/Fail check: as stated.

### V-0048 | While an inline math field is being edited the status bar position shows the math node's position
- Conventions: set 1
- Manual-only: no
- Area: status bar / math
- Source: src/state/workspace.ts:297-308, src/editor/nodes/mathNodeView.ts:142-148
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c, space one at a time (space via `Press Space`).
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Observe the `position` cell.
- Expected: `줄 1, 열 5` (the math sits at column 5 regardless of the caret inside it).
- Pass/Fail check: exact text.

### V-0049 | Typing gamma inside math produces \gamma
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:65
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys g, a, m, m, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\gamma`.
- Pass/Fail check: field value exactly `\gamma`.

### V-0050 | Typing mod in an inline math field converts it to \bmod\placeholder{}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:57, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, o, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\bmod\placeholder{}`.
- Pass/Fail check: `document.activeElement.value` equals `\bmod\placeholder{}` exactly (read before the final Escape).

### V-0051 | ArrowLeft out of an empty inline math deletes the empty math
- Conventions: set 1
- Manual-only: no
- Area: inline math navigation / cleanup
- Source: src/editor/nodes/mathNodeView.ts:230-234,470-479
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press ArrowLeft.
  4. Press the key z.
  5. Observe the editor JSON.
- Expected: only text `abz`, no math node.
- Pass/Fail check: JSON has no mathInline.

### V-0052 | Typing defint in math converts to an integral with lower and upper limit placeholders
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:104, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, e, f, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\int_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\int_{\placeholder{}}^{\placeholder{}}` exactly (read before the final Escape).

### V-0053 | Small Ctrl+wheel deltas are accumulated until they reach one notch
- Conventions: set 2
- Manual-only: no
- Area: View / zoom wheel
- Source: src/commands/keymap.ts:49-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Mouse over the editor at (400, 300).
- Steps:
  1. Hold Ctrl.
  2. Scroll up one notch (deltaY −100) to reach 110%.
  3. Scroll down by deltaY 20.
  4. Wait 50 ms.
  5. Scroll down by deltaY 20.
  6. Wait 50 ms.
  7. Read the zoom cell.
  8. Scroll down by deltaY 20.
  9. Wait 50 ms.
  10. Read the zoom cell.
- Expected: `110%` after 40 px; `100%` after 60 px.
- Pass/Fail check: Zoom cell as stated.

### V-0054 | Typing epsilon in an inline math field converts it to the Greek letter \epsilon
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:67, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, p, s, i, l, o, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\epsilon`.
- Pass/Fail check: `document.activeElement.value` equals `\epsilon` exactly (read before the final Escape).

### V-0055 | Several unreadable notes are counted together in one notice
- Conventions: set 2
- Manual-only: no
- Area: Persistence / corrupt data
- Source: src/state/notes.ts:140-161
- Preconditions: Browser at http://localhost:5173/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{oops`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":2,"id":"bbb","title":"B","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]},"updatedAt":5}`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ddd","title":"C","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"c"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Read the status bar mode cell `[data-status="mode"]`.
- Expected: `문장 모드 · 읽을 수 없는 노트 3개를 건너뛰었습니다`.
- Pass/Fail check: Exact text.

### V-0056 | Ctrl+O in the search box opens the open-note dialog
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/commands/keymap.ts:17-24
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press Ctrl+O
  4. Observe whether `.open-dialog` exists
- Expected: Dialog open.
- Pass/Fail check: As stated.

### V-0057 | Ctrl+M while typing a backslash command completes the command and leaves the math
- Conventions: set 2
- Manual-only: no
- Area: Inline math / LaTeX command entry
- Source: src/editor/nodes/mathNodeView.ts:342-345,470-475,505-508
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, b, e, t, a one at a time.
  3. Press Ctrl+M.
  4. Wait 200 ms.
  5. Observe the document JSON and `document.activeElement`.
- Expected: Math `\beta` in the document; focus `.ProseMirror`.
- Pass/Fail check: `mathInline` latex `\beta`.

### V-0058 | In inline math, typing oint produces the contour integral \oint
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:33, src/editor/mathlive/shortcutCatalog.ts:105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\oint`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\oint` exactly.

### V-0059 | In inline math, typing trace converts tr at the start and leaves ace as plain letters
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:25
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, r, a, c, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{\mathrm{tr}}ace`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{\mathrm{tr}}ace` exactly.

### V-0060 | Typing oo in an inline math field converts it to \infty
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:113, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys o, o one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\infty`.
- Pass/Fail check: `document.activeElement.value` equals `\infty` exactly (read before the final Escape).

### V-0061 | Typing vartheta inside math produces \vartheta
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:97
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys v, a, r, t, h, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\vartheta`.
- Pass/Fail check: field value exactly `\vartheta`.

### V-0062 | Alt+N creates a new note even when the Korean IME is active
- Conventions: set 1
- Manual-only: yes
- Area: global shortcuts with IME
- Source: src/commands/keymap.ts:35, src/editor/keys.ts:7-13
- Preconditions: Real Chrome with Korean IME on; Fresh start.
- Steps:
  1. Press the keys g, k (types 하) one at a time.
  2. Press Alt+N.
  3. Count `.tab` elements.
- Expected: two tabs; the new one is active.
- Pass/Fail check: `.tab` count 2; `.tab.on .tab-title` is `제목 없음`.

### V-0063 | Ctrl+Numpad0 resets the zoom to 100%
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+-
  3. Press Ctrl+Numpad0
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "100%"; font size 15px.
- Pass/Fail check: Zoom cell text === "100%" and fontSize === "15px".

### V-0064 | In real Chrome Ctrl+= and Ctrl+- change the editor zoom and leave Chrome's page zoom at 100%
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / browser defaults
- Source: src/commands/keymap.ts:43-45
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with page zoom at 100%.
- Steps:
  1. Press Ctrl+=
  2. Press Ctrl+=
  3. Observe the zoom cell and the Chrome address bar zoom (magnifier) icon
  4. Press Ctrl+0
- Expected: Zoom cell 120%; no magnifier icon in the address bar.
- Pass/Fail check: As stated.

### V-0065 | Retyping within 500 ms postpones the autosave until 500 ms after the last keystroke
- Conventions: set 2
- Manual-only: no
- Area: Persistence / autosave
- Source: src/state/workspace.ts:184-190
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press the key a.
  2. Wait 300 ms.
  3. Press the key b.
  4. Wait 300 ms.
  5. Read the save cell and count `simplelatex:note:` keys.
  6. Wait 300 ms.
  7. Read the save cell and count keys again.
- Expected: At 600 ms: `저장 중…` and no note key; at 900 ms: `자동 저장됨` and one note key.
- Pass/Fail check: As stated.

### V-0066 | In inline math, typing two less-than signs produces \ll
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:67, src/editor/mathlive/shortcutCatalog.ts:143
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, < one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ll`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ll` exactly.

### V-0067 | While a math field has focus the status bar mode cell reads 수식 모드 and has the accent class mode-math
- Conventions: set 2
- Manual-only: no
- Area: Status bar / mode
- Source: src/shell/StatusBar.tsx:27-30, src/styles/app.css:114, src/editor/nodes/mathNodeView.ts:239-240
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Observe `[data-status="mode"]` text and className.
  3. Press the key x.
  4. Press Escape.
  5. Observe `[data-status="mode"]` text and className again.
- Expected: In math: text `수식 모드`, class `status-cell mode-math`. After Escape: text `문장 모드`, class `status-cell`.
- Pass/Fail check: className contains `mode-math` only while in math; text switches accordingly.

### V-0068 | The search box shows the placeholder sqrt
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel search
- Source: src/shell/ShortcutPanel.tsx:107
- Preconditions: Fresh start; panel open.
- Steps:
  1. Observe the `placeholder` of `.keys input`.
- Expected: `sqrt`.
- Pass/Fail check: exact.

### V-0069 | The shortcut panel lists groups 모드, 파일·편집, 보기, 구조, 함수, 그리스 문자, 미적분·벡터해석, 물리 표기, 관계·연산 기호, 단위 in that order
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / content
- Source: src/shell/ShortcutPanel.tsx:40-54
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Observe `[...document.querySelectorAll(".keys h3")].map(h => h.textContent)`
  3. Observe `document.querySelectorAll(".keys-row").length`
- Expected: The ten groups in order; 121 rows.
- Pass/Fail check: As stated.

### V-0070 | Typing Phi inside math produces \Phi
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:93
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys P, h, i one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Phi`.
- Pass/Fail check: field value exactly `\Phi`.

### V-0071 | Typing * inside math produces \cdot
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:134
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key *.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\cdot`.
- Pass/Fail check: field value `\cdot`.

### V-0072 | The modified time stored for a note only moves forward even if the stored time is in the future
- Conventions: set 3
- Manual-only: no
- Area: Autosave / timestamps
- Source: src/state/workspace.ts:257
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"x","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"x"}]}]},"updatedAt":4102444800000}`. After the reload note n1 "x" (updatedAt 4102444800000, year 2100) is open and active. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press the key y
  3. Wait 700 ms
  4. Observe `localStorage.getItem('simplelatex:note:n1')` in the DevTools console
- Expected: updatedAt is 4102444800001.
- Pass/Fail check: Stored updatedAt === 4102444800001.

### V-0073 | Typing times inside math produces \times
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:51, src/editor/mathlive/shortcutCatalog.ts:134
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, i, m, e, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\times`.
- Pass/Fail check: field value exactly `\times`.

### V-0074 | A two-line aligned block math copies as \begin{aligned} a &=b \\ &=c \end{aligned} inside $$
- Conventions: set 1
- Manual-only: no
- Area: block math output
- Source: src/editor/serialize/aligned.ts:260-266, src/editor/serialize/toLatex.ts:72-78
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`.
- Pass/Fail check: exact clipboard text.

### V-0075 | Alt+Enter inside inline math does nothing
- Conventions: set 1
- Manual-only: no
- Area: inline math keys
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Press Alt+Enter.
  4. Wait 200 ms.
  5. Observe `document.activeElement.value`.
- Expected: `x`, still in math.
- Pass/Fail check: value `x`; activeElement `MATH-FIELD`.

### V-0076 | The disabled MathLive shortcut :: does not convert when typed in math (input a::b), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, :, :, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `a::b` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `a::b`.

### V-0077 | Double-clicking an inactive tab switches to it and opens its rename box
- Conventions: set 1
- Manual-only: no
- Area: rename
- Source: src/shell/TabBar.tsx:97-103
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Double-click the first `.tab` (title `A`).
  5. Observe `.tab.on` and `.tab-rename`.
- Expected: first tab active; its rename box shows `A`.
- Pass/Fail check: as stated.

### V-0078 | In inline math, typing approx produces \approx
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:63, src/editor/mathlive/shortcutCatalog.ts:140
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, p, p, r, o, x one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\approx`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\approx` exactly.

### V-0079 | Ctrl+= from the search box zooms the editor
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel / keys
- Source: src/commands/keymap.ts:17-24
- Preconditions: Fresh start; panel open.
- Steps:
  1. Left-click `.keys input`.
  2. Press Ctrl+=.
  3. Observe the `zoom` cell and the focused element.
- Expected: `110%`; search input still focused.
- Pass/Fail check: as stated.

### V-0080 | Shift+Enter in text does not insert a line break or a new paragraph
- Conventions: set 1
- Manual-only: no
- Area: text editing (no hard break extension)
- Source: src/editor/Editor.tsx:23
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Shift+Enter.
  3. Press the keys c, d one at a time.
  4. Observe `window.__simplelatex.editor.getJSON()`.
- Expected: a single paragraph `abcd` (no break node, no second paragraph).
- Pass/Fail check: JSON has exactly one paragraph with text `abcd`.

### V-0081 | Typing oint in an inline math field converts it to \oint
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:33, src/editor/mathlive/shortcutCatalog.ts:105, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys o, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\oint`.
- Pass/Fail check: `document.activeElement.value` equals `\oint` exactly (read before the final Escape).

### V-0082 | Pasting HTML that contains span.math-inline with a data-latex attribute creates an inline math node
- Conventions: set 2
- Manual-only: no
- Area: Paste / HTML
- Source: src/editor/nodes/mathInline.ts:11-27
- Preconditions: Fresh start.
- Steps:
  1. Paste clipboard data with `text/html` = `<p>t <span class="math-inline" data-latex="\alpha"></span></p>` and `text/plain` = `t` (synthetic paste event).
  2. Observe the document JSON.
- Expected: Paragraph with text `t ` followed by a `mathInline` node with latex `\alpha`.
- Pass/Fail check: `getJSON().content[0].content[1]` equals `{"type":"mathInline","attrs":{"latex":"\\alpha"}}`.

### V-0083 | Typing lg inside math produces \lg
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys l, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\lg`.
- Pass/Fail check: field value exactly `\lg`.

### V-0084 | Ctrl+S pressed while a backslash command is still being typed should include that command in the file
- Conventions: set 2
- Manual-only: no
- Area: Export / Ctrl+S
- Source: src/commands/exportCommands.ts:12-19 (no completeFocusedLatex), compare src/state/workspace.ts:568-570
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `ab`.
  2. Press Ctrl+M.
  3. Press the keys \, p, i one at a time (LaTeX command mode shows `\pi` being typed).
  4. Press Ctrl+S.
  5. Open the downloaded file.
  6. Press Escape.
  7. Observe the document JSON.
- Expected: The file should contain `ab$\pi$` + LF, as reload and backup export complete the command.
- Pass/Fail check: File content equals `ab$\pi$\n`.

### V-0085 | Closing a tab discards that note's undo history, so after reopening it Ctrl+Z does nothing
- Conventions: set 3
- Manual-only: no
- Area: Tabs / undo per note
- Source: src/editor/noteSwitch.ts:43-46, src/state/workspace.ts:405-408
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key X
  2. Wait 700 ms
  3. Left-click `.tab.on .tab-close`
  4. Press Ctrl+O
  5. Left-click `.open-item[data-note-id="n2"]`
  6. Press Ctrl+Z
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: n2 reopens with "Xsecond" and Ctrl+Z leaves it unchanged.
- Pass/Fail check: JSON text "Xsecond".

### V-0086 | Typing zeta in an inline math field converts it to the Greek letter \zeta
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:68, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys z, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\zeta`.
- Pass/Fail check: `document.activeElement.value` equals `\zeta` exactly (read before the final Escape).

### V-0087 | After vec F, typing = leaves the vector accent so the result is \vec{F}=m rather than \vec{F=m}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, =, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{F}=m`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{F}=m` exactly (read before the final Escape).

### V-0088 | ArrowLeft at the start of a block math that is the first node of the document inserts an empty paragraph before it and moves the caret there
- Conventions: set 2
- Manual-only: no
- Area: Block math / arrow exit
- Source: src/editor/nodes/mathNodeView.ts:490-495
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key x.
  3. Press ArrowLeft.
  4. Press ArrowLeft.
  5. Observe the document JSON and `document.activeElement`.
- Expected: Document `[empty paragraph, mathBlock "x", empty paragraph]`; caret in the new first paragraph; focus `.ProseMirror`.
- Pass/Fail check: JSON content[0] is an empty paragraph; activeElement `.ProseMirror`.

### V-0089 | Edit menu → 실행 취소 while an inline math has focus undoes through the document history and keeps editing the math
- Conventions: set 3
- Manual-only: no
- Area: Undo / menu
- Source: src/commands/commands.ts:45-52, src/editor/nodes/mathNodeView.ts:158-163, src/shell/MenuBar.tsx:14
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Wait 700 ms
  4. Press the keys +, 1 one at a time
  5. Wait 300 ms
  6. Left-click the menu label "편집" in `.bar`
  7. Left-click the item `.dd-item[data-command="edit.undo"]` (실행 취소)
  8. Wait 200 ms
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  10. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: The math latex is back to "x" and the math field still has focus (menu clicks do not steal focus).
- Pass/Fail check: mathInline latex "x"; activeElement MATH-FIELD; the dropdown `.dd` is closed.

### V-0090 | In inline math, typing mm at the very start of an empty math field also converts it to an upright unit although the panel says units work right after a number
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:149-150, src/editor/mathlive/shortcuts.ts:75-76
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, m one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\operatorname{mm}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\operatorname{mm}` exactly.

### V-0091 | Backspace while typing a backslash command deletes only the last typed character of the command, not the whole math
- Conventions: set 2
- Manual-only: no
- Area: Inline math / LaTeX command entry
- Source: src/editor/nodes/mathNodeView.ts:298-303,340-342
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h one at a time.
  3. Press Backspace.
  4. Wait 100 ms.
  5. Observe whether the math field still exists and has focus.
  6. Press the keys h, a one at a time.
  7. Press Escape.
  8. Press Escape.
  9. Observe the document JSON.
- Expected: The math is not deleted at step 3; final math `\alpha`.
- Pass/Fail check: step 5 activeElement `MATH-FIELD`; final `mathInline` latex `\alpha`.

### V-0092 | Copying part of a paragraph with Ctrl+C puts only the selected characters in text/plain
- Conventions: set 3
- Manual-only: no
- Area: Copy selection
- Source: src/editor/serialize/clipboard.ts:24-39, src/editor/serialize/toLatex.ts:92-94
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello world"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Shift+ArrowLeft
  3. Press Shift+ArrowLeft
  4. Press Shift+ArrowLeft
  5. Press Shift+ArrowLeft
  6. Press Shift+ArrowLeft
  7. Dispatch a synthetic `copy` ClipboardEvent with a fresh DataTransfer on `document.activeElement` (automation workaround; manually press Ctrl+C)
  8. Observe `getData("text/plain")` of the DataTransfer
- Expected: text/plain === "world".
- Pass/Fail check: text/plain === "world".

### V-0093 | Typing cot in an inline math field converts it to \cot
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\cot`.
- Pass/Fail check: `document.activeElement.value` equals `\cot` exactly (read before the final Escape).

### V-0094 | Shift+ArrowLeft from text after an inline math extends the text selection over the math instead of entering it
- Conventions: set 1
- Manual-only: no
- Area: entering math from text
- Source: src/editor/nodes/mathKeymap.ts:103-104
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Press Shift+ArrowLeft three times (three separate key presses).
  7. Observe `window.__simplelatex.editor.state.selection` from/to and focus.
- Expected: focus stays on `.ProseMirror`; selection spans the math and `cd` (to - from = 3).
- Pass/Fail check: activeElement `.ProseMirror`; `to - from === 3`.

### V-0095 | A stored zoom of 123 is snapped to 120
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
  7. Read the stored session JSON after load (and, after re-showing the status bar via 보기 → 상태 표시줄, the zoom cell).
- Expected: Session zoom 120.
- Pass/Fail check: As stated.

### V-0096 | Typing xx inside math stays the letters xx because the built-in times shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:90
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, x one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `xx`.
- Pass/Fail check: field value exactly `xx`.

### V-0097 | In inline math, typing ee stays as the plain characters e e because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, e one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `ee`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `ee` exactly.

### V-0098 | Typing sqrt in math converts to a square root with an empty placeholder for the radicand
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:37, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, q, r, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sqrt{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\sqrt{\placeholder{}}` exactly (read before the final Escape).

### V-0099 | Clicking elsewhere in the text while an empty inline math has focus deletes the empty math
- Conventions: set 2
- Manual-only: no
- Area: Inline math / blur cleanup
- Source: src/editor/nodes/mathNodeView.ts:393-406
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b, c one at a time.
  2. Press Enter.
  3. Press the keys d, e, f one at a time.
  4. Press Ctrl+M.
  5. Left-click inside the first paragraph text (`abc`), near its left edge.
  6. Wait 200 ms.
  7. Observe the document JSON.
- Expected: Two paragraphs `abc` and `def`; no math node remains.
- Pass/Fail check: no `mathInline` anywhere in JSON.

### V-0100 | The math field editing an inline math has an accent outline and wash background only while focused
- Conventions: set 1
- Manual-only: no
- Area: math styling
- Source: src/styles/app.css:71-86
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Observe `getComputedStyle(document.querySelector('.math-inline math-field')).outlineStyle`.
  4. Press Escape.
  5. Observe the same property.
- Expected: `solid` while focused; `none` after exit.
- Pass/Fail check: values as stated.
