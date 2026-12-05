# SimpleLaTeX — test and debugging items

Independent review of the SimpleLaTeX repository (README and all feature code under `src/`, `index.html`, config files). Every item below is self-contained: its preconditions give the exact starting state and its steps are individual key presses and mouse clicks.

Conventions used in the items (they only explain notation; every item still states its own state):

- "The app URL" is the Vite dev server (`npm run dev`, http://localhost:5173/). This review ran it at http://localhost:5183/. Several checks read `window.__simplelatex`, which exists only in the dev server build.
- Storage keys: notes are `simplelatex:note:<id>`, original backups of unreadable notes are `simplelatex:note:<id>:broken`, the session is `simplelatex:session`.
- "Press the keys a, b, c one at a time" means type those printable characters one after another (about 30 ms apart when automated; MathLive processes input late). Characters such as `^`, `_`, `(`, `?` are typed as characters (with Shift where the layout needs it).
- Status bar cells: `.status [data-status="position"]` (줄 N, 열 M), `[data-status="chars"]` (N자), `[data-status="mode"]` (문장 모드 / 수식 모드 plus an optional ` · notice`), `[data-status="zoom"]`, `[data-status="save"]` (자동 저장됨 / 저장 중… / 저장 실패).
- "Verified in running app" records what was observed in headless Chromium (Playwright) on 2026-12-05. Headless automation does not fire real copy/paste events for Ctrl+C/X/V; the review dispatched synthetic `ClipboardEvent`s for those, and used `navigator.clipboard.readText()` for Ctrl+Shift+C. In headless Playwright a typed `?` was read by MathLive as `/`; `Shift+?` worked.
- Items marked "manual-only" need a real Chrome on a desktop OS (IME, browser-reserved shortcuts, other applications).

### T-001 | Ctrl+M in an empty note inserts an empty inline math field, moves keyboard focus into it and switches the status bar mode to 수식 모드
- Area: Inline math / insertion
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:27-39, src/editor/nodes/mathKeymap.ts:146-151, src/editor/nodes/mathNodeView.ts:239, src/editor/nodes/mathNodeView.ts:280-284, src/shell/StatusBar.tsx:27-30
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  3. Observe the text of `.status [data-status="mode"]` and its class attribute
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: A `<math-field>` inside `span.math-inline` has focus; the mode cell reads "수식 모드" and has class `mode-math`; the document is one paragraph containing one mathInline node with latex "".
- Pass/Fail check: `document.activeElement.tagName === "MATH-FIELD"`; `.status [data-status="mode"]` text is exactly "수식 모드" and its classList contains `mode-math`; document JSON = `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":""}}]}]}`.
- Verified in running app: yes - observed pass
- Notes: -

### T-002 | Typing x^2 in inline math and pressing Esc commits the formula, puts the text caret right after the math and returns the status bar to 문장 모드
- Area: Inline math / exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:343-345, src/editor/nodes/mathNodeView.ts:470-498, src/editor/nodes/mathNodeView.ts:414-435
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c, Space one at a time
  2. Press Ctrl+M
  3. Press the keys x, ^, 2 one at a time
  4. Press Escape
  5. Press the key d
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  7. Observe the text of `.status [data-status="mode"]`
- Expected: Paragraph content is text "abc ", mathInline latex "x^2", text "d" (the d goes after the math). Mode cell reads "문장 모드".
- Pass/Fail check: Document JSON paragraph content equals `[{"type":"text","text":"abc "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":"d"}]`; mode cell text is "문장 모드".
- Verified in running app: yes - observed pass
- Notes: -

### T-003 | Pressing Ctrl+M a second time while editing inline math exits the math and places the caret right after it
- Area: Inline math / exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:343-345, src/editor/keys.ts:7-13
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key y
  3. Press Ctrl+M
  4. Press the key z
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The math keeps "y" and the letter z is inserted as text after the math.
- Pass/Fail check: Paragraph content equals `[{"type":"mathInline","attrs":{"latex":"y"}},{"type":"text","text":"z"}]`.
- Verified in running app: yes - observed pass
- Notes: -

### T-004 | Pressing Enter inside inline math exits the math to the text after it without creating a new paragraph
- Area: Inline math / exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:356-359
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key y
  3. Press Enter
  4. Press the key z
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Still one paragraph: math "y" followed by text "z".
- Pass/Fail check: Document has exactly one paragraph whose content equals `[{"type":"mathInline","attrs":{"latex":"y"}},{"type":"text","text":"z"}]`.
- Verified in running app: yes - observed pass
- Notes: -

### T-005 | Pressing Esc in a freshly inserted empty inline math deletes the math node and leaves the caret where Ctrl+M was pressed
- Area: Inline math / empty math cleanup
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:476-479, src/editor/nodes/mathNodeView.ts:517-530, src/editor/nodes/mathNodeView.ts:61-74
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Press ArrowLeft
  3. Press Ctrl+M
  4. Press Escape
  5. Press the key Q
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  7. Observe the text of `.status [data-status="mode"]`
- Expected: No math node remains; Q is inserted between a and b; mode is 문장 모드.
- Pass/Fail check: Document JSON = one paragraph with text "aQb" and no mathInline; mode cell "문장 모드".
- Verified in running app: yes - observed pass (without the final Q the doc was text "ab", caret at line 1 column 2)
- Notes: -

### T-006 | Pressing Backspace in an empty inline math deletes the math node and the caret stays at the text position before it
- Area: Inline math / empty math cleanup
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Press Ctrl+M
  3. Press the key y
  4. Press Backspace
  5. Press Backspace
  6. Press the key Q
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The first Backspace deletes y inside the math, the second deletes the now-empty math; Q is typed as text after "ab".
- Pass/Fail check: Document JSON = one paragraph with single text node "abQ".
- Verified in running app: yes - observed pass
- Notes: -

### T-007 | Clicking elsewhere in the editor while an empty inline math has focus deletes the empty math node
- Area: Inline math / empty math cleanup
- Kind: interaction
- Source: src/editor/nodes/mathNodeView.ts:393-406
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+M
  3. Left-click once on the empty editor area below the first line (e.g. at the vertical middle of `#editor`)
  4. Wait 100 ms
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The empty math is removed; the document is text "abc" only.
- Pass/Fail check: Document JSON = `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]}]}`.
- Verified in running app: yes - observed pass
- Notes: -

### T-008 | Ctrl+M with a text range selected inserts the inline math at the end of the selection and does not delete the selected text
- Area: Inline math / insertion
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:19-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys h, e, l, l, o one at a time
  2. Press Shift+Home
  3. Press Ctrl+M
  4. Press the key x
  5. Press Escape
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The text "hello" is kept and the math "x" is appended after it.
- Pass/Fail check: Paragraph content equals `[{"type":"text","text":"hello"},{"type":"mathInline","attrs":{"latex":"x"}}]`.
- Verified in running app: yes - observed pass
- Notes: -

### T-009 | Ctrl+M after Ctrl+A (select all) inserts the inline math at the end of the last paragraph
- Area: Inline math / insertion
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:19-24
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"one"}]},{"type":"paragraph","content":[{"type":"text","text":"two"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+M
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph "one" unchanged; second paragraph is text "two" followed by math "x".
- Pass/Fail check: Second paragraph content equals `[{"type":"text","text":"two"},{"type":"mathInline","attrs":{"latex":"x"}}]` and the first is still text "one".
- Verified in running app: yes - observed pass
- Notes: -

### T-010 | Ctrl+Shift+M pressed while editing inline math does nothing: no block math is inserted and typing continues inside the inline math
- Area: Inline math / key handling
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:346-347, src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press Ctrl+Shift+M
  4. Press the key y
  5. Press Escape
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Single inline math with latex "xy"; no mathBlock in the document.
- Pass/Fail check: Document JSON = one paragraph with one mathInline latex "xy" and no node of type mathBlock.
- Verified in running app: yes - observed pass
- Notes: -

### T-011 | Ctrl+Enter inside inline math is blocked and does not add a MathLive row or \displaylines
- Area: Inline math / key handling
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press Ctrl+Enter
  4. Press the key y
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Focus is still in the math field and its value is "xy" (no \displaylines, no placeholder row).
- Pass/Fail check: `document.activeElement.value === "xy"`.
- Verified in running app: yes - observed pass
- Notes: -

### T-012 | Alt+Enter inside inline math is blocked and does not add a MathLive row or exit the math
- Area: Inline math / key handling
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:356, src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press Alt+Enter
  4. Press the key y
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Focus remains in the math field; value is "xy".
- Pass/Fail check: `document.activeElement.tagName === "MATH-FIELD"` and `.value === "xy"`.
- Verified in running app: yes - observed pass
- Notes: -

### T-013 | ArrowLeft at the very start of inline math moves the caret out to the text position just before the math
- Area: Inline math / navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234, src/editor/nodes/mathNodeView.ts:470-498
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Press Ctrl+M
  3. Press the key x
  4. Press ArrowLeft
  5. Press ArrowLeft
  6. Observe the text of `.status [data-status="mode"]`
  7. Press the key Q
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: After the second ArrowLeft the mode is 문장 모드 and Q is inserted before the math.
- Pass/Fail check: Mode cell "문장 모드"; paragraph content `[{"type":"text","text":"abQ"},{"type":"mathInline","attrs":{"latex":"x"}}]`.
- Verified in running app: yes - observed pass
- Notes: -

### T-014 | ArrowRight at the very end of inline math moves the caret out to the text position just after the math
- Area: Inline math / navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Press ArrowLeft
  3. Press Ctrl+M
  4. Press the key x
  5. Press ArrowRight
  6. Observe the text of `.status [data-status="mode"]`
  7. Press the key Q
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Mode becomes 문장 모드 and Q is inserted right after the math, before b.
- Pass/Fail check: Paragraph content `[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":"Qb"}]`.
- Verified in running app: yes - observed pass
- Notes: -

### T-015 | ArrowRight from the text position directly before an inline math enters the math with the caret at its start
- Area: Inline math / navigation
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:100-140, src/editor/mathlive/setup.ts:66-71
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowRight
  2. Observe the text of `.status [data-status="position"]`
  3. Press ArrowRight
  4. Observe the text of `.status [data-status="mode"]`
  5. Press the key z
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The first ArrowRight puts the caret after "a" (line 1, column 2); the second enters the math (수식 모드); z is inserted at the start of the math.
- Pass/Fail check: Mode cell "수식 모드" after the second ArrowRight; the mathInline latex becomes "zxy".
- Verified in running app: yes - observed pass (caret reached via exiting the math to its left, then ArrowRight)
- Notes: -

### T-016 | ArrowLeft from the text position directly after an inline math enters the math with the caret at its end
- Area: Inline math / navigation
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:128-130
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-017 | Backspace from the text position directly after an inline math enters the math at its end instead of deleting the math
- Area: Inline math / navigation
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:128-130
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Backspace
  3. Observe the text of `.status [data-status="mode"]`
  4. Press Backspace
  5. Press Escape
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The first Backspace only enters the math (수식 모드); the second deletes y inside it; the math survives with latex "x".
- Pass/Fail check: Mode cell "수식 모드" after the first Backspace; final paragraph content `[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"x"}}]`.
- Verified in running app: yes - observed pass
- Notes: -

### T-018 | Delete from the text position directly before an inline math enters the math at its start instead of deleting the math
- Area: Inline math / navigation
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:125-127
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowRight
  2. Press Delete
  3. Observe the text of `.status [data-status="mode"]`
  4. Press Delete
  5. Press Escape
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The first Delete enters the math at its start; the second deletes x; latex becomes "y".
- Pass/Fail check: Mode "수식 모드" after the first Delete; mathInline latex "y"; text "a" and "b" unchanged.
- Verified in running app: yes - observed pass
- Notes: -

### T-019 | Shift+ArrowLeft across an inline math extends a text selection over the math instead of entering it
- Area: Inline math / navigation
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:104
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Shift+ArrowLeft
  3. Press Shift+ArrowLeft
  4. Observe the text of `.status [data-status="mode"]`
  5. Observe `[window.__simplelatex.editor.state.selection.from, window.__simplelatex.editor.state.selection.to]` in the DevTools console
- Expected: Focus stays in the ProseMirror editor (문장 모드); the selection covers the math and b (from 2 to 4).
- Pass/Fail check: Mode cell "문장 모드"; selection equals [2, 4]; `document.activeElement` is the `.ProseMirror` div.
- Verified in running app: yes - observed pass
- Notes: -

### T-020 | Clicking a rendered inline math with the mouse enters it for editing and the status bar shows 수식 모드 with the math position
- Area: Inline math / mouse
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:239, src/editor/nodes/mathNodeView.ts:559-561, src/state/workspace.ts:297-308
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc "},{"type":"mathInline","attrs":{"latex":"x+y"}},{"type":"text","text":" end"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click once on the rendered formula inside `.math-inline math-field`
  2. Wait 200 ms
  3. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  4. Observe the text of `.status [data-status="position"]` and the text of `.status [data-status="mode"]`
- Expected: The math field is focused; position reads "줄 1, 열 5" (the math is the 5th column after "abc "); mode reads "수식 모드".
- Pass/Fail check: activeElement tag MATH-FIELD; position "줄 1, 열 5"; mode "수식 모드".
- Verified in running app: yes - observed pass
- Notes: -

### T-021 | Characters typed immediately after Ctrl+M with no pause go into the new math field and not into the surrounding text
- Area: Inline math / focus timing
- Kind: robustness
- Source: src/editor/mathlive/setup.ts:61-71
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Without waiting, press the keys a, b, c one at a time with no delay between keys
  3. Wait 200 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Math field value is "abc"; no text node exists in the paragraph.
- Pass/Fail check: `document.activeElement.value === "abc"` and the paragraph contains no node of type text.
- Verified in running app: yes - observed pass
- Notes: -

### T-022 | While editing an inline math the status bar position shows the line and column of the math node itself
- Area: Status bar / position
- Kind: functional
- Source: src/state/workspace.ts:297-308, src/editor/cursorInfo.ts:27-40
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"},{"type":"mathInline","attrs":{"latex":"x"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Observe the text of `.status [data-status="position"]`
  4. Observe the text of `.status [data-status="mode"]`
- Expected: Position "줄 1, 열 4" (math right after 3 characters); mode "수식 모드" with class mode-math.
- Pass/Fail check: Position text exactly "줄 1, 열 4"; mode "수식 모드".
- Verified in running app: yes - observed pass
- Notes: -

### T-023 | After typing text, pausing, inserting and filling an inline math and exiting, a single Ctrl+Z removes the whole math including its content
- Area: Undo / math insert grouping
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:42-46, src/editor/nodes/mathNodeView.ts:318-322, src/editor/nodes/mathKeymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: Without the 700 ms pause after "ab", prosemirror-history merges the typing and the insert into one group and Ctrl+Z removes "ab" too (observed).

### T-024 | Ctrl+Y after undoing an inline math insertion restores the math with its committed content
- Area: Undo / redo
- Kind: functional
- Source: src/commands/commands.ts:45-52
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-025 | Ctrl+Z pressed inside an inline math undoes the last committed input from the document history and keeps focus in the math
- Area: Undo / inside math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:331-337, src/editor/nodes/mathNodeView.ts:441-467
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Wait 700 ms
  4. Press the keys +, 1 one at a time
  5. Wait 300 ms
  6. Press Ctrl+Z
  7. Wait 200 ms
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  9. Observe the text of `.status [data-status="mode"]`
- Expected: The math latex goes back to "x" and the field still has focus (수식 모드).
- Pass/Fail check: mathInline latex "x"; mode "수식 모드"; activeElement MATH-FIELD.
- Verified in running app: yes - observed pass
- Notes: -

### T-026 | Ctrl+Shift+Z pressed inside an inline math redoes the change that Ctrl+Z undid
- Area: Undo / inside math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:334-337
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Wait 700 ms
  4. Press the keys +, 1 one at a time
  5. Wait 300 ms
  6. Press Ctrl+Z
  7. Wait 200 ms
  8. Press Ctrl+Shift+Z
  9. Wait 200 ms
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Latex returns to "x+1".
- Pass/Fail check: mathInline latex "x+1".
- Verified in running app: yes - observed pass
- Notes: -

### T-027 | Ctrl+Y pressed inside an inline math redoes like Ctrl+Shift+Z and keeps focus in the math
- Area: Undo / inside math
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:334-337
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: no
- Notes: -

### T-028 | After selecting all content of a math field and deleting it, Ctrl+Z restores the previous content in the field
- Area: Undo / emptied field
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:441-449, src/editor/nodes/mathNodeView.ts:411-415
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press Ctrl+A
  4. Press Backspace
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Ctrl+Z
  7. Wait 100 ms
  8. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: After Backspace the field value is "" but the document still holds "xy"; after Ctrl+Z the field shows "xy" again.
- Pass/Fail check: First field value ""; second field value "xy"; document mathInline latex "xy".
- Verified in running app: yes - observed pass
- Notes: -

### T-029 | Deleting all content of an inline math and pressing Esc removes the math, and Ctrl+Z brings it back with its last non-empty content
- Area: Undo / emptied field
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:408-415, src/editor/nodes/mathNodeView.ts:470-479
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"xy"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-030 | After inserting an empty inline math and leaving it with Esc, one Ctrl+Z should undo the previous real edit instead of spending an invisible undo step
- Area: Undo / math insert grouping
- Kind: suspected bug
- Source: src/editor/nodes/mathNodeView.ts:42-46, src/editor/nodes/mathNodeView.ts:517-521, src/editor/nodes/mathKeymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Wait 700 ms
  3. Press Ctrl+M
  4. Press Escape
  5. Press Ctrl+Z
  6. Wait 150 ms
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  8. Press Ctrl+Z
  9. Wait 150 ms
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Expected by a user: the first Ctrl+Z removes "ab" (insert-then-delete of an empty math changed nothing).
- Pass/Fail check: After the first Ctrl+Z the document should be an empty paragraph.
- Verified in running app: yes - observed FAIL: the first Ctrl+Z left "ab" unchanged (it undid the no-op insert+delete group); only the second Ctrl+Z removed "ab"
- Notes: The insert and the deletion-while-empty share one composition group, so they form a history entry whose net effect is nothing. Users see Ctrl+Z "do nothing" once.

### T-031 | Edit menu → 실행 취소 while an inline math has focus undoes through the document history and keeps editing the math
- Area: Undo / menu
- Kind: interaction
- Source: src/commands/commands.ts:45-52, src/editor/nodes/mathNodeView.ts:158-163, src/shell/MenuBar.tsx:14
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: no
- Notes: -

### T-032 | Typing Korean (Hangul) characters inside a math field is rejected and the status bar shows the notice 영문으로 전환하세요
- Area: Math / Korean input guard
- Kind: functional
- Source: src/editor/mathlive/imeGuard.ts:3-23, src/editor/nodes/mathNodeView.ts:23, 242
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Insert the text "가" as text input into the focused math field (automation: `page.keyboard.insertText("가")`; manually: switch the OS IME to Korean and press the G key position)
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Observe the text of `.status [data-status="mode"]`
- Expected: Field value stays "x"; mode cell reads "수식 모드 · 영문으로 전환하세요".
- Pass/Fail check: Field value exactly "x"; mode cell text contains "영문으로 전환하세요".
- Verified in running app: yes - observed pass (with insertText)
- Notes: -

### T-033 | The Korean input notice in the status bar disappears about 2 seconds after it appears
- Area: Status bar / notices
- Kind: functional
- Source: src/editor/status.ts:39-43
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Insert the text "가" into the focused math field (automation: `page.keyboard.insertText("가")`)
  3. Observe the text of `.status [data-status="mode"]`
  4. Wait 2300 ms
  5. Observe the text of `.status [data-status="mode"]`
- Expected: First reading contains the notice; after 2.3 s it reads just "수식 모드".
- Pass/Fail check: Second reading of the mode cell is exactly "수식 모드".
- Verified in running app: no
- Notes: -

### T-034 | Korean text typed outside math, in the normal text area, is inserted normally and counted in the character count
- Area: Text editing / Korean
- Kind: functional
- Source: src/editor/cursorInfo.ts:43-50
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert the text "가나" into the editor (automation: `page.keyboard.insertText("가나")`; manually type with the Korean IME)
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  3. Observe the text of `.status [data-status="chars"]` and the text of `.status [data-status="position"]`
- Expected: Paragraph text "가나"; chars "2자"; position "줄 1, 열 3"; no Korean notice.
- Pass/Fail check: JSON text "가나"; chars cell "2자"; mode cell exactly "문장 모드".
- Verified in running app: yes - observed pass
- Notes: -

### T-035 | Starting a Korean IME composition inside a math field shows 영문으로 전환하세요 and no Hangul reaches the formula
- Area: Math / Korean input guard
- Kind: manual-only
- Source: src/editor/mathlive/imeGuard.ts:17-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows/macOS with a Korean IME installed and set to Korean (한) mode.
- Steps:
  1. Press Ctrl+M
  2. Press the physical keys G, K (which compose 가 in 두벌식)
  3. Press Escape
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  5. Observe the text of `.status [data-status="mode"]` right after the G key
- Expected: The notice appears when composition starts; the math stays empty and is removed on Esc (or never shows Hangul).
- Pass/Fail check: No mathInline contains Hangul; the notice "영문으로 전환하세요" was visible.
- Verified in running app: no
- Notes: IME composition cannot be reproduced by headless automation.

### T-036 | Ctrl+M still toggles inline math while the OS input method is in Korean mode
- Area: Keyboard shortcuts / Korean layout
- Kind: manual-only
- Source: src/editor/keys.ts:7-13, src/editor/nodes/mathNodeView.ts:332-345
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with the Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Ctrl+M
  2. Observe the text of `.status [data-status="mode"]`
  3. Switch the IME to English, press the keys x, then switch back to Korean
  4. Press Ctrl+M
  5. Observe the text of `.status [data-status="mode"]`
- Expected: First Ctrl+M enters math (수식 모드); the second exits (문장 모드) although e.key is a jamo/Process.
- Pass/Fail check: Mode cell readings "수식 모드" then "문장 모드".
- Verified in running app: no
- Notes: Relies on e.code fallback in shortcutLetter; automation cannot produce key "Process".

### T-037 | Ctrl+Z inside a math field while the Korean IME is in Korean mode uses the document undo history
- Area: Undo / Korean layout
- Kind: manual-only
- Source: src/editor/nodes/mathNodeView.ts:331-338
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME available.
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
- Verified in running app: no
- Notes: -

### T-038 | Typing a backslash command in math (\alpha) and pressing Esc completes the command and keeps focus in the math; a second Esc exits
- Area: Math / LaTeX command mode
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:339-342, src/editor/nodes/mathNodeView.ts:505-508
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key \ (Backslash)
  3. Press the keys b, e, t, a one at a time
  4. Press Escape
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console and `document.activeElement.mode`
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: After the first Esc the field value is "\beta" in mode "math" and still focused; after the second Esc the math is committed with latex "\beta".
- Pass/Fail check: First observation value `\beta`, mode `math`; final JSON mathInline latex `\beta`.
- Verified in running app: yes - observed pass
- Notes: -

### T-039 | Backspace while typing a backslash command deletes the typed characters one by one and does not delete the math node
- Area: Math / LaTeX command mode
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-040 | Backspace in an otherwise empty math field while typing a backslash command does not delete the math node
- Area: Math / LaTeX command mode
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:298-303, src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key \ (Backslash)
  3. Press the key a
  4. Press Backspace
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console and `document.activeElement.mode`
- Expected: Focus remains in the math field (mode "latex", value ""), the math node is not removed.
- Pass/Fail check: activeElement is MATH-FIELD; document still contains one mathInline.
- Verified in running app: yes - observed pass
- Notes: -

### T-041 | Pressing Enter while typing a backslash command completes the command and does not exit the inline math
- Area: Math / LaTeX command mode
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:339-342
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key \ (Backslash)
  3. Press the keys b, e, t, a one at a time
  4. Press Enter
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console and `document.activeElement.mode`
  6. Observe the text of `.status [data-status="mode"]`
- Expected: Value "\beta", mode "math", focus still in the field, status 수식 모드.
- Pass/Fail check: Field value `\beta`; mode cell "수식 모드".
- Verified in running app: yes - observed pass
- Notes: -

### T-042 | Pressing Ctrl+M while typing a backslash command completes the command, commits it and exits the inline math
- Area: Math / LaTeX command mode
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:342-345, src/editor/nodes/mathNodeView.ts:470-475
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-043 | Reloading the page while a backslash command is half typed in a math field saves the typed command into the note
- Area: Persistence / page hide
- Kind: persistence
- Source: src/state/workspace.ts:320-323, src/editor/nodes/mathNodeView.ts:505-508
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press the key \ (Backslash)
  4. Press the keys a, l, p, h, a one at a time
  5. Press F5
  6. Wait until the editor is visible again
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: After reload the note contains the inline math "x\alpha".
- Pass/Fail check: Document JSON mathInline latex `x\alpha`.
- Verified in running app: yes - observed pass (reload via page.reload)
- Notes: -

### T-044 | Reloading the page within 500 ms of typing inside a math field still saves the typed formula
- Area: Persistence / page hide
- Kind: persistence
- Source: src/state/workspace.ts:264-267, 320-323
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys z, +, 1 one at a time
  3. Press F5
  4. Wait until the editor is visible again
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The note reopens with inline math "z+1".
- Pass/Fail check: mathInline latex "z+1".
- Verified in running app: yes - observed pass
- Notes: -

### T-045 | Switching the browser window away and back while editing a math field keeps the math focused with its content, so typing continues inside it
- Area: Math / window focus
- Kind: manual-only
- Source: src/editor/nodes/mathNodeView.ts:393-406
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome window with another application available.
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
- Verified in running app: no
- Notes: Real window blur cannot be produced in headless mode.

### T-046 | Pasting HTML that contains span.math-inline[data-latex] creates a real inline math node with that LaTeX
- Area: Clipboard / paste HTML
- Kind: edge case
- Source: src/editor/nodes/mathInline.ts:21-27
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch on the focused `.ProseMirror` a `paste` ClipboardEvent whose clipboardData has text/html `<p>a <span class="math-inline" data-latex="\alpha"></span> b</p>` and text/plain `a b`
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph: text "a ", mathInline latex "\alpha", text " b".
- Pass/Fail check: JSON contains `{"type":"mathInline","attrs":{"latex":"\\alpha"}}` between the two text nodes.
- Verified in running app: yes - observed pass
- Notes: -

### T-047 | The focused math field shows an accent-coloured outline and light background while unfocused math looks like plain text
- Area: Math / styling
- Kind: functional
- Source: src/styles/app.css:72-86
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":" b "},{"type":"mathInline","attrs":{"latex":"y"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Observe `getComputedStyle(document.querySelectorAll("math-field")[1]).outlineStyle` and the same for index 0
- Expected: The focused second field has a solid 1px outline; the first has outline-style none.
- Pass/Fail check: Index 1 outlineStyle "solid"; index 0 outlineStyle "none".
- Verified in running app: no
- Notes: -

### T-048 | Ctrl+Shift+M in an empty paragraph turns that paragraph into block math, adds an empty paragraph after it and focuses the block math
- Area: Block math / insertion
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:45-55, src/editor/nodes/mathKeymap.ts:67-73
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  3. Observe the text of `.status [data-status="mode"]`
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Document = mathBlock (latex "") followed by an empty paragraph; mode 수식 모드; the block math field has focus.
- Pass/Fail check: JSON = `{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":""}},{"type":"paragraph"}]}`; mode "수식 모드".
- Verified in running app: yes - observed pass
- Notes: -

### T-049 | Ctrl+Shift+M with the caret at the end of a non-empty paragraph inserts the block math after that paragraph
- Area: Block math / insertion
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:56-58
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+Shift+M
  3. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph "abc", then mathBlock "", then an empty paragraph.
- Pass/Fail check: JSON content = [paragraph "abc", mathBlock latex "", empty paragraph].
- Verified in running app: yes - observed pass
- Notes: -

### T-050 | Ctrl+Shift+M with the caret at the start of a non-empty paragraph inserts the block math before that paragraph
- Area: Block math / insertion
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:59-61
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Home
  3. Press Ctrl+Shift+M
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: mathBlock "" first, then paragraph "abc" (no extra empty paragraph).
- Pass/Fail check: JSON content = [mathBlock latex "", paragraph "abc"].
- Verified in running app: yes - observed pass
- Notes: -

### T-051 | Ctrl+Shift+M with the caret in the middle of a paragraph splits the paragraph and inserts the block math between the halves
- Area: Block math / insertion
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:62-66
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c, d, e, f one at a time
  2. Press ArrowLeft
  3. Press ArrowLeft
  4. Press ArrowLeft
  5. Press Ctrl+Shift+M
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph "abc", mathBlock "", paragraph "def".
- Pass/Fail check: JSON content = [paragraph "abc", mathBlock "", paragraph "def"].
- Verified in running app: yes - observed pass
- Notes: -

### T-052 | Pressing Esc in an empty block math that was inserted in the middle of a paragraph should restore the original unsplit paragraph
- Area: Block math / empty math cleanup
- Kind: suspected bug
- Source: src/editor/nodes/mathKeymap.ts:62-66, src/editor/nodes/mathNodeView.ts:476-479, src/editor/nodes/mathNodeView.ts:49-55
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c, d, e, f one at a time
  2. Press ArrowLeft
  3. Press ArrowLeft
  4. Press ArrowLeft
  5. Press Ctrl+Shift+M
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  8. Observe the text of `.status [data-status="position"]`
- Expected: Expected by a user: cancelling an empty block leaves the text as it was, one paragraph "abcdef".
- Pass/Fail check: JSON content should be a single paragraph "abcdef".
- Verified in running app: yes - observed FAIL: the document stays split into two paragraphs "abc" and "def" (caret at line 2, column 1); only Ctrl+Z restores "abcdef"
- Notes: insertBlockMath splits the paragraph in the same transaction; deleting the empty block removes only the math node, not the split.

### T-053 | Pressing Esc in an empty block math inserted at the end of the last paragraph should not leave an extra empty paragraph behind
- Area: Block math / empty math cleanup
- Kind: suspected bug
- Source: src/editor/nodes/mathKeymap.ts:56-58, src/editor/nodes/mathKeymap.ts:67-68, src/editor/nodes/mathNodeView.ts:61-74
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+Shift+M
  3. Press Escape
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  5. Observe the text of `.status [data-status="position"]`
- Expected: Expected by a user: the document is back to a single paragraph "abc" with the caret at its end.
- Pass/Fail check: JSON content should be exactly one paragraph "abc"; position "줄 1, 열 4".
- Verified in running app: yes - observed FAIL: an extra empty paragraph remains after "abc" and the caret is on it (줄 2, 열 1)
- Notes: The paragraph added after the block (mathKeymap.ts:68) is not removed with the empty block.

### T-054 | Pressing Esc in an empty block math inserted at the start of a paragraph leaves the document exactly as it was
- Area: Block math / empty math cleanup
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:59-61, src/editor/nodes/mathNodeView.ts:517-530
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Home
  3. Press Ctrl+Shift+M
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  6. Observe the text of `.status [data-status="position"]`
- Expected: Single paragraph "abc"; caret at line 1, column 1.
- Pass/Fail check: JSON = one paragraph "abc"; position "줄 1, 열 1".
- Verified in running app: yes - observed pass
- Notes: -

### T-055 | Ctrl+Z after cancelling an empty block math that split a paragraph restores the single unsplit paragraph
- Area: Undo / block insert grouping
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:42-46, src/editor/nodes/mathKeymap.ts:71
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-056 | Converting an empty paragraph to block math, typing, exiting and pressing Ctrl+Z returns to a single empty paragraph
- Area: Undo / block insert grouping
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:42-46, src/editor/nodes/mathNodeView.ts:318-322
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the key x
  3. Press Escape
  4. Press Ctrl+Z
  5. Wait 150 ms
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Document is one empty paragraph (no empty block math left).
- Pass/Fail check: JSON = `{"type":"doc","content":[{"type":"paragraph"}]}`.
- Verified in running app: yes - observed pass
- Notes: -

### T-057 | Esc in a non-empty block math moves the text caret to the start of the paragraph that follows the block
- Area: Block math / exit
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:486-489
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"pre"}]},{"type":"mathBlock","attrs":{"latex":"a=b"}},{"type":"paragraph","content":[{"type":"text","text":"post"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowDown
  3. Observe the text of `.status [data-status="mode"]`
  4. Press Escape
  5. Press the key T
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: ArrowDown enters the block (수식 모드); after Esc, T is inserted at the start of "post" → "Tpost".
- Pass/Fail check: Third block is paragraph "Tpost"; block latex unchanged "a=b".
- Verified in running app: yes - observed pass
- Notes: -

### T-058 | Enter in a non-empty block math converts it to an aligned environment with a new empty second line aligned at the first relation operator
- Area: Block math / multi-line
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:356-364, src/editor/mathlive/align.ts:180-204, src/editor/serialize/aligned.ts:220-229
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b, +, c one at a time
  3. Press Enter
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Field value `\begin{aligned}a&=b+c\\&\end{aligned}`; caret on the empty second line.
- Pass/Fail check: `document.activeElement.value` equals `\begin{aligned}a&=b+c\\&\end{aligned}` exactly.
- Verified in running app: yes - observed pass
- Notes: -

### T-059 | A two-line block math (a=b+c then =d) is copied with Ctrl+Shift+C as an aligned environment with & before each relation
- Area: Block math / multi-line export
- Kind: functional
- Source: src/editor/serialize/aligned.ts:261-266, src/editor/serialize/normalize.ts:256-260
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b, +, c one at a time
  3. Press Enter
  4. Press the keys =, d one at a time
  5. Press Escape
  6. Press Ctrl+Shift+C
  7. Wait 250 ms
  8. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard text `$$\begin{aligned} a &=b+c \\ &=d \end{aligned}$$`.
- Pass/Fail check: Clipboard equals exactly `$$\begin{aligned} a &=b+c \\ &=d \end{aligned}$$`.
- Verified in running app: yes - observed pass
- Notes: -

### T-060 | Enter in an empty block math does nothing: no line is added and the field stays empty
- Area: Block math / multi-line
- Kind: edge case
- Source: src/editor/mathlive/align.ts:182
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press Enter
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Block latex is plain "x" (no aligned environment).
- Pass/Fail check: mathBlock latex exactly "x".
- Verified in running app: yes - observed pass
- Notes: -

### T-061 | Backspace on an empty second line of a block math deletes that line and puts the caret at the end of the line above
- Area: Block math / multi-line
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:348-349, src/editor/nodes/mathNodeView.ts:386-391, src/editor/mathlive/align.ts:207-225
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-062 | Pressing Esc right after Enter added an empty second line tidies the block back to its single-line form
- Area: Block math / multi-line tidy
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:268-277, src/editor/mathlive/align.ts:228-241, src/editor/serialize/aligned.ts:251-258
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: mathBlock latex "a=b" (no aligned).
- Pass/Fail check: mathBlock latex exactly "a=b".
- Verified in running app: yes - observed pass
- Notes: -

### T-063 | ArrowUp at the start of an empty line in a multi-line block math moves the caret to the end of the same cell on the line above
- Area: Block math / multi-line navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:373-383, src/editor/mathlive/align.ts:151-167
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press the keys =, c one at a time
  5. Press Enter
  6. Press ArrowUp
  7. Press the key Z
  8. Press Escape
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Z is appended to the second line ("=cZ"); the empty third line is removed on exit.
- Pass/Fail check: mathBlock latex `\begin{aligned}a&=b\\&=cZ\end{aligned}`.
- Verified in running app: yes - observed pass
- Notes: -

### T-064 | ArrowDown at the start of an empty line in a multi-line block math moves the caret to the same cell on the line below
- Area: Block math / multi-line navigation
- Kind: functional
- Source: src/editor/mathlive/align.ts:151-167
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&\\\\&=c\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: no
- Notes: Exact number of ArrowLeft presses depends on MathLive caret stops; the target is the start-marker of an empty cell.

### T-065 | Enter on a non-last line of a multi-line block math inserts a new empty line directly after that line without splitting it
- Area: Block math / multi-line
- Kind: functional
- Source: src/editor/mathlive/align.ts:385-394
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press the keys =, c one at a time
  5. Press ArrowUp
  6. Press Enter
  7. Press the keys =, q one at a time
  8. Press Escape
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Three lines in order a=b, =q, =c.
- Pass/Fail check: mathBlock latex contains the lines in the order `a & =b`, `& =q`, `& =c` (MathLive spacing may vary).
- Verified in running app: yes - observed pass (latex `\begin{aligned}a & =b\\  & =q\\  & =c\end{aligned}`)
- Notes: -

### T-066 | ArrowRight at the end of the last line of a multi-line block math exits the block to the paragraph after it
- Area: Block math / multi-line navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:374-380, src/editor/mathlive/align.ts:131-143
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press the keys =, c one at a time
  5. Press ArrowRight
  6. Observe the text of `.status [data-status="mode"]`
  7. Press the key T
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Mode 문장 모드 on line 2; T goes into the paragraph after the block.
- Pass/Fail check: Position "줄 2, 열 1" before typing; the paragraph after the mathBlock contains "T".
- Verified in running app: yes - observed pass
- Notes: -

### T-067 | ArrowLeft at the very start of a block math exits to the end of the paragraph before it
- Area: Block math / navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:490-491
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"pre"}]},{"type":"mathBlock","attrs":{"latex":"a=b"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowDown
  3. Observe the text of `.status [data-status="mode"]`
  4. Press ArrowLeft
  5. Observe the text of `.status [data-status="mode"]`
  6. Press the key T
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: ArrowDown enters the block at its start; one ArrowLeft exits; T is appended to "pre" → "preT".
- Pass/Fail check: First paragraph text "preT"; block unchanged.
- Verified in running app: yes - observed pass
- Notes: -

### T-068 | A block math line without any relation operator is aligned with an empty left cell and exported as &x+y
- Area: Block math / multi-line export
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:220-224, src/editor/serialize/aligned.ts:261-266
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys x, +, y one at a time
  3. Press Enter
  4. Press the key z
  5. Press Escape
  6. Press Ctrl+Shift+C
  7. Wait 250 ms
  8. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard `$$\begin{aligned} &x+y \\ &z \end{aligned}$$`.
- Pass/Fail check: Clipboard equals exactly that string.
- Verified in running app: yes - observed pass
- Notes: -

### T-069 | Block math lines are aligned at a command relation such as \le typed with the <= shortcut
- Area: Block math / multi-line export
- Kind: functional
- Source: src/editor/serialize/aligned.ts:8-12, src/editor/serialize/aligned.ts:198-217
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-070 | Block math lines are aligned before \not= when the first relation is a negated equals
- Area: Block math / alignment rules
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:205-209
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}&a\\not=b\\\\&\\not=c\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Press Escape
  3. Press Ctrl+Shift+C
  4. Wait 250 ms
  5. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard `$$\begin{aligned} a &\not=b \\ &\not=c \end{aligned}$$` (the split is before \not).
- Pass/Fail check: Clipboard equals that string.
- Verified in running app: no
- Notes: -

### T-071 | Block math lines are aligned before \overset{?}{=} produced by the ?= shortcut
- Area: Block math / alignment rules
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:210-214
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: no
- Notes: In headless Playwright a plain "?" key was read as "/" by MathLive; type "?" with Shift.

### T-072 | An equals sign inside braces or a fraction is not used as the alignment point of a block math line
- Area: Block math / alignment rules
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:198-203, src/editor/serialize/aligned.ts:45-112
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}&\\frac{a=1}{2}+b=c\\\\&=d\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Press Escape
  3. Press Ctrl+Shift+C
  4. Wait 250 ms
  5. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: The first line splits before the top-level "=c": `\frac{a=1}{2}+b &=c`.
