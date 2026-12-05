# Verifier items V-0401 to V-0500

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0401 | Typing after a manual rename does not change the title any more
- Conventions: set 2
- Manual-only: no
- Area: Notes / auto title
- Source: src/state/workspace.ts:279-291, src/state/workspace.ts:519-525
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Type `My Name`.
  4. Press Enter.
  5. Type `more`.
  6. Wait 600 ms.
  7. Observe the `.tab` elements in order (titles, and which has class `on`).
  8. Read the stored note JSON.
- Expected: Title stays `My Name`; stored `titleEdited` is true.
- Pass/Fail check: Tab title and stored flag as stated.

### V-0402 | Typing ker in an inline math field converts it to \ker
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:28, src/editor/mathlive/shortcutCatalog.ts:56, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys k, e, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\ker`.
- Pass/Fail check: `document.activeElement.value` equals `\ker` exactly (read before the final Escape).

### V-0403 | The MathLive virtual keyboard toggle and menu toggle are not visible in the math field
- Conventions: set 1
- Manual-only: no
- Area: math styling / MathLive options
- Source: src/styles/app.css:87-88, src/editor/mathlive/setup.ts:17-22
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key x.
  3. Observe the computed `display` of `math-field` shadow parts `virtual-keyboard-toggle` and `menu-toggle` (`mf.shadowRoot.querySelector('[part=virtual-keyboard-toggle]')`).
  4. Right-click inside the math field.
- Expected: both parts `display: none`; no MathLive context menu appears on right-click (menuItems is empty).
- Pass/Fail check: computed display `none`; no `.ui-menu` / menu popup element added to the document after the right-click.

### V-0404 | ArrowDown inside an inline math exits to the text after the math
- Conventions: set 1
- Manual-only: no
- Area: inline math navigation
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key y.
  4. Press ArrowDown.
  5. Press the key Z.
  6. Observe the editor JSON.
- Expected: text `ab`, math `y`, then text `Z`.
- Pass/Fail check: JSON order.

### V-0405 | 보기 → 확대, 축소 and 원래 크기 in the menu change the zoom
- Conventions: set 1
- Manual-only: no
- Area: View menu
- Source: src/commands/commands.ts:94-96,121
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.bar .menu` with text `보기`.
  2. Left-click `.dd-item[data-command="view.zoomIn"]`.
  3. Observe the `zoom` cell.
  4. Left-click `.bar .menu` with text `보기`.
  5. Left-click `.dd-item[data-command="view.zoomOut"]`.
  6. Left-click `.bar .menu` with text `보기`.
  7. Left-click `.dd-item[data-command="view.zoomOut"]`.
  8. Observe the `zoom` cell.
  9. Left-click `.bar .menu` with text `보기`.
  10. Left-click `.dd-item[data-command="view.zoomReset"]`.
  11. Observe the `zoom` cell.
- Expected: `110%`, `90%`, `100%`.
- Pass/Fail check: as stated.

### V-0406 | The keyboard icon in the menu bar toggles the shortcut panel
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/MenuBar.tsx:16-29
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click `[data-command="view.shortcuts"]`
  2. Observe whether `.keys` exists
  3. Left-click it again
  4. Observe whether `.keys` exists
- Expected: Shown, then hidden.
- Pass/Fail check: As stated.

### V-0407 | Ctrl+C in the text on a selection containing an unknown command shows the unknown-command warning
- Conventions: set 2
- Manual-only: no
- Area: Copy selection / validation
- Source: src/editor/serialize/clipboard.ts:34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, f, o, o one at a time.
  3. Press Enter.
  4. Press Escape.
  5. Press Ctrl+A.
  6. Press Ctrl+C (automation: synthetic copy event at `.ProseMirror`).
  7. Observe the clipboard and `[data-status="mode"]`.
- Expected: Clipboard `$\foo$`; notice `문장 모드 · 수식 1개에 알 수 없는 명령이 있습니다`.
- Pass/Fail check: both match.

### V-0408 | Open tabs, their order and the selected tab are restored after a reload
- Conventions: set 1
- Manual-only: no
- Area: session restore
- Source: src/state/workspace.ts:158-173
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Press Alt+N.
  5. Press the key C.
  6. Left-click the second `.tab`.
  7. Wait 600 ms.
  8. Reload the page.
  9. Observe the tabs.
- Expected: `A`, `*B`, `C`.
- Pass/Fail check: exact.

### V-0409 | Copying two adjacent inline formulas puts a space between them so they do not form $$
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/toLatex.ts:41-45, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"a"}},{"type":"mathInline","attrs":{"latex":"b"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$a$ $b$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$a$ $b$` (byte for byte).

### V-0410 | Copy all turns f\doubleprime into f^{\prime\prime}
- Conventions: set 2
- Manual-only: no
- Area: Copy normalisation / primes
- Source: src/editor/serialize/normalize.ts:210-217
- Preconditions: Browser at http://localhost:5173/; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()`.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"f\\doubleprime"}}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard.
- Expected: `$f^{\prime\prime}$`.
- Pass/Fail check: clipboard equals that string.