- Pass/Fail check: Clipboard equals `$$\begin{aligned} \frac{a=1}{2}+b &=c \\ &=d \end{aligned}$$`.
- Verified in running app: no
- Notes: -

### T-073 | ArrowDown from the last line of a paragraph directly above a block math enters the block math at its start
- Area: Block math / navigation
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:131-132
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]},{"type":"mathBlock","attrs":{"latex":"x"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowDown
  2. Observe the text of `.status [data-status="mode"]`
  3. Press the key Y
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Mode 수식 모드 after ArrowDown; Y is inserted at the start → latex "Yx".
- Pass/Fail check: mathBlock latex "Yx".
- Verified in running app: yes - observed pass
- Notes: -

### T-074 | ArrowUp from the first line of a paragraph directly below a block math enters the block math at its end
- Area: Block math / navigation
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:133-134
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"x"}},{"type":"paragraph","content":[{"type":"text","text":"q"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: A note starting with block math opens with the caret in the first paragraph (noteSwitch.ts:60-69), so the first ArrowDown may be a no-op.

### T-075 | Backspace at the start of the paragraph directly below a block math enters the block math at its end instead of merging
- Area: Block math / navigation
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:128-130
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"x"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Backspace
  2. Observe the text of `.status [data-status="mode"]`
  3. Press the key Y
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Backspace enters the block (수식 모드); Y appended → "xY"; block not deleted.
- Pass/Fail check: mathBlock latex "xY".
- Verified in running app: yes - observed pass
- Notes: -

### T-076 | Delete at the end of the paragraph directly above a block math enters the block math at its start
- Area: Block math / navigation
- Kind: functional
- Source: src/editor/nodes/mathKeymap.ts:125-127
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]},{"type":"mathBlock","attrs":{"latex":"x=1"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Delete
  3. Observe the text of `.status [data-status="mode"]`
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Observe the text of `.status [data-status="position"]`
- Expected: The block math "x=1" gets focus; position "줄 2, 열 1".
- Pass/Fail check: activeElement MATH-FIELD with value "x=1"; mode "수식 모드"; position "줄 2, 열 1".
- Verified in running app: yes - observed pass
- Notes: -

### T-077 | ArrowDown on the last line of a block math exits to the paragraph after it
- Area: Block math / navigation
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the key x
  3. Press ArrowDown
  4. Observe the text of `.status [data-status="mode"]` and the text of `.status [data-status="position"]`
- Expected: Mode 문장 모드, position "줄 2, 열 1".
- Pass/Fail check: Mode "문장 모드"; position "줄 2, 열 1"; block latex "x".
- Verified in running app: yes - observed pass
- Notes: -

### T-078 | Ctrl+Enter inside block math is blocked and adds neither a MathLive placeholder row nor an aligned line
- Area: Block math / key handling
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the key x
  3. Press Ctrl+Enter
  4. Press the key y
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Field value "xy".
- Pass/Fail check: `document.activeElement.value === "xy"`.
- Verified in running app: yes - observed pass
- Notes: -

### T-079 | Leaving a block math to the left when the block before it is another block math inserts a new empty paragraph between them
- Area: Block math / exit
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:490-495
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"a"}},{"type":"mathBlock","attrs":{"latex":"b"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  3. Press Home
  4. Press ArrowLeft
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: ArrowUp enters block "b" at its end; Home moves to its start; ArrowLeft exits before it, inserting an empty paragraph between block "a" and block "b".
- Pass/Fail check: JSON content = [mathBlock "a", paragraph (empty), mathBlock "b", paragraph].
- Verified in running app: yes - observed pass
- Notes: -

### T-080 | Inserting block math at the end of a paragraph that is followed by another block math adds an empty paragraph after the new block
- Area: Block math / insertion
- Kind: edge case
- Source: src/editor/nodes/mathKeymap.ts:67-68
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]},{"type":"mathBlock","attrs":{"latex":"y"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+Shift+M
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Content: paragraph "abc", mathBlock "x", empty paragraph, mathBlock "y", empty paragraph.
- Pass/Fail check: JSON content has those five blocks in that order.
- Verified in running app: yes - observed pass
- Notes: -

### T-081 | In a multi-line block math, End moves to the end of the last line rather than the current line (documented known limitation)
- Area: Block math / known limitation
- Kind: edge case
- Source: README.md "Known limitations"
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass (limitation reproduced)
- Notes: -

### T-082 | In a multi-line block math, Backspace at the start of a non-empty line does not merge it with the line above (documented known limitation)
- Area: Block math / known limitation
- Kind: edge case
- Source: README.md "Known limitations", src/editor/nodes/mathNodeView.ts:348-349
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Press Enter
  4. Press the keys =, c one at a time
  5. Press ArrowLeft
  6. Press ArrowLeft
  7. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  8. Press Backspace
  9. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: The value is unchanged by the Backspace (two lines remain).
- Pass/Fail check: Both observed values are identical aligned values with two lines.
- Verified in running app: yes - observed pass (limitation reproduced)
- Notes: -

### T-083 | After adding a second block-math line with Enter and typing =c, the first Ctrl+Z removes only the typed =c and keeps the empty second line
- Area: Undo / multi-line
- Kind: functional
- Source: src/editor/nodes/mathNodeView.ts:194-200, src/editor/nodes/mathNodeView.ts:421-432
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys a, =, b one at a time
  3. Wait 700 ms
  4. Press Enter
  5. Press the keys =, c one at a time
  6. Wait 700 ms
  7. Press Escape
  8. Press Ctrl+Z
  9. Wait 200 ms
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  11. Press Ctrl+Z
  12. Wait 200 ms
  13. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: First Ctrl+Z: block latex `\begin{aligned}a&=b\\&\end{aligned}` (line add kept, input undone). Second Ctrl+Z: block latex "a=b".
- Pass/Fail check: First JSON mathBlock latex has two lines with an empty second line and no "c"; second JSON mathBlock latex exactly "a=b".
- Verified in running app: no
- Notes: Expectation derived from commit(): input after a row edit starts a new undo unit (closeHistory).

### T-084 | After pressing Enter and then Esc in a single-line block math (which tidies it back unchanged), one Ctrl+Z should undo the previous real edit
- Area: Undo / multi-line
- Kind: suspected bug
- Source: src/editor/nodes/mathNodeView.ts:194-200, src/editor/nodes/mathNodeView.ts:268-277, src/editor/nodes/mathNodeView.ts:426-431
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed FAIL: before and after Ctrl+Z the document is identical (mathBlock "a=b"); the undo step consumed was the no-op "add line + tidy" unit
- Notes: By design the tidy commit joins the row-edit group, so the group nets to no change and Ctrl+Z appears to do nothing once.

### T-085 | Deleting the only block math of a document by Backspace on its empty field leaves exactly one empty paragraph
- Area: Block math / empty math cleanup
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:49-55, src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press Backspace
  3. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: Document is a single empty paragraph; mode 문장 모드.
- Pass/Fail check: JSON = `{"type":"doc","content":[{"type":"paragraph"}]}`.
- Verified in running app: no
- Notes: -

### T-086 | A block math counts as one line in the status bar position, so the paragraph after it is reported as the next line
- Area: Status bar / position
- Kind: functional
- Source: src/editor/cursorInfo.ts:23-40
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc"}]},{"type":"mathBlock","attrs":{"latex":"x=1"}},{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowDown
  2. Press ArrowDown
  3. Observe the text of `.status [data-status="position"]`
- Expected: After entering and then leaving the block downward the caret is in "z": position "줄 3, 열 1".
- Pass/Fail check: Position text "줄 3, 열 1".
- Verified in running app: no
- Notes: -

### T-087 | Block math is rendered horizontally centred in the editor area
- Area: Block math / styling
- Kind: functional
- Source: src/styles/app.css:96-97
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"x=1"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `getComputedStyle(document.querySelector(".math-block")).textAlign`
  2. Observe the horizontal position of `.math-block math-field` relative to `#editor`
- Expected: textAlign is "center" and the field is visually centred.
- Pass/Fail check: `textAlign === "center"`.
- Verified in running app: no
- Notes: -

### T-088 | Typing in a multi-line block math while the caret is at the very end never attaches characters outside the aligned environment
- Area: Block math / caret clamping
- Kind: robustness
- Source: src/editor/mathlive/align.ts:112-125, src/editor/nodes/mathNodeView.ts:236-238
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&=c\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Press Ctrl+End
  3. Press the keys +, d one at a time
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: The characters are inside the last cell: latex ends with `=c+d\end{aligned}` and nothing follows `\end{aligned}`.
- Pass/Fail check: mathBlock latex ends with `\end{aligned}`.
- Verified in running app: no
- Notes: -

### T-089 | A block math that holds only empty aligned cells is treated as empty and removed when it loses focus
- Area: Block math / empty math cleanup
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:298-303, src/editor/nodes/mathNodeView.ts:401-405
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key t
  2. Press Enter
  3. Press Ctrl+Shift+M
  4. Press the key a
  5. Press Enter
  6. Press ArrowUp
  7. Press Backspace
  8. Left-click on the text "t" in the first paragraph
  9. Wait 100 ms
  10. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: If the block only holds empty cells after deleting "a", it is removed on blur; otherwise it keeps its remaining content.
- Pass/Fail check: No mathBlock with empty/whitespace-only aligned cells remains in the JSON.
- Verified in running app: no
- Notes: -

### T-090 | Typing sqrt in math converts to a square root with an empty placeholder for the radicand
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:37, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, q, r, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sqrt{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\sqrt{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-091 | Typing x/y in math turns x into the numerator of a fraction and y into its denominator
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:35, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, /, y one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\frac{x}{y}`.
- Pass/Fail check: `document.activeElement.value` equals `\frac{x}{y}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-092 | Typing x^2 in math produces x with superscript 2
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:36, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, ^, 2 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `x^2`.
- Pass/Fail check: `document.activeElement.value` equals `x^2` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-093 | Typing x_1 in math produces x with subscript 1
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:36, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, _, 1 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `x_1`.
- Pass/Fail check: `document.activeElement.value` equals `x_1` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-094 | Typing cbrt in math converts to a cube root with an empty radicand
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:38, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, b, r, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sqrt[3]{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\sqrt[3]{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-095 | Typing nthroot in math converts to an n-th root with placeholders for index and radicand
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:39, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, t, h, r, o, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sqrt[\placeholder{}]{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\sqrt[\placeholder{}]{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-096 | Typing ( in math inserts an auto-sized pair of parentheses
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:40, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key (
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left(\right)`.
- Pass/Fail check: `document.activeElement.value` equals `\left(\right)` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-097 | Typing [ in math inserts an auto-sized pair of square brackets
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:40, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key [
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\lbrack\right\rbrack`.
- Pass/Fail check: `document.activeElement.value` equals `\left\lbrack\right\rbrack` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-098 | Typing { in math inserts an auto-sized pair of braces
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:40, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key {
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\lbrace\right\rbrace`.
- Pass/Fail check: `document.activeElement.value` equals `\left\lbrace\right\rbrace` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-099 | Typing abs in math converts to absolute value bars with an empty placeholder inside
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:11, src/editor/mathlive/shortcutCatalog.ts:41, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, b, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left|\placeholder{}\right|`.
- Pass/Fail check: `document.activeElement.value` equals `\left|\placeholder{}\right|` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-100 | Typing norm in math converts to double norm bars with an empty placeholder inside
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:12, src/editor/mathlive/shortcutCatalog.ts:42, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, o, r, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\|\placeholder{}\right\|`.
- Pass/Fail check: `document.activeElement.value` equals `\left\|\placeholder{}\right\|` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-101 | Typing pmat in math converts to a 2x2 parenthesised matrix with four placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:13, src/editor/mathlive/shortcutCatalog.ts:43, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, m, a, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}`.
- Pass/Fail check: `document.activeElement.value` equals `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-102 | Typing bmat in math converts to a 2x2 bracketed matrix with four placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:14, src/editor/mathlive/shortcutCatalog.ts:44, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, m, a, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}`.
- Pass/Fail check: `document.activeElement.value` equals `\begin{bmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{bmatrix}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-103 | Typing sin in an inline math field converts it to \sin
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sin`.
- Pass/Fail check: `document.activeElement.value` equals `\sin` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-104 | Typing cos in an inline math field converts it to \cos
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\cos`.
- Pass/Fail check: `document.activeElement.value` equals `\cos` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-105 | Typing tan in an inline math field converts it to \tan
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, a, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tan`.
- Pass/Fail check: `document.activeElement.value` equals `\tan` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-106 | Typing cot in an inline math field converts it to \cot
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\cot`.
- Pass/Fail check: `document.activeElement.value` equals `\cot` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-107 | Typing sec in an inline math field converts it to \sec
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, e, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sec`.
- Pass/Fail check: `document.activeElement.value` equals `\sec` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-108 | Typing csc in an inline math field converts it to \csc
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:47, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, s, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\csc`.
- Pass/Fail check: `document.activeElement.value` equals `\csc` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-109 | Typing arcsin in an inline math field converts it to \arcsin
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, s, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\arcsin`.
- Pass/Fail check: `document.activeElement.value` equals `\arcsin` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-110 | Typing arccos in an inline math field converts it to \arccos
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, o, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\arccos`.
- Pass/Fail check: `document.activeElement.value` equals `\arccos` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-111 | Typing arctan in an inline math field converts it to \arctan
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, t, a, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\arctan`.
- Pass/Fail check: `document.activeElement.value` equals `\arctan` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-112 | Typing arcsec in an inline math field converts it to \operatorname{arcsec}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, s, e, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcsec}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcsec}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-113 | Typing arccsc in an inline math field converts it to \operatorname{arccsc}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, s, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccsc}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccsc}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-114 | Typing arccot in an inline math field converts it to \operatorname{arccot}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:17, src/editor/mathlive/shortcutCatalog.ts:48, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccot}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccot}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-115 | Typing sinh in an inline math field converts it to \sinh
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sinh`.
- Pass/Fail check: `document.activeElement.value` equals `\sinh` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-116 | Typing cosh in an inline math field converts it to \cosh
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, s, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\cosh`.
- Pass/Fail check: `document.activeElement.value` equals `\cosh` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-117 | Typing tanh in an inline math field converts it to \tanh
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, a, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tanh`.
- Pass/Fail check: `document.activeElement.value` equals `\tanh` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-118 | Typing coth in an inline math field converts it to \coth
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\coth`.
- Pass/Fail check: `document.activeElement.value` equals `\coth` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-119 | Typing sech in an inline math field converts it to \operatorname{sech}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, e, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{sech}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{sech}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-120 | Typing csch in an inline math field converts it to \operatorname{csch}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:18, src/editor/mathlive/shortcutCatalog.ts:49, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, s, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{csch}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{csch}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-121 | Typing arsinh in an inline math field converts it to \operatorname{arsinh}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, s, i, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arsinh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arsinh}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-122 | Typing arcosh in an inline math field converts it to \operatorname{arcosh}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, o, s, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcosh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcosh}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-123 | Typing artanh in an inline math field converts it to \operatorname{artanh}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, t, a, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{artanh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{artanh}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-124 | Typing arcsech in an inline math field converts it to \operatorname{arcsech}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, s, e, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcsech}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcsech}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-125 | Typing arccsch in an inline math field converts it to \operatorname{arccsch}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, s, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccsch}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccsch}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-126 | Typing arcsinh in an inline math field converts it to \operatorname{arcsinh}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:19, src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, s, i, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcsinh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcsinh}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-127 | Typing arccosh in an inline math field converts it to \operatorname{arccosh}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, o, s, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccosh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccosh}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-128 | Typing arctanh in an inline math field converts it to \operatorname{arctanh}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, t, a, n, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arctanh}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arctanh}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-129 | Typing arcoth in an inline math field converts it to \operatorname{arcoth}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:20, src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, o, t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcoth}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcoth}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-130 | Typing arccoth in an inline math field converts it to \operatorname{arccoth}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:21, src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, c, o, t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arccoth}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arccoth}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-131 | Typing exp in an inline math field converts it to \exp
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:51, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, x, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\exp`.
- Pass/Fail check: `document.activeElement.value` equals `\exp` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-132 | Typing ln in an inline math field converts it to \ln
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:51, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\ln`.
- Pass/Fail check: `document.activeElement.value` equals `\ln` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-133 | Typing lg in an inline math field converts it to \lg
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:51, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\lg`.
- Pass/Fail check: `document.activeElement.value` equals `\lg` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-134 | Typing log in math converts to a plain \log without an automatic subscript placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:22, src/editor/mathlive/shortcutCatalog.ts:51, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, o, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\log`.
- Pass/Fail check: `document.activeElement.value` equals `\log` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: The MathLive default would be \log_{#?}; the app overrides it.

### T-135 | Typing lim in math converts to a limit with placeholders for variable and target
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, i, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\lim_{\placeholder{}\to\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\lim_{\placeholder{}\to\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-136 | Typing liminf in math, which the shortcut panel lists, should produce \liminf
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, i, m, i, n, f one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\liminf`.
- Pass/Fail check: `document.activeElement.value` equals `\liminf` exactly (read before the final Escape).
- Verified in running app: yes - observed FAIL: value was `\lim_{\inf\to\placeholder{}}`
- Notes: The shortcut panel lists liminf as an input, but lim converts first and the remaining letters inf convert inside its subscript.

### T-137 | Typing limsup in math, which the shortcut panel lists, should produce \limsup
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcutCatalog.ts:52, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, i, m, s, u, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\limsup`.
- Pass/Fail check: `document.activeElement.value` equals `\limsup` exactly (read before the final Escape).
- Verified in running app: yes - observed FAIL: value was `\lim_{\sup\to\placeholder{}}`
- Notes: Listed in the panel but lim converts first.

### T-138 | Typing max in an inline math field converts it to \max
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, a, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\max`.
- Pass/Fail check: `document.activeElement.value` equals `\max` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-139 | Typing min in an inline math field converts it to \min
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\min`.
- Pass/Fail check: `document.activeElement.value` equals `\min` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-140 | Typing argmax in an inline math field converts it to \operatorname*{\mathrm{arg~max}}_{\placeholder{}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, g, m, a, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname*{\mathrm{arg~max}}_{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-141 | Typing argmin in an inline math field converts it to \operatorname*{\mathrm{arg~min}}_{\placeholder{}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:53, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, g, m, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname*{\mathrm{arg~min}}_{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname*{\mathrm{arg~min}}_{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-142 | Typing sup in math converts to the supremum operator \sup and not to the subset symbol \supset
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:23, src/editor/mathlive/shortcutCatalog.ts:54, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, u, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sup`.
- Pass/Fail check: `document.activeElement.value` equals `\sup` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: The MathLive default for sup is \supset; the app overrides it.

### T-143 | Typing inf in an inline math field converts it to \inf
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:24, src/editor/mathlive/shortcutCatalog.ts:54, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n, f one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\inf`.
- Pass/Fail check: `document.activeElement.value` equals `\inf` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-144 | Typing det in an inline math field converts it to \det
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:55, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, e, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\det`.
- Pass/Fail check: `document.activeElement.value` equals `\det` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-145 | Typing tr at the start of a math field converts to the trace operator \operatorname{tr}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:25, src/editor/mathlive/shortcutCatalog.ts:56, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{tr}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{tr}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-146 | Typing str in math keeps the letters s, t, r because tr is not converted after a letter
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:5-6, src/editor/mathlive/shortcuts.ts:25, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, t, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `str`.
- Pass/Fail check: `document.activeElement.value` equals `str` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: tr only converts when not preceded by a letter.

### T-147 | Typing rank in an inline math field converts it to \operatorname{rank}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:26, src/editor/mathlive/shortcutCatalog.ts:56, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, a, n, k one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{rank}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{rank}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-148 | Typing dim in an inline math field converts it to \dim
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:27, src/editor/mathlive/shortcutCatalog.ts:56, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, i, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\dim`.
- Pass/Fail check: `document.activeElement.value` equals `\dim` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-149 | Typing ker in an inline math field converts it to \ker
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:28, src/editor/mathlive/shortcutCatalog.ts:56, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys k, e, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\ker`.
- Pass/Fail check: `document.activeElement.value` equals `\ker` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-150 | Typing gcd in an inline math field converts it to \gcd
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:57, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys g, c, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\gcd`.
- Pass/Fail check: `document.activeElement.value` equals `\gcd` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-151 | Typing lcm in an inline math field converts it to \operatorname{lcm}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:57, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, c, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{lcm}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{lcm}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-152 | Typing mod in an inline math field converts it to \bmod\placeholder{}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:57, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, o, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\bmod\placeholder{}`.
- Pass/Fail check: `document.activeElement.value` equals `\bmod\placeholder{}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-153 | Typing Re in an inline math field converts it to \operatorname{Re}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:58, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys R, e one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{Re}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{Re}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-154 | Typing Im in an inline math field converts it to \operatorname{Im}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:58, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys I, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{Im}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{Im}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-155 | Typing arg in an inline math field converts it to \arg
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:58, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\arg`.
- Pass/Fail check: `document.activeElement.value` equals `\arg` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-156 | Typing erf in an inline math field converts it to \operatorname{erf}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:59, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, r, f one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{erf}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{erf}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-157 | Typing erfc in an inline math field converts it to \operatorname{erfc}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:59, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, r, f, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{erfc}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{erfc}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-158 | Typing sgn in an inline math field converts it to \operatorname{sgn}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:29, src/editor/mathlive/shortcutCatalog.ts:60, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, g, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{sgn}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{sgn}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-159 | Typing sum in math converts to a summation with lower and upper limit placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:101, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, u, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sum_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\sum_{\placeholder{}}^{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-160 | Typing prod in math converts to a product with lower and upper limit placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:102, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, r, o, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\prod_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\prod_{\placeholder{}}^{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-161 | Typing int at the start of a math field converts to a plain integral sign without limit placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:32, src/editor/mathlive/shortcutCatalog.ts:103, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\int`.
- Pass/Fail check: `document.activeElement.value` equals `\int` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: MathLive default would be \int_{#?}^{#?}.

### T-162 | Typing mint in math does not convert the trailing int to an integral because it follows a letter
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:32, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\min t`.
- Pass/Fail check: `document.activeElement.value` equals `\min t` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: int is not converted after a letter; min is converted instead.

### T-163 | Typing defint in math converts to an integral with lower and upper limit placeholders
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:104, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, e, f, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\int_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\int_{\placeholder{}}^{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-164 | Typing oint in an inline math field converts it to \oint
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:33, src/editor/mathlive/shortcutCatalog.ts:105, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys o, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\oint`.
- Pass/Fail check: `document.activeElement.value` equals `\oint` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-165 | Typing iint in an inline math field converts it to \iint
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:34, src/editor/mathlive/shortcutCatalog.ts:105, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\iint`.
- Pass/Fail check: `document.activeElement.value` equals `\iint` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-166 | Typing iiint in an inline math field converts it to \iiint
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:35, src/editor/mathlive/shortcutCatalog.ts:105, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, i, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\iiint`.
- Pass/Fail check: `document.activeElement.value` equals `\iiint` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-167 | Typing dv in math converts to a derivative fraction d□/d□ with upright d
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:36, src/editor/mathlive/shortcutCatalog.ts:106, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, v one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\frac{\mathrm{d}\placeholder{}}{\mathrm{d}\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\frac{\mathrm{d}\placeholder{}}{\mathrm{d}\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-168 | Typing pdv in math converts to a partial derivative fraction ∂□/∂□
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:37, src/editor/mathlive/shortcutCatalog.ts:107, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, d, v one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\frac{\partial\placeholder{}}{\partial\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\frac{\partial\placeholder{}}{\partial\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-169 | Typing partial in an inline math field converts it to \partial
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:38, src/editor/mathlive/shortcutCatalog.ts:108, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, a, r, t, i, a, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\partial`.
- Pass/Fail check: `document.activeElement.value` equals `\partial` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-170 | Typing del in an inline math field converts it to \partial
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:108, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, e, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\partial`.
- Pass/Fail check: `document.activeElement.value` equals `\partial` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-171 | Typing nabla in an inline math field converts it to \nabla
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:109, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, a, b, l, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-172 | Typing grad in an inline math field converts it to \nabla
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:109, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys g, r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-173 | Typing div in math converts to the divergence operator ∇·
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:39, src/editor/mathlive/shortcutCatalog.ts:110, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, i, v one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla\cdot`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla\cdot` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-174 | Typing curl in math converts to the curl operator ∇×
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:40, src/editor/mathlive/shortcutCatalog.ts:111, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, u, r, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla\times`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla\times` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-175 | Typing lap in math converts to the Laplacian ∇²
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:41, src/editor/mathlive/shortcutCatalog.ts:112, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, a, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nabla^{2}`.
- Pass/Fail check: `document.activeElement.value` equals `\nabla^{2}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-176 | Typing infty in an inline math field converts it to \infty
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:113, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n, f, t, y one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\infty`.
- Pass/Fail check: `document.activeElement.value` equals `\infty` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-177 | Typing oo in an inline math field converts it to \infty
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:113, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys o, o one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\infty`.
- Pass/Fail check: `document.activeElement.value` equals `\infty` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-178 | Typing vec in math converts to a vector arrow accent with an empty placeholder
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:44, src/editor/mathlive/shortcutCatalog.ts:116, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-179 | Typing bf in math inserts a bold-style placeholder
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:45, src/editor/mathlive/shortcutCatalog.ts:117, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, f one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbf{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbf{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed FAIL: value was `\bm{\placeholder{}}`
- Notes: MathLive serialises the bold placeholder as \bm; after a letter is typed the value becomes \mathbf{F} (observed).

### T-180 | Typing hat in an inline math field converts it to \hat{\placeholder{}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:46, src/editor/mathlive/shortcutCatalog.ts:118, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys h, a, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\hat{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\hat{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-181 | Typing dot in an inline math field converts it to \dot{\placeholder{}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:47, src/editor/mathlive/shortcutCatalog.ts:119, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\dot{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\dot{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-182 | Typing ddot in an inline math field converts it to \ddot{\placeholder{}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:48, src/editor/mathlive/shortcutCatalog.ts:120, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, d, o, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\ddot{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\ddot{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-183 | Typing bar in an inline math field converts it to \bar{\placeholder{}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:49, src/editor/mathlive/shortcutCatalog.ts:121, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, a, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\bar{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\bar{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-184 | Typing tilde in an inline math field converts it to \tilde{\placeholder{}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:50, src/editor/mathlive/shortcutCatalog.ts:122, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, i, l, d, e one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tilde{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\tilde{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-185 | Typing cross in an inline math field converts it to \times
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:51, src/editor/mathlive/shortcutCatalog.ts:123, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, r, o, s, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\times`.
- Pass/Fail check: `document.activeElement.value` equals `\times` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-186 | Typing ket in math converts to a ket |□⟩
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:52, src/editor/mathlive/shortcutCatalog.ts:124, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys k, e, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left|\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.value` equals `\left|\placeholder{}\right\rangle` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-187 | Typing bra in math converts to a bra ⟨□|
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:53, src/editor/mathlive/shortcutCatalog.ts:125, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, r, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\langle\placeholder{}\right|`.
- Pass/Fail check: `document.activeElement.value` equals `\left\langle\placeholder{}\right|` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-188 | Typing braket in math, which the shortcut panel lists, should produce a single bra-ket ⟨□|□⟩
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcuts.ts:53-54, src/editor/mathlive/shortcutCatalog.ts:126, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, r, a, k, e, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.value` equals `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle` exactly (read before the final Escape).
- Verified in running app: yes - observed FAIL: value was `\left\langle\left|\placeholder{}\right\rangle\right|`
- Notes: Typing b,r,a fires the bra shortcut before braket can match, then k,e,t fires ket inside the bra. The braket entry (and its panel row) is unreachable by typing.

### T-189 | Typing avg in an inline math field converts it to \left\langle\placeholder{}\right\rangle
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:55, src/editor/mathlive/shortcutCatalog.ts:127, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, v, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\left\langle\placeholder{}\right\rangle`.
- Pass/Fail check: `document.activeElement.value` equals `\left\langle\placeholder{}\right\rangle` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-190 | Typing dag in an inline math field converts it to ^{\dagger}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:56, src/editor/mathlive/shortcutCatalog.ts:128, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, a, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `^{\dagger}`.
- Pass/Fail check: `document.activeElement.value` equals `^{\dagger}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-191 | Typing hbar in an inline math field converts it to \hbar
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:57, src/editor/mathlive/shortcutCatalog.ts:129, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys h, b, a, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\hbar`.
- Pass/Fail check: `document.activeElement.value` equals `\hbar` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-192 | Typing ell in an inline math field converts it to \ell
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:58, src/editor/mathlive/shortcutCatalog.ts:130, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, l, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\ell`.
- Pass/Fail check: `document.activeElement.value` equals `\ell` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-193 | Typing rm in an inline math field converts it to \mathrm{\placeholder{}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:59, src/editor/mathlive/shortcutCatalog.ts:131, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathrm{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathrm{\placeholder{}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-194 | Typing a*b in math converts the asterisk to a multiplication dot
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:134, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, *, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\cdot b`.
- Pass/Fail check: `document.activeElement.value` equals `a\cdot b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-195 | Typing times in an inline math field converts it to \times
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:134, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, i, m, e, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\times`.
- Pass/Fail check: `document.activeElement.value` equals `\times` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-196 | Typing +- in an inline math field converts it to \pm
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:135, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys +, - one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\pm`.
- Pass/Fail check: `document.activeElement.value` equals `\pm` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-197 | Typing -+ in an inline math field converts it to \mp
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:62, src/editor/mathlive/shortcutCatalog.ts:136, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys -, + one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mp`.
- Pass/Fail check: `document.activeElement.value` equals `\mp` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-198 | Typing a<=b in an inline math field converts it to a\le b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:137, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, <, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\le b`.
- Pass/Fail check: `document.activeElement.value` equals `a\le b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-199 | Typing a>=b in an inline math field converts it to a\ge b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:137, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, >, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\ge b`.
- Pass/Fail check: `document.activeElement.value` equals `a\ge b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-200 | Typing a!=b in an inline math field converts it to a\ne b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:137, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, !, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\ne b`.
- Pass/Fail check: `document.activeElement.value` equals `a\ne b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-201 | Typing a->b in an inline math field converts it to a\to b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:138, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, -, >, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\to b`.
- Pass/Fail check: `document.activeElement.value` equals `a\to b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-202 | Typing a=>b in an inline math field converts it to a\Rightarrow b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:138, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, =, >, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\Rightarrow b`.
- Pass/Fail check: `document.activeElement.value` equals `a\Rightarrow b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-203 | Typing a<=>b in an inline math field converts it to a\iff b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:138, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, <, =, >, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\iff b`.
- Pass/Fail check: `document.activeElement.value` equals `a\iff b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-204 | Typing a~~b in an inline math field converts it to a\approx b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:139, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, ~, ~, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\approx b`.
- Pass/Fail check: `document.activeElement.value` equals `a\approx b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-205 | Typing a-=b in an inline math field converts it to a\equiv b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:139, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, -, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\equiv b`.
- Pass/Fail check: `document.activeElement.value` equals `a\equiv b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-206 | Typing approx in an inline math field converts it to \approx
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:63, src/editor/mathlive/shortcutCatalog.ts:140, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, p, p, r, o, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\approx`.
- Pass/Fail check: `document.activeElement.value` equals `\approx` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-207 | Typing sim in an inline math field converts it to \sim
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:64, src/editor/mathlive/shortcutCatalog.ts:141, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sim`.
- Pass/Fail check: `document.activeElement.value` equals `\sim` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-208 | Typing prop in an inline math field converts it to \propto
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:142, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, r, o, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\propto`.
- Pass/Fail check: `document.activeElement.value` equals `\propto` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-209 | Typing propto in an inline math field converts it to \propto
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:65, src/editor/mathlive/shortcutCatalog.ts:142, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, r, o, p, t, o one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\propto`.
- Pass/Fail check: `document.activeElement.value` equals `\propto` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-210 | Typing a>>b in an inline math field converts it to a\gg b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:66, src/editor/mathlive/shortcutCatalog.ts:143, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, >, >, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\gg b`.
- Pass/Fail check: `document.activeElement.value` equals `a\gg b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-211 | Typing a<<b in an inline math field converts it to a\ll b
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:67, src/editor/mathlive/shortcutCatalog.ts:143, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, <, <, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\ll b`.
- Pass/Fail check: `document.activeElement.value` equals `a\ll b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-212 | Typing perp in an inline math field converts it to \perp
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:68, src/editor/mathlive/shortcutCatalog.ts:144, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, e, r, p one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\perp`.
- Pass/Fail check: `document.activeElement.value` equals `\perp` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-213 | Typing para in an inline math field converts it to \parallel
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:69, src/editor/mathlive/shortcutCatalog.ts:144, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, a, r, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\parallel`.
- Pass/Fail check: `document.activeElement.value` equals `\parallel` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-214 | Typing ang in an inline math field converts it to \angle
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:70, src/editor/mathlive/shortcutCatalog.ts:144, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, n, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\angle`.
- Pass/Fail check: `document.activeElement.value` equals `\angle` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-215 | Typing :. in an inline math field converts it to \therefore
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:145, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys :, . one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\therefore`.
- Pass/Fail check: `document.activeElement.value` equals `\therefore` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-216 | Typing therefore in an inline math field converts it to \therefore
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:71, src/editor/mathlive/shortcutCatalog.ts:145, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, h, e, r, e, f, o, r, e one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\therefore`.
- Pass/Fail check: `document.activeElement.value` equals `\therefore` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-217 | Typing in at the start of a math field converts to the element-of symbol ∈
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:73, src/editor/mathlive/shortcutCatalog.ts:146, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\in`.
- Pass/Fail check: `document.activeElement.value` equals `\in` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-218 | Typing pin in math does not turn the trailing in into an element-of symbol
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:72-73, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\pi n`.
- Pass/Fail check: `document.activeElement.value` equals `\pi n` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: in is not converted after a letter; pi converts instead (so p,i,n gives π n).

### T-219 | Typing forall in an inline math field converts it to \forall
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:146, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys f, o, r, a, l, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\forall`.
- Pass/Fail check: `document.activeElement.value` equals `\forall` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-220 | Typing exists in an inline math field converts it to \exists
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:146, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, x, i, s, t, s one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\exists`.
- Pass/Fail check: `document.activeElement.value` equals `\exists` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-221 | Typing NN in an inline math field converts it to \mathbb{N}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys N, N one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{N}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{N}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-222 | Typing ZZ in an inline math field converts it to \mathbb{Z}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys Z, Z one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{Z}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{Z}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-223 | Typing QQ in an inline math field converts it to \mathbb{Q}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys Q, Q one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{Q}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{Q}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-224 | Typing RR in an inline math field converts it to \mathbb{R}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys R, R one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{R}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{R}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-225 | Typing CC in an inline math field converts it to \mathbb{C}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:147, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys C, C one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbb{C}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbb{C}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-226 | Typing 3mm in math converts mm after the number to an upright unit
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, m, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{mm}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{mm}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: Normalised to 3\mathrm{mm} on copy.

### T-227 | Typing 3cm in an inline math field converts it to 3\operatorname{\mathrm{cm}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, c, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{cm}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{cm}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-228 | Typing 3km in an inline math field converts it to 3\operatorname{\mathrm{km}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, k, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{km}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{km}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-229 | Typing 5kg in an inline math field converts it to 5\operatorname{\mathrm{kg}}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 5, k, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `5\operatorname{\mathrm{kg}}`.
- Pass/Fail check: `document.activeElement.value` equals `5\operatorname{\mathrm{kg}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-230 | Typing 3rad in math converts rad after the number to an upright unit \mathrm{rad}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:76, src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\mathrm{rad}`.
- Pass/Fail check: `document.activeElement.value` equals `3\mathrm{rad}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-231 | Typing xrad in math does not convert rad after a letter
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:76, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `xrad`.
- Pass/Fail check: `document.activeElement.value` equals `xrad` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-232 | Typing 3+rad in math does not convert rad after a plus sign
- Area: Inline shortcuts
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:76, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, +, r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3+rad`.
- Pass/Fail check: `document.activeElement.value` equals `3+rad` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: rad's after-condition is nothing+digit+operator; + is a binary operator, not an operator atom.

### T-233 | Typing rad at the very start of a math field should stay as letters because units are meant to convert only right after a number
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcuts.ts:75-76, src/editor/mathlive/shortcutCatalog.ts:150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, a, d one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `rad`.
- Pass/Fail check: `document.activeElement.value` equals `rad` exactly (read before the final Escape).
- Verified in running app: yes - observed FAIL: value was `\mathrm{rad}`
- Notes: Comment says units convert "only right after a number" and the panel group says 숫자 바로 뒤, but the after-condition includes "nothing", so rad converts at the start of a field.

### T-234 | Typing mm at the very start of a math field should stay as letters because units are meant to convert only right after a number
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcuts.ts:75, src/editor/mathlive/shortcutCatalog.ts:149-150, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `mm`.
- Pass/Fail check: `document.activeElement.value` equals `mm` exactly (read before the final Escape).
- Verified in running app: yes - observed FAIL: value was `\operatorname{mm}`
- Notes: Built-in mm also converts with nothing before it, contrary to the "right after a number" description.

### T-235 | Typing f'' in math produces f with a standard double prime superscript ^{\prime\prime}
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:79, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys f, ', ' one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `f^{\prime\prime}`.
- Pass/Fail check: `document.activeElement.value` equals `f^{\prime\prime}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: MathLive default would be \doubleprime (unknown to KaTeX).

### T-236 | Typing a?=b in math produces a questioned equals \overset{?}{=} instead of MathLive's \questeq
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcuts.ts:82, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, ?, =, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a\overset{?}{=}b`.
- Pass/Fail check: `document.activeElement.value` equals `a\overset{?}{=}b` exactly (read before the final Escape).
- Verified in running app: yes - observed pass (typed ? as Shift+?)
- Notes: In headless Playwright an unshifted "?" key press produced a fraction; type ? with Shift.

### T-237 | Typing a//b in math should produce a plain slash a/b as configured for the // shortcut
- Area: Inline shortcuts
- Kind: suspected bug
- Source: src/editor/mathlive/shortcuts.ts:83, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, /, /, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `a/b`.
- Pass/Fail check: `document.activeElement.value` equals `a/b` exactly (read before the final Escape).
- Verified in running app: yes - observed FAIL: value was `\frac{a}{\frac{b}{\placeholder{}}}`
- Notes: The // → / mapping never fires because the first / already creates a fraction (MathLive handles / as a command). There is no way to type a plain slash via this shortcut.

### T-238 | Typing alpha in an inline math field converts it to the Greek letter \alpha
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:63, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, l, p, h, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\alpha`.
- Pass/Fail check: `document.activeElement.value` equals `\alpha` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-239 | Typing beta in an inline math field converts it to the Greek letter \beta
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:64, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\beta`.
- Pass/Fail check: `document.activeElement.value` equals `\beta` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-240 | Typing gamma in an inline math field converts it to the Greek letter \gamma
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:65, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys g, a, m, m, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\gamma`.
- Pass/Fail check: `document.activeElement.value` equals `\gamma` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-241 | Typing delta in an inline math field converts it to the Greek letter \delta
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:66, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, e, l, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\delta`.
- Pass/Fail check: `document.activeElement.value` equals `\delta` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-242 | Typing epsilon in an inline math field converts it to the Greek letter \epsilon
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:67, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, p, s, i, l, o, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\epsilon`.
- Pass/Fail check: `document.activeElement.value` equals `\epsilon` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-243 | Typing zeta in an inline math field converts it to the Greek letter \zeta
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:68, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys z, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\zeta`.
- Pass/Fail check: `document.activeElement.value` equals `\zeta` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-244 | Typing eta in an inline math field converts it to the Greek letter \eta
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:69, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\eta`.
- Pass/Fail check: `document.activeElement.value` equals `\eta` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-245 | Typing theta in an inline math field converts it to the Greek letter \theta
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:70, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, h, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\theta`.
- Pass/Fail check: `document.activeElement.value` equals `\theta` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-246 | Typing iota in an inline math field converts it to the Greek letter \iota
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:71, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, o, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\iota`.
- Pass/Fail check: `document.activeElement.value` equals `\iota` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-247 | Typing kappa in an inline math field converts it to the Greek letter \kappa
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:72, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys k, a, p, p, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\kappa`.
- Pass/Fail check: `document.activeElement.value` equals `\kappa` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-248 | Typing lambda in an inline math field converts it to the Greek letter \lambda
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:73, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, a, m, b, d, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\lambda`.
- Pass/Fail check: `document.activeElement.value` equals `\lambda` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-249 | Typing mu in an inline math field converts it to the Greek letter \mu
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:74, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, u one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mu`.
- Pass/Fail check: `document.activeElement.value` equals `\mu` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-250 | Typing nu in an inline math field converts it to the Greek letter \nu
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:75, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, u one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\nu`.
- Pass/Fail check: `document.activeElement.value` equals `\nu` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-251 | Typing xi in an inline math field converts it to the Greek letter \xi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:76, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\xi`.
- Pass/Fail check: `document.activeElement.value` equals `\xi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-252 | Typing pi in an inline math field converts it to the Greek letter \pi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:77, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\pi`.
- Pass/Fail check: `document.activeElement.value` equals `\pi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-253 | Typing rho in an inline math field converts it to the Greek letter \rho
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:78, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, h, o one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\rho`.
- Pass/Fail check: `document.activeElement.value` equals `\rho` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-254 | Typing sigma in an inline math field converts it to the Greek letter \sigma
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:79, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, g, m, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sigma`.
- Pass/Fail check: `document.activeElement.value` equals `\sigma` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-255 | Typing tau in an inline math field converts it to the Greek letter \tau
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:80, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, a, u one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tau`.
- Pass/Fail check: `document.activeElement.value` equals `\tau` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-256 | Typing upsilon in an inline math field converts it to the Greek letter \upsilon
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:81, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys u, p, s, i, l, o, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\upsilon`.
- Pass/Fail check: `document.activeElement.value` equals `\upsilon` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-257 | Typing phi in an inline math field converts it to the Greek letter \phi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:82, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, h, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\phi`.
- Pass/Fail check: `document.activeElement.value` equals `\phi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-258 | Typing chi in an inline math field converts it to the Greek letter \chi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:83, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, h, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\chi`.
- Pass/Fail check: `document.activeElement.value` equals `\chi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-259 | Typing psi in an inline math field converts it to the Greek letter \psi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:84, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys p, s, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\psi`.
- Pass/Fail check: `document.activeElement.value` equals `\psi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-260 | Typing omega in an inline math field converts it to the Greek letter \omega
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:85, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys o, m, e, g, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\omega`.
- Pass/Fail check: `document.activeElement.value` equals `\omega` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-261 | Typing Gamma in an inline math field converts it to the Greek letter \Gamma
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:86, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys G, a, m, m, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Gamma`.
- Pass/Fail check: `document.activeElement.value` equals `\Gamma` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-262 | Typing Delta in an inline math field converts it to the Greek letter \Delta
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:87, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys D, e, l, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Delta`.
- Pass/Fail check: `document.activeElement.value` equals `\Delta` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-263 | Typing Theta in an inline math field converts it to the Greek letter \Theta
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:88, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys T, h, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Theta`.
- Pass/Fail check: `document.activeElement.value` equals `\Theta` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-264 | Typing Lambda in an inline math field converts it to the Greek letter \Lambda
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:89, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys L, a, m, b, d, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Lambda`.
- Pass/Fail check: `document.activeElement.value` equals `\Lambda` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-265 | Typing Xi in an inline math field converts it to the Greek letter \Xi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:90, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys X, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Xi`.
- Pass/Fail check: `document.activeElement.value` equals `\Xi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-266 | Typing Pi in an inline math field converts it to the Greek letter \Pi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:91, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys P, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Pi`.
- Pass/Fail check: `document.activeElement.value` equals `\Pi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-267 | Typing Sigma in an inline math field converts it to the Greek letter \Sigma
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:92, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys S, i, g, m, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Sigma`.
- Pass/Fail check: `document.activeElement.value` equals `\Sigma` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-268 | Typing Phi in an inline math field converts it to the Greek letter \Phi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:93, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys P, h, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Phi`.
- Pass/Fail check: `document.activeElement.value` equals `\Phi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-269 | Typing Psi in an inline math field converts it to the Greek letter \Psi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:94, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys P, s, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Psi`.
- Pass/Fail check: `document.activeElement.value` equals `\Psi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-270 | Typing Omega in an inline math field converts it to the Greek letter \Omega
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:95, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys O, m, e, g, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Omega`.
- Pass/Fail check: `document.activeElement.value` equals `\Omega` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-271 | Typing varepsilon in an inline math field converts it to the Greek letter \varepsilon
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:96, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, a, r, e, p, s, i, l, o, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\varepsilon`.
- Pass/Fail check: `document.activeElement.value` equals `\varepsilon` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-272 | Typing vartheta in an inline math field converts it to the Greek letter \vartheta
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:97, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, a, r, t, h, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vartheta`.
- Pass/Fail check: `document.activeElement.value` equals `\vartheta` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-273 | Typing varphi in an inline math field converts it to the Greek letter \varphi
- Area: Inline shortcuts
- Kind: functional
- Source: src/editor/mathlive/shortcutCatalog.ts:98, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, a, r, p, h, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\varphi`.
- Pass/Fail check: `document.activeElement.value` equals `\varphi` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-274 | The disabled MathLive shortcut ch does not convert when typed in math (input ch), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ch` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ch`.
- Verified in running app: yes - observed pass
- Notes: -

### T-275 | The disabled MathLive shortcut sh does not convert when typed in math (input sh), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `sh` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `sh`.
- Verified in running app: yes - observed pass
- Notes: -

### T-276 | The disabled MathLive shortcut th does not convert when typed in math (input th), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `th` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `th`.
- Verified in running app: yes - observed pass
- Notes: -

### T-277 | The disabled MathLive shortcut tg does not convert when typed in math (input tg), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `tg` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `tg`.
- Verified in running app: yes - observed pass
- Notes: -

### T-278 | The disabled MathLive shortcut ctg does not convert when typed in math (input ctg), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, t, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ctg` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ctg`.
- Verified in running app: yes - observed pass
- Notes: -

### T-279 | The disabled MathLive shortcut cth does not convert when typed in math (input cth), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `cth` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `cth`.
- Verified in running app: yes - observed pass
- Notes: -

### T-280 | The disabled MathLive shortcut cotg does not convert when typed in math (input cotg), so the characters stay as typed apart from other still-enabled shortcuts
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, t, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `\cot g` (only other, still-enabled shortcuts convert).
- Pass/Fail check: `document.activeElement.value` equals `\cot g`.
- Verified in running app: yes - observed pass
- Notes: -

### T-281 | The disabled MathLive shortcut cosec does not convert when typed in math (input cosec), so the characters stay as typed apart from other still-enabled shortcuts
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, s, e, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `co\sec` (only other, still-enabled shortcuts convert).
- Pass/Fail check: `document.activeElement.value` equals `co\sec`.
- Verified in running app: yes - observed pass
- Notes: -

### T-282 | The disabled MathLive shortcut arctg does not convert when typed in math (input arctg), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, t, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `arctg` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `arctg`.
- Verified in running app: yes - observed pass
- Notes: -

### T-283 | The disabled MathLive shortcut ii does not convert when typed in math (input ii), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ii` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ii`.
- Verified in running app: yes - observed pass
- Notes: -

### T-284 | The disabled MathLive shortcut jj does not convert when typed in math (input jj), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys j, j one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `jj` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `jj`.
- Verified in running app: yes - observed pass
- Notes: -

### T-285 | The disabled MathLive shortcut ee does not convert when typed in math (input ee), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys e, e one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ee` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ee`.
- Verified in running app: yes - observed pass
- Notes: -

### T-286 | The disabled MathLive shortcut vv does not convert when typed in math (input vv), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, v one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `vv` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `vv`.
- Verified in running app: yes - observed pass
- Notes: -

### T-287 | The disabled MathLive shortcut nn does not convert when typed in math (input nn), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys n, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `nn` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `nn`.
- Verified in running app: yes - observed pass
- Notes: -

### T-288 | The disabled MathLive shortcut uu does not convert when typed in math (input uu), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys u, u one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `uu` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `uu`.
- Verified in running app: yes - observed pass
- Notes: -

### T-289 | The disabled MathLive shortcut AA does not convert when typed in math (input AA), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys A, A one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `AA` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `AA`.
- Verified in running app: yes - observed pass
- Notes: -

### T-290 | The disabled MathLive shortcut EE does not convert when typed in math (input EE), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys E, E one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `EE` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `EE`.
- Verified in running app: yes - observed pass
- Notes: -

### T-291 | The disabled MathLive shortcut xx does not convert when typed in math (input xx), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `xx` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `xx`.
- Verified in running app: yes - observed pass
- Notes: -

### T-292 | The disabled MathLive shortcut dx does not convert when typed in math (input dx), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `dx` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `dx`.
- Verified in running app: yes - observed pass
- Notes: -

### T-293 | The disabled MathLive shortcut dy does not convert when typed in math (input dy), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, y one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `dy` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `dy`.
- Verified in running app: yes - observed pass
- Notes: -

### T-294 | The disabled MathLive shortcut dt does not convert when typed in math (input dt), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `dt` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `dt`.
- Verified in running app: yes - observed pass
- Notes: -

### T-295 | The disabled MathLive shortcut lb does not convert when typed in math (input lb), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `lb` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `lb`.
- Verified in running app: yes - observed pass
- Notes: -

### T-296 | The disabled MathLive shortcut mi does not convert when typed in math (input mi), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `mi` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `mi`.
- Verified in running app: yes - observed pass
- Notes: -

### T-297 | The disabled MathLive shortcut ft does not convert when typed in math (input ft), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys f, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ft` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ft`.
- Verified in running app: yes - observed pass
- Notes: -

### T-298 | The disabled MathLive shortcut inch does not convert when typed in math (input inch), so the characters stay as typed apart from other still-enabled shortcuts
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n, c, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `\in ch` (only other, still-enabled shortcuts convert).
- Pass/Fail check: `document.activeElement.value` equals `\in ch`.
- Verified in running app: yes - observed pass
- Notes: -

### T-299 | The disabled MathLive shortcut :: does not convert when typed in math (input a::b), so the characters stay as typed
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, :, :, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `a::b` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `a::b`.
- Verified in running app: yes - observed pass
- Notes: -

### T-300 | The disabled MathLive shortcut >->> does not convert when typed in math (input x>->>), so the characters stay as typed apart from other still-enabled shortcuts
- Area: Inline shortcuts / disabled
- Kind: edge case
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, >, -, >, > one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `x>\twoheadrightarrow` (only other, still-enabled shortcuts convert).
- Pass/Fail check: `document.activeElement.value` equals `x>\twoheadrightarrow`.
- Verified in running app: yes - observed pass
- Notes: -

### T-301 | After vec F, typing = leaves the vector accent so the result is \vec{F}=m rather than \vec{F=m}
- Area: Inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, =, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{F}=m`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{F}=m` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-302 | After vec F, typing / makes the whole accented vector the numerator, giving \frac{\vec{F}}{m}
- Area: Inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:45-47
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, /, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\frac{\vec{F}}{m}`.
- Pass/Fail check: `document.activeElement.value` equals `\frac{\vec{F}}{m}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-303 | After dot, typing the letters of theta stays inside the accent so the result is \dot{\theta}
- Area: Inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:42
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, o, t, t, h, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\dot{\theta}`.
- Pass/Fail check: `document.activeElement.value` equals `\dot{\theta}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-304 | After vec F, typing the times shortcut moves the converted × out of the accent, giving \vec{F}\times B
- Area: Inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:58-74
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, t, i, m, e, s, B one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{F}\times B`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{F}\times B` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-305 | Typing a digit into the still-empty vec accent puts the digit inside the accent: vec 2 gives \vec{2}
- Area: Inline shortcuts / accent auto-exit
- Kind: edge case
- Source: src/editor/mathlive/accentExit.ts:30-37
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, 2 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{2}`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{2}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-306 | Typing a digit after a letter inside the vec accent exits the accent first: vec F 2 gives \vec{F}2
- Area: Inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, 2 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{F}2`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{F}2` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-307 | Typing + after hat x exits the hat accent: hat x + 1 gives \hat{x}+1
- Area: Inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys h, a, t, x, +, 1 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\hat{x}+1`.
- Pass/Fail check: `document.activeElement.value` equals `\hat{x}+1` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-308 | Deleting the letter inside vec F with Backspace and typing 2 puts the 2 inside the empty accent: \vec{2}
- Area: Inline shortcuts / accent auto-exit
- Kind: edge case
- Source: src/editor/mathlive/accentExit.ts:30-37
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F one at a time
  3. Press Backspace
  4. Press the key 2
  5. Wait 150 ms
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  7. Press Escape
- Expected: The math field value is `\vec{2}`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{2}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-309 | Typing ^ after vec F exits the accent so the superscript applies to the whole vector: \vec{F}^2
- Area: Inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, ^, 2 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{F}^2`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{F}^2` exactly (read before the final Escape).
- Verified in running app: no
- Notes: -

### T-310 | Typing _ after bar x exits the bar accent so the subscript applies to the whole symbol: \bar{x}_1
- Area: Inline shortcuts / accent auto-exit
- Kind: functional
- Source: src/editor/mathlive/accentExit.ts:40-51
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, a, r, x, _, 1 one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\bar{x}_1`.
- Pass/Fail check: `document.activeElement.value` equals `\bar{x}_1` exactly (read before the final Escape).
- Verified in running app: no
- Notes: -

### T-311 | Typing a second letter inside the tilde accent keeps it inside: tilde ab gives \tilde{ab}
- Area: Inline shortcuts / accent auto-exit
- Kind: edge case
- Source: src/editor/mathlive/accentExit.ts:42
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, i, l, d, e, a, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\tilde{ab}`.
- Pass/Fail check: `document.activeElement.value` equals `\tilde{ab}` exactly (read before the final Escape).
- Verified in running app: no
- Notes: -

### T-312 | Typing bf then F keeps the bold style on F, giving \mathbf{F}
- Area: Inline shortcuts / styled placeholder
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:14-17, src/editor/mathlive/styledPlaceholder.ts:51-66
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, f, F one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbf{F}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbf{F}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-313 | Typing bf F = m keeps only F bold and m upright italic: \mathbf{F}=m
- Area: Inline shortcuts / styled placeholder
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys b, f, F, =, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathbf{F}=m`.
- Pass/Fail check: `document.activeElement.value` equals `\mathbf{F}=m` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-314 | Typing rm then several letters keeps all of them upright in one group: rm a b gives \mathrm{ab}
- Area: Inline shortcuts / styled placeholder
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, m, a, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathrm{ab}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathrm{ab}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-315 | Typing 3 rm k g produces an upright kg unit after 3
- Area: Inline shortcuts / styled placeholder
- Kind: edge case
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, r, m, k, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{kg}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{kg}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: The kg unit shortcut fires on top of the rm style; copy normalises it to 3\mathrm{kg}.

### T-316 | Typing rm followed by kg with nothing before produces an upright kg
- Area: Inline shortcuts / styled placeholder
- Kind: edge case
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, m, k, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathrm{kg}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathrm{kg}` exactly (read before the final Escape).
- Verified in running app: yes - observed FAIL: value was `\operatorname{kg}` (the kg unit shortcut replaced the rm group)
- Notes: Renders upright either way; the difference is only in the LaTeX produced.

### T-317 | Typing only bf in a new inline math and pressing Esc removes the math because a lone bold placeholder counts as empty
- Area: Inline shortcuts / styled placeholder
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:28, src/editor/nodes/mathNodeView.ts:298-303
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Press Ctrl+M
  3. Press the keys b, f one at a time
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: No mathInline remains; document is text "ab".
- Pass/Fail check: JSON paragraph content `[{"type":"text","text":"ab"}]`.
- Verified in running app: yes - observed pass
- Notes: -

### T-318 | Copying bold vector math typed with bf F produces $\mathbf{F}$ in the clipboard
- Area: Copy / bold
- Kind: functional
- Source: src/editor/mathlive/styledPlaceholder.ts:14-17, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass (equivalent check with stored `\mathbf{F}`)
- Notes: -

### T-319 | Backspace right after the unit shortcut 3km goes back to 3k instead of deleting the whole unit
- Area: Inline shortcuts / shortcut backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, k, m one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `3k`.
- Pass/Fail check: `document.activeElement.value` equals `3k` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-320 | After 3km and Backspace, typing g yields the kg unit (3 kg) because the input history matches the screen
- Area: Inline shortcuts / shortcut backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, k, m one at a time
  3. Press Backspace
  4. Press the key g
  5. Wait 150 ms
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  7. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{kg}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{kg}}` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-321 | Backspace right after the alpha shortcut goes back to the letters alph
- Area: Inline shortcuts / shortcut backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, l, p, h, a one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `alph`.
- Pass/Fail check: `document.activeElement.value` equals `alph` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-322 | Backspace right after the sinh shortcut goes back to the sin function
- Area: Inline shortcuts / shortcut backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, n, h one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `\sin`.
- Pass/Fail check: `document.activeElement.value` equals `\sin` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-323 | Backspace right after the -> arrow shortcut goes back to the minus sign
- Area: Inline shortcuts / shortcut backspace
- Kind: functional
- Source: src/editor/mathlive/shortcutBackspace.ts:59-93
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys -, > one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `-`.
- Pass/Fail check: `document.activeElement.value` equals `-` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-324 | After moving the caret away and back, Backspace after a converted alpha deletes the whole symbol (default MathLive behaviour)
- Area: Inline shortcuts / shortcut backspace
- Kind: edge case
- Source: src/editor/mathlive/shortcutBackspace.ts:16-20
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, l, p, h, a one at a time
  3. Press ArrowLeft
  4. Press ArrowRight
  5. Press Backspace
  6. Wait 150 ms
  7. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  8. Press Escape
- Expected: The math field value is ``.
- Pass/Fail check: `document.activeElement.value` equals `` exactly (read before the final Escape).
- Verified in running app: yes - observed pass
- Notes: -

### T-325 | Backspace after an ordinary typed letter (no shortcut) deletes only that letter
- Area: Inline shortcuts / shortcut backspace
- Kind: edge case
- Source: src/editor/mathlive/shortcutBackspace.ts:75-77
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, b one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `a`.
- Pass/Fail check: `document.activeElement.value` equals `a` exactly (read before the final Escape).
- Verified in running app: no
- Notes: -

### T-326 | Backspace after the character typed right after a shortcut (3km then x) deletes only x
- Area: Inline shortcuts / shortcut backspace
- Kind: edge case
- Source: src/editor/mathlive/shortcutBackspace.ts:40-45, src/editor/mathlive/shortcutBackspace.ts:75-77
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, k, m, x one at a time
  3. Press Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{km}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{km}}` exactly (read before the final Escape).
- Verified in running app: no
- Notes: -

### T-327 | Shift+Backspace after a shortcut is left to MathLive and does not apply the go-back rule
- Area: Inline shortcuts / shortcut backspace
- Kind: edge case
- Source: src/editor/mathlive/shortcutBackspace.ts:65
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, l, p, h, a one at a time
  3. Press Shift+Backspace
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Press Escape
- Expected: The math field value is ``.
- Pass/Fail check: `document.activeElement.value` equals `` exactly (read before the final Escape).
- Verified in running app: no
- Notes: Expected value assumes MathLive deletes the whole \alpha atom; record the actual value.

### T-328 | Undo (Ctrl+Z) after an inline shortcut conversion does not leave stale shortcut history that re-creates the symbol on the next key
- Area: Inline shortcuts / shortcut backspace
- Kind: robustness
- Source: src/editor/mathlive/shortcutBackspace.ts:100-110, src/editor/nodes/mathNodeView.ts:252-256
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: no
- Notes: -

### T-329 | In the shortcut panel the Greek row for phi shows the glyph that \phi actually renders
- Area: Shortcut panel / catalog labels
- Kind: suspected bug
- Source: src/editor/mathlive/shortcutCatalog.ts:82, src/editor/mathlive/shortcutCatalog.ts:98
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys p, h, i one at a time
  4. Observe the rows `.keys-row` (label text and kbd text)
  5. Press Escape
  6. Press Escape
  7. Press Ctrl+M
  8. Press the keys p, h, i one at a time
  9. Observe the rendered glyph in the math field
- Expected: The label next to kbd "phi" should match the rendered \phi glyph (ϕ, U+03D5) and the label next to "varphi" should be φ (U+03C6).
- Pass/Fail check: Label of the row whose kbd is "phi" equals "ϕ".
- Verified in running app: yes - observed FAIL (by code and KaTeX check): the phi row is labelled φ (U+03C6) and the varphi row ϕ (U+03D5); KaTeX renders \phi as ϕ (U+03D5) and \varphi as φ (U+03C6), so the two labels are swapped
- Notes: -

### T-330 | In the shortcut panel the Greek row for epsilon shows the glyph that \epsilon actually renders
- Area: Shortcut panel / catalog labels
- Kind: suspected bug
- Source: src/editor/mathlive/shortcutCatalog.ts:67, src/editor/mathlive/shortcutCatalog.ts:96
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys e, p, s, i, l, o, n one at a time
  4. Observe the rows `.keys-row` (label text and kbd text)
- Expected: The epsilon row should show ϵ (U+03F5), the glyph of \epsilon; the varepsilon row should show ε.
- Pass/Fail check: Label of the row whose kbd is "epsilon" equals "ϵ".
- Verified in running app: yes - observed FAIL (by code and KaTeX check): the epsilon row is labelled ε (U+03B5), which is what \varepsilon renders; the varepsilon row says "ε 변형"
- Notes: -

### T-331 | Ctrl+Shift+C copies the whole note as text mixed with $...$ math and shows the notice 전체를 LaTeX로 복사했습니다
- Area: Copy all as LaTeX
- Kind: functional
- Source: src/commands/exportCommands.ts:22-39, src/editor/serialize/toLatex.ts:23-54
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-332 | The README example (원의 방정식은 then x^2+y^2=r^2 in inline math) copies as 원의 방정식은 $x^2+y^2=r^2$
- Area: Copy all as LaTeX
- Kind: functional
- Source: README.md "Usage" example, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert the text "원의 방정식은 " (with the trailing space) via the Korean IME (automation: `page.keyboard.insertText`)
  2. Press Ctrl+M
  3. Press the keys x, ^, 2, +, y, ^, 2, =, r, ^, 2 one at a time
  4. Press Escape
  5. Press Ctrl+Shift+C
  6. Wait 250 ms
  7. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard "원의 방정식은 $x^2+y^2=r^2$".
- Pass/Fail check: Clipboard === `원의 방정식은 $x^2+y^2=r^2$`.
- Verified in running app: no
- Notes: Watch the superscripts: after ^2 the caret must leave the exponent before + (MathLive moves out on +).

### T-333 | The 전체를 LaTeX로 복사했습니다 notice disappears from the status bar about 2 seconds after Ctrl+Shift+C
- Area: Status bar / notices
- Kind: functional
- Source: src/editor/status.ts:39-43
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 300 ms
  3. Observe the text of `.status [data-status="mode"]`
  4. Wait 2000 ms
  5. Observe the text of `.status [data-status="mode"]`
- Expected: First "문장 모드 · 전체를 LaTeX로 복사했습니다", then "문장 모드".
- Pass/Fail check: Second mode reading === "문장 모드".
- Verified in running app: yes - observed pass
- Notes: -

### T-334 | Ctrl+Shift+C while typing in a math field copies the current uncommitted math value and leaves focus in the math
- Area: Copy all as LaTeX / math commit
- Kind: interaction
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts:115-117
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys v, Space one at a time
  2. Press Ctrl+M
  3. Press the keys a, +, b one at a time
  4. Press Ctrl+Shift+C
  5. Wait 250 ms
  6. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  7. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Clipboard "v $a+b$"; the math field still has focus with value "a+b".
- Pass/Fail check: Clipboard === `v $a+b$`; activeElement MATH-FIELD.
- Verified in running app: yes - observed pass
- Notes: -

### T-335 | Ctrl+Shift+C while a math field has been emptied by deletion omits that math from the copied text even though the document still holds its old value
- Area: Copy all as LaTeX / math commit
- Kind: edge case
- Source: src/commands/exportCommands.ts:12-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"v "},{"type":"mathInline","attrs":{"latex":"xy"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press Ctrl+A
  4. Press Backspace
  5. Press Ctrl+Shift+C
  6. Wait 250 ms
  7. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Clipboard "v " (text with its trailing space, no math); the document still contains latex "xy".
- Pass/Fail check: Clipboard === `v ` (two characters); JSON still has mathInline "xy".
- Verified in running app: yes - observed pass
- Notes: -

### T-336 | Ctrl+Shift+C shows 복사하지 못했습니다 when the browser refuses to write to the clipboard
- Area: Copy all as LaTeX / failure
- Kind: robustness
- Source: src/commands/exportCommands.ts:26-38
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"doc"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `navigator.clipboard.writeText = () => Promise.reject(new Error("denied"))` (or deny clipboard permission for the site)
  2. Left-click inside the editor text to return focus to the editor
  3. Press Ctrl+Shift+C
  4. Wait 250 ms
  5. Observe the text of `.status [data-status="mode"]`
- Expected: Mode cell "문장 모드 · 복사하지 못했습니다".
- Pass/Fail check: Mode cell contains "복사하지 못했습니다".
- Verified in running app: yes - observed pass
- Notes: -

### T-337 | When a copied formula contains a command KaTeX cannot render, Ctrl+Shift+C still copies but shows 수식 1개에 알 수 없는 명령이 있습니다 instead of the success notice
- Area: Copy all as LaTeX / validation
- Kind: functional
- Source: src/editor/serialize/validate.ts:10-28, src/commands/exportCommands.ts:22-25
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\foo{x}"}}]},{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\bar{y}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: Clipboard `$\foo{x}$` + blank line + `$\bar{y}$`; mode cell "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".
- Pass/Fail check: Clipboard === "$\foo{x}$\n\n$\bar{y}$"; mode cell contains "수식 1개에 알 수 없는 명령이 있습니다" and not "복사했습니다".
- Verified in running app: yes - observed pass
- Notes: -

### T-338 | The unknown-command warning counts every invalid formula: one invalid inline and one invalid block math give 수식 2개에 알 수 없는 명령이 있습니다
- Area: Copy all as LaTeX / validation
- Kind: functional
- Source: src/editor/serialize/validate.ts:10-28
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\foo"}}]},{"type":"mathBlock","attrs":{"latex":"\\baz"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe the text of `.status [data-status="mode"]`
  4. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Mode cell "문장 모드 · 수식 2개에 알 수 없는 명령이 있습니다"; clipboard `$\foo$` blank line `$$\baz$$`.
- Pass/Fail check: Mode cell contains "수식 2개에".
- Verified in running app: yes - observed pass
- Notes: -

### T-339 | A display-only command such as \tag inside block math is accepted without a warning when copying
- Area: Copy all as LaTeX / validation
- Kind: edge case
- Source: src/editor/serialize/validate.ts:14-16
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"a\\tag{1}"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe the text of `.status [data-status="mode"]`
  4. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard `$$a\tag{1}$$`; success notice (no warning).
- Pass/Fail check: Mode cell contains "전체를 LaTeX로 복사했습니다".
- Verified in running app: yes - observed pass
- Notes: -

### T-340 | The display-only command \tag inside inline math triggers the unknown-command warning when copying
- Area: Copy all as LaTeX / validation
- Kind: edge case
- Source: src/editor/serialize/validate.ts:14-16
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\tag{1}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe the text of `.status [data-status="mode"]`
- Expected: Mode cell "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".
- Pass/Fail check: Mode cell contains "수식 1개에".
- Verified in running app: yes - observed pass
- Notes: -

### T-341 | Copying converts MathLive's \differentialD to the standard \mathrm{d}
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\differentialD x"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\mathrm{d} x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\mathrm{d} x$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-342 | Copying converts MathLive's \exponentialE to the standard \mathrm{e}
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\exponentialE^{x}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\mathrm{e}^{x}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\mathrm{e}^{x}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-343 | Copying converts MathLive's \imaginaryI to the standard \mathrm{i}
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\imaginaryI"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\mathrm{i}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\mathrm{i}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-344 | Copying converts MathLive's \questeq to \overset{?}{=}
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\questeq b"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$a\overset{?}{=} b$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$a\overset{?}{=} b$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-345 | Copying converts MathLive's \mleft and \mright to the standard \left and \right
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\mleft(x\\mright)"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\left(x\right)$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\left(x\right)$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-346 | Copying removes empty \placeholder{} boxes from a fraction, leaving \frac{}{2}
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:124-142, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\frac{\\placeholder{}}{2}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\frac{}{2}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\frac{}{2}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-347 | Copying turns a placeholder right after ^ into an empty group x^{} so the output stays valid
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:137-139, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x^\\placeholder{}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$x^{}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$x^{}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-348 | Copying turns \operatorname{\mathrm{km}} produced by unit shortcuts into \mathrm{km}
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:144-162, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"3\\operatorname{\\mathrm{km}}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$3\mathrm{km}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$3\mathrm{km}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-349 | Copying unwraps MathLive's \error{x} marker to just x
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:164-176, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\error{x}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$x$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-350 | Copying replaces \unicode{"41} with the character A
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:178-200, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\unicode{\"41}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$A$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$A$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-351 | Copying keeps \unicode{"24} unchanged because the dollar sign is a special character, and warns about it
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:60-72, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\unicode{\"24}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\unicode{"24}$`; the mode cell shows "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".
- Pass/Fail check: Clipboard text === `$\unicode{"24}$` (byte for byte); the mode cell shows "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".
- Verified in running app: yes - observed pass
- Notes: -

### T-352 | Copying converts 30\degree to the standard 30^{\circ}
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:202-208, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"30\\degree"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$30^{\circ}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$30^{\circ}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-353 | Copying converts \degree directly after a superscript to {}^{\circ} so it does not create a double superscript
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:37-49, src/editor/serialize/normalize.ts:202-208, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x^2\\degree"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$x^2{}^{\circ}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$x^2{}^{\circ}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-354 | Copying converts \doubleprime to ^{\prime\prime}
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/normalize.ts:210-217, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"f\\doubleprime"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$f^{\prime\prime}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$f^{\prime\prime}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-355 | Copying drops a trailing line break \\ at the end of a formula so it cannot hide the closing $
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:243-250, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\\\"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$a$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$a$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-356 | Copying drops a trailing control space \ at the end of a formula together with its backslash
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:87-102, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a\\ "}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$a$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$a$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-357 | Copying trims spaces around a formula
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:256-260, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"  x  "}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$x$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-358 | Copying a two-line aligned block math outputs the spaced export form with & before each relation
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/aligned.ts:261-266, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&=c\\end{aligned}"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-359 | Copying an aligned block math removes empty lines from the output
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:251-258, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&\\\\&=c\\end{aligned}"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$$\begin{aligned} a &=b \\ &=c \end{aligned}$$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-360 | Copying an aligned block math that has only one non-empty line outputs that line without the aligned environment
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/aligned.ts:251-258, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&\\end{aligned}"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$$a=b$$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$$a=b$$` (byte for byte).
- Verified in running app: no
- Notes: -

### T-361 | Copying escapes a literal $ in text as \$ so it is not read as a math delimiter
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/toLatex.ts:47-51, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"cost $5 and "},{"type":"mathInline","attrs":{"latex":"x"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `cost \$5 and $x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `cost \$5 and $x$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-362 | Copying doubles a backslash at the end of text that is directly followed by math, so it cannot escape the opening $
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:47-51, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a\\"},{"type":"mathInline","attrs":{"latex":"x"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `a\\$x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `a\\$x$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-363 | Copying text that contains \$ doubles the backslash and escapes the dollar
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:47-51, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"p\\$q"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `p\\\$q`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `p\\\$q` (byte for byte).
- Verified in running app: no
- Notes: Expected: the run of backslashes before $ is doubled (\\) and $ becomes \$, giving p\\\$q.

### T-364 | Copying two adjacent inline formulas puts a space between them so they do not form $$
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/toLatex.ts:41-45, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a"}},{"type":"mathInline","attrs":{"latex":"b"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$a$ $b$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$a$ $b$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-365 | Copying omits an empty inline math node entirely
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:31-37, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":""}},{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `ab`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `ab` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-366 | Copying omits empty and whitespace-only paragraphs and separates the remaining paragraphs with one blank line
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:57-89, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"one"}]},{"type":"paragraph","content":[{"type":"text","text":"   "}]},{"type":"paragraph"},{"type":"paragraph","content":[{"type":"text","text":"two"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `one\n\ntwo`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `one\n\ntwo` (byte for byte; \n stands for a newline character).
- Verified in running app: yes - observed pass (clipboard "one\n\ntwo")
- Notes: -

### T-367 | Copying a block math writes it as its own $$...$$ paragraph between the surrounding text paragraphs
- Area: Copy all as LaTeX / normalisation
- Kind: functional
- Source: src/editor/serialize/toLatex.ts:72-79, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"see"}]},{"type":"mathBlock","attrs":{"latex":"\\frac{1}{2}"}},{"type":"paragraph","content":[{"type":"text","text":"end"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `see\n\n$$\frac{1}{2}$$\n\nend`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `see\n\n$$\frac{1}{2}$$\n\nend` (byte for byte; \n stands for a newline character).
- Verified in running app: yes - observed pass
- Notes: -

### T-368 | Copying leaves \operatorname* from argmax untouched
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/normalize.ts:144-162, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\operatorname*{\\mathrm{arg~max}}_{x}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\operatorname*{\mathrm{arg~max}}_{x}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\operatorname*{\mathrm{arg~max}}_{x}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-369 | Copying keeps a \bm{F} formula as is and KaTeX accepts it without a warning
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/validate.ts:10-21, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\bm{F}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\bm{F}$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\bm{F}$` (byte for byte).
- Verified in running app: yes - observed pass
- Notes: -

### T-370 | Copying an empty note writes an empty string to the clipboard and still reports success
- Area: Copy all as LaTeX / normalisation
- Kind: edge case
- Source: src/editor/serialize/toLatex.ts:87-89, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly ``; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `` (byte for byte).
- Verified in running app: no
- Notes: -

### T-371 | Ctrl+C on a text selection writes text/plain as Markdown+LaTeX and the internal JSON format, and writes no text/html
- Area: Copy selection
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:24-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"cost $5 is "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" ok"}]},{"type":"paragraph","content":[{"type":"text","text":"next"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Dispatch a synthetic `copy` ClipboardEvent with a fresh DataTransfer on `document.activeElement` (automation workaround; manually press Ctrl+C)
  3. Observe `getData("text/plain")`, `getData("application/x-simplelatex+json")` and `getData("text/html")` of that DataTransfer, and whether the event was defaultPrevented
- Expected: text/plain = "cost \$5 is $x^2$ ok\n\nnext"; internal MIME = slice JSON containing the mathInline; text/html = ""; event default prevented.
- Pass/Fail check: text/plain === `cost \$5 is $x^2$ ok` + "\n\n" + `next`; html === "".
- Verified in running app: yes - observed pass (synthetic event)
- Notes: -

### T-372 | Copying part of a paragraph with Ctrl+C puts only the selected characters in text/plain
- Area: Copy selection
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:24-39, src/editor/serialize/toLatex.ts:92-94
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello world"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass (synthetic event)
- Notes: -

### T-373 | Ctrl+C with an empty selection in the text is not intercepted by the app
- Area: Copy selection
- Kind: edge case
- Source: src/editor/serialize/clipboard.ts:27
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a synthetic `copy` ClipboardEvent with a fresh DataTransfer on `document.activeElement` (automation workaround; manually press Ctrl+C)
  2. Observe whether the event was defaultPrevented and `getData("text/plain")`
- Expected: Not prevented; nothing written by the app.
- Pass/Fail check: `defaultPrevented === false`; text/plain "".
- Verified in running app: yes - observed pass (synthetic event)
- Notes: -

### T-374 | Ctrl+X on a selection containing text and math removes the selection and puts its LaTeX on the clipboard
- Area: Cut
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:24-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":" b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Dispatch a synthetic `cut` ClipboardEvent with a fresh DataTransfer on `document.activeElement` (automation workaround; manually press Ctrl+X)
  3. Observe `getData("text/plain")` of the DataTransfer
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: text/plain "a $x$ b"; document becomes one empty paragraph.
- Pass/Fail check: text/plain === `a $x$ b`; JSON `{"type":"doc","content":[{"type":"paragraph"}]}`.
- Verified in running app: yes - observed pass (synthetic event)
- Notes: -

### T-375 | Pasting content cut inside the app restores real math nodes rather than $...$ text
- Area: Paste / internal format
- Kind: functional
- Source: src/editor/serialize/clipboard.ts:50-76
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":" b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Dispatch a synthetic `cut` ClipboardEvent with a fresh DataTransfer on `document.activeElement` (automation workaround; manually press Ctrl+X)
  3. Dispatch a `paste` ClipboardEvent on the editor whose DataTransfer carries the same text/plain and application/x-simplelatex+json values that the cut produced (manually: press Ctrl+V)
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph restored: text "a ", mathInline "x", text " b".
- Pass/Fail check: JSON paragraph content `[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x"}},{"type":"text","text":" b"}]`.
- Verified in running app: yes - observed pass (synthetic events)
- Notes: -

### T-376 | Pasting plain text that contains $x^2$ from outside the app inserts it as literal text without converting it to math
- Area: Paste / plain text
- Kind: edge case
- Source: src/editor/serialize/clipboard.ts:50-53
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a `paste` ClipboardEvent on the editor with text/plain "see $x^2$ here\n\nline2" only (manually: copy that text in Notepad and press Ctrl+V)
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Two paragraphs "see $x^2$ here" and "line2"; no math nodes.
- Pass/Fail check: JSON has no mathInline and the first paragraph text is exactly "see $x^2$ here".
- Verified in running app: yes - observed pass (synthetic event)
- Notes: -

### T-377 | Pasting an invalid internal JSON payload falls back to pasting the text/plain content
- Area: Paste / robustness
- Kind: robustness
- Source: src/editor/serialize/clipboard.ts:50-76
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a `paste` ClipboardEvent on the editor with text/plain "fallback" and application/x-simplelatex+json "{bad"
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Text "fallback" inserted; no error.
- Pass/Fail check: JSON paragraph text "fallback"; no uncaught error in the console.
- Verified in running app: yes - observed pass (synthetic event)
- Notes: -

### T-378 | Pasting an internal payload whose math latex is not a string is rejected and the plain text is pasted instead
- Area: Paste / robustness
- Kind: robustness
- Source: src/editor/serialize/clipboard.ts:58-68
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a `paste` ClipboardEvent on the editor with text/plain "plain" and application/x-simplelatex+json `{"content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":5}}]}]}`
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Text "plain" inserted; no mathInline with a numeric latex.
- Pass/Fail check: JSON contains text "plain" and no mathInline.
- Verified in running app: no
- Notes: -

### T-379 | Ctrl+C inside an inline math field copies the selected formula as $...$ text
- Area: Copy inside math
- Kind: functional
- Source: src/editor/mathlive/setup.ts:29-34
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"},{"type":"mathInline","attrs":{"latex":"\\frac{1}{2}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press Ctrl+A
  4. Dispatch a composed `copy` ClipboardEvent on the math field's `[part=keyboard-sink]` (manually: press Ctrl+C)
  5. Observe `getData("text/plain")`
- Expected: text/plain "$\frac{1}{2}$".
- Pass/Fail check: text/plain === `$\frac{1}{2}$`.
- Verified in running app: yes - observed pass (synthetic event)
- Notes: -

### T-380 | Ctrl+C inside a block math field copies the selected formula as $$...$$ text
- Area: Copy inside math
- Kind: functional
- Source: src/editor/mathlive/setup.ts:29-34
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\frac{1}{2}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Press Ctrl+A
  3. Dispatch a composed `copy` ClipboardEvent on the block math field's `[part=keyboard-sink]` (manually: press Ctrl+C)
  4. Observe `getData("text/plain")`
- Expected: text/plain "$$\frac{1}{2}$$".
- Pass/Fail check: text/plain === `$$\frac{1}{2}$$`.
- Verified in running app: yes - observed pass (synthetic event)
- Notes: -

### T-381 | Real Ctrl+C of mixed text and math in Chrome pastes into Notepad as text with $...$ math
- Area: Copy selection
- Kind: manual-only
- Source: src/editor/serialize/clipboard.ts:24-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abc "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" def"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+C
  3. Switch to Notepad (or any plain-text editor)
  4. Press Ctrl+V
  5. Observe the pasted text
- Expected: Notepad shows "abc $x^2$ def".
- Pass/Fail check: Pasted text equals "abc $x^2$ def".
- Verified in running app: no
- Notes: Automated Ctrl+C does not fire a real copy event.

### T-382 | Text copied with Ctrl+Shift+C pastes into Obsidian and renders the inline and block formulas
- Area: Copy all as LaTeX / interoperability
- Kind: manual-only
- Source: src/editor/serialize/clipboard.ts:17-19, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"text "},{"type":"mathInline","attrs":{"latex":"\\frac{a}{b}"}}]},{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}a&=b\\\\&=c\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Switch to an Obsidian note in editing mode
  3. Press Ctrl+V
  4. Switch Obsidian to reading view
  5. Observe the rendered output
- Expected: The fraction renders inline; the aligned block renders as two aligned lines.
- Pass/Fail check: No raw $ signs or KaTeX errors visible in reading view.
- Verified in running app: no
- Notes: -

### T-383 | Text copied with Ctrl+C from a selection pastes into Notion and the $...$ parts become inline equations
- Area: Copy selection / interoperability
- Kind: manual-only
- Source: src/editor/serialize/clipboard.ts:17-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"let "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" be"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+C
  3. Switch to a Notion page and click into an empty block
  4. Press Ctrl+V
  5. Observe the result
- Expected: Notion shows text with an inline equation x² (or the literal $x^2$ depending on Notion's paste rules); math is not lost.
- Pass/Fail check: The formula x^2 is present (rendered or as $x^2$).
- Verified in running app: no
- Notes: -

### T-384 | Ctrl+S downloads the note as a .md file whose name is the title with forbidden characters replaced by _ and whose content ends with one newline
- Area: Export to file
- Kind: functional
- Source: src/commands/exportCommands.ts:45-62, src/state/notes.ts:62-65, src/commands/commands.ts:70-78
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"Title: a/b?","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Title: a/b?"}]},{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"x^2"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+S
  2. Observe the downloaded file name and its content
- Expected: File "Title_ a_b_.md" containing "Title: a/b?\n\n$x^2$\n".
- Pass/Fail check: File name === "Title_ a_b_.md"; content === "Title: a/b?" + "\n\n" + "$x^2$" + "\n".
- Verified in running app: yes - observed pass
- Notes: -

### T-385 | Ctrl+S on an untitled empty note offers the file name 제목 없음.md with content of a single newline
- Area: Export to file
- Kind: edge case
- Source: src/state/notes.ts:15, src/state/notes.ts:62-65
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console wrap `HTMLAnchorElement.prototype.click` to log `this.download` (optional, to see the requested name)
  2. Press Ctrl+S
  3. Observe the downloaded file name and content
- Expected: Requested name "제목 없음.md"; content "\n".
- Pass/Fail check: The anchor's download attribute === "제목 없음.md"; file content === "\n".
- Verified in running app: yes - observed pass for the download attribute and content; headless Chromium saved the file as "download" (non-ASCII name not applied in headless) - check the saved name in real Chrome
- Notes: -

### T-386 | Ctrl+S on a note with a Korean title saves the file under that Korean title
- Area: Export to file
- Kind: manual-only
- Source: src/commands/exportCommands.ts:53-62
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"원의 방정식","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"원의 방정식"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+S
  2. Open the browser downloads list
  3. Observe the saved file name
- Expected: Saved file "원의 방정식.md" with content "원의 방정식\n".
- Pass/Fail check: Saved file name === "원의 방정식.md".
- Verified in running app: yes - observed pass (code path only): the anchor download attribute was "원의 방정식.md" but headless Chromium reported the suggested filename "download"; needs real Chrome
- Notes: -

### T-387 | Ctrl+S while typing in a math field commits the math first, so both the file content and the auto title include it, and focus stays in the math
- Area: Export to file / math commit
- Kind: interaction
- Source: src/commands/exportCommands.ts:41-50
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys y, =, 2 one at a time
  3. Press Ctrl+S
  4. Observe the downloaded file name and content
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: File "y=2.md" with content "$y=2$\n"; the math field still has focus.
- Pass/Fail check: File name "y=2.md"; content "$y=2$\n"; activeElement MATH-FIELD.
- Verified in running app: yes - observed pass
- Notes: -

### T-388 | Ctrl+S on a note with an unknown command still downloads the file and shows the unknown-command warning
- Area: Export to file / validation
- Kind: functional
- Source: src/commands/exportCommands.ts:45-50
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\foo"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+S
  2. Observe the downloaded file content
  3. Observe the text of `.status [data-status="mode"]`
- Expected: Content "$\foo$\n"; mode cell "문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다".
- Pass/Fail check: Download happened; mode cell contains "수식 1개에".
- Verified in running app: yes - observed pass
- Notes: -

### T-389 | Holding Ctrl+S down (key auto-repeat) downloads the file only once
- Area: Export to file / key repeat
- Kind: robustness
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press and hold Ctrl
  2. Press and hold S for about 1 second so the key repeats
  3. Release S
  4. Release Ctrl
  5. Observe the number of downloads
- Expected: Exactly one download; the browser "Save page" dialog never opens.
- Pass/Fail check: Download count === 1.
- Verified in running app: yes - observed pass
- Notes: -

### T-390 | File menu → 파일로 내보내기 downloads the same .md file as Ctrl+S
- Area: Export to file / menu
- Kind: functional
- Source: src/commands/commands.ts:70-78, src/shell/MenuBar.tsx:81-84
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"hello","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일" in `.bar`
  2. Left-click `.dd-item[data-command="note.export"]` (파일로 내보내기)
  3. Observe the downloaded file name and content
- Expected: File "hello.md" with content "hello\n"; the dropdown closes.
- Pass/Fail check: Name "hello.md"; content "hello\n"; no `.dd` element.
- Verified in running app: no
- Notes: -

### T-391 | The copy icon in the centre of the menu bar copies the whole note as LaTeX just like Ctrl+Shift+C
- Area: Copy all as LaTeX / toolbar
- Kind: functional
- Source: src/commands/commands.ts:126, src/shell/MenuBar.tsx:16-29
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"doc "},{"type":"mathInline","attrs":{"latex":"\\mathbf{F}"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the icon `.icon[data-command="edit.copyLatex"]`
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: Clipboard "doc $\mathbf{F}$"; success notice.
- Pass/Fail check: Clipboard === `doc $\mathbf{F}$`.
- Verified in running app: yes - observed pass
- Notes: -

### T-392 | Edit menu → 전체를 LaTeX로 복사 copies the whole note as LaTeX just like Ctrl+Shift+C
- Area: Copy all as LaTeX / menu
- Kind: functional
- Source: src/commands/commands.ts:84-92
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"menu copy"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "편집"
  2. Left-click `.dd-item[data-command="edit.copyLatex"]`
  3. Wait 250 ms
  4. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard "menu copy".
- Pass/Fail check: Clipboard === "menu copy".
- Verified in running app: no
- Notes: -

### T-393 | Alt+N opens a new 제목 없음 tab directly to the right of the current tab, selects it and focuses the editor
- Area: Tabs / new note
- Kind: functional
- Source: src/state/workspace.ts:389-399, src/commands/keymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+N
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `document.activeElement.className`
- Expected: Tabs: first, second, *제목 없음, third; the ProseMirror editor has focus.
- Pass/Fail check: Tab list === ["first","second","*제목 없음","third"]; activeElement has class ProseMirror.
- Verified in running app: yes - observed pass
- Notes: -

### T-394 | Clicking the + button in the tab bar opens a new 제목 없음 tab to the right of the current tab
- Area: Tabs / new note
- Kind: functional
- Source: src/shell/TabBar.tsx:118-124
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab-new` (the + after the last tab)
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe the `title` attribute of `.tab-new`
- Expected: Tabs first, second, *제목 없음, third; + has tooltip "새 노트 (Alt+N)".
- Pass/Fail check: Tab list as stated; `.tab-new` title === "새 노트 (Alt+N)".
- Verified in running app: yes - observed pass
- Notes: -

### T-395 | File menu → 새 노트 opens a new 제목 없음 tab to the right of the current tab
- Area: Tabs / new note
- Kind: functional
- Source: src/commands/commands.ts:67
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.new"]` (새 노트)
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, second, *제목 없음, third; dropdown closed.
- Pass/Fail check: Tab list as stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-396 | Holding Alt+N down (key auto-repeat) creates only one new note
- Area: Tabs / new note
- Kind: robustness
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press and hold Alt
  2. Press and hold N for about 1 second so the key repeats
  3. Release N
  4. Release Alt
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Exactly two tabs: 제목 없음, *제목 없음.
- Pass/Fail check: Number of `.tabs .tab` === 2.
- Verified in running app: yes - observed pass
- Notes: -

### T-397 | Alt+Shift+N does not create a new note
- Area: Keyboard shortcuts / new note
- Kind: edge case
- Source: src/commands/keymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+Shift+N
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Still one tab.
- Pass/Fail check: Number of `.tabs .tab` === 1.
- Verified in running app: yes - observed pass
- Notes: -

### T-398 | Ctrl+N, Ctrl+T and Ctrl+W are taken by the browser and do not create or close notes inside the app
- Area: Keyboard shortcuts / browser reserved
- Kind: manual-only
- Source: README.md "Usage" notes, src/commands/keymap.ts:33-47
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome window (not an app window).
- Steps:
  1. Press Ctrl+N
  2. Observe that Chrome opens a new window; close it and return to the app tab
  3. Press Ctrl+T
  4. Observe that Chrome opens a new tab; close it and return
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Browser handles the keys; app tab list unchanged (one tab). Ctrl+W would close the browser tab (do not press it on unsaved work).
- Pass/Fail check: App still shows one tab "제목 없음".
- Verified in running app: no
- Notes: -

### T-399 | Closing the active middle tab with its × selects the tab to its right and keeps the closed note in storage
- Area: Tabs / close
- Kind: functional
- Source: src/state/workspace.ts:418-442, src/shell/TabBar.tsx:106-112
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab.on .tab-close` (the × of "second")
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `Object.keys(localStorage)`
- Expected: Tabs first, *third; key simplelatex:note:n2 still exists.
- Pass/Fail check: Tab list ["first","*third"]; `localStorage.getItem("simplelatex:note:n2") !== null`.
- Verified in running app: yes - observed pass
- Notes: -

### T-400 | Closing the active rightmost tab selects the tab to its left
- Area: Tabs / close
- Kind: functional
- Source: src/state/workspace.ts:422
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n3","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs "first", "second", "third" are open and "third" is active. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab.on .tab-close`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, *second.
- Pass/Fail check: Tab list ["first","*second"].
- Verified in running app: yes - observed pass
- Notes: -

### T-401 | Closing an inactive tab removes only that tab and keeps the active tab and its content
- Area: Tabs / close
- Kind: functional
- Source: src/state/workspace.ts:439-442
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Move the mouse over the tab `.tab[data-note-id="n1"]` ("first") so its × becomes visible
  2. Left-click `.tab[data-note-id="n1"] .tab-close`
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Tabs *second, third; editor still shows "second".
- Pass/Fail check: Tab list ["*second","third"]; JSON text "second".
- Verified in running app: yes - observed pass
- Notes: -

### T-402 | The × close button of an inactive tab is hidden until the tab is hovered, while the active tab always shows its ×
- Area: Tabs / styling
- Kind: functional
- Source: src/styles/app.css:17-18
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `getComputedStyle(document.querySelector('.tab[data-note-id="n1"] .tab-close')).visibility` with the mouse away from the tab bar
  2. Observe the same for `.tab.on .tab-close`
  3. Move the mouse over `.tab[data-note-id="n1"]`
  4. Observe the visibility of its `.tab-close` again
- Expected: Inactive: hidden, then visible on hover; active: visible.
- Pass/Fail check: Values "hidden", "visible", "visible".
- Verified in running app: yes - observed pass (click on a hidden × required hovering first)
- Notes: -

### T-403 | Closing the only open tab replaces it with a new empty 제목 없음 tab and the closed note stays in storage
- Area: Tabs / close
- Kind: edge case
- Source: src/state/workspace.ts:425-431
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"only","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"only"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab.on .tab-close`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `Object.keys(localStorage)`
- Expected: One tab *제목 없음; simplelatex:note:n1 still stored.
- Pass/Fail check: Tab list ["*제목 없음"]; key simplelatex:note:n1 present.
- Verified in running app: yes - observed pass
- Notes: -

### T-404 | Closing a tab whose note is empty and untitled deletes that note from storage and from the open-note list
- Area: Tabs / close
- Kind: functional
- Source: src/state/workspace.ts:405-415
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-405 | Clicking an inactive tab switches the editor to that note and focuses the editor
- Area: Tabs / switching
- Kind: functional
- Source: src/state/workspace.ts:378-386, src/shell/TabBar.tsx:97-100
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the title of `.tab[data-note-id="n1"]`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  4. Observe `document.activeElement.className`
- Expected: Tabs *first, second, third; document text "first"; editor focused.
- Pass/Fail check: Tab list as stated; JSON text "first"; activeElement class contains ProseMirror.
- Verified in running app: yes - observed pass
- Notes: -

### T-406 | Clicking the already active tab gives keyboard focus back to the editor
- Area: Tabs / switching
- Kind: functional
- Source: src/state/workspace.ts:380-383
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `document.activeElement.blur()`
  2. Left-click `.tab.on`
  3. Observe `document.activeElement.className`
- Expected: The ProseMirror editor has focus.
- Pass/Fail check: activeElement class contains "ProseMirror".
- Verified in running app: yes - observed pass
- Notes: -

### T-407 | Switching tabs while typing in a math field commits the math value into the note before switching
- Area: Tabs / switching with math
- Kind: interaction
- Source: src/state/workspace.ts:363-368, src/editor/nodes/mathNodeView.ts:511-514
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key w
  4. Left-click `.tab[data-note-id="n1"]`
  5. Wait 100 ms
  6. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
  7. Left-click `.tab[data-note-id="n2"]`
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  9. Observe the text of `.status [data-status="mode"]`
- Expected: Stored n2 contains text "second" + mathInline "w"; reopened n2 shows the same; mode 문장 모드.
- Pass/Fail check: Stored doc has mathInline latex "w"; mode "문장 모드".
- Verified in running app: yes - observed pass
- Notes: -

### T-408 | Switching tabs while an empty math field has focus deletes the empty math so it does not remain in the note
- Area: Tabs / switching with math
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts:511-514
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Left-click `.tab[data-note-id="n1"]`
  4. Wait 100 ms
  5. Left-click `.tab[data-note-id="n2"]`
  6. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Note n2 is just text "second".
- Pass/Fail check: JSON has no mathInline.
- Verified in running app: yes - observed pass
- Notes: -

### T-409 | Each note keeps its own undo history when switching tabs, so Ctrl+Z only undoes edits of the active note
- Area: Tabs / undo per note
- Kind: functional
- Source: src/editor/noteSwitch.ts:1-2, src/editor/noteSwitch.ts:111-135
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-410 | Closing a tab discards that note's undo history, so after reopening it Ctrl+Z does nothing
- Area: Tabs / undo per note
- Kind: functional
- Source: src/editor/noteSwitch.ts:43-46, src/state/workspace.ts:405-408
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-411 | Returning to a tab restores its caret position as it was when the tab was left
- Area: Tabs / state per note
- Kind: functional
- Source: src/editor/noteSwitch.ts:111-135
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second line here"}]}]},"updatedAt":1700000000000}`. After the reload tabs "first" and "second" (active) are open; editor focused at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press ArrowLeft
  3. Press ArrowLeft
  4. Left-click `.tab[data-note-id="n1"]`
  5. Left-click `.tab[data-note-id="n2"]`
  6. Observe the text of `.status [data-status="position"]`
- Expected: Position "줄 1, 열 15".
- Pass/Fail check: Position text === "줄 1, 열 15".
- Verified in running app: yes - observed pass
- Notes: -

### T-412 | Returning to a tab restores its vertical scroll position in the editor area
- Area: Tabs / state per note
- Kind: functional
- Source: src/editor/noteSwitch.ts:117-120, src/editor/noteSwitch.ts:132
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"line 0"}]},{"type":"paragraph","content":[{"type":"text","text":"line 1"}]},{"type":"paragraph","content":[{"type":"text","text":"line 2"}]},{"type":"paragraph","content":[{"type":"text","text":"line 3"}]},{"type":"paragraph","content":[{"type":"text","text":"line 4"}]},{"type":"paragraph","content":[{"type":"text","text":"line 5"}]},{"type":"paragraph","content":[{"type":"text","text":"line 6"}]},{"type":"paragraph","content":[{"type":"text","text":"line 7"}]},{"type":"paragraph","content":[{"type":"text","text":"line 8"}]},{"type":"paragraph","content":[{"type":"text","text":"line 9"}]},{"type":"paragraph","content":[{"type":"text","text":"line 10"}]},{"type":"paragraph","content":[{"type":"text","text":"line 11"}]},{"type":"paragraph","content":[{"type":"text","text":"line 12"}]},{"type":"paragraph","content":[{"type":"text","text":"line 13"}]},{"type":"paragraph","content":[{"type":"text","text":"line 14"}]},{"type":"paragraph","content":[{"type":"text","text":"line 15"}]},{"type":"paragraph","content":[{"type":"text","text":"line 16"}]},{"type":"paragraph","content":[{"type":"text","text":"line 17"}]},{"type":"paragraph","content":[{"type":"text","text":"line 18"}]},{"type":"paragraph","content":[{"type":"text","text":"line 19"}]},{"type":"paragraph","content":[{"type":"text","text":"line 20"}]},{"type":"paragraph","content":[{"type":"text","text":"line 21"}]},{"type":"paragraph","content":[{"type":"text","text":"line 22"}]},{"type":"paragraph","content":[{"type":"text","text":"line 23"}]},{"type":"paragraph","content":[{"type":"text","text":"line 24"}]},{"type":"paragraph","content":[{"type":"text","text":"line 25"}]},{"type":"paragraph","content":[{"type":"text","text":"line 26"}]},{"type":"paragraph","content":[{"type":"text","text":"line 27"}]},{"type":"paragraph","content":[{"type":"text","text":"line 28"}]},{"type":"paragraph","content":[{"type":"text","text":"line 29"}]},{"type":"paragraph","content":[{"type":"text","text":"line 30"}]},{"type":"paragraph","content":[{"type":"text","text":"line 31"}]},{"type":"paragraph","content":[{"type":"text","text":"line 32"}]},{"type":"paragraph","content":[{"type":"text","text":"line 33"}]},{"type":"paragraph","content":[{"type":"text","text":"line 34"}]},{"type":"paragraph","content":[{"type":"text","text":"line 35"}]},{"type":"paragraph","content":[{"type":"text","text":"line 36"}]},{"type":"paragraph","content":[{"type":"text","text":"line 37"}]},{"type":"paragraph","content":[{"type":"text","text":"line 38"}]},{"type":"paragraph","content":[{"type":"text","text":"line 39"}]},{"type":"paragraph","content":[{"type":"text","text":"line 40"}]},{"type":"paragraph","content":[{"type":"text","text":"line 41"}]},{"type":"paragraph","content":[{"type":"text","text":"line 42"}]},{"type":"paragraph","content":[{"type":"text","text":"line 43"}]},{"type":"paragraph","content":[{"type":"text","text":"line 44"}]},{"type":"paragraph","content":[{"type":"text","text":"line 45"}]},{"type":"paragraph","content":[{"type":"text","text":"line 46"}]},{"type":"paragraph","content":[{"type":"text","text":"line 47"}]},{"type":"paragraph","content":[{"type":"text","text":"line 48"}]},{"type":"paragraph","content":[{"type":"text","text":"line 49"}]},{"type":"paragraph","content":[{"type":"text","text":"line 50"}]},{"type":"paragraph","content":[{"type":"text","text":"line 51"}]},{"type":"paragraph","content":[{"type":"text","text":"line 52"}]},{"type":"paragraph","content":[{"type":"text","text":"line 53"}]},{"type":"paragraph","content":[{"type":"text","text":"line 54"}]},{"type":"paragraph","content":[{"type":"text","text":"line 55"}]},{"type":"paragraph","content":[{"type":"text","text":"line 56"}]},{"type":"paragraph","content":[{"type":"text","text":"line 57"}]},{"type":"paragraph","content":[{"type":"text","text":"line 58"}]},{"type":"paragraph","content":[{"type":"text","text":"line 59"}]},{"type":"paragraph","content":[{"type":"text","text":"line 60"}]},{"type":"paragraph","content":[{"type":"text","text":"line 61"}]},{"type":"paragraph","content":[{"type":"text","text":"line 62"}]},{"type":"paragraph","content":[{"type":"text","text":"line 63"}]},{"type":"paragraph","content":[{"type":"text","text":"line 64"}]},{"type":"paragraph","content":[{"type":"text","text":"line 65"}]},{"type":"paragraph","content":[{"type":"text","text":"line 66"}]},{"type":"paragraph","content":[{"type":"text","text":"line 67"}]},{"type":"paragraph","content":[{"type":"text","text":"line 68"}]},{"type":"paragraph","content":[{"type":"text","text":"line 69"}]},{"type":"paragraph","content":[{"type":"text","text":"line 70"}]},{"type":"paragraph","content":[{"type":"text","text":"line 71"}]},{"type":"paragraph","content":[{"type":"text","text":"line 72"}]},{"type":"paragraph","content":[{"type":"text","text":"line 73"}]},{"type":"paragraph","content":[{"type":"text","text":"line 74"}]},{"type":"paragraph","content":[{"type":"text","text":"line 75"}]},{"type":"paragraph","content":[{"type":"text","text":"line 76"}]},{"type":"paragraph","content":[{"type":"text","text":"line 77"}]},{"type":"paragraph","content":[{"type":"text","text":"line 78"}]},{"type":"paragraph","content":[{"type":"text","text":"line 79"}]}]},"updatedAt":1700000000000}`. After the reload tabs "first" and "second" (active, 80 one-line paragraphs "line 0".."line 79") are open. Viewport 1000x500. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Scroll the editor area `#editor` down with the mouse wheel until `document.getElementById("editor").scrollTop` is about 600
  2. Left-click `.tab[data-note-id="n1"]`
  3. Observe `document.getElementById("editor").scrollTop`
  4. Left-click `.tab[data-note-id="n2"]`
  5. Observe `document.getElementById("editor").scrollTop`
- Expected: 0 while on "first"; back to about 600 on "second".
- Pass/Fail check: Second reading equals the scrollTop set before switching (±1).
- Verified in running app: yes - observed pass (scrollTop set to 600 via script)
- Notes: -

### T-413 | When many tabs overflow the tab bar, the newly selected tab is scrolled into view
- Area: Tabs / overflow
- Kind: functional
- Source: src/shell/TabBar.tsx:78-80, src/styles/app.css:13
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Viewport 700x600.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-414 | Several new untitled tabs can exist at once and none of their empty notes is written to storage
- Area: Tabs / empty notes
- Kind: edge case
- Source: src/state/workspace.ts:363-368, src/state/notes.ts:59
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+N
  2. Press Alt+N
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  4. Observe `Object.keys(localStorage)`
- Expected: Three tabs titled 제목 없음 (last active); only simplelatex:session is stored.
- Pass/Fail check: Tab list ["제목 없음","제목 없음","*제목 없음"]; localStorage keys === ["simplelatex:session"].
- Verified in running app: yes - observed pass
- Notes: -

### T-415 | The tab title follows the first line of text as you type, with whitespace runs collapsed to one space
- Area: Titles / auto title
- Kind: functional
- Source: src/state/workspace.ts:279-291, src/state/notes.ts:41-47
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys H, e, l, l, o, Space, Space, Space, w, o, r, l, d one at a time
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe the `title` attribute of `.tab.on`
- Expected: Tab text and tooltip "Hello world".
- Pass/Fail check: `.tab.on .tab-title` text === "Hello world" and `.tab.on` title === "Hello world".
- Verified in running app: yes - observed pass
- Notes: -

### T-416 | The auto title is cut to 40 characters
- Area: Titles / auto title
- Kind: edge case
- Source: src/state/notes.ts:17, src/state/notes.ts:44
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert the text "0123456789012345678901234567890123456789ABCDEF" (46 characters) at the caret (paste it as plain text or type it)
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "0123456789012345678901234567890123456789" (40 characters).
- Pass/Fail check: Title length === 40 and does not contain "A".
- Verified in running app: yes - observed pass
- Notes: -

### T-417 | The auto title counts emoji as one character each when cutting to 40 characters
- Area: Titles / auto title
- Kind: edge case
- Source: src/state/notes.ts:44
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert 45 copies of the emoji "😀" as text at the caret
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `[...document.querySelector(".tab.on").title].length`
- Expected: Title is exactly 40 emoji; no broken surrogate halves.
- Pass/Fail check: Code point length === 40.
- Verified in running app: yes - observed pass
- Notes: -

### T-418 | A trailing space at the 40-character cut of the auto title is removed
- Area: Titles / auto title
- Kind: edge case
- Source: src/state/notes.ts:44
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Insert the text "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa bbbb" (39 a, a space, then bbbb) at the caret
  2. Observe the `title` attribute of `.tab.on`
- Expected: Title is 39 a's with no trailing space.
- Pass/Fail check: Title === "a" repeated 39 times.
- Verified in running app: yes - observed pass
- Notes: -

### T-419 | The auto title skips empty and whitespace-only first lines and uses the first non-empty line
- Area: Titles / auto title
- Kind: functional
- Source: src/state/notes.ts:41-47
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Enter
  2. Press Space
  3. Press Enter
  4. Press the keys T, h, i, r, d one at a time
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "Third".
- Pass/Fail check: Active tab title === "Third".
- Verified in running app: yes - observed pass
- Notes: -

### T-420 | Inline math in the first line appears in the auto title as its normalised LaTeX
- Area: Titles / auto title
- Kind: functional
- Source: src/state/notes.ts:21-29
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys x, ^, 2 one at a time
  3. Press Escape
  4. Press the keys Space, i, s one at a time
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "x^2 is".
- Pass/Fail check: Active tab title === "x^2 is".
- Verified in running app: yes - observed pass
- Notes: -

### T-421 | A note whose first block is block math gets that formula's LaTeX as its auto title
- Area: Titles / auto title
- Kind: functional
- Source: src/state/notes.ts:24-25
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the keys x, /, y one at a time
  3. Press Escape
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "\frac{x}{y}".
- Pass/Fail check: Active tab title === "\frac{x}{y}".
- Verified in running app: yes - observed pass
- Notes: -

### T-422 | Deleting all text of a note returns its auto title to 제목 없음
- Area: Titles / auto title
- Kind: functional
- Source: src/state/notes.ts:46
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Press Backspace
  3. Press Backspace
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "제목 없음".
- Pass/Fail check: Active tab title === "제목 없음".
- Verified in running app: yes - observed pass
- Notes: -

### T-423 | F2 opens an inline rename box on the active tab with the whole title selected, and Enter saves the new title and returns focus to the editor
- Area: Rename
- Kind: functional
- Source: src/state/workspace.ts:501-528, src/shell/TabBar.tsx:26-60, src/commands/keymap.ts:36
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-424 | Esc in the rename box cancels the rename and keeps the old title
- Area: Rename
- Kind: functional
- Source: src/shell/TabBar.tsx:56-59
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys R, e, n, a, m, e, d one at a time
  3. Press Escape
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  5. Observe `document.activeElement.className`
- Expected: Title stays "second"; editor focused.
- Pass/Fail check: Tab list ["first","*second","third"].
- Verified in running app: yes - observed pass
- Notes: -

### T-425 | Double-clicking a tab title opens the rename box for that tab with the whole title selected
- Area: Rename
- Kind: functional
- Source: src/shell/TabBar.tsx:101-103, src/shell/TabBar.tsx:30-36
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Double-click the title text of `.tab[data-note-id="n1"]`
  2. Observe `document.activeElement.className`, `.value`, `.selectionStart`, `.selectionEnd`
- Expected: Tab "first" becomes active and shows `input.tab-rename` with value "first", selection 0–5.
- Pass/Fail check: className "tab-rename"; value "first"; selectionStart 0; selectionEnd 5.
- Verified in running app: yes - observed pass
- Notes: -

### T-426 | Double-clicking an inactive tab first activates it and then opens its rename box
- Area: Rename
- Kind: interaction
- Source: src/state/workspace.ts:501-502, src/shell/TabBar.tsx:97-103
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Double-click `.tab[data-note-id="n3"]`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe `document.activeElement.className`
- Expected: "third" is active and its rename box has focus.
- Pass/Fail check: activeElement class "tab-rename" inside `.tab[data-note-id="n3"]`.
- Verified in running app: yes - observed pass
- Notes: -

### T-427 | Double-clicking a tab's × does not open the rename box
- Area: Rename
- Kind: edge case
- Source: src/shell/TabBar.tsx:101-103
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Double-click `.tab.on .tab-close` (×)
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  3. Observe whether any `input.tab-rename` exists
- Expected: The first click closes "second" and activates "third"; the second click lands on the × of "third" and closes it too; no rename box appears.
- Pass/Fail check: `document.querySelector(".tab-rename") === null`.
- Verified in running app: yes - observed pass (the double click closed both "second" and "third"; "first" remained active; no rename box)
- Notes: -

### T-428 | Renaming to an empty string returns the note to its automatic title from the content
- Area: Rename
- Kind: functional
- Source: src/state/workspace.ts:519-521
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"Custom","titleEdited":true,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second body"}]}]},"updatedAt":1700000000000}`. After the reload tabs "first" and "Custom" (active, content "second body") are open; editor focused. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press Delete
  3. Press Enter
  4. Wait 100 ms
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  6. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
- Expected: Tab title "second body"; stored titleEdited false.
- Pass/Fail check: Active tab title "second body"; stored `"titleEdited":false`.
- Verified in running app: yes - observed pass
- Notes: -

### T-429 | A renamed title has its surrounding spaces trimmed and inner whitespace runs collapsed
- Area: Rename
- Kind: edge case
- Source: src/state/workspace.ts:514
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys Space, Space, a, Space, Space, Space, b, Space, Space one at a time
  3. Press Enter
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "a b".
- Pass/Fail check: Active tab title === "a b".
- Verified in running app: yes - observed pass
- Notes: -

### T-430 | Clicking in the editor while the rename box is open commits the typed title
- Area: Rename
- Kind: interaction
- Source: src/shell/TabBar.tsx:63-65
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys Z, e, d one at a time
  3. Left-click in the editor area below the text
  4. Wait 100 ms
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  6. Observe `document.activeElement.className`
- Expected: Title "Zed"; editor focused.
- Pass/Fail check: Active tab title "Zed".
- Verified in running app: yes - observed pass
- Notes: -

### T-431 | Clicking another tab while the rename box is open commits the typed title and then switches to the clicked tab
- Area: Rename
- Kind: interaction
- Source: src/shell/TabBar.tsx:18-23, src/shell/TabBar.tsx:97-100
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys Z, e, d one at a time
  3. Left-click `.tab[data-note-id="n3"]`
  4. Wait 100 ms
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, Zed, *third.
- Pass/Fail check: Tab list ["first","Zed","*third"].
- Verified in running app: yes - observed pass
- Notes: -

### T-432 | Renaming to the same text as the current automatic title keeps the title automatic so it still follows later edits
- Area: Rename
- Kind: edge case
- Source: src/state/workspace.ts:515-518
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press Enter
  3. Press End
  4. Press the key Z
  5. Wait 100 ms
  6. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title becomes "secondZ".
- Pass/Fail check: Active tab title === "secondZ".
- Verified in running app: yes - observed pass
- Notes: -

### T-433 | A manually renamed title no longer follows the note content when the content changes
- Area: Rename
- Kind: functional
- Source: src/state/workspace.ts:283-289
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-434 | A manually entered title has no length limit, unlike the 40-character automatic title
- Area: Rename
- Kind: edge case
- Source: src/state/workspace.ts:510-528, src/state/notes.ts:17
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Type or paste 100 letters "L" into the rename box
  3. Press Enter
  4. Observe `document.querySelector(".tab.on").title.length`
- Expected: Per the code the full 100-character title is kept (tab shows an ellipsis). Consider whether a cap like the auto title's 40 is intended, since it also becomes the export file name.
- Pass/Fail check: Title length === 100.
- Verified in running app: yes - observed pass (100 characters kept)
- Notes: Very long titles become very long .md file names on Ctrl+S.

### T-435 | F2 pressed while the rename box already has focus does not restart or cancel the rename
- Area: Rename
- Kind: edge case
- Source: src/commands/keymap.ts:36, src/state/workspace.ts:502
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys a, b one at a time
  3. Press F2
  4. Press the key c
  5. Press Enter
  6. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "abc".
- Pass/Fail check: Active tab title === "abc".
- Verified in running app: yes - observed pass
- Notes: -

### T-436 | Ctrl+S while the rename box is open exports using the old title and leaves the rename box open with the typed text
- Area: Rename / export interaction
- Kind: interaction
- Source: src/commands/keymap.ts:54-67, src/commands/commands.ts:70-78
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press the keys N, e, w one at a time
  3. Press Ctrl+S
  4. Observe the downloaded file name
  5. Observe `document.querySelector(".tab-rename")?.value`
- Expected: File "second.md"; rename box still shows "New".
- Pass/Fail check: File name "second.md"; rename value "New".
- Verified in running app: yes - observed pass
- Notes: Users might expect the new name; the rename is not committed before export.

### T-437 | Ctrl+O while renaming opens the open-note dialog without ending the rename, and Esc closes only the dialog
- Area: Rename / dialog interaction
- Kind: interaction
- Source: src/shell/OpenNoteDialog.tsx:20-25
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-438 | Switching to another window while renaming does not commit the rename, and the rename box still has focus on return
- Area: Rename / window focus
- Kind: manual-only
- Source: src/shell/TabBar.tsx:61-65
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome; another application window available.
- Steps:
  1. Press F2
  2. Press the keys W, i, n one at a time
  3. Press Alt+Tab
  4. Wait 2 seconds
  5. Press Alt+Tab
  6. Observe `document.activeElement.className` and the rename box value
  7. Press the key X
  8. Press Enter
  9. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Rename box still open with "Win" and focused; final title "WinX".
- Pass/Fail check: Final active title "WinX".
- Verified in running app: no
- Notes: -

### T-439 | Pressing Enter to confirm a Korean IME composition in the rename box does not commit the rename early
- Area: Rename / Korean IME
- Kind: manual-only
- Source: src/shell/TabBar.tsx:52
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME.
- Steps:
  1. Press F2
  2. Switch the IME to Korean
  3. Press the physical keys G, K (composing 가)
  4. Press Enter
  5. Observe whether the rename box is still open
  6. Press Enter
  7. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: The first Enter only finishes composition; the second Enter commits; title "가".
- Pass/Fail check: After the first Enter `.tab-rename` still exists; final title "가".
- Verified in running app: no
- Notes: -

### T-440 | Ctrl+O opens the open-note dialog listing saved notes newest first with their modified time, and the first row is selected
- Area: Open-note dialog
- Kind: functional
- Source: src/state/workspace.ts:445-450, src/shell/OpenNoteDialog.tsx:69-88, src/state/notes.ts:70-76
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`; `simplelatex:note:n4` = `{"version":1,"id":"n4","title":"fourth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fourth"}]}]},"updatedAt":<the number Date.now() - 60000, i.e. one minute ago>}`. After the reload three tabs "first", "second" (active), "third" are open; note n4 "fourth" exists in storage but is not open; the editor has focus. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Observe each `.open-item` (data-note-id, `.open-title`, `.open-time`, and which has class `sel`)
- Expected: Rows in order fourth (time "오늘 HH:MM", selected), third, second, first (each "11월 14일" in a UTC+x locale where 1700000000000 falls on Nov 14).
- Pass/Fail check: Order n4, n3, n2, n1; n4 row has class `sel`; n4 time starts with "오늘 ".
- Verified in running app: yes - observed pass
- Notes: -

### T-441 | ArrowDown twice then Enter in the open-note dialog opens the third listed note
- Area: Open-note dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:37-41
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Observe the order of `.open-item` data-note-id values
  3. Press ArrowDown
  4. Press ArrowDown
  5. Press Enter
  6. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  7. Observe whether `.open-dialog` exists
- Expected: Rows are n3, n2, n1 (newest first); after two ArrowDown and Enter the dialog closes and the existing tab "first" becomes active.
- Pass/Fail check: Dialog absent; tab list ["*first","second","third"].
- Verified in running app: yes - observed pass (keyboard selection + Enter activation verified)
- Notes: -

### T-442 | Selecting a note that is not open in the open-note dialog opens it in a new tab to the right of the current tab
- Area: Open-note dialog
- Kind: functional
- Source: src/state/workspace.ts:464-474
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`; `simplelatex:note:n4` = `{"version":1,"id":"n4","title":"fourth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fourth"}]}]},"updatedAt":<the number Date.now() - 60000, i.e. one minute ago>}`. After the reload three tabs "first", "second" (active), "third" are open; note n4 "fourth" exists in storage but is not open; the editor has focus. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Left-click `.open-item[data-note-id="n4"]`
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, second, *fourth, third.
- Pass/Fail check: Tab list ["first","second","*fourth","third"].
- Verified in running app: yes - observed pass
- Notes: -

### T-443 | Selecting an already open note in the open-note dialog switches to its existing tab instead of opening a duplicate
- Area: Open-note dialog
- Kind: functional
- Source: src/state/workspace.ts:467-470
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Left-click `.open-item[data-note-id="n1"]`
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs *first, second, third (still three tabs).
- Pass/Fail check: Exactly 3 tabs; "first" active.
- Verified in running app: yes - observed pass
- Notes: -

### T-444 | ArrowUp on the first row and ArrowDown on the last row of the open-note dialog keep the selection inside the list
- Area: Open-note dialog
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:37-38
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-445 | Esc closes the open-note dialog and the editor keeps keyboard focus
- Area: Open-note dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:20-25, src/shell/OpenNoteDialog.tsx:42
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press Escape
  3. Observe whether `.open-dialog` exists
  4. Observe `document.activeElement.className`
- Expected: Dialog gone; editor focused.
- Pass/Fail check: `.open-dialog` absent; activeElement class contains ProseMirror.
- Verified in running app: yes - observed pass
- Notes: -

### T-446 | Pressing Ctrl+O again while the open-note dialog is open closes it
- Area: Open-note dialog
- Kind: functional
- Source: src/commands/commands.ts:68
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press Ctrl+O
  3. Observe whether `.open-dialog` exists
- Expected: Dialog closed.
- Pass/Fail check: `.open-dialog` absent.
- Verified in running app: yes - observed pass
- Notes: -

### T-447 | Letters and Backspace typed while the open-note dialog is open are blocked and do not change the note behind it
- Area: Open-note dialog / key blocking
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:43-47
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press the keys z, z one at a time
  3. Press Backspace
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Note "second" unchanged.
- Pass/Fail check: JSON text "second".
- Verified in running app: yes - observed pass
- Notes: -

### T-448 | Ctrl+M pressed while the open-note dialog is open is blocked: no math is inserted and the dialog stays open
- Area: Open-note dialog / key blocking
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:28-34
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press Ctrl+M
  3. Observe whether `.open-dialog` exists
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Dialog still open; no mathInline.
- Pass/Fail check: `.open-dialog` present; JSON without mathInline.
- Verified in running app: yes - observed pass
- Notes: -

### T-449 | Ctrl+Z pressed while the open-note dialog is open does not undo anything in the note behind it
- Area: Open-note dialog / key blocking
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:28-34
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press the key X
  3. Wait 700 ms
  4. Press Ctrl+O
  5. Press Ctrl+Z
  6. Press Escape
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Text still "secondX".
- Pass/Fail check: JSON text "secondX".
- Verified in running app: yes - observed pass
- Notes: -

### T-450 | F2 pressed while the open-note dialog is open closes the dialog and starts renaming the active tab
- Area: Open-note dialog / shortcuts
- Kind: interaction
- Source: src/commands/commands.ts:133-137, src/state/workspace.ts:501-505
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press F2
  3. Observe whether `.open-dialog` exists
  4. Observe `document.activeElement.className`
- Expected: Dialog closed; rename box focused.
- Pass/Fail check: `.open-dialog` absent; activeElement class "tab-rename".
- Verified in running app: yes - observed pass
- Notes: -

### T-451 | Ctrl+Shift+C pressed while the open-note dialog is open closes the dialog and copies the note
- Area: Open-note dialog / shortcuts
- Kind: interaction
- Source: src/commands/commands.ts:133-137
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Press Ctrl+Shift+C
  3. Wait 250 ms
  4. Observe whether `.open-dialog` exists
  5. Observe `await navigator.clipboard.readText()`
- Expected: Dialog closed; clipboard "second".
- Pass/Fail check: Clipboard === "second".
- Verified in running app: yes - observed pass
- Notes: -

### T-452 | With no saved notes the open-note dialog shows 저장된 노트가 없습니다 and Enter closes it
- Area: Open-note dialog
- Kind: edge case
- Source: src/shell/OpenNoteDialog.tsx:39-41, src/shell/OpenNoteDialog.tsx:71
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Observe the text of `.open-dialog`
  3. Press ArrowDown
  4. Press Enter
  5. Observe whether `.open-dialog` exists
- Expected: Text "저장된 노트가 없습니다"; after Enter the dialog is closed.
- Pass/Fail check: Text matches; dialog absent at the end.
- Verified in running app: yes - observed pass
- Notes: -

### T-453 | Clicking outside the open-note dialog closes it
- Area: Open-note dialog
- Kind: functional
- Source: src/shell/OpenNoteDialog.tsx:49-51
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Left-click in the editor area at the bottom of the window (outside `.open-dialog`)
  3. Observe whether `.open-dialog` exists
- Expected: Dialog closed.
- Pass/Fail check: `.open-dialog` absent.
- Verified in running app: yes - observed pass
- Notes: -

### T-454 | Opening the open-note dialog while typing in a math field saves first, so the current note is listed with its latest title
- Area: Open-note dialog / math commit
- Kind: interaction
- Source: src/state/workspace.ts:452-461
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key q
  3. Press Ctrl+O
  4. Observe the `.open-title` texts
  5. Observe `document.activeElement.tagName`
- Expected: One row titled "q"; the math field keeps focus.
- Pass/Fail check: `.open-title` texts === ["q"]; activeElement MATH-FIELD.
- Verified in running app: yes - observed pass
- Notes: -

### T-455 | Esc in the open-note dialog opened from a math field closes only the dialog and leaves the math focused
- Area: Open-note dialog / math
- Kind: interaction
- Source: src/shell/OpenNoteDialog.tsx:5-7, src/shell/OpenNoteDialog.tsx:20-25
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-456 | The open-note dialog does not list empty untitled notes but does list an empty note that was given a title
- Area: Open-note dialog / filtering
- Kind: edge case
- Source: src/state/workspace.ts:445-450, src/state/notes.ts:59
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+N
  2. Press F2
  3. Press the keys N, a, m, e, d one at a time
  4. Press Enter
  5. Press Ctrl+O
  6. Observe the `.open-title` texts
- Expected: One row "Named" (the other empty untitled note is not listed).
- Pass/Fail check: `.open-title` texts === ["Named"].
- Verified in running app: yes - observed pass
- Notes: -

### T-457 | Starting a Korean IME composition while the open-note dialog is open closes the dialog
- Area: Open-note dialog / Korean IME
- Kind: manual-only
- Source: src/shell/OpenNoteDialog.tsx:53
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with the Korean IME in Korean mode.
- Steps:
  1. Press Ctrl+O
  2. Press the physical key G (starts composing ㅎ)
  3. Observe whether `.open-dialog` exists
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Dialog closes as composition starts; whether the jamo lands in the note is to be recorded.
- Pass/Fail check: `.open-dialog` absent.
- Verified in running app: no
- Notes: -

### T-458 | File menu → 노트 삭제 asks for confirmation and, when accepted, deletes the note from storage and closes its tab
- Area: Delete note
- Kind: functional
- Source: src/state/workspace.ts:477-493
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.delete"]` (노트 삭제)
  3. Observe the confirm dialog text
  4. Click OK in the confirm dialog
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  6. Observe `Object.keys(localStorage)`
- Expected: Confirm text `"second" 노트를 영구 삭제할까요? 되돌릴 수 없습니다.`; tabs first, *third; key simplelatex:note:n2 gone.
- Pass/Fail check: Tab list ["first","*third"]; `localStorage.getItem("simplelatex:note:n2") === null`.
- Verified in running app: yes - observed pass
- Notes: -

### T-459 | Cancelling the 노트 삭제 confirmation keeps the note and tab and returns focus to the editor
- Area: Delete note
- Kind: functional
- Source: src/state/workspace.ts:481-484
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.delete"]`
  3. Click Cancel in the confirm dialog
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  5. Observe `document.activeElement.className`
- Expected: Tabs unchanged; storage unchanged; editor focused.
- Pass/Fail check: Tab list ["first","*second","third"]; key n2 present.
- Verified in running app: yes - observed pass
- Notes: -

### T-460 | Deleting a note also deletes its :broken original backup key
- Area: Delete note
- Kind: functional
- Source: src/state/workspace.ts:488, src/state/notes.ts:209-211
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n2:broken` = `RAW`. After the reload tabs "first" and "second" (active) are open. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.delete"]`
  3. Click OK in the confirm dialog
  4. Observe `Object.keys(localStorage)`
- Expected: Keys: simplelatex:session and simplelatex:note:n1 only.
- Pass/Fail check: No key containing "n2".
- Verified in running app: yes - observed pass
- Notes: -

### T-461 | Deleting the only open note leaves a new empty 제목 없음 tab
- Area: Delete note
- Kind: edge case
- Source: src/state/workspace.ts:425-431, src/state/workspace.ts:492
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"only","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"only"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.delete"]`
  3. Click OK in the confirm dialog
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  5. Observe `Object.keys(localStorage)`
- Expected: One tab *제목 없음; no note keys left.
- Pass/Fail check: Tab list ["*제목 없음"]; only simplelatex:session stored.
- Verified in running app: yes - observed pass
- Notes: -

### T-462 | Deleting a note while typing in its math field discards the pending save so the deleted note is not written back
- Area: Delete note / math
- Kind: robustness
- Source: src/state/workspace.ts:485-487
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key q
  4. Left-click the menu label "파일"
  5. Left-click `.dd-item[data-command="note.delete"]`
  6. Click OK in the confirm dialog
  7. Wait 800 ms
  8. Observe `localStorage.getItem("simplelatex:note:n2")`
- Expected: null (the note is not recreated by a late autosave).
- Pass/Fail check: Value === null.
- Verified in running app: yes - observed pass
- Notes: -

### T-463 | Typing shows 저장 중… in the status bar and about half a second after the last key it changes to 자동 저장됨 with the note written to localStorage
- Area: Autosave
- Kind: persistence
- Source: src/state/workspace.ts:66, src/state/workspace.ts:184-205, src/shell/StatusBar.tsx:5-9
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Observe the text of `.status [data-status="save"]`
  3. Wait 700 ms
  4. Observe the text of `.status [data-status="save"]`
  5. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: "저장 중…" right after typing, then "자동 저장됨"; a key simplelatex:note:<uuid> now exists whose doc holds "abc".
- Pass/Fail check: First reading "저장 중…", second "자동 저장됨"; one note key present.
- Verified in running app: yes - observed pass
- Notes: -

### T-464 | Continuous typing keeps postponing the save so nothing is written until 500 ms after the last keystroke
- Area: Autosave
- Kind: functional
- Source: src/state/workspace.ts:184-190
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Wait 300 ms
  3. Press the key b
  4. Wait 300 ms
  5. Press the key c
  6. Wait 300 ms
  7. Observe `Object.keys(localStorage).sort()` in the DevTools console
  8. Wait 400 ms
  9. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: Only simplelatex:session in the first reading; a note key appears in the second.
- Pass/Fail check: First reading has no simplelatex:note: key; second has one.
- Verified in running app: yes - observed pass
- Notes: -

### T-465 | Reloading the page within 500 ms of typing still keeps the typed text because the save is flushed on page hide
- Area: Autosave / flush
- Kind: persistence
- Source: src/state/workspace.ts:318-329
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys q, u, i, c, k one at a time
  2. Immediately press F5 (reload) within 200 ms
  3. Observe the editor text
- Expected: Editor shows "quick" after the reload.
- Pass/Fail check: Editor text "quick".
- Verified in running app: yes - observed pass
- Notes: -

### T-466 | Reloading while a math field is being edited saves the math being typed
- Area: Autosave / flush
- Kind: persistence
- Source: src/state/workspace.ts:318-322, src/state/workspace.ts:264-267
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, Space one at a time
  2. Press Ctrl+M
  3. Press the keys x, ^, 2 one at a time
  4. Immediately press F5 (reload)
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Document: text "a " + mathInline "x^2".
- Pass/Fail check: JSON contains a mathInline with latex "x^2".
- Verified in running app: yes - observed pass
- Notes: -

### T-467 | Reloading while a backslash command is half typed in a math field completes the command and saves it
- Area: Autosave / flush
- Kind: edge case
- Source: src/state/workspace.ts:318-322
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys \, a, l, p, h, a one at a time
  3. Immediately press F5 (reload) without pressing Enter or Space
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: A mathInline with latex "\alpha" is stored (not the raw text "\alpha" in a latex-mode box and not empty).
- Pass/Fail check: mathInline latex === "\alpha".
- Verified in running app: yes - observed pass
- Notes: -

### T-468 | Switching to another browser tab saves pending typing immediately (visibility hidden flush)
- Area: Autosave / flush
- Kind: manual-only
- Source: src/state/workspace.ts:314-316
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a second browser tab open.
- Steps:
  1. Press the keys v, i, s one at a time
  2. Within 300 ms press Ctrl+Tab to switch to the other browser tab
  3. Wait 2 seconds, then press Ctrl+Shift+Tab to return to the app tab
  4. Observe `localStorage.getItem('simplelatex:session')` in the DevTools console and the note key value for the active note
- Expected: The note key holds "vis"; the save happened when the tab was hidden (the status bar shows 자동 저장됨 on return).
- Pass/Fail check: Stored doc contains "vis".
- Verified in running app: no
- Notes: -

### T-469 | Two browser tabs of the app on the same note overwrite each other's saves (last writer wins)
- Area: Storage / multiple windows
- Kind: manual-only
- Source: src/state/workspace.ts:251-261, README.md (known limitation)
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome; open the same app URL in a second browser tab B.
- Steps:
  1. In tab A press End and type "A"
  2. Wait 1000 ms
  3. In tab B (which still shows "second") press End and type "B"
  4. Wait 1000 ms
  5. Reload tab A
  6. Observe the editor text in tab A
- Expected: Tab A shows "secondB": tab A's edit is lost. This is a known limitation; record it.
- Pass/Fail check: Text equals "secondB" (data loss of "A").
- Verified in running app: no
- Notes: -

### T-470 | The modified time stored for a note only moves forward even if the stored time is in the future
- Area: Autosave / timestamps
- Kind: edge case
- Source: src/state/workspace.ts:257
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"x","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"x"}]}]},"updatedAt":4102444800000}`. After the reload note n1 "x" (updatedAt 4102444800000, year 2100) is open and active. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press the key y
  3. Wait 700 ms
  4. Observe `localStorage.getItem('simplelatex:note:n1')` in the DevTools console
- Expected: updatedAt is 4102444800001.
- Pass/Fail check: Stored updatedAt === 4102444800001.
- Verified in running app: yes - observed pass
- Notes: -

### T-471 | Changing only the selection (arrow keys or clicks) does not trigger a save
- Area: Autosave
- Kind: edge case
- Source: src/state/workspace.ts:279-291
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-472 | When localStorage refuses writes the status bar shows 저장 실패 in warning style, and it returns to 자동 저장됨 once writes work again
- Area: Save failure
- Kind: robustness
- Source: src/state/workspace.ts:108-112, src/state/workspace.ts:219-228, src/shell/StatusBar.tsx:38-40
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-473 | A failed note save is retried when another note saves successfully, so the first note's latest text reaches storage
- Area: Save failure / retry
- Kind: robustness
- Source: src/state/workspace.ts:231-261
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }`
  2. Press End
  3. Press the key X
  4. Wait 700 ms
  5. In the DevTools console run `Storage.prototype.setItem = window.__origSet`
  6. Left-click `.tab[data-note-id="n1"]`
  7. Press End
  8. Press the key Z
  9. Wait 700 ms
  10. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
  11. Observe the text of `.status [data-status="save"]`
- Expected: Stored n2 holds "secondX"; status 자동 저장됨.
- Pass/Fail check: Stored n2 text "secondX".
- Verified in running app: yes - observed pass
- Notes: -

### T-474 | A failed session write shows 저장 실패 and clears on the next successful session write
- Area: Save failure / session
- Kind: robustness
- Source: src/state/workspace.ts:116-122
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "simplelatex:session") throw new DOMException("full", "QuotaExceededError"); return window.__origSet.call(this, k, v); }`
  2. Press Ctrl+=
  3. Observe the text of `.status [data-status="save"]`
  4. In the DevTools console run `Storage.prototype.setItem = window.__origSet`
  5. Press Ctrl+-
  6. Observe the text of `.status [data-status="save"]`
  7. Observe `localStorage.getItem('simplelatex:session')` in the DevTools console
- Expected: "저장 실패" then "자동 저장됨"; session zoom 100.
- Pass/Fail check: Readings as stated; session JSON has "zoom":100.
- Verified in running app: yes - observed pass
- Notes: -

### T-475 | Closing the tab of a note whose save failed keeps the note in memory and it is written once storage works again
- Area: Save failure / close
- Kind: robustness
- Source: src/state/workspace.ts:405-442, src/state/workspace.ts:231-248
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-476 | Emptying a note whose earlier save failed and then restoring storage removes the old stored content instead of leaving stale text
- Area: Save failure / empty
- Kind: edge case
- Source: src/state/workspace.ts:241-244
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ab","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-477 | Hiding the status bar while a save failure exists leaves no visible indication of the failure
- Area: Save failure / hidden status bar
- Kind: manual-only
- Source: src/shell/StatusBar.tsx:38-40, src/state/workspace.ts:539-542
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "보기"
  2. Left-click `.dd-item[data-command="view.statusBar"]` (상태 표시줄)
  3. In the DevTools console run `window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }`
  4. Press End
  5. Press the key X
  6. Wait 700 ms
  7. Look over the whole window for any warning
- Expected: No warning is visible anywhere (known limitation). Record whether this is acceptable.
- Pass/Fail check: No visible element contains "저장 실패".
- Verified in running app: no
- Notes: Can be automated, but the judgement (is silent failure acceptable) is a human one.

### T-478 | Reloading restores the open tabs, their order and the active tab
- Area: Session restore
- Kind: persistence
- Source: src/state/workspace.ts:151-177, src/state/session.ts:34-53
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `.tab[data-note-id="n3"]`
  2. Press F5
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, second, *third.
- Pass/Fail check: Tab list ["first","second","*third"].
- Verified in running app: yes - observed pass
- Notes: -

### T-479 | A stored note with broken JSON is skipped with the notice 읽을 수 없는 노트 1개를 건너뛰었습니다 and is not deleted
- Area: Loading / broken note
- Kind: robustness
- Source: src/state/notes.ts:140-161, src/state/workspace.ts:175
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n9` = `{not json`. After the reload tab "ok" is open. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
  2. Observe `localStorage.getItem('simplelatex:note:n9')` in the DevTools console
  3. Press Ctrl+O
  4. Observe the `.open-title` texts
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다" (shown about 4 s); n9 still "{not json"; dialog lists only "ok".
- Pass/Fail check: Notice text matches; n9 value unchanged.
- Verified in running app: yes - observed pass
- Notes: -

### T-480 | A stored note whose id field does not match its key is counted as unreadable and skipped
- Area: Loading / broken note
- Kind: robustness
- Source: src/state/notes.ts:152-158
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n7` = `{"version":1,"id":"n8","title":"n8","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"mismatch"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
  2. Press Ctrl+O
  3. Observe the `.open-title` texts
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다"; only "ok" listed.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-481 | A stored note with version 2 is skipped as unreadable
- Area: Loading / broken note
- Kind: robustness
- Source: src/state/notes.ts:90
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n7` = `{"version":2,"id":"n7","title":"n7","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"v2"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다".
- Pass/Fail check: Notice text matches.
- Verified in running app: yes - observed pass
- Notes: -

### T-482 | A stored note whose math node has a non-string latex attribute is skipped as unreadable
- Area: Loading / broken note
- Kind: robustness
- Source: src/state/notes.ts:124-126
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n7` = `{"version":1,"id":"n7","title":"n7","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":5}}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다".
- Pass/Fail check: Notice text matches.
- Verified in running app: yes - observed pass
- Notes: -

### T-483 | A stored note with an updatedAt that is negative or not an integer is skipped as unreadable
- Area: Loading / broken note
- Kind: edge case
- Source: src/state/notes.ts:110
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n7` = `{"version":1,"id":"n7","title":"n7","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"neg"}]}]},"updatedAt":-5}`; `simplelatex:note:n8` = `{"version":1,"id":"n8","title":"n8","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"frac"}]}]},"updatedAt":1.5}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "읽을 수 없는 노트 2개를 건너뛰었습니다".
- Pass/Fail check: Notice text matches.
- Verified in running app: yes - observed pass
- Notes: -

### T-484 | Existing :broken backup keys in storage are not counted as notes and produce no notice
- Area: Loading / backups
- Kind: edge case
- Source: src/state/notes.ts:145
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n1:broken` = `RAW`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
  2. Press Ctrl+O
  3. Observe the number of `.open-item` rows
- Expected: No notice; one row.
- Pass/Fail check: `.notice` absent; 1 row.
- Verified in running app: yes - observed pass
- Notes: -

### T-485 | A note whose document does not fit the editor schema opens empty with a notice, keeps its stored title, and its original is copied to a :broken key before the first save
- Area: Loading / schema-invalid note
- Kind: robustness
- Source: src/editor/noteSwitch.ts:72-97, src/state/workspace.ts:219-228
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"Head","titleEdited":false,"doc":{"type":"doc","content":[{"type":"heading","content":[{"type":"text","text":"H"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-486 | The session zoom is snapped to the nearest step of 10 and clamped to 50–300 on load
- Area: Session restore / zoom
- Kind: edge case
- Source: src/state/session.ts:48, src/state/zoom.ts:11-14
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":155,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"z","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="zoom"]`
  2. Observe `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
  3. Set the session zoom to 9999 (edit the stored JSON) and reload
  4. Observe the text of `.status [data-status="zoom"]`
- Expected: "160%" and 24px; then "300%".
- Pass/Fail check: Readings as stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-487 | A zoom stored as a string in the session falls back to 100%
- Area: Session restore / zoom
- Kind: edge case
- Source: src/state/session.ts:48
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":"200","theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"z","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="zoom"]`
- Expected: "100%".
- Pass/Fail check: Text "100%".
- Verified in running app: yes - observed pass
- Notes: -

### T-488 | An unknown theme value in the session falls back to 시스템 따름
- Area: Session restore / theme
- Kind: edge case
- Source: src/state/session.ts:44
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"blue","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"z","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `document.documentElement.dataset.theme`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Observe which `.settings-item` has class `on`
- Expected: No data-theme attribute; 시스템 따름 checked.
- Pass/Fail check: dataset.theme undefined; `.settings-item.on` data-theme-choice "system".
- Verified in running app: yes - observed pass
- Notes: -

### T-489 | Light theme, hidden status bar and an open shortcut panel stored in the session are all restored on load
- Area: Session restore
- Kind: persistence
- Source: src/state/workspace.ts:158-162
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"light","shortcutPanelOpen":true,"statusBarVisible":false}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"z","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"z"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `document.documentElement.dataset.theme`
  2. Observe whether `.status` exists
  3. Observe whether `.keys` (shortcut panel) exists
- Expected: data-theme "light"; no status bar; panel shown.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-490 | A session with broken JSON or another version is ignored and a new 제목 없음 tab opens
- Area: Session restore
- Kind: robustness
- Source: src/state/session.ts:34-42, src/state/workspace.ts:157
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{oops`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"kept","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"kept"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  2. Press Ctrl+O
  3. Observe the `.open-title` texts
- Expected: One tab *제목 없음; the stored note "kept" is still listed in the dialog.
- Pass/Fail check: Tab list ["*제목 없음"]; dialog lists "kept".
- Verified in running app: yes - observed pass
- Notes: -

### T-491 | Duplicate and missing tab ids in the session are removed, and an unknown active id falls back to the first tab
- Area: Session restore
- Kind: robustness
- Source: src/state/session.ts:43-47, src/state/workspace.ts:163, src/state/workspace.ts:172
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n1","gone","n2"],"activeTabId":"gone","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs *first, second.
- Pass/Fail check: Tab list ["*first","second"].
- Verified in running app: yes - observed pass
- Notes: -

### T-492 | An empty untitled stored note that is not open is deleted from storage on load, while an empty note with a custom title is kept
- Area: Loading / cleanup
- Kind: edge case
- Source: src/state/workspace.ts:165-170, src/state/notes.ts:59
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"a","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n5` = `{"version":1,"id":"n5","title":"제목 없음","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph"}]},"updatedAt":1700000000000}`; `simplelatex:note:n6` = `{"version":1,"id":"n6","title":"Kept","titleEdited":true,"doc":{"type":"doc","content":[{"type":"paragraph"}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: n5 removed; n6 kept.
- Pass/Fail check: Keys include simplelatex:note:n6 and not simplelatex:note:n5.
- Verified in running app: yes - observed pass
- Notes: -

### T-493 | With completely empty storage the app opens one new 제목 없음 tab and writes only the session
- Area: Loading
- Kind: functional
- Source: src/state/workspace.ts:171
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  2. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: One tab *제목 없음; keys ["simplelatex:session"].
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-494 | Notes with an id containing characters outside letters, digits, _ and - are treated as unreadable
- Area: Loading / ids
- Kind: edge case
- Source: src/state/notes.ts:101-102, src/state/notes.ts:152-158
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"a","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:bad id` = `{"version":1,"id":"bad id","title":"bad id","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"x"}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다".
- Pass/Fail check: Notice matches.
- Verified in running app: yes - observed pass
- Notes: -

### T-495 | With localStorage disabled by the browser the app still opens with an empty note and shows 저장 실패 after typing
- Area: Storage unavailable
- Kind: manual-only
- Source: src/state/storage.ts:9-47
- Preconditions: Real Chrome with site data blocked for the app origin (Settings → Privacy → Site settings → Cookies and site data → block for localhost), then open the app URL.
- Steps:
  1. Observe the tab bar
  2. Press the keys a, b, c one at a time
  3. Wait 700 ms
  4. Observe the text of `.status [data-status="save"]`
- Expected: App loads with one 제목 없음 tab (no crash); after typing the status shows 저장 실패.
- Pass/Fail check: Status text "저장 실패".
- Verified in running app: no
- Notes: -

### T-496 | Settings → 모든 노트 내보내기… downloads simplelatex-backup-YYYY-MM-DD.json with app, version, exportedAt, notes (newest first) and broken, and closes the popover
- Area: Backup / export
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:23-27, src/state/backup.ts:11-22, src/state/workspace.ts:568-585
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  3. Open the downloaded JSON file in a text editor (or capture it via the download)
  4. Observe the file name, top-level keys and the order of notes[].id
  5. Observe whether `.settings` exists
- Expected: Name "simplelatex-backup-<today local date>.json" (e.g. 2026-12-05); keys app "simplelatex", version 1, exportedAt, notes [n3, n2, n1], broken {}; popover closed.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-497 | The backup export includes existing :broken originals and the raw text of unreadable notes under broken
- Area: Backup / export
- Kind: functional
- Source: src/state/workspace.ts:577-583
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"a","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n1:broken` = `OLD`; `simplelatex:note:n9` = `{bad`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  3. Open the downloaded JSON file in a text editor (or capture it via the download)
  4. Observe the `broken` object
- Expected: broken = {"n1":"OLD","n9":"{bad"}.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-498 | The backup export includes text typed in a math field that was not yet committed
- Area: Backup / export
- Kind: interaction
- Source: src/state/workspace.ts:569-570
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key y
  4. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  5. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  6. Open the downloaded JSON file in a text editor (or capture it via the download)
  7. Observe the doc of note n2 in notes
- Expected: n2 doc contains text "second" and mathInline "y".
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-499 | The backup export leaves out empty untitled notes
- Area: Backup / export
- Kind: edge case
- Source: src/state/workspace.ts:576
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Alt+N
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  4. Open the downloaded JSON file in a text editor (or capture it via the download)
  5. Observe notes[].id
- Expected: Only n2, n1.
- Pass/Fail check: notes length 2.
- Verified in running app: no
- Notes: -

### T-500 | The backup export includes the in-memory content of a note whose save failed
- Area: Backup / export
- Kind: robustness
- Source: src/state/workspace.ts:572-575
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-501 | With an empty workspace the backup export produces a file with an empty notes array
- Area: Backup / export
- Kind: edge case
- Source: src/state/workspace.ts:568-585
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  3. Open the downloaded JSON file in a text editor (or capture it via the download)
  4. Observe notes and broken
- Expected: notes [] and broken {}.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-502 | Importing a backup asks 노트 N개를 가져올까요? and on OK adds new notes, replaces older copies with newer ones and shows 노트 N개를 가져왔습니다
- Area: Backup / import
- Kind: functional
- Source: src/state/workspace.ts:592-640, src/state/backup.ts:60-70
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file b.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n2","title":"second NEW","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second NEW"}]}]},"updatedAt":1800000000000},{"id":"n1","title":"first OLD","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first OLD"}]}]},"updatedAt":1600000000000},{"id":"n5","title":"fifth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fifth"}]}]},"updatedAt":1700000000500}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file b.json and confirm
  5. Observe the confirm text
  6. Click OK
  7. Observe the text of `.status [data-status="mode"] .notice`
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  9. Press Ctrl+O
  10. Observe the `.open-title` texts
- Expected: Confirm "노트 2개를 가져올까요? 같은 노트가 있으면 더 최근에 고친 쪽을 남깁니다."; notice "노트 2개를 가져왔습니다"; the active note n2 now shows "second NEW"; n1 stays "first"; n5 "fifth" listed.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-503 | Importing a backup whose copies all have the same updatedAt as existing notes keeps the existing notes and says 가져올 새 노트가 없습니다
- Area: Backup / import
- Kind: edge case
- Source: src/state/backup.ts:66-69, src/state/workspace.ts:601-606
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file same.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n1","title":"CHANGED","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"CHANGED"}]}]},"updatedAt":1700000000000}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file same.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
  6. Left-click `.tab[data-note-id="n1"]`
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: No confirm; notice "가져올 새 노트가 없습니다"; n1 still "first".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-504 | Cancelling the import confirmation changes nothing
- Area: Backup / import
- Kind: functional
- Source: src/state/workspace.ts:607-610
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file b.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n5","title":"fifth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fifth"}]}]},"updatedAt":1700000000500}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file b.json and confirm
  5. Click Cancel
  6. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: No simplelatex:note:n5 key.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-505 | Importing a file that is not JSON shows 백업 파일을 읽지 못했습니다
- Area: Backup / import
- Kind: robustness
- Source: src/state/backup.ts:32-38, src/state/workspace.ts:595-599
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file bad.json on disk with exactly this content: `hello`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file bad.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
  6. Observe whether `.settings` exists
- Expected: Notice "백업 파일을 읽지 못했습니다"; popover closed.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-506 | Importing a JSON file whose app is not simplelatex shows 백업 파일을 읽지 못했습니다
- Area: Backup / import
- Kind: robustness
- Source: src/state/backup.ts:41
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file other.json on disk with exactly this content: `{"app":"other","version":1,"notes":[]}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file other.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "백업 파일을 읽지 못했습니다".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-507 | Importing a backup with version 2 shows 백업 파일을 읽지 못했습니다
- Area: Backup / import
- Kind: robustness
- Source: src/state/backup.ts:41
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file v2.json on disk with exactly this content: `{"app":"simplelatex","version":2,"notes":[]}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file v2.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "백업 파일을 읽지 못했습니다".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-508 | Importing a backup whose notes field is not an array shows 백업 파일을 읽지 못했습니다
- Area: Backup / import
- Kind: robustness
- Source: src/state/backup.ts:41
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file obj.json on disk with exactly this content: `{"app":"simplelatex","version":1,"notes":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file obj.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "백업 파일을 읽지 못했습니다".
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-509 | Importing a backup that contains only malformed notes reports 가져올 새 노트가 없습니다 without mentioning the skipped entries
- Area: Backup / import
- Kind: suspected bug
- Source: src/state/backup.ts:43-48, src/state/workspace.ts:601-606
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file junk.json on disk with exactly this content: `{"app":"simplelatex","version":1,"notes":[{"id":"x"},5,null]}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file junk.json and confirm
  5. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Ideally the user is told that 3 entries could not be read; the code ignores `skipped`.
- Pass/Fail check: Notice mentions skipped/unreadable entries.
- Verified in running app: yes - observed FAIL: notice was "가져올 새 노트가 없습니다", identical to a file with nothing new
- Notes: -

### T-510 | Malformed notes in an otherwise valid backup are skipped silently while the valid notes are imported
- Area: Backup / import
- Kind: edge case
- Source: src/state/backup.ts:43-48
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file mix.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n5","title":"fifth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fifth"}]}]},"updatedAt":1700000000500},{"id":"n6"}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file mix.json and confirm
  5. Observe the confirm text
  6. Click OK
  7. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Confirm "노트 1개를 가져올까요? …"; notice "노트 1개를 가져왔습니다".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-511 | Broken originals in a backup with an invalid id such as a:b are not restored into storage
- Area: Backup / import
- Kind: robustness
- Source: src/state/backup.ts:50-52, src/state/notes.ts:101-102
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file br.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[],"broken":{"a:b":"X","n7":"RAW7"}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file br.json and confirm
  5. Observe `Object.keys(localStorage).sort()` in the DevTools console
- Expected: Key simplelatex:note:n7:broken = "RAW7" exists; no key containing "a:b".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-512 | A broken original in a backup does not overwrite an existing :broken key with the same id
- Area: Backup / import
- Kind: edge case
- Source: src/state/notes.ts:203-206
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n7:broken` = `LOCAL`. Reload; tabs "first" and "second" (active). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file br.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[],"broken":{"n7":"FROMFILE"}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file br.json and confirm
  5. Observe `localStorage.getItem('simplelatex:note:n7:broken')` in the DevTools console
- Expected: "LOCAL".
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-513 | If a backup lists the same note id twice, only the copy with the larger updatedAt is imported
- Area: Backup / import
- Kind: edge case
- Source: src/state/backup.ts:61-65
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file dup.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n5","title":"older","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"older"}]}]},"updatedAt":1700000000500},{"id":"n5","title":"newer","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"newer"}]}]},"updatedAt":1700000000900}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file dup.json and confirm
  5. Observe the confirm text
  6. Click OK
  7. Press Ctrl+O
  8. Left-click `.open-item[data-note-id="n5"]`
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Confirm says 노트 1개; n5 text "newer".
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-514 | Importing a newer copy of the active note while typing in its math field replaces the note and discards the math typing and the undo history
- Area: Backup / import
- Kind: interaction
- Source: src/state/workspace.ts:614-620
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key q
  4. Create a file n2.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n2","title":"imported","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"imported"}]}]},"updatedAt":1800000000000}],"broken":{}}`
  5. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  6. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  7. In the file chooser select the file n2.json and confirm
  8. Click OK
  9. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  10. Press Ctrl+Z
  11. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Document "imported"; Ctrl+Z leaves it "imported".
- Pass/Fail check: Both JSON readings have text "imported" and no mathInline.
- Verified in running app: yes - observed pass
- Notes: -

### T-515 | Importing does not open new tabs; imported notes appear only in the open-note dialog
- Area: Backup / import
- Kind: functional
- Source: src/state/workspace.ts:588-591
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file b.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n5","title":"fifth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fifth"}]}]},"updatedAt":1700000000500}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file b.json and confirm
  5. Click OK
  6. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  7. Press Ctrl+O
  8. Observe the `.open-title` texts
- Expected: Tabs unchanged (first, *second); dialog lists fifth.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-516 | Importing over a note that could not be read first backs up its original to the :broken key
- Area: Backup / import
- Kind: robustness
- Source: src/state/workspace.ts:219-228, src/state/workspace.ts:646-652
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"a","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n9` = `{bad`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-517 | An imported note whose document does not fit the schema opens empty with the 원본은 보관 notice and its original is kept as :broken
- Area: Backup / import
- Kind: robustness
- Source: src/state/workspace.ts:625, src/editor/noteSwitch.ts:72-97
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file h.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n2","title":"H","titleEdited":false,"doc":{"type":"doc","content":[{"type":"heading","content":[{"type":"text","text":"H"}]}]},"updatedAt":1800000000000}],"broken":{}}`
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  4. In the file chooser select the file h.json and confirm
  5. Click OK
  6. Observe the text of `.status [data-status="mode"] .notice`
  7. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
  8. Press the key z
  9. Wait 700 ms
  10. Observe `localStorage.getItem('simplelatex:note:n2:broken')` in the DevTools console
- Expected: Notice about reading failure; empty doc; after editing the :broken key holds the imported heading note.
- Pass/Fail check: :broken exists and contains "heading".
- Verified in running app: yes - observed pass
- Notes: -

### T-518 | Importing while the rename box of a note that will be replaced is open cancels the rename so the imported title is kept
- Area: Backup / import
- Kind: interaction
- Source: src/state/workspace.ts:612-613
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Create a file n2.json on disk with exactly this content: `{"app":"simplelatex","version":1,"exportedAt":1700000005000,"notes":[{"id":"n2","title":"imported","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"imported"}]}]},"updatedAt":1800000000000}],"broken":{}}`
  2. Press F2
  3. Press the keys t, y, p, e, d one at a time
  4. Without pressing Enter, left-click the gear icon `[data-command="app.settings"]`
  5. Left-click `.settings-item[data-backup="import"]`
  6. Select n2.json in the file chooser
  7. Click OK
  8. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Active tab title "imported"; no rename box.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: Clicking the gear may already blur and commit the rename to "typed"; then the import replaces it anyway (newer updatedAt). Record which title results.

### T-519 | Cancelling the file chooser of 가져오기… keeps the settings popover open
- Area: Backup / import
- Kind: manual-only
- Source: src/shell/SettingsPopover.tsx:77-80
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="import"]`
  3. Press Esc or click Cancel in the operating system file chooser
  4. Observe whether `.settings` is still shown
- Expected: Popover still open.
- Pass/Fail check: `.settings` present.
- Verified in running app: no
- Notes: -

### T-520 | A backup file larger than 20 MB is rejected with 백업 파일을 읽지 못했습니다 without being read
- Area: Backup / import
- Kind: manual-only
- Source: src/shell/SettingsPopover.tsx:17, src/shell/SettingsPopover.tsx:87-90
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. A file big.json larger than 20 MB (e.g. 21 MB of spaces) on disk.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  3. In the file chooser select the file big.json and confirm
  4. Observe the text of `.status [data-status="mode"] .notice`
  5. Observe that the tab did not freeze
- Expected: Notice "백업 파일을 읽지 못했습니다" immediately.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-521 | Importing a backup whose notes do not fit in localStorage reports how many could not be saved
- Area: Backup / import
- Kind: robustness
- Source: src/state/workspace.ts:621-634
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: no
- Notes: -

### T-522 | A round trip of export then clear storage then import restores all notes with their content and titles
- Area: Backup / round trip
- Kind: persistence
- Source: src/state/workspace.ts:568-640
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-backup="export"]` (모든 노트 내보내기…)
  3. Open the downloaded JSON file in a text editor (or capture it via the download)
  4. In the DevTools console run `localStorage.clear()` and reload
  5. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  6. Left-click `.settings-item[data-backup="import"]` (가져오기…)
  7. In the file chooser select the file the downloaded simplelatex-backup-*.json and confirm
  8. Click OK
  9. Press Ctrl+O
  10. Observe the `.open-title` texts
- Expected: Notice "노트 3개를 가져왔습니다"; dialog lists third, second, first.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-523 | Ctrl+= zooms the editor text in by 10% to 110% (16.5px font)
- Area: Zoom / keyboard
- Kind: functional
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+=
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "110%"; font size 16.5px.
- Pass/Fail check: Zoom cell text === "110%" and fontSize === "16.5px".
- Verified in running app: yes - observed pass
- Notes: -

### T-524 | Ctrl+Shift+= (Ctrl++) also zooms in by 10%
- Area: Zoom / keyboard
- Kind: functional
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+Shift+=
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "110%"; font size 16.5px.
- Pass/Fail check: Zoom cell text === "110%" and fontSize === "16.5px".
- Verified in running app: yes - observed pass
- Notes: -

### T-525 | Ctrl+NumpadAdd zooms in by 10%
- Area: Zoom / keyboard
- Kind: functional
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+NumpadAdd
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "110%"; font size 16.5px.
- Pass/Fail check: Zoom cell text === "110%" and fontSize === "16.5px".
- Verified in running app: yes - observed pass
- Notes: -

### T-526 | Ctrl+- zooms the editor text out by 10% to 90%
- Area: Zoom / keyboard
- Kind: functional
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+-
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "90%"; font size 13.5px.
- Pass/Fail check: Zoom cell text === "90%" and fontSize === "13.5px".
- Verified in running app: yes - observed pass
- Notes: -