### V-0411 | Typing str in math keeps the letters s, t, r because tr is not converted after a letter
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:5-6, src/editor/mathlive/shortcuts.ts:25, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, t, r one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `str`.
- Pass/Fail check: `document.activeElement.value` equals `str` exactly (read before the final Escape).

### V-0412 | A trailing \\ line break inside inline math is removed from the copied output
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:239-250
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `a\\` (a, backslash, backslash), and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$a$`.
- Pass/Fail check: exact string.

### V-0413 | Copy all while a \command is still being typed in math includes that command in the copied text
- Conventions: set 1
- Manual-only: no
- Area: copy all with latex mode
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts:298-316
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, + one at a time.
  3. Press the keys \, b, e, t, a one at a time.
  4. Press Ctrl+Shift+C.
  5. Observe the clipboard text.
- Expected: clipboard `$a+\beta$`, the same as what is on screen.
- Pass/Fail check: PASS if the clipboard is `$a+\beta$`; FAIL if the `\beta` is missing (for example `$a+$`).

### V-0414 | Typing zeta inside math produces \zeta
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:68
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys z, e, t, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\zeta`.
- Pass/Fail check: field value exactly `\zeta`.

### V-0415 | Ctrl+M in an empty note inserts an empty inline math field, moves keyboard focus into it and switches the status bar mode to 수식 모드
- Conventions: set 3
- Manual-only: no
- Area: Inline math / insertion
- Source: src/editor/nodes/mathKeymap.ts:27-39, src/editor/nodes/mathKeymap.ts:146-151, src/editor/nodes/mathNodeView.ts:239, src/editor/nodes/mathNodeView.ts:280-284, src/shell/StatusBar.tsx:27-30
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  3. Observe the text of `.status [data-status="mode"]` and its class attribute
  4. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: A `<math-field>` inside `span.math-inline` has focus; the mode cell reads "수식 모드" and has class `mode-math`; the document is one paragraph containing one mathInline node with latex "".
- Pass/Fail check: `document.activeElement.tagName === "MATH-FIELD"`; `.status [data-status="mode"]` text is exactly "수식 모드" and its classList contains `mode-math`; document JSON = `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":""}}]}]}`.

### V-0416 | Copying converts MathLive's \differentialD to the standard \mathrm{d}
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / normalisation
- Source: src/editor/serialize/normalize.ts:6-14, src/commands/exportCommands.ts:22-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":"\\differentialD x"}}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+C
  2. Wait 250 ms
  3. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
  4. Observe the text of `.status [data-status="mode"]`
- Expected: The clipboard holds exactly `$\mathrm{d} x$`; the mode cell shows "문장 모드 · 전체를 LaTeX로 복사했습니다".
- Pass/Fail check: Clipboard text === `$\mathrm{d} x$` (byte for byte).

### V-0417 | Enter in single-line block math converts it to an aligned environment with a new empty line and the caret in its right cell
- Conventions: set 2
- Manual-only: no
- Area: Block math / multi-line
- Source: src/editor/nodes/mathNodeView.ts:356-364, src/editor/mathlive/align.ts:179-204
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Wait 100 ms.
  5. Observe the math value and the document JSON.
- Expected: Value and document latex `\begin{aligned}a&=b\\&\end{aligned}` (split at the first `=`).
- Pass/Fail check: block latex equals that string.

### V-0418 | A stored note that contains only block math opens with an empty paragraph after it
- Conventions: set 1
- Manual-only: no
- Area: note loading
- Source: src/editor/noteSwitch.ts:91-96 (trailing paragraph)
- Preconditions: Note `n1` with doc `[mathBlock 'a=b']`; session opens it; reloaded.
- Steps:
  1. Observe the editor JSON.
  2. Press the key x.
  3. Observe the editor JSON.
- Expected: `[mathBlock, paragraph]`; the x goes into the paragraph after the block.
- Pass/Fail check: as stated.

### V-0419 | Letters keep going inside an accent so dot theta gives \dot{\theta}
- Conventions: set 2
- Manual-only: no
- Area: Accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:7-8,42
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, o, t, t, h, e, t, a one at a time.
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\dot{\theta}`.
- Pass/Fail check: value equals `\dot{\theta}`.

### V-0420 | Edit menu → 실행 취소 and 다시 실행 undo and redo text edits
- Conventions: set 3
- Manual-only: no
- Area: Menus / history
- Source: src/commands/commands.ts:45-52
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0421 | Importing a backup with an unsupported version number shows 백업 파일을 읽지 못했습니다
- Conventions: set 1
- Manual-only: no
- Area: backup import errors
- Source: src/state/backup.ts:40-41
- Preconditions: Fresh start; a file containing `{"app":"simplelatex","version":2,"notes":[]}`.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose the file.
  4. Observe the notice.
- Expected: `백업 파일을 읽지 못했습니다`.
- Pass/Fail check: as stated.

### V-0422 | In inline math, typing del produces \partial
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:108
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, l one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\partial`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\partial` exactly.

### V-0423 | Copy all leaves block math that is not a single aligned environment unchanged
- Conventions: set 2
- Manual-only: no
- Area: Copy all / aligned block math
- Source: src/editor/serialize/aligned.ts:155-266, src/editor/serialize/normalize.ts
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"t"}]},{"type":"mathBlock","attrs":{"latex":"x\\\\y"}}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Read the clipboard text (`await navigator.clipboard.readText()`).
- Expected: The clipboard text is `t`, a blank line, then `$$x\\y$$`.
- Pass/Fail check: clipboard equals `t\n\n$$x\\y$$` where \n is a line feed.

### V-0424 | Clicking the status bar does not take focus away from the editor
- Conventions: set 2
- Manual-only: no
- Area: View / status bar
- Source: src/shell/StatusBar.tsx:12-20
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `a`.
  2. Click `[data-status="chars"]`.
  3. Type `b`.
  4. Observe the document JSON.
- Expected: Text `ab`; focus `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0425 | Typing arcsec inside math produces \operatorname{arcsec}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, c, s, e, c one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{arcsec}`.
- Pass/Fail check: field value exactly `\operatorname{arcsec}`.

### V-0426 | Typing norm inside math produces double norm bars around a placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcuts.ts:12
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys n, o, r, m one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\|\placeholder{}\right\|`.
- Pass/Fail check: field value exactly that string.