### T-527 | Ctrl+NumpadSubtract zooms out by 10%
- Area: Zoom / keyboard
- Kind: functional
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+NumpadSubtract
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "90%"; font size 13.5px.
- Pass/Fail check: Zoom cell text === "90%" and fontSize === "13.5px".
- Verified in running app: yes - observed pass
- Notes: -

### T-528 | Ctrl+0 resets the zoom to 100% after zooming in
- Area: Zoom / keyboard
- Kind: functional
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+=
  3. Press Ctrl+=
  4. Press Ctrl+0
  5. Observe the text of `.status [data-status="zoom"]`
  6. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "100%"; font size 15px.
- Pass/Fail check: Zoom cell text === "100%" and fontSize === "15px".
- Verified in running app: yes - observed pass
- Notes: -

### T-529 | Ctrl+Numpad0 resets the zoom to 100%
- Area: Zoom / keyboard
- Kind: functional
- Source: src/commands/keymap.ts:26-45, src/state/zoom.ts:16-19
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press Ctrl+-
  3. Press Ctrl+Numpad0
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "100%"; font size 15px.
- Pass/Fail check: Zoom cell text === "100%" and fontSize === "15px".
- Verified in running app: yes - observed pass
- Notes: -

### T-530 | Zooming in stops at 300%
- Area: Zoom / keyboard
- Kind: edge case
- Source: src/state/zoom.ts:3-14
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-531 | Zooming out stops at 50%
- Area: Zoom / keyboard
- Kind: edge case
- Source: src/state/zoom.ts:3-14
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-532 | Holding Ctrl+= down zooms in repeatedly while the key auto-repeats
- Area: Zoom / keyboard
- Kind: functional
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press and hold Ctrl+= for about 0.5 s until the key repeats 3 times, then release
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "130%"; font size 19.5px.
- Pass/Fail check: Zoom cell text === "130%" and fontSize === "19.5px".
- Verified in running app: yes - observed pass (3 repeats gave 130%)
- Notes: -