### V-0427 | Ctrl+Shift+C pressed inside a math field includes the latest typed content even before MathLive's late input event
- Conventions: set 2
- Manual-only: no
- Area: Copy all / commit before copy
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts:115-117
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press Ctrl+M.
  2. Press the key a.
  3. Press the key b (no wait between keys).
  4. Immediately press Ctrl+Shift+C.
  5. Wait 200 ms.
  6. Observe the clipboard text.
- Expected: `$ab$`.
- Pass/Fail check: clipboard equals `$ab$`.

### V-0428 | The disabled MathLive shortcut cth does not convert when typed in math (input cth), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `cth` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `cth`.

### V-0429 | The 모드 group lists inline math Ctrl+M, block math Ctrl+Shift+M, leaving math Esc and adding a block line Enter
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read `.keys-row[data-group="모드"]`.
- Expected: `인라인 수식 Ctrl+M`, `블록 수식 Ctrl+Shift+M`, `수식에서 나가기 Esc`, `블록 수식에서 줄 추가 Enter`.
- Pass/Fail check: As stated.

### V-0430 | Typing Korean (Hangul) characters inside a math field is rejected and the status bar shows the notice 영문으로 전환하세요
- Conventions: set 3
- Manual-only: no
- Area: Math / Korean input guard
- Source: src/editor/mathlive/imeGuard.ts:3-23, src/editor/nodes/mathNodeView.ts:23, 242
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the key x
  3. Insert the text "가" as text input into the focused math field (automation: `page.keyboard.insertText("가")`; manually: switch the OS IME to Korean and press the G key position)
  4. Wait 150 ms
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  6. Observe the text of `.status [data-status="mode"]`
- Expected: Field value stays "x"; mode cell reads "수식 모드 · 영문으로 전환하세요".
- Pass/Fail check: Field value exactly "x"; mode cell text contains "영문으로 전환하세요".

### V-0431 | Ctrl+- zooms the editor out in steps of 10%
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+-.
  2. Press Ctrl+-.
  3. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `80%`, `12px`.
- Pass/Fail check: Values exactly as stated.

### V-0432 | A tab shows the full note title as its tooltip
- Conventions: set 2
- Manual-only: no
- Area: Tabs / layout
- Source: src/shell/TabBar.tsx:91-96
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `hello world`.
  2. Hover over the active tab.
  3. Read the `title` attribute of `.tab.on`.
- Expected: Tooltip `hello world`.
- Pass/Fail check: `title` attribute equals the `.tab-title` text.

### V-0433 | Esc in plain text (outside math) does nothing
- Conventions: set 3
- Manual-only: no
- Area: Text editing
- Source: src/editor/Editor.tsx:23
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press End
  2. Press Escape
  3. Press the key c
  4. Observe the editor text
- Expected: "abc".
- Pass/Fail check: As stated.

### V-0434 | Importing a backup file larger than 20 MB is refused without reading it
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/shell/SettingsPopover.tsx:16-17, src/shell/SettingsPopover.tsx:77-92
- Preconditions: Fresh start; a valid backup file of about 21 MB (one note whose text is 21×1024×1024 characters).
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Wait 600 ms.
  6. Read the status bar mode cell `[data-status="mode"]`.
  7. List localStorage keys; count `.settings`; observe focus.
- Expected: Notice `백업 파일을 읽지 못했습니다`; no confirm; only the session key; popover closed; focus `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0435 | Each tab restores its own scroll position when switching back to it
- Conventions: set 2
- Manual-only: no
- Area: Tabs / scroll
- Source: src/editor/noteSwitch.ts:115-132
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type 60 short lines, pressing Enter after each.
  2. Scroll the editor (`#editor`) so its scrollTop is 500.
  3. Press Alt+N.
  4. Click the first tab.
  5. Wait 200 ms.
  6. Read `#editor.scrollTop`.
- Expected: scrollTop is 500 again.
- Pass/Fail check: scrollTop equals the value before switching.

### V-0436 | The disabled MathLive shortcut cosec does not convert when typed in math (input cosec), so the characters stay as typed apart from other still-enabled shortcuts
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, s, e, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `co\sec` (only other, still-enabled shortcuts convert).
- Pass/Fail check: `document.activeElement.value` equals `co\sec`.

### V-0437 | In inline math, typing 5kg produces the number 5 with an upright kilogram unit
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:150
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys 5, k, g one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `5\operatorname{\mathrm{kg}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `5\operatorname{\mathrm{kg}}` exactly.

### V-0438 | In inline math, typing >->> (a removed shortcut) yields > followed by the still-active ->> arrow
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:94
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys >, -, >, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `>\twoheadrightarrow`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `>\twoheadrightarrow` exactly.

### V-0439 | The status bar column counts an emoji as one column
- Conventions: set 3
- Manual-only: no
- Area: Status bar / position
- Source: src/editor/cursorInfo.ts:10-21
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"x"}]},{"type":"paragraph","content":[{"type":"text","text":"😀가"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowDown
  2. Press End
  3. Observe the text of `.status [data-status="position"]`
- Expected: "줄 2, 열 3".
- Pass/Fail check: As stated.

### V-0440 | Importing a backup with version 2 is rejected as unreadable
- Conventions: set 2
- Manual-only: no
- Area: Backup / import
- Source: src/state/workspace.ts:587-652, src/state/backup.ts
- Preconditions: Fresh start; a file containing `{"app":"simplelatex","version":2,"exportedAt":1,"notes":[]}`.
- Steps:
  1. Run `localStorage.clear()` and reload.
  2. Click the gear icon.
  3. Click `가져오기…`.
  4. In the file chooser select the file.
  5. Wait 400 ms.
  6. Read the status bar mode cell `[data-status="mode"]`.
- Expected: Notice `백업 파일을 읽지 못했습니다`.
- Pass/Fail check: As stated.

### V-0441 | 보기 menu items 확대, 축소 and 원래 크기 change the zoom and keep focus in the editor
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기` → `확대`.
  2. Read the zoom cell and focus.
  3. Click `보기` → `축소`.
  4. Click `보기` → `축소`.
  5. Read the zoom cell.
  6. Click `보기` → `원래 크기`.
  7. Read the zoom cell.
- Expected: `110%` with focus `.ProseMirror`; then `90%`; then `100%`.
- Pass/Fail check: Values exactly as stated.

### V-0442 | Ctrl+M inserts inline math from text while the Korean IME is active
- Conventions: set 1
- Manual-only: yes
- Area: shortcut letter mapping
- Source: src/editor/nodes/mathKeymap.ts:146-151, src/editor/keys.ts:1-13
- Preconditions: Real Chrome with Korean IME; Fresh start; Korean input mode on.
- Steps:
  1. Press the keys d, k (types 아) one at a time.
  2. Press Ctrl+M.
  3. Observe focus and the `mode` cell.
- Expected: an inline math is inserted and focused (`수식 모드`).
- Pass/Fail check: `#editor .math-inline` exists; activeElement `MATH-FIELD`.

### V-0443 | In inline math, typing less-than, equals, greater-than produces \iff
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys <, =, > one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\iff`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\iff` exactly.