### T-533 | The zoom level is stored in the session and restored after a reload
- Area: Zoom / persistence
- Kind: persistence
- Source: src/state/workspace.ts:532-537, src/state/session.ts:48
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+=
  2. Press Ctrl+=
  3. Press F5
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe `localStorage.getItem('simplelatex:session')` in the DevTools console
- Expected: "120%"; session has "zoom":120.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-534 | Zoom changes only the editor text size, not the menu bar, tab bar or status bar
- Area: Zoom / scope
- Kind: functional
- Source: src/state/zoom.ts:22, src/styles/app.css:67
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `getComputedStyle(document.querySelector(".tabs .tab")).fontSize` and `getComputedStyle(document.querySelector(".status")).fontSize`
  2. Press Ctrl+=
  3. Press Ctrl+=
  4. Press Ctrl+=
  5. Observe the same two values again
  6. Observe the browser page zoom indicator in the address bar
- Expected: Tab and status font sizes unchanged; the browser page zoom stays at 100% (no zoom icon in the address bar).
- Pass/Fail check: Both values identical before and after.
- Verified in running app: yes - observed pass (tab/status sizes unchanged)
- Notes: -

### T-535 | Inline and block math fields scale with the editor zoom
- Area: Zoom / math
- Kind: functional
- Source: src/styles/app.css:72-97
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x^2"}}]},{"type":"mathBlock","attrs":{"latex":"y=1"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `document.querySelector("math-field").getBoundingClientRect().height`
  2. Press Ctrl+=
  3. Press Ctrl+=
  4. Press Ctrl+=
  5. Press Ctrl+=
  6. Press Ctrl+=
  7. Observe the same height