### V-0444 | ArrowLeft at the very start of inline math moves the caret out to the text position just before the math
- Conventions: set 3
- Manual-only: no
- Area: Inline math / navigation
- Source: src/editor/nodes/mathNodeView.ts:230-234, src/editor/nodes/mathNodeView.ts:470-498
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0445 | Pressing Esc in an empty block math that was inserted in the middle of a paragraph should restore the original unsplit paragraph
- Conventions: set 3
- Manual-only: no
- Area: Block math / empty math cleanup
- Source: src/editor/nodes/mathKeymap.ts:62-66, src/editor/nodes/mathNodeView.ts:476-479, src/editor/nodes/mathNodeView.ts:49-55
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0446 | Pressing Ctrl+Home right after leaving an inline math with Esc moves the caret to the start of the document
- Conventions: set 3
- Manual-only: no
- Area: Text editing / caret after math
- Source: src/editor/nodes/mathNodeView.ts
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"top"}]},{"type":"paragraph","content":[{"type":"text","text":"ab"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0447 | Typing rm then several letters keeps all of them upright in one group: rm a b gives \mathrm{ab}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / styled placeholder
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys r, m, a, b one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\mathrm{ab}`.
- Pass/Fail check: `document.activeElement.value` equals `\mathrm{ab}` exactly (read before the final Escape).

### V-0448 | The End key in a paragraph containing inline math moves the caret to the end of the line
- Conventions: set 2
- Manual-only: no
- Area: Text editing / caret movement
- Source: src/editor/nodes/mathNodeView.ts:209-211
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press the keys c, d one at a time.
  6. Left-click just to the left of the letter `a` in the first paragraph (caret before `a`).
  7. Press End.
  8. Observe the editor selection JSON.
- Expected: Caret at the paragraph end: anchor = head = 6.
- Pass/Fail check: selection anchor and head equal 6.

### V-0449 | Closing an inactive tab leaves the selected tab and its content unchanged
- Conventions: set 1
- Manual-only: no
- Area: tabs / close
- Source: src/shell/TabBar.tsx:106-114, src/state/workspace.ts:439-442
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press the key B.
  4. Move the mouse over the first `.tab` (title `A`).
  5. Left-click the `.tab-close` of that tab.
  6. Press the key C.
  7. Observe the tabs and the editor text.
- Expected: tabs `*BC`; editor `BC`.
- Pass/Fail check: as stated.

### V-0450 | Typing ell inside math produces \ell
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:58
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, l, l one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ell`.
- Pass/Fail check: field value exactly `\ell`.

### V-0451 | Typing cross inside math produces \times
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:51
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, r, o, s, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\times`.
- Pass/Fail check: field value exactly `\times`.

### V-0452 | In inline math, typing ddot produces a double-dot accent over a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:48, src/editor/mathlive/shortcutCatalog.ts:120
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, d, o, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\ddot{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\ddot{\placeholder{}}` exactly.

### V-0453 | Clicking into the note while the rename box is open commits the typed name
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
- Source: src/shell/TabBar.tsx:61-65
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `body`.
  2. Press F2.
  3. Type `blurred`.
  4. Click the paragraph text in the editor.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Title `blurred`; focus on `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0454 | Ctrl+C on a text selection writes text/plain as Markdown+LaTeX and the internal JSON format, and writes no text/html
- Conventions: set 3
- Manual-only: no
- Area: Copy selection
- Source: src/editor/serialize/clipboard.ts:24-39
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"cost $5 is "},{"type":"mathInline","attrs":{"latex":"x^2"}},{"type":"text","text":" ok"}]},{"type":"paragraph","content":[{"type":"text","text":"next"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Dispatch a synthetic `copy` ClipboardEvent with a fresh DataTransfer on `document.activeElement` (automation workaround; manually press Ctrl+C)
  3. Observe `getData("text/plain")`, `getData("application/x-simplelatex+json")` and `getData("text/html")` of that DataTransfer, and whether the event was defaultPrevented
- Expected: text/plain = "cost \$5 is $x^2$ ok\n\nnext"; internal MIME = slice JSON containing the mathInline; text/html = ""; event default prevented.
- Pass/Fail check: text/plain === `cost \$5 is $x^2$ ok` + "\n\n" + `next`; html === "".

### V-0455 | In multi-line block math Backspace at the start of a non-empty cell does not merge the line with the one above (documented limitation)
- Conventions: set 2
- Manual-only: no
- Area: Block math / known limitation
- Source: README.md:94, src/editor/mathlive/align.ts:206-225
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the keys =, c one at a time.
  5. Press ArrowLeft.
  6. Press ArrowLeft (caret at the start of `=c`).
  7. Press Backspace.
  8. Wait 100 ms.
  9. Observe the math value.
- Expected: (documented) the value still has two rows (no merge).
- Pass/Fail check: value contains `\\` (two rows).

### V-0456 | Pressing Enter to confirm a Korean IME composition in the rename box does not commit the rename early
- Conventions: set 3
- Manual-only: yes
- Area: Rename / Korean IME
- Source: src/shell/TabBar.tsx:52
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with a Korean IME.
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

### V-0457 | 편집 → 실행 취소 clicked while a math field has focus uses the document history and can remove the just-inserted math
- Conventions: set 2
- Manual-only: no
- Area: Menu / undo in math
- Source: src/commands/commands.ts:44-52, src/editor/nodes/mathNodeView.ts:157-163
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key q.
  3. Left-click the `.menu` labelled `편집`.
  4. Left-click `.dd-item[data-command="edit.undo"]`.
  5. Wait 150 ms.
  6. Observe the document JSON and `document.activeElement`.
- Expected: The math (insert + first input are one undo unit) is removed; focus moves to `.ProseMirror`.
- Pass/Fail check: no math-field in the DOM; activeElement `.ProseMirror`.

### V-0458 | Copy all separates paragraphs with one blank line
- Conventions: set 1
- Manual-only: no
- Area: output format
- Source: src/editor/serialize/toLatex.ts:86-89
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Enter.
  3. Press the keys c, d one at a time.
  4. Press Ctrl+Shift+C.
  5. Observe the clipboard text.
- Expected: `ab\n\ncd`.
- Pass/Fail check: exact clipboard string with two newline characters.

### V-0459 | Typing rank inside math produces \operatorname{rank}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:26
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys r, a, n, k one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{rank}`.
- Pass/Fail check: field value exactly that string.

### V-0460 | \error{2} right after ^ is unwrapped to a braced group {2} on output
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:164-176
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `x^\error{2}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$x^{2}$`.
- Pass/Fail check: exact string.

### V-0461 | Typing the character ∂ in a math field produces \partial instead of MathLive's \differentialD
- Conventions: set 2
- Manual-only: yes
- Area: Inline shortcuts / compatibility
- Source: src/editor/mathlive/shortcuts.ts:80
- Preconditions: Fresh start in real Chrome; an input method or keyboard layout that types ∂ (e.g. macOS Option+D).
- Steps:
  1. Press Ctrl+M.
  2. Type the character ∂ with the keyboard (macOS: Option+D).
  3. Wait 100 ms.
  4. Observe the math field value.
- Expected: `\partial`.
- Pass/Fail check: value equals `\partial`.

### V-0462 | Typing in at the start of a math field converts to the element-of symbol ∈
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:73, src/editor/mathlive/shortcutCatalog.ts:146, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys i, n one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\in`.
- Pass/Fail check: `document.activeElement.value` equals `\in` exactly (read before the final Escape).

### V-0463 | Typing 3 rm k g produces an upright kg unit after 3
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / styled placeholder
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys 3, r, m, k, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `3\operatorname{\mathrm{kg}}`.
- Pass/Fail check: `document.activeElement.value` equals `3\operatorname{\mathrm{kg}}` exactly (read before the final Escape).

### V-0464 | Typing mint in math does not convert the trailing int to an integral because it follows a letter
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:32, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys m, i, n, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\min t`.
- Pass/Fail check: `document.activeElement.value` equals `\min t` exactly (read before the final Escape).

### V-0465 | Zoom in stops at 300% (45px)
- Conventions: set 2
- Manual-only: no
- Area: View / zoom
- Source: src/state/zoom.ts, src/commands/keymap.ts:26-45, src/App.tsx:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+= thirty times.
  2. Read the zoom cell `[data-status="zoom"]` and `#editor` style fontSize.
- Expected: `300%`, `45px`.
- Pass/Fail check: Values exactly as stated.

### V-0466 | Block math lines are aligned before \not= when the first relation is a negated equals
- Conventions: set 3
- Manual-only: no
- Area: Block math / alignment rules
- Source: src/editor/serialize/aligned.ts:205-209
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}&a\\not=b\\\\&\\not=c\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Press Escape
  3. Press Ctrl+Shift+C
  4. Wait 250 ms
  5. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard `$$\begin{aligned} a &\not=b \\ &\not=c \end{aligned}$$` (the split is before \not).
- Pass/Fail check: Clipboard equals that string.

### V-0467 | In real Chrome Ctrl+Shift+C copies the note and does not open the DevTools element picker
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / browser defaults
- Source: src/commands/keymap.ts:41, src/commands/keymap.ts:64
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"hello"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with DevTools closed.
- Steps:
  1. Press Ctrl+Shift+C
  2. Observe whether DevTools opened
  3. Paste into a plain-text editor
- Expected: DevTools stays closed; "hello" pasted.
- Pass/Fail check: As stated.

### V-0468 | Ctrl+S pressed inside a math field exports the latest math and leaves keyboard focus in that math field
- Conventions: set 2
- Manual-only: no
- Area: Export / Ctrl+S
- Source: src/commands/exportCommands.ts:12-19, src/editor/nodes/mathNodeView.ts (commitFocusedMath)
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Downloads allowed.
- Steps:
  1. Type `ab`.
  2. Press Ctrl+M.
  3. Press the keys x, ^, 2 one at a time.
  4. Press Ctrl+S immediately (no wait).
  5. Observe `document.activeElement`.
  6. Press the key 3.
  7. Observe the math field value.
- Expected: The file contains `ab$x^2$`; the active element is still the MATH-FIELD; typing continues in it (`x^23` or `x^{23}`).
- Pass/Fail check: `document.activeElement.tagName === "MATH-FIELD"` after Ctrl+S.

### V-0469 | Typing only bf in a new inline math and pressing Esc removes the math because a lone bold placeholder counts as empty
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / styled placeholder
- Source: src/editor/nodes/mathNodeView.ts:28, src/editor/nodes/mathNodeView.ts:298-303
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b one at a time
  2. Press Ctrl+M
  3. Press the keys b, f one at a time
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: No mathInline remains; document is text "ab".
- Pass/Fail check: JSON paragraph content `[{"type":"text","text":"ab"}]`.

### V-0470 | Typing x<<y inside math produces x\ll y
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:67
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys x, <, <, y one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `x\ll y`.
- Pass/Fail check: field value exactly `x\ll y`.

### V-0471 | In inline math, typing oo produces the infinity sign
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:113
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys o, o one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\infty`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\infty` exactly.

### V-0472 | Empty notes are not listed in the open-note dialog
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/state/workspace.ts:444-450
- Preconditions: Fresh start.
- Steps:
  1. Press the key A.
  2. Press Alt+N.
  3. Press Ctrl+O.
  4. Observe the `.open-title` list.
- Expected: only `A` (the open empty note is not listed).
- Pass/Fail check: one item.

### V-0473 | A stored note with version 2 is skipped as unreadable
- Conventions: set 2
- Manual-only: no
- Area: Persistence / corrupt data
- Source: src/state/notes.ts:81-92, src/state/notes.ts:135-161, src/state/workspace.ts:175
- Preconditions: Browser at http://localhost:5173/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":2,"id":"aaa","title":"A","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Read the status bar mode cell `[data-status="mode"]`.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Mode cell `문장 모드 · 읽을 수 없는 노트 1개를 건너뛰었습니다`; one tab `제목 없음`; the bad key is left in storage untouched.
- Pass/Fail check: Notice text exact; `localStorage.getItem(key)` unchanged.

### V-0474 | Typing theta in an inline math field converts it to the Greek letter \theta
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:70, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys t, h, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\theta`.
- Pass/Fail check: `document.activeElement.value` equals `\theta` exactly (read before the final Escape).

### V-0475 | Escape with a menu open while editing math closes only the menu and stays in math
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the key q.
  3. Click `편집`.
  4. Observe focus.
  5. Press Escape.
  6. Wait 100 ms.
  7. Observe focus and `.dd`.
- Expected: Focus MATH-FIELD before and after; no `.dd`.
- Pass/Fail check: As stated.

### V-0476 | In inline math, typing int produces a bare integral sign without limit placeholders
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:32, src/editor/mathlive/shortcutCatalog.ts:103
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\int`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\int` exactly.

### V-0477 | Pressing Esc in a freshly inserted empty inline math deletes the math node and leaves the caret where Ctrl+M was pressed
- Conventions: set 3
- Manual-only: no
- Area: Inline math / empty math cleanup
- Source: src/editor/nodes/mathNodeView.ts:476-479, src/editor/nodes/mathNodeView.ts:517-530, src/editor/nodes/mathNodeView.ts:61-74
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0478 | Typing ddot inside math produces \ddot with an empty placeholder
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:48
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, d, o, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\ddot{\placeholder{}}`.
- Pass/Fail check: field value exactly `\ddot{\placeholder{}}`.

### V-0479 | Stored notes with an invalid id, another version, a negative time or a non-string math latex are skipped
- Conventions: set 1
- Manual-only: no
- Area: corrupt notes
- Source: src/state/notes.ts:82-92,101-128
- Preconditions: Four stored notes: id `a:b` (under key `simplelatex:note:a:b`), `version:2`, `updatedAt:-1`, and a mathInline with `latex:5`; reloaded.
- Steps:
  1. Observe the notice and the Ctrl+O list.
- Expected: none of them listed; notice `읽을 수 없는 노트 4개를 건너뛰었습니다`; the open-note dialog shows `저장된 노트가 없습니다`.
- Pass/Fail check: list empty; notice with count 4; no page errors.

### V-0480 | Exporting the backup while typing a \command in math completes it and includes it
- Conventions: set 1
- Manual-only: no
- Area: backup export / math
- Source: src/state/workspace.ts:568-570
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, b, e, t, a one at a time.
  3. Left-click `.icon[data-command="app.settings"]`.
  4. Left-click `[data-backup="export"]`.
  5. Observe the note's doc latex in the file.
- Expected: `\beta`.
- Pass/Fail check: as stated.

### V-0481 | Typing [ inside math produces auto-sized brackets \left\lbrack\right\rbrack
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcutCatalog.ts:40
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the key [.
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\lbrack\right\rbrack`.
- Pass/Fail check: field value exactly that string.

### V-0482 | Typing tr inside empty math produces \operatorname{tr}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:25
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, r one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{tr}`.
- Pass/Fail check: field value exactly that string.

### V-0483 | Typing upsilon inside math produces \upsilon
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:81
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys u, p, s, i, l, o, n one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\upsilon`.
- Pass/Fail check: field value exactly `\upsilon`.

### V-0484 | With Ctrl+A selecting everything the status bar position shows the end of the selection
- Conventions: set 3
- Manual-only: no
- Area: Status bar / position
- Source: src/editor/cursorInfo.ts:27-40
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"x"}]},{"type":"paragraph","content":[{"type":"text","text":"😀가"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Observe the text of `.status [data-status="position"]`
- Expected: "줄 2, 열 3".
- Pass/Fail check: As stated.

### V-0485 | Escape closes the open-note dialog and leaves focus in the editor
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:20-25, src/shell/OpenNoteDialog.tsx:42
- Preconditions: Browser at http://localhost:5173/.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"Alpha","titleEdited":false,"updatedAt":1764633600000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"alpha text"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"Beta","titleEdited":false,"updatedAt":"NOW-60000","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"beta text"}]}]}}` with `"NOW-60000"` replaced by the number `Date.now()-60000`.
  4. Set localStorage key `simplelatex:note:ccc` to `{"version":1,"id":"ccc","title":"Gamma","titleEdited":false,"updatedAt":1768435500000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"gamma text"}]}]}}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Press Escape.
  8. Count `.open-dialog` and observe `document.activeElement`.
- Expected: 0 dialogs; focus `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0486 | Alt+N from the search box creates a new note
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel / keys
- Source: src/commands/keymap.ts:17-24
- Preconditions: Fresh start; panel open.
- Steps:
  1. Press the key a.
  2. Left-click `.keys input`.
  3. Press Alt+N.
  4. Observe the tabs.
- Expected: `a`, `*제목 없음`.
- Pass/Fail check: as stated.

### V-0487 | The inline-math icon clicked inside empty math leaves and deletes the math
- Conventions: set 2
- Manual-only: no
- Area: Menu bar
- Source: src/shell/MenuBar.tsx, src/commands/commands.ts:113-127
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Click `.bar-center .icon[data-command="edit.inlineMath"]`.
  3. Wait 150 ms.
  4. Observe focus and the document JSON.
- Expected: Focus `.ProseMirror`; no math node.
- Pass/Fail check: As stated.

### V-0488 | Clicking the gear icon again closes the settings popover
- Conventions: set 2
- Manual-only: no
- Area: Settings
- Source: src/commands/commands.ts:98
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click the gear icon.
  2. Click the gear icon.
  3. Count `.settings`.
- Expected: 0.
- Pass/Fail check: As stated.

### V-0489 | 파일 → 노트 삭제 asks for confirmation with the note title
- Conventions: set 1
- Manual-only: no
- Area: delete note
- Source: src/state/workspace.ts:477-481
- Preconditions: Fresh start; a dialog handler records `dialog.message()` and dismisses.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.delete"]`.
  4. Observe the confirm message.
- Expected: `"ab" 노트를 영구 삭제할까요? 되돌릴 수 없습니다.`
- Pass/Fail check: exact message.

### V-0490 | Clicking elsewhere after clearing a non-empty inline math deletes the math node
- Conventions: set 1
- Manual-only: no
- Area: empty math cleanup on blur
- Source: src/editor/nodes/mathNodeView.ts:298-303,393-406
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys x, y one at a time.
  4. Press Ctrl+A.
  5. Press Backspace.
  6. Left-click the editor at x=600, y=500.
  7. Wait 100 ms.
  8. Observe the editor JSON.
- Expected: the math node is gone.
- Pass/Fail check: no mathInline in JSON.

### V-0491 | Typing arcoth in an inline math field converts it to \operatorname{arcoth}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:20, src/editor/mathlive/shortcutCatalog.ts:50, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys a, r, c, o, t, h one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{arcoth}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{arcoth}` exactly (read before the final Escape).

### V-0492 | Clicking away while typing a \command completes it instead of losing the typed characters
- Conventions: set 1
- Manual-only: no
- Area: MathLive latex mode / blur
- Source: src/editor/nodes/mathNodeView.ts:393-400,505-508
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the keys \, b, e, t, a one at a time.
  4. Left-click the editor at x=600, y=500.
  5. Wait 100 ms.
  6. Observe the editor JSON.
- Expected: math latex `\beta` remains.
- Pass/Fail check: JSON latex `\beta`.

### V-0493 | Typing arg inside math produces \arg
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:58
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\arg`.
- Pass/Fail check: field value exactly `\arg`.

### V-0494 | Ctrl+C inside a block math field copies its content wrapped in double dollars
- Conventions: set 2
- Manual-only: no
- Area: Copy inside math
- Source: src/editor/mathlive/setup.ts:28-34
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the key y.
  3. Press Ctrl+C (automation: synthetic copy event at the field's inner active element).
  4. Observe the clipboard text/plain.
- Expected: `$$y$$`.
- Pass/Fail check: text equals `$$y$$`.

### V-0495 | In inline math, typing AA stays as the plain characters A A because that built-in shortcut is disabled
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys A, A one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `AA`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `AA` exactly.

### V-0496 | The auto title skips empty and whitespace-only first lines and uses the first non-empty line
- Conventions: set 3
- Manual-only: no
- Area: Titles / auto title
- Source: src/state/notes.ts:41-47
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Enter
  2. Press Space
  3. Press Enter
  4. Press the keys T, h, i, r, d one at a time
  5. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title "Third".
- Pass/Fail check: Active tab title === "Third".

### V-0497 | Reloading with only an unused empty note shows a fresh empty note and stores nothing but the session
- Conventions: set 2
- Manual-only: no
- Area: Persistence / empty note
- Source: src/state/workspace.ts:163-172
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Read `window.__simplelatex.notes.activeId()`.
  2. Reload the page.
  3. Wait 300 ms.
  4. Read the active id again.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
  6. List localStorage keys.
- Expected: One tab `제목 없음`; the id differs from before; keys: only `simplelatex:session`.
- Pass/Fail check: As stated.

### V-0498 | Edit menu → 전체를 LaTeX로 복사 copies the whole note as LaTeX just like Ctrl+Shift+C
- Conventions: set 3
- Manual-only: no
- Area: Copy all as LaTeX / menu
- Source: src/commands/commands.ts:84-92
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"menu copy"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "편집"
  2. Left-click `.dd-item[data-command="edit.copyLatex"]`
  3. Wait 250 ms
  4. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: Clipboard "menu copy".
- Pass/Fail check: Clipboard === "menu copy".

### V-0499 | The backup file leaves out empty untitled notes
- Conventions: set 2
- Manual-only: no
- Area: Backup / export
- Source: src/state/workspace.ts:577
- Preconditions: Browser at http://localhost:5173/; downloads allowed.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Reload the page and wait 300 ms.
  4. Click the gear icon.
  5. Click `모든 노트 내보내기…`.
  6. Parse the downloaded JSON.
  7. Count `.settings` and observe focus.
- Expected: `notes` contains only `aaa` (not the empty open note); keys app, version, exportedAt, notes, broken; popover closed; focus `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0500 | Typing Lambda inside math produces \Lambda
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / Greek letters
- Source: src/editor/mathlive/shortcutCatalog.ts:89
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys L, a, m, b, d, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Lambda`.
- Pass/Fail check: field value exactly `\Lambda`.