- Expected: Height grows by roughly 1.5x.
- Pass/Fail check: Second height / first height between 1.3 and 1.7.
- Verified in running app: yes - observed pass (height 30 px to 45 px at 150%)
- Notes: -

### T-536 | Zoom shortcuts work while a math field has focus and keep the math focused
- Area: Zoom / math
- Kind: interaction
- Source: src/commands/keymap.ts:53-68
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Press Ctrl+=
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: "110%"; MATH-FIELD with value "x" (no "=" typed into the math).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-537 | Clicking the zoom percentage in the status bar resets to 100% and the editor keeps focus
- Area: Zoom / status bar
- Kind: functional
- Source: src/shell/StatusBar.tsx:31-37
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+=
  2. Press Ctrl+=
  3. Left-click `.status [data-status="zoom"]`
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: "100%"; editor (ProseMirror) still focused.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-538 | Clicking the zoom percentage while editing math resets the zoom and keeps typing in the math
- Area: Zoom / status bar
- Kind: interaction
- Source: src/shell/StatusBar.tsx:20
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+=
  2. Press Ctrl+M
  3. Press the key a
  4. Left-click `.status [data-status="zoom"]`
  5. Press the key b
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "ab".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-539 | View menu 확대, 축소 and 원래 크기 change the zoom like the shortcuts
- Area: Zoom / menu
- Kind: functional
- Source: src/commands/commands.ts:113-123
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "보기"
  2. Left-click `.dd-item[data-command="view.zoomIn"]`
  3. Observe the text of `.status [data-status="zoom"]`
  4. Left-click "보기"
  5. Left-click `.dd-item[data-command="view.zoomOut"]`
  6. Left-click "보기"
  7. Left-click `.dd-item[data-command="view.zoomOut"]`
  8. Observe the text of `.status [data-status="zoom"]`
  9. Left-click "보기"
  10. Left-click `.dd-item[data-command="view.zoomReset"]`
  11. Observe the text of `.status [data-status="zoom"]`
- Expected: "110%", "90%", "100%".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-540 | Ctrl + one mouse wheel notch up zooms in by 10% and does not change the browser page zoom
- Area: Zoom / wheel
- Kind: functional
- Source: src/commands/keymap.ts:72-81
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. With the mouse over the editor text, hold Ctrl and turn the mouse wheel up by one notch (deltaY -100)
  2. Observe the text of `.status [data-status="zoom"]`
  3. Observe the browser page zoom indicator
- Expected: "110%"; page zoom unchanged.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-541 | Ctrl + one mouse wheel notch down zooms out by 10%
- Area: Zoom / wheel
- Kind: functional
- Source: src/commands/keymap.ts:72-81
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. With the mouse over the editor text, hold Ctrl and turn the mouse wheel down by one notch (deltaY +100)
  2. Observe the text of `.status [data-status="zoom"]`
- Expected: "90%".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-542 | Small Ctrl+wheel deltas are accumulated and zoom only once their sum reaches 50 pixels
- Area: Zoom / wheel
- Kind: edge case
- Source: src/commands/keymap.ts:50, src/commands/keymap.ts:75-80
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a Ctrl+wheel with deltaY 20 over the editor (e.g. Playwright `page.keyboard.down("Control"); page.mouse.wheel(0, 20)`)
  2. Dispatch another with deltaY 20 within 100 ms
  3. Observe the text of `.status [data-status="zoom"]`
  4. Dispatch a third with deltaY 20 within 100 ms
  5. Observe the text of `.status [data-status="zoom"]`
- Expected: "100%" after 40, "90%" after 60.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-543 | The accumulated Ctrl+wheel amount is reset after a 300 ms pause
- Area: Zoom / wheel
- Kind: edge case
- Source: src/commands/keymap.ts:75-76
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch a Ctrl+wheel with deltaY 30 over the editor
  2. Wait 400 ms
  3. Dispatch another Ctrl+wheel with deltaY 30
  4. Observe the text of `.status [data-status="zoom"]`
- Expected: "100%".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-544 | The mouse wheel without Ctrl scrolls the editor and does not zoom
- Area: Zoom / wheel
- Kind: edge case
- Source: src/commands/keymap.ts:73
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Turn the mouse wheel down one notch over the editor without any modifier
  2. Observe the text of `.status [data-status="zoom"]`
- Expected: "100%".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-545 | Ctrl+wheel over the menu bar, tab bar or shortcut panel also zooms the editor instead of the page
- Area: Zoom / wheel
- Kind: edge case
- Source: src/commands/keymap.ts:84
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. With the mouse over the shortcut panel, hold Ctrl and turn the wheel up one notch
  3. Observe the text of `.status [data-status="zoom"]`
  4. With the mouse over the tab bar, hold Ctrl and turn the wheel up one notch
  5. Observe the text of `.status [data-status="zoom"]`
- Expected: "110%", then "120%".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-546 | A touchpad pinch gesture zooms the editor text in small steps instead of zooming the whole page
- Area: Zoom / touchpad
- Kind: manual-only
- Source: src/commands/keymap.ts:49-50, src/commands/keymap.ts:72-81
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on a laptop with a precision touchpad.
- Steps:
  1. Pinch outwards slowly on the touchpad over the editor
  2. Observe the text of `.status [data-status="zoom"]`
  3. Observe the browser page zoom indicator
- Expected: Editor zoom rises in 10% steps at a controllable rate; the page itself is not zoomed.
- Pass/Fail check: Zoom cell above 100%; no Chrome page-zoom indicator.
- Verified in running app: no
- Notes: -

### T-547 | On macOS, Cmd+= / Cmd+- / Cmd+0 control the editor zoom instead of the browser zoom
- Area: Zoom / macOS
- Kind: manual-only
- Source: src/commands/keymap.ts:34
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Chrome on macOS.
- Steps:
  1. Press Cmd+=
  2. Observe the text of `.status [data-status="zoom"]`
  3. Press Cmd+0
  4. Observe the text of `.status [data-status="zoom"]`
- Expected: "110%" then "100%"; browser page zoom unchanged.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-548 | The status bar shows line and column of the caret, counting inline math as one column
- Area: Status bar / position
- Kind: functional
- Source: src/editor/cursorInfo.ts:10-40
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":"cd"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Observe the text of `.status [data-status="position"]`
- Expected: "줄 1, 열 6".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-549 | The status bar column counts an emoji as one column
- Area: Status bar / position
- Kind: edge case
- Source: src/editor/cursorInfo.ts:10-21
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"x"}]},{"type":"paragraph","content":[{"type":"text","text":"😀가"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowDown
  2. Press End
  3. Observe the text of `.status [data-status="position"]`
- Expected: "줄 2, 열 3".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-550 | The status bar character count counts text characters plus one per math and updates as you type
- Area: Status bar / count
- Kind: functional
- Source: src/editor/cursorInfo.ts:43-50
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":"cd"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="chars"]`
  2. Press End
  3. Press the key e
  4. Observe the text of `.status [data-status="chars"]`
- Expected: Count per the code (e.g. "5자" if math counts as 1); then one more after typing e.
- Pass/Fail check: Second reading is first + 1.
- Verified in running app: yes - observed pass
- Notes: -

### T-551 | With Ctrl+A selecting everything the status bar position shows the end of the selection
- Area: Status bar / position
- Kind: edge case
- Source: src/editor/cursorInfo.ts:27-40
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"x"}]},{"type":"paragraph","content":[{"type":"text","text":"😀가"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Observe the text of `.status [data-status="position"]`
- Expected: "줄 2, 열 3".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-552 | View menu → 상태 표시줄 hides the status bar, the choice survives a reload, and choosing it again shows the bar
- Area: Status bar / visibility
- Kind: persistence
- Source: src/state/workspace.ts:539-542
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "보기"
  2. Left-click `.dd-item[data-command="view.statusBar"]`
  3. Observe whether `.status` exists
  4. Press F5
  5. Observe whether `.status` exists
  6. Left-click "보기"
  7. Left-click `.dd-item[data-command="view.statusBar"]`
  8. Observe whether `.status` exists
- Expected: Hidden, still hidden after reload, shown again.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-553 | The 상태 표시줄 menu item shows a check mark only while the status bar is visible
- Area: Status bar / visibility
- Kind: functional
- Source: src/commands/commands.ts:113-123
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "보기"
  2. Observe the `.dd-item[data-command="view.statusBar"]` markup for a check indicator
  3. Left-click it
  4. Left-click "보기"
  5. Observe the item again
- Expected: Some on/off indication that differs between the two states.
- Pass/Fail check: The two observations differ.
- Verified in running app: yes - observed FAIL: the 상태 표시줄 item has identical markup in both states (empty shortcut span, no check mark or aria-checked), so the menu does not show whether the bar is on
- Notes: If the item shows no state at all, record it as a usability gap rather than a failure.

### T-554 | Clicking any status bar cell does not take focus away from the editor
- Area: Status bar
- Kind: functional
- Source: src/shell/StatusBar.tsx:19-20
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Left-click `.status [data-status="chars"]`
  3. Press the key c
  4. Observe the editor text
- Expected: "abc".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-555 | Ctrl+/ opens the shortcut panel to the right of the editor without taking focus, and pressing it again closes the panel
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:61-64, src/commands/keymap.ts:42
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-556 | The open state of the shortcut panel is saved and restored after a reload
- Area: Shortcut panel
- Kind: persistence
- Source: src/state/workspace.ts:551-554
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Press F5
  3. Observe whether `.keys` exists
- Expected: Panel shown.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-557 | The keyboard icon in the menu bar toggles the shortcut panel
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/MenuBar.tsx:16-29
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `[data-command="view.shortcuts"]`
  2. Observe whether `.keys` exists
  3. Left-click it again
  4. Observe whether `.keys` exists
- Expected: Shown, then hidden.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-558 | The × in the shortcut panel header closes the panel
- Area: Shortcut panel
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:100-102
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click `.keys-close`
  3. Observe whether `.keys` exists
- Expected: Panel hidden.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-559 | The shortcut panel lists groups 모드, 파일·편집, 보기, 구조, 함수, 그리스 문자, 미적분·벡터해석, 물리 표기, 관계·연산 기호, 단위 in that order
- Area: Shortcut panel / content
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:40-54
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Observe `[...document.querySelectorAll(".keys h3")].map(h => h.textContent)`
  3. Observe `document.querySelectorAll(".keys-row").length`
- Expected: The ten groups in order; 121 rows.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-560 | The 모드 group lists 인라인 수식 Ctrl+M, 블록 수식 Ctrl+Shift+M, 수식에서 나가기 Esc and 블록 수식에서 줄 추가 Enter
- Area: Shortcut panel / content
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:40-46
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Observe the `.keys-row[data-group="모드"]` texts
- Expected: Four rows as stated.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-561 | The 파일·편집 group lists every file and edit menu command that has a shortcut plus 선택 영역을 LaTeX로 복사 Ctrl+C, and leaves out the math insert commands
- Area: Shortcut panel / content
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:21-38, src/shell/ShortcutPanel.tsx:47
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Observe the `.keys-row[data-group="파일·편집"]` texts
- Expected: 새 노트 Alt+N, 노트 열기 Ctrl+O, 이름 바꾸기 F2, 파일로 내보내기 Ctrl+S, 실행 취소 Ctrl+Z, 다시 실행 Ctrl+Y, 전체를 LaTeX로 복사 Ctrl+Shift+C, 선택 영역을 LaTeX로 복사 Ctrl+C (no 노트 삭제, no 인라인/블록 수식 넣기).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-562 | The 보기 group lists 단축키 일람 Ctrl+/, 확대 Ctrl++, 축소 Ctrl+-, 원래 크기 Ctrl+0 and 확대·축소 Ctrl+휠
- Area: Shortcut panel / content
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:48
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Observe the `.keys-row[data-group="보기"]` texts
- Expected: Five rows as stated (상태 표시줄 has no shortcut so it is absent).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-563 | Searching the shortcut panel is case-insensitive: SQRT finds the 제곱근 row
- Area: Shortcut panel / search
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:56-59, src/shell/ShortcutPanel.tsx:86-87
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys S, Q, R, T one at a time
  4. Observe the visible rows, `[...document.querySelectorAll(".keys-row")].map(r => r.textContent)`
- Expected: One row: 제곱근 sqrt.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-564 | Searching the shortcut panel matches Korean labels: 분수 finds the fraction row
- Area: Shortcut panel / search
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:56-59
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Type 분수 into the search box (paste it if no Korean IME)
  4. Observe the visible rows, `[...document.querySelectorAll(".keys-row")].map(r => r.textContent)`
- Expected: Row 분수 /.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-565 | Search text with leading and trailing spaces is trimmed before matching
- Area: Shortcut panel / search
- Kind: edge case
- Source: src/shell/ShortcutPanel.tsx:86
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys Space, s, q, r, t, Space one at a time
  4. Observe the visible rows, `[...document.querySelectorAll(".keys-row")].map(r => r.textContent)`
- Expected: Same rows as for "sqrt".
- Pass/Fail check: One row 제곱근 sqrt.
- Verified in running app: yes - observed pass
- Notes: -

### T-566 | A search with no match shows 찾는 단축키가 없습니다 and hides all group headings
- Area: Shortcut panel / search
- Kind: edge case
- Source: src/shell/ShortcutPanel.tsx:125-144
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys q, q, q, q one at a time
  4. Observe `.keys-empty` text and the number of `.keys h3`
- Expected: "찾는 단축키가 없습니다"; 0 headings.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-567 | Searching for a key combination text such as ctrl+shift finds the rows whose keys contain it
- Area: Shortcut panel / search
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:58
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys c, t, r, l, +, s, h, i, f, t one at a time
  4. Observe the visible rows, `[...document.querySelectorAll(".keys-row")].map(r => r.textContent)`
- Expected: Rows 블록 수식 Ctrl+Shift+M and 전체를 LaTeX로 복사 Ctrl+Shift+C.
- Pass/Fail check: Exactly those two rows.
- Verified in running app: yes - observed pass
- Notes: -

### T-568 | Esc in the search box first clears the query and a second Esc returns focus to the editor
- Area: Shortcut panel / search
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:116-122
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-569 | Esc in an empty search box returns focus to the math field the user came from
- Area: Shortcut panel / search
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx:68-76, src/shell/ShortcutPanel.tsx:112-115
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Press Ctrl+M
  3. Press the key x
  4. Left-click the search box `.keys input`
  5. Press Escape
  6. Press the key y
  7. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "xy".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-570 | Pressing Ctrl+/ while the search box has focus closes the panel and returns focus to the editor
- Area: Shortcut panel / search
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx:78-84
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press Ctrl+/
  4. Observe whether `.keys` exists
  5. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: Panel closed; editor focused.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-571 | The search query is cleared when the panel is closed and opened again
- Area: Shortcut panel / search
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:63, src/shell/ShortcutPanel.tsx:66
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press the keys s, q one at a time
  4. Press Ctrl+/
  5. Press Ctrl+/
  6. Observe the search box value and the number of `.keys-row`
- Expected: Empty value; 121 rows.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-572 | Ctrl+S in the search box neither exports the note nor opens the browser save-page dialog
- Area: Shortcut panel / search
- Kind: edge case
- Source: src/commands/keymap.ts:59-63
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Press Ctrl+/
  3. Left-click the search box `.keys input`
  4. Press Ctrl+S
  5. Observe whether a download started or a save dialog opened
- Expected: Nothing happens.
- Pass/Fail check: No download, no dialog.
- Verified in running app: yes - observed pass
- Notes: -

### T-573 | F2 in the search box does not start renaming the tab
- Area: Shortcut panel / search
- Kind: edge case
- Source: src/commands/keymap.ts:36
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press F2
  4. Observe whether `input.tab-rename` exists
- Expected: No rename box.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-574 | Ctrl+Shift+C in the search box copies nothing and does not open the browser element inspector
- Area: Shortcut panel / search
- Kind: edge case
- Source: src/commands/keymap.ts:59-63
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Press Ctrl+/
  3. Left-click the search box `.keys input`
  4. In the console run `navigator.clipboard.writeText("before")`
  5. Press Ctrl+Shift+C
  6. Wait 250 ms
  7. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard still "before"; no DevTools inspector toggled.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-575 | Alt+N in the search box creates a new note and moves focus to the editor
- Area: Shortcut panel / search
- Kind: interaction
- Source: src/commands/keymap.ts:17-24
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press Alt+N
  4. Observe the number of `.tabs .tab`
  5. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: 2 tabs; editor focused.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-576 | Ctrl+= in the search box zooms the editor and keeps focus in the search box
- Area: Shortcut panel / search
- Kind: interaction
- Source: src/commands/keymap.ts:17-24
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press Ctrl+=
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: "110%"; INPUT focused.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-577 | Ctrl+O in the search box opens the open-note dialog
- Area: Shortcut panel / search
- Kind: interaction
- Source: src/commands/keymap.ts:17-24
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press Ctrl+O
  4. Observe whether `.open-dialog` exists
- Expected: Dialog open.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-578 | Ctrl+Z in the search box undoes only search-box typing and does not change the note
- Area: Shortcut panel / search
- Kind: edge case
- Source: src/commands/keymap.ts:4-6
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys n, o, t, e one at a time
  2. Wait 700 ms
  3. Press Ctrl+/
  4. Left-click the search box `.keys input`
  5. Press the keys s, q one at a time
  6. Press Ctrl+Z
  7. Observe the search box value
  8. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Search box value changes (empty or "s"); note still "note".
- Pass/Fail check: Note text "note".
- Verified in running app: yes - observed pass
- Notes: -

### T-579 | Clicking a row in the shortcut panel while editing math keeps focus in the math
- Area: Shortcut panel
- Kind: interaction
- Source: src/shell/ShortcutPanel.tsx:90-95
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Press Ctrl+M
  3. Press the key x
  4. Left-click the first `.keys-row`
  5. Press the key y
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "xy".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-580 | Scrolling the shortcut panel keeps the title and search box pinned at the top
- Area: Shortcut panel / layout
- Kind: functional
- Source: src/shell/ShortcutPanel.tsx:96-124
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Viewport 1200x500.
- Steps:
  1. Press Ctrl+/
  2. Scroll the mouse wheel down five notches over `.keys`
  3. Observe `.keys-top` getBoundingClientRect().top relative to `.keys` top
- Expected: The header stays at the top edge of the panel.
- Pass/Fail check: Difference is 0 (±1).
- Verified in running app: yes - observed pass
- Notes: -

### T-581 | Clicking an empty area of the tab bar while the search box has focus leaves keyboard focus nowhere
- Area: Shortcut panel / focus
- Kind: suspected bug
- Source: src/shell/TabBar.tsx:73-127, src/shell/ShortcutPanel.tsx:112-115
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Left-click an empty area of `.tabs` to the right of the + button
  4. Observe `document.activeElement.tagName` and `document.activeElement.className`
  5. Press the key a
  6. Observe the editor text
- Expected: Focus should go back to the editor (or stay in the search box), so typing goes somewhere visible.
- Pass/Fail check: activeElement is the editor or the search box.
- Verified in running app: yes - observed FAIL: focus went to BODY and the typed "a" went nowhere
- Notes: -

### T-582 | The gear icon opens the settings popover with 테마 (시스템 따름, 어둡게, 밝게) and 백업 (모든 노트 내보내기…, 가져오기…) and 시스템 따름 checked by default
- Area: Settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:94-120, src/shell/SettingsPopover.tsx:10-14
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Observe `[...document.querySelectorAll(".settings .settings-title, .settings .settings-item")].map(e => e.textContent)`
  3. Observe which `.settings-item` has class `on` and aria-checked="true"
- Expected: Items as stated; 시스템 따름 checked.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-583 | Choosing 어둡게 switches to the dark theme immediately, keeps the popover open, and is saved in the session
- Area: Settings / theme
- Kind: functional
- Source: src/state/workspace.ts:556-560, src/state/workspace.ts:138-142
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-theme-choice="dark"]`
  3. Observe `document.documentElement.dataset.theme`
  4. Observe `getComputedStyle(document.body).backgroundColor`
  5. Observe whether `.settings` exists
  6. Observe `localStorage.getItem('simplelatex:session')` in the DevTools console
- Expected: "dark"; background rgb(39, 39, 39); popover still open; session theme "dark".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-584 | Choosing 밝게 sets the light theme with a white background
- Area: Settings / theme
- Kind: functional
- Source: src/state/workspace.ts:138-142, src/styles/theme.css:1-51
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-theme-choice="light"]`
  3. Observe `document.documentElement.dataset.theme`
  4. Observe `getComputedStyle(document.body).backgroundColor`
- Expected: "light"; rgb(255, 255, 255).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-585 | Choosing 시스템 따름 removes the theme attribute so the page follows the operating system colour scheme
- Area: Settings / theme
- Kind: functional
- Source: src/state/workspace.ts:140
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"dark","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]},"updatedAt":1700000000000}`. Reload; dark theme active. Emulate prefers-color-scheme: light in DevTools Rendering. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click `.settings-item[data-theme-choice="system"]`
  3. Observe `document.documentElement.dataset.theme`
  4. Observe `getComputedStyle(document.body).backgroundColor`
  5. In DevTools Rendering switch prefers-color-scheme to dark
  6. Observe the background colour again
- Expected: No attribute; white, then rgb(39, 39, 39).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-586 | Math fields switch to light-on-dark colours in the dark theme
- Area: Settings / theme
- Kind: functional
- Source: src/styles/theme.css:1-51, src/styles/app.css:72-86
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"dark","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x^2"}}]}]},"updatedAt":1700000000000}`. Reload; dark theme active. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `getComputedStyle(document.querySelector("math-field")).color`
  2. Look at the rendered x² on screen
- Expected: A light text colour; the formula is readable against the dark background.
- Pass/Fail check: Computed colour is light (each RGB channel > 150).
- Verified in running app: yes - observed pass (math-field color rgb(255, 255, 255))
- Notes: -

### T-587 | Esc closes the settings popover and the editor keeps focus
- Area: Settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:41-45, src/shell/SettingsPopover.tsx:57-58
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Press Escape
  3. Observe whether `.settings` exists
  4. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: Closed; editor focused.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-588 | Clicking the gear again closes the settings popover
- Area: Settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:48, src/state/workspace.ts:544-549
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Observe whether `.settings` exists
- Expected: Closed.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-589 | Clicking outside the settings popover closes it
- Area: Settings
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:46-50
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click in the editor area
  3. Observe whether `.settings` exists
- Expected: Closed.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-590 | Letters, Enter and Ctrl+Z typed while the settings popover is open do not reach the note
- Area: Settings / key blocking
- Kind: functional
- Source: src/shell/SettingsPopover.tsx:51-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-591 | Ctrl+O while the settings popover is open closes it and opens the open-note dialog
- Area: Settings / shortcuts
- Kind: interaction
- Source: src/shell/SettingsPopover.tsx:53-56, src/commands/commands.ts:133-137
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Press Ctrl+O
  3. Observe whether `.settings` and `.open-dialog` exist
- Expected: Settings closed; dialog open.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-592 | Opening the settings popover closes an open open-note dialog
- Area: Settings / shortcuts
- Kind: interaction
- Source: src/state/workspace.ts:544-549
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Observe whether `.settings` and `.open-dialog` exist
- Expected: Dialog closed; settings open.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-593 | Esc in the settings popover opened while editing math closes only the popover and keeps editing the math
- Area: Settings / math
- Kind: interaction
- Source: src/shell/SettingsPopover.tsx:57-58
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  4. Press Escape
  5. Press the key y
  6. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "xy".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-594 | Pressing a function key such as F5 while the settings popover is open is not blocked
- Area: Settings / key blocking
- Kind: edge case
- Source: src/shell/SettingsPopover.tsx:59-60
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Press F5
  4. Observe that the page reloads
- Expected: Page reloads; "ab" kept.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: Headless Chromium does not reload on a synthetic F5, so this was not observed; check in real Chrome.

### T-595 | Starting a Korean IME composition while the settings popover is open closes the popover
- Area: Settings / Korean IME
- Kind: manual-only
- Source: src/shell/SettingsPopover.tsx:65-69
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Switch the IME to Korean
  3. Press the physical key G
  4. Observe whether `.settings` exists
  5. Observe the editor text
- Expected: Popover closed; record whether the jamo lands in the note.
- Pass/Fail check: `.settings` absent.
- Verified in running app: no
- Notes: -

### T-596 | The 파일 menu lists 새 노트 Alt+N, 노트 열기 Ctrl+O, 이름 바꾸기 F2, 파일로 내보내기 Ctrl+S and 노트 삭제 with separators
- Area: Menus
- Kind: functional
- Source: src/commands/commands.ts:113-123, src/shell/MenuBar.tsx:62-93
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Observe `[...document.querySelectorAll(".dd > *")].map(e => e.className === "dd-sep" ? "---" : e.textContent)`
- Expected: ["새 노트Alt+N","노트 열기Ctrl+O","이름 바꾸기F2","---","파일로 내보내기Ctrl+S","---","노트 삭제"].
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-597 | The 편집 menu lists 실행 취소, 다시 실행, 인라인 수식 넣기, 블록 수식 넣기 and 전체를 LaTeX로 복사 with their shortcuts
- Area: Menus
- Kind: functional
- Source: src/commands/commands.ts:113-123
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "편집"
  2. Observe `[...document.querySelectorAll(".dd > *")].map(e => e.className === "dd-sep" ? "---" : e.textContent)`
- Expected: 실행 취소 Ctrl+Z, 다시 실행 Ctrl+Y, ---, 인라인 수식 넣기 Ctrl+M, 블록 수식 넣기 Ctrl+Shift+M, ---, 전체를 LaTeX로 복사 Ctrl+Shift+C.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-598 | The 보기 menu lists 단축키 일람, 확대, 축소, 원래 크기 and 상태 표시줄
- Area: Menus
- Kind: functional
- Source: src/commands/commands.ts:113-123
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "보기"
  2. Observe `[...document.querySelectorAll(".dd > *")].map(e => e.className === "dd-sep" ? "---" : e.textContent)`
- Expected: 단축키 일람 Ctrl+/, ---, 확대 Ctrl++, 축소 Ctrl+-, 원래 크기 Ctrl+0, ---, 상태 표시줄.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-599 | Clicking an open menu label again closes its dropdown
- Area: Menus
- Kind: functional
- Source: src/shell/MenuBar.tsx:67
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click "파일" again
  3. Observe whether `.dd` exists
- Expected: Closed.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-600 | With one menu open, clicking another menu label switches to that menu
- Area: Menus
- Kind: functional
- Source: src/shell/MenuBar.tsx:67
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click the menu label "보기"
  3. Observe the `.menu.open` text
- Expected: Only 보기 is open.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-601 | Merely hovering another menu label while a menu is open does not switch menus
- Area: Menus
- Kind: edge case
- Source: src/shell/MenuBar.tsx:62-69
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Move the mouse over the menu label "편집" without clicking
  3. Observe which `.menu` has class `open`
- Expected: 파일 stays open (no hover switching in the code). Record whether this feels natural.
- Pass/Fail check: `.menu.open` text starts with "파일".
- Verified in running app: yes - observed pass
- Notes: -

### T-602 | Esc closes an open menu and the editor keeps focus
- Area: Menus
- Kind: functional
- Source: src/shell/MenuBar.tsx:41-45
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Left-click the menu label "파일"
  3. Press Escape
  4. Observe whether `.dd` exists
  5. Press the key b
  6. Observe the editor text
- Expected: Closed; text "ab".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-603 | Esc with a menu open while editing math closes only the menu and keeps the math open
- Area: Menus / math
- Kind: interaction
- Source: src/shell/MenuBar.tsx:43
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Left-click the menu label "편집"
  4. Press Escape
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Observe the text of `.status [data-status="mode"]`
- Expected: MATH-FIELD "x"; 수식 모드.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-604 | Clicking outside an open menu closes it
- Area: Menus
- Kind: functional
- Source: src/shell/MenuBar.tsx:38-40
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click in the editor area
  3. Observe whether `.dd` exists
- Expected: Closed.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-605 | Typing while a menu is open goes into the editor (menus do not block keys)
- Area: Menus
- Kind: edge case
- Source: src/shell/MenuBar.tsx:41-45
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Press the keys a, b one at a time
  3. Observe the editor text and whether `.dd` exists
- Expected: Per the code, "ab" reaches the editor and the menu stays open. Record whether this is acceptable.
- Pass/Fail check: Editor text "ab".
- Verified in running app: yes - observed pass ("ab" reached the editor and the dropdown stayed open)
- Notes: -

### T-606 | Edit menu → 인라인 수식 넣기 inserts an inline math and focuses it
- Area: Menus / math
- Kind: functional
- Source: src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "편집"
  2. Left-click `.dd-item[data-command="edit.inlineMath"]`
  3. Press the key x
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: MATH-FIELD "x".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-607 | Edit menu → 블록 수식 넣기 inserts a block math and focuses it
- Area: Menus / math
- Kind: functional
- Source: src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "편집"
  2. Left-click `.dd-item[data-command="edit.blockMath"]`
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: A mathBlock "x".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-608 | Edit menu → 실행 취소 and 다시 실행 undo and redo text edits
- Area: Menus / history
- Kind: functional
- Source: src/commands/commands.ts:45-52
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Wait 700 ms
  3. Left-click the menu label "편집"
  4. Left-click `.dd-item[data-command="edit.undo"]`
  5. Observe the editor text
  6. Left-click "편집"
  7. Left-click `.dd-item[data-command="edit.redo"]`
  8. Observe the editor text
- Expected: Empty, then "ab".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-609 | The inline math icon in the menu bar inserts an inline math at the caret
- Area: Menus / icons
- Kind: functional
- Source: src/shell/MenuBar.tsx:95-99
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Left-click `[data-command="edit.inlineMath"]` (icon in the centre)
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph "a" + mathInline "x".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-610 | Clicking the inline math icon while already editing an inline math exits it instead of nesting
- Area: Menus / icons
- Kind: edge case
- Source: src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Left-click `[data-command="edit.inlineMath"]`
  4. Observe the text of `.status [data-status="mode"]`
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Per observed behaviour the math is committed and the mode returns to 문장 모드 (one mathInline "x").
- Pass/Fail check: Exactly one mathInline.
- Verified in running app: yes - observed pass
- Notes: -

### T-611 | The block math icon in the menu bar inserts a block math
- Area: Menus / icons
- Kind: functional
- Source: src/shell/MenuBar.tsx:95-99
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `[data-command="edit.blockMath"]`
  2. Press the key y
  3. Press Escape
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: mathBlock "y".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-612 | The menu bar icons have tooltips naming the command and its shortcut
- Area: Menus / icons
- Kind: functional
- Source: src/commands/commands.ts:140-142, src/shell/MenuBar.tsx:16-29
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe `[...document.querySelectorAll(".bar .icon")].map(i => i.title)`
- Expected: ["인라인 수식 넣기 (Ctrl+M)","블록 수식 넣기 (Ctrl+Shift+M)","전체를 LaTeX로 복사 (Ctrl+Shift+C)","단축키 일람 (Ctrl+/)","설정"].
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-613 | Clicking an empty spot of the menu bar does not take focus from the editor
- Area: Menus
- Kind: functional
- Source: src/shell/MenuBar.tsx:60-61
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the key a
  2. Left-click an empty area of `.bar` between the menus and the centre icons
  3. Press the key b
  4. Observe the editor text
- Expected: "ab".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-614 | Enter splits the paragraph at the caret
- Area: Text editing
- Kind: functional
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abcd"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowRight
  2. Press ArrowRight
  3. Press Enter
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Two paragraphs "ab" and "cd".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-615 | Shift+Enter does not insert a line break inside a paragraph
- Area: Text editing
- Kind: edge case
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Shift+Enter
  3. Press the key c
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Per observed behaviour no hardBreak is created (the app has no line-break node).
- Pass/Fail check: No hardBreak in JSON.
- Verified in running app: yes - observed pass
- Notes: -

### T-616 | Ctrl+B, Ctrl+I and Ctrl+U do not apply any formatting
- Area: Text editing
- Kind: edge case
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+B
  3. Press Ctrl+I
  4. Press Ctrl+U
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: No marks on the text.
- Pass/Fail check: JSON has no "marks".
- Verified in running app: yes - observed pass
- Notes: -

### T-617 | Esc in plain text (outside math) does nothing
- Area: Text editing
- Kind: edge case
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Escape
  3. Press the key c
  4. Observe the editor text
- Expected: "abc".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-618 | The Tab key in the text keeps focus in the editor instead of moving it to another element
- Area: Text editing / focus
- Kind: suspected bug
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Tab
  3. Observe `document.activeElement.tagName` and `document.activeElement.className`
  4. Press the key c
  5. Observe the editor text
- Expected: For a Notepad-like editor, Tab should insert a tab/spaces or at least keep focus in the editor.
- Pass/Fail check: activeElement is the ProseMirror editor.
- Verified in running app: yes - observed FAIL: focus left the editor (activeElement BODY in headless; in Chrome it may land on the next focusable element) and the typed "c" was lost
- Notes: -

### T-619 | Pressing Home right after leaving an inline math with Esc moves the caret to the start of the line
- Area: Text editing / caret after math
- Kind: suspected bug
- Source: src/editor/nodes/mathNodeView.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Ctrl+M
  3. Press the key x
  4. Press Escape
  5. Press Home
  6. Observe the text of `.status [data-status="position"]`
- Expected: "줄 1, 열 1".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed FAIL: the first Home was ignored (position stayed at 줄 1, 열 4); a second Home or a mouse click first made it work
- Notes: -

### T-620 | Pressing Ctrl+Home right after leaving an inline math with Esc moves the caret to the start of the document
- Area: Text editing / caret after math
- Kind: suspected bug
- Source: src/editor/nodes/mathNodeView.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"top"}]},{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowDown
  2. Press End
  3. Press Ctrl+M
  4. Press the key x
  5. Press Escape
  6. Press Ctrl+Home
  7. Observe the text of `.status [data-status="position"]`
- Expected: "줄 1, 열 1".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed FAIL: the first Ctrl+Home was ignored, the same as Home
- Notes: -

### T-621 | Pressing End right after leaving an inline math placed mid-line moves the caret to the end of the line
- Area: Text editing / caret after math
- Kind: edge case
- Source: src/editor/nodes/mathNodeView.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"abcd"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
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
- Verified in running app: yes - observed pass
- Notes: -

### T-622 | Ctrl+A then typing replaces all content including math
- Area: Text editing
- Kind: functional
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a "},{"type":"mathInline","attrs":{"latex":"x^2"}}]},{"type":"mathBlock","attrs":{"latex":"y"}}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press the key z
  3. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: A single paragraph "z".
- Pass/Fail check: No math nodes in JSON.
- Verified in running app: yes - observed pass
- Notes: -

### T-623 | Ctrl+Shift+M after Ctrl+A inserts block math after the last paragraph
- Area: Text editing / block math
- Kind: edge case
- Source: src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]},{"type":"paragraph","content":[{"type":"text","text":"b"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+Shift+M
  3. Press the key y
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraphs a, b, then mathBlock y (content kept).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-624 | Korean text typed with a real IME in the editor is inserted correctly and Enter during composition does not split the syllable
- Area: Text editing / Korean IME
- Kind: manual-only
- Source: src/editor/noteSwitch.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME.
- Steps:
  1. Switch the IME to Korean
  2. Type 안녕 (physical keys D, K, S, S, U, D)
  3. Press Enter
  4. Type 하세요
  5. Observe the editor text
- Expected: Two paragraphs "안녕" and "하세요", no stray jamo.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-625 | One Ctrl+Z after typing a Korean word with a real IME undoes the whole word, not single jamo
- Area: Text editing / Korean IME
- Kind: manual-only
- Source: src/editor/noteSwitch.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME.
- Steps:
  1. Switch the IME to Korean
  2. Type 한글 and wait 1 s
  3. Press Ctrl+Z
  4. Observe the editor text
- Expected: Empty.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-626 | In real Chrome Ctrl+S downloads the note as .md and does not open Chrome's Save page as dialog
- Area: Keyboard shortcuts / browser defaults
- Kind: manual-only
- Source: src/commands/keymap.ts:40, src/commands/keymap.ts:64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"hello","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press Ctrl+S
  2. Observe the Chrome download bubble and whether a Save page dialog opened
- Expected: hello.md is downloaded; no Save page dialog.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-627 | In real Chrome Ctrl+O opens the app's open-note dialog and not Chrome's file open dialog
- Area: Keyboard shortcuts / browser defaults
- Kind: manual-only
- Source: src/commands/keymap.ts:39, src/commands/keymap.ts:64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press Ctrl+O
  2. Observe what opened
- Expected: Only `.open-dialog` appears.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-628 | In real Chrome Ctrl+= and Ctrl+- change the editor zoom and leave Chrome's page zoom at 100%
- Area: Keyboard shortcuts / browser defaults
- Kind: manual-only
- Source: src/commands/keymap.ts:43-45
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with page zoom at 100%.
- Steps:
  1. Press Ctrl+=
  2. Press Ctrl+=
  3. Observe the zoom cell and the Chrome address bar zoom (magnifier) icon
  4. Press Ctrl+0
- Expected: Zoom cell 120%; no magnifier icon in the address bar.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-629 | In real Chrome Ctrl+Shift+C copies the note and does not open the DevTools element picker
- Area: Keyboard shortcuts / browser defaults
- Kind: manual-only
- Source: src/commands/keymap.ts:41, src/commands/keymap.ts:64
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with DevTools closed.
- Steps:
  1. Press Ctrl+Shift+C
  2. Observe whether DevTools opened
  3. Paste into a plain-text editor
- Expected: DevTools stays closed; "hello" pasted.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-630 | In real Chrome Ctrl+/ toggles the shortcut panel and is not intercepted by the browser
- Area: Keyboard shortcuts / browser defaults
- Kind: manual-only
- Source: src/commands/keymap.ts:42
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press Ctrl+/
  2. Observe whether `.keys` is shown
- Expected: Panel shown.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-631 | In real Chrome Alt+N creates a note and does not open the Chrome menu or any browser shortcut
- Area: Keyboard shortcuts / browser defaults
- Kind: manual-only
- Source: src/commands/keymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows.
- Steps:
  1. Press Alt+N
  2. Observe the tab count and whether any Chrome menu opened
- Expected: Two tabs; no browser UI.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-632 | In real Chrome F2 renames the active tab
- Area: Keyboard shortcuts / browser defaults
- Kind: manual-only
- Source: src/commands/keymap.ts:36
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press F2
  2. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: Rename box focused.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-633 | Ctrl+O, Ctrl+S and Ctrl+Shift+C work while the Korean IME is in Korean mode (physical key fallback)
- Area: Keyboard shortcuts / Korean IME
- Kind: manual-only
- Source: src/editor/keys.ts:7-13
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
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
- Verified in running app: no
- Notes: -

### T-634 | Alt+N creates a new note while the Korean IME is in Korean mode
- Area: Keyboard shortcuts / Korean IME
- Kind: manual-only
- Source: src/editor/keys.ts:7-13, src/commands/keymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Alt+N
  2. Observe the number of `.tabs .tab`
  3. Observe the editor text
- Expected: 2 tabs; no jamo (ㅜ) inserted.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-635 | Ctrl+Shift+M inserts block math while the Korean IME is in Korean mode
- Area: Keyboard shortcuts / Korean IME
- Kind: manual-only
- Source: src/editor/nodes/mathKeymap.ts, src/editor/keys.ts:7-13
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Ctrl+Shift+M
  2. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  3. Observe the status bar mode
- Expected: A block math field has focus; status 수식 모드 (and the 영문으로 전환하세요 notice if a composition starts on typing).
- Pass/Fail check: activeElement MATH-FIELD.
- Verified in running app: no
- Notes: -

### T-636 | Pressing Esc while composing Korean in the shortcut search box finishes the composition without clearing the query
- Area: Shortcut panel / Korean IME
- Kind: manual-only
- Source: src/shell/ShortcutPanel.tsx:116-122
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Type the physical keys Q, J, S (composing 분)
  4. Press Escape
  5. Observe the search box value
- Expected: The composed text (e.g. "분") remains; the query is not cleared by that Esc.
- Pass/Fail check: Value non-empty.
- Verified in running app: no
- Notes: -

### T-637 | Typing a Korean query with the real IME in the shortcut search box filters the rows live
- Area: Shortcut panel / Korean IME
- Kind: manual-only
- Source: src/shell/ShortcutPanel.tsx:104-111, src/shell/ShortcutPanel.tsx:56-59
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Type 분수 with the IME
  4. Observe the visible `.keys-row` rows
- Expected: Row 분수 / is shown.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-638 | Committing a Korean rename with the IME and Enter stores the Korean title without a trailing jamo
- Area: Rename / Korean IME
- Kind: manual-only
- Source: src/shell/TabBar.tsx:51-60, src/state/workspace.ts:510-528
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome on Windows with the Microsoft Korean IME switched to Korean (한) mode.
- Steps:
  1. Press F2
  2. Type 수학 with the IME
  3. Press Enter
  4. Press Enter
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  6. Observe `localStorage.getItem('simplelatex:note:n2')` in the DevTools console
- Expected: Title "수학".
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-639 | Shortcuts still work with Caps Lock on (Ctrl+O, Alt+N)
- Area: Keyboard shortcuts / Caps Lock
- Kind: edge case
- Source: src/editor/keys.ts:8
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Caps Lock on.
- Steps:
  1. Press Ctrl+O
  2. Observe whether `.open-dialog` exists
  3. Press Escape
  4. Press Alt+N
  5. Observe the number of tabs
- Expected: Dialog opens; 3 tabs.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-640 | With an AZERTY layout Ctrl plus the key labelled O opens the dialog (letters follow the layout, not the physical position)
- Area: Keyboard shortcuts / layouts
- Kind: manual-only
- Source: src/editor/keys.ts:1-8
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with the OS keyboard layout set to French AZERTY.
- Steps:
  1. Press Ctrl together with the key that types "o"
  2. Observe whether `.open-dialog` exists
- Expected: Dialog opens.
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-641 | Ctrl+Alt+O (AltGr combinations) does not open the open-note dialog
- Area: Keyboard shortcuts
- Kind: edge case
- Source: src/commands/keymap.ts:37
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Alt+O
  2. Observe whether `.open-dialog` exists
- Expected: No dialog.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-642 | Ctrl+Shift+O does not open the open-note dialog
- Area: Keyboard shortcuts
- Kind: edge case
- Source: src/commands/keymap.ts:39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+O
  2. Observe whether `.open-dialog` exists
- Expected: No dialog.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-643 | Ctrl+Shift+S does not export the note
- Area: Keyboard shortcuts
- Kind: edge case
- Source: src/commands/keymap.ts:40
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+S
  2. Observe whether a download started
- Expected: No download from the app.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-644 | Closing the browser tab right after typing and reopening the app keeps the typed text
- Area: Autosave / close
- Kind: manual-only
- Source: src/state/workspace.ts:318-322
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
- Steps:
  1. Press the keys b, y, e one at a time
  2. Within 200 ms press Ctrl+W to close the browser tab
  3. Open the app URL again in a new tab
  4. Observe the editor text
- Expected: "bye".
- Pass/Fail check: As stated.
- Verified in running app: no
- Notes: -

### T-645 | Restarting Chrome restores tabs, active tab, zoom, theme and panel state exactly as left
- Area: Session restore
- Kind: manual-only
- Source: src/state/workspace.ts:151-177
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome.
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
- Verified in running app: no
- Notes: -

### T-646 | Changing the operating system between light and dark mode while the app is open with 시스템 따름 switches the app theme live
- Area: Settings / theme
- Kind: manual-only
- Source: src/styles/theme.css:1-51
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome; OS appearance currently light.
- Steps:
  1. Switch the OS appearance to dark
  2. Look at the app without reloading
- Expected: The app turns dark immediately.
- Pass/Fail check: Body background dark.
- Verified in running app: no
- Notes: -

### T-647 | Clipboard permission denied by the browser makes Ctrl+Shift+C show 복사하지 못했습니다
- Area: Copy / permissions
- Kind: manual-only
- Source: src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with clipboard permission for the site set to Block (Site settings).
- Steps:
  1. Press Ctrl+Shift+C
  2. Observe the status bar notice
- Expected: Notice "복사하지 못했습니다" (or the copy succeeds because writeText does not need the permission in a focused page; record which).
- Pass/Fail check: Notice shown or clipboard holds "hello".
- Verified in running app: no
- Notes: -

### T-648 | Filling localStorage close to its quota with real data makes autosave show 저장 실패
- Area: Save failure / quota
- Kind: robustness
- Source: src/state/storage.ts:18-25
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. In the console fill storage completely with shrinking chunks: `let n = 0; for (const size of [100000, 10000, 1000, 100, 10, 1]) { try { for (;;) localStorage.setItem("fill" + n++, "x".repeat(size)); } catch (e) {} }`
  2. Press the keys a, b, c one at a time
  3. Wait 700 ms
  4. Observe the text of `.status [data-status="save"]`
  5. In the console remove the fill keys: `Object.keys(localStorage).filter(k => k.startsWith("fill")).forEach(k => localStorage.removeItem(k))`
  6. Press the key d
  7. Wait 700 ms
  8. Observe the text of `.status [data-status="save"]`
- Expected: "저장 실패", then "자동 저장됨".
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-649 | Middle-clicking a tab does not close it
- Area: Tabs / mouse
- Kind: edge case
- Source: src/shell/TabBar.tsx:73-127
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Middle-click `.tab[data-note-id="n1"]`
  2. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Three tabs remain (no middle-click handler).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: On Linux a middle click may paste the primary selection into the editor at the caret; in one headless run the text 제목 없음 left in the primary selection was pasted into the note. Not an app bug, but worth knowing when testing.

### T-650 | Dragging a tab with the mouse does not reorder tabs or break the tab bar
- Area: Tabs / mouse
- Kind: edge case
- Source: src/shell/TabBar.tsx:73-127
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the left mouse button on `.tab[data-note-id="n1"]`
  2. Move the mouse 200 px to the right over `.tab[data-note-id="n3"]`
  3. Release the button
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Order unchanged.
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-651 | Right-clicking a tab shows only the browser context menu and changes nothing in the app
- Area: Tabs / mouse
- Kind: edge case
- Source: src/shell/TabBar.tsx:73-127
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Right-click `.tab[data-note-id="n1"]`
  2. Press Escape
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs unchanged ("second" still active).
- Pass/Fail check: As stated.
- Verified in running app: yes - observed pass
- Notes: -

### T-652 | At a narrow window width (600 px) with the shortcut panel open the editor remains usable and nothing overlaps the text
- Area: Layout
- Kind: manual-only
- Source: src/styles/app.css
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome window resized to 600x700.
- Steps:
  1. Press Ctrl+/
  2. Press the keys l, o, n, g, Space, l, i, n, e, Space, o, f, Space, t, e, x, t, Space, t, h, a, t, Space, w, r, a, p, s one at a time
  3. Look at the editor, panel, tab bar and status bar
- Expected: Editor text wraps inside its area; the panel does not cover the text; status bar fully visible.
- Pass/Fail check: Visual check.
- Verified in running app: no
- Notes: -

### T-653 | Very long notes (5,000 paragraphs) still type without visible lag and autosave completes
- Area: Performance
- Kind: robustness
- Source: src/state/workspace.ts:251-261
- Preconditions: Open the app URL (http://localhost:5173/ by default; this review ran it at http://localhost:5183/). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"para 0"}]},{"type":"paragraph","content":[{"type":"text","text":"para 1"}]},{"type":"paragraph","content":[{"type":"text","text":"para 2"}]}]},"updatedAt":1700000000000}`. Then in the console run `window.__simplelatex.editor.commands.setContent({type:"doc",content:Array.from({length:5000},(_, i)=>({type:"paragraph",content:[{type:"text",text:"paragraph "+i+" with some text"}]}))})`. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+End
  2. Press the keys a, b, c, d, e, f, g, h, i, j one at a time
  3. Wait 1000 ms
  4. Observe the status bar save cell
  5. Observe whether typing felt delayed
- Expected: 자동 저장됨; typing responsive (each key appears immediately).
- Pass/Fail check: Save cell "자동 저장됨".
- Verified in running app: no
- Notes: -

