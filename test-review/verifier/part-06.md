# Verifier items V-0501 to V-0600

Shorthand such as "Fresh start" is defined in `conventions.md`; use the set each item names.

### V-0501 | A latex value that only looks like aligned (aligned followed by more math) is not treated as aligned
- Conventions: set 1
- Manual-only: no
- Area: normalize / aligned parse
- Source: src/editor/serialize/aligned.ts:155-165, src/editor/mathlive/align.ts:42-48
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\begin{aligned}a&=b\end{aligned}+c`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$\begin{aligned}a&=b\end{aligned}+c$` unchanged.
- Pass/Fail check: exact string.

### V-0502 | A standalone \error{q} is unwrapped to q on output
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:164-176
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `\error{q}`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$q$`.
- Pass/Fail check: exact string.

### V-0503 | Selecting an already open note in the open-note dialog switches to its existing tab instead of opening a duplicate
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog
- Source: src/state/workspace.ts:467-470
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Left-click `.open-item[data-note-id="n1"]`
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs *first, second, third (still three tabs).
- Pass/Fail check: Exactly 3 tabs; "first" active.

### V-0504 | Quick typing followed by a math insert within 500 ms is undone together in one Ctrl+Z
- Conventions: set 1
- Manual-only: no
- Area: undo grouping
- Source: src/editor/nodes/mathNodeView.ts:32-46 (prosemirror-history newGroupDelay)
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M immediately (under 500 ms after b).
  3. Press the key x.
  4. Press Escape.
  5. Wait 100 ms.
  6. Press Ctrl+Z.
  7. Observe the editor JSON.
- Expected: (as coded) the text `ab` and the math disappear together (one undo group).
- Pass/Fail check: record the JSON; empty paragraph means both were grouped.

### V-0505 | Cancelling the 노트 삭제 confirmation keeps the note and tab and returns focus to the editor
- Conventions: set 3
- Manual-only: no
- Area: Delete note
- Source: src/state/workspace.ts:481-484
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`. After the reload three tabs are shown in the order "first" (n1), "second" (n2), "third" (n3); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click `.dd-item[data-command="note.delete"]`
  3. Click Cancel in the confirm dialog
  4. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
  5. Observe `document.activeElement.className`
- Expected: Tabs unchanged; storage unchanged; editor focused.
- Pass/Fail check: Tab list ["first","*second","third"]; key n2 present.

### V-0506 | ArrowUp at the start of the second line's right cell moves the caret to the first line
- Conventions: set 1
- Manual-only: no
- Area: block math navigation
- Source: src/editor/mathlive/align.ts:145-167, src/editor/nodes/mathNodeView.ts:373-383
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, =, b one at a time.
  3. Press Enter.
  4. Press the key =.
  5. Press ArrowLeft (caret at the start of row 2's right cell).
  6. Press ArrowUp.
  7. Press the key q.
  8. Wait 200 ms.
  9. Observe the mathBlock latex.
- Expected: `q` is inserted in row 1 (start of its right cell: `a & q=b`).
- Pass/Fail check: row 1 contains `q`; row 2 is `=` unchanged.

### V-0507 | The disabled MathLive shortcut cotg does not convert when typed in math (input cotg), so the characters stay as typed apart from other still-enabled shortcuts
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys c, o, t, g one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `\cot g` (only other, still-enabled shortcuts convert).
- Pass/Fail check: `document.activeElement.value` equals `\cot g`.

### V-0508 | Renaming to the same text as the current automatic title keeps the title automatic so it still follows later edits
- Conventions: set 3
- Manual-only: no
- Area: Rename
- Source: src/state/workspace.ts:515-518
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press F2
  2. Press Enter
  3. Press End
  4. Press the key Z
  5. Wait 100 ms
  6. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Title becomes "secondZ".
- Pass/Fail check: Active tab title === "secondZ".

### V-0509 | Ctrl+= in the search box zooms the editor and keeps focus in the search box
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / search
- Source: src/commands/keymap.ts:17-24
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Left-click the search box `.keys input`
  3. Press Ctrl+=
  4. Observe the text of `.status [data-status="zoom"]`
  5. Observe `document.activeElement.tagName` and `document.activeElement.className`
- Expected: "110%"; INPUT focused.
- Pass/Fail check: As stated.

### V-0510 | Typing avg inside math produces ⟨□⟩
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / physics
- Source: src/editor/mathlive/shortcuts.ts:55
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, v, g one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\left\langle\placeholder{}\right\rangle`.
- Pass/Fail check: field value exactly that string.

### V-0511 | The disabled MathLive shortcut dx does not convert when typed in math (input dx), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, x one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `dx` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `dx`.

### V-0512 | Ctrl+Numpad+ and Ctrl+Numpad- zoom in and out, and Ctrl+Numpad0 resets
- Conventions: set 1
- Manual-only: no
- Area: zoom keys
- Source: src/commands/keymap.ts:26-31
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+NumpadAdd.
  2. Observe the `zoom` cell.
  3. Press Ctrl+NumpadSubtract twice.
  4. Observe the `zoom` cell.
  5. Press Ctrl+Numpad0.
  6. Observe the `zoom` cell.
- Expected: `110%`, `90%`, `100%`.
- Pass/Fail check: as stated.

### V-0513 | \degree in math is output as ^{\circ}
- Conventions: set 1
- Manual-only: no
- Area: normalize
- Source: src/editor/serialize/normalize.ts:202-208
- Preconditions: localStorage is cleared and then holds `simplelatex:note:n1` = a version-1 note (id `n1`, title `t`, titleEdited true, updatedAt 1700000000000) whose doc is one paragraph containing only one mathInline with latex `x\degree`, and `simplelatex:session` = version 1 with openTabIds `["n1"]`, activeTabId `n1`, zoom 100, theme `system`; the page is reloaded and the editor has focus.
- Steps:
  1. Press Ctrl+Shift+C.
  2. Observe the clipboard text.
- Expected: `$x^{\circ}$`.
- Pass/Fail check: exact string.

### V-0514 | The 보기 group lists 단축키 일람 Ctrl+/, 확대 Ctrl++, 축소 Ctrl+-, 원래 크기 Ctrl+0 and 확대·축소 Ctrl+휠
- Conventions: set 3
- Manual-only: no
- Area: Shortcut panel / content
- Source: src/shell/ShortcutPanel.tsx:48
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+/
  2. Observe the `.keys-row[data-group="보기"]` texts
- Expected: Five rows as stated (상태 표시줄 has no shortcut so it is absent).
- Pass/Fail check: As stated.

### V-0515 | Alt+N pressed in the search box opens a new note and focuses the editor
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `x`.
  2. Press Ctrl+/.
  3. Click `.keys input`.
  4. Press Alt+N.
  5. Wait 150 ms.
  6. Observe tabs and focus.
- Expected: Tabs `x`, `제목 없음` (active); focus `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0516 | A note with an empty content array opens as an empty note with the could-not-read notice
- Conventions: set 2
- Manual-only: no
- Area: Persistence / corrupt data
- Source: src/editor/noteSwitch.ts:71-97
- Preconditions: Browser at http://localhost:5173/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:n5` to `{"version":1,"id":"n5","title":"Fine","titleEdited":true,"updatedAt":1,"doc":{"type":"doc","content":[]}}`.
  3. Reload the page and wait 300 ms.
  4. Press Ctrl+O.
  5. Press Enter.
  6. Wait 200 ms.
  7. Observe the document JSON.
  8. Read the status bar mode cell `[data-status="mode"]`.
- Expected: Document one empty paragraph; notice `노트를 읽지 못해 빈 노트로 열었습니다 (원본은 보관)`.
- Pass/Fail check: As stated.

### V-0517 | Switching tabs while a backslash command is being typed completes the command into the math
- Conventions: set 2
- Manual-only: no
- Area: Tabs / math
- Source: src/state/workspace.ts:363-368, src/editor/nodes/mathNodeView.ts
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Type `A`.
  2. Press Alt+N.
  3. Type `B`.
  4. Press Ctrl+M.
  5. Press the keys \, p, i one at a time.
  6. Click the first tab.
  7. Click the second tab.
  8. Observe the document JSON.
- Expected: Paragraph `B` then `mathInline` with latex `\pi`.
- Pass/Fail check: The math latex equals `\pi`.

### V-0518 | Typing exists inside math produces \exists
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:146
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys e, x, i, s, t, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\exists`.
- Pass/Fail check: field value exactly `\exists`.

### V-0519 | Every shortcut listed in the panel produces the documented result when typed in math
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. For each `.keys-row` in the groups 구조 to 단위: press Ctrl+M, type the first trigger, press Escape, compare the rendered math with the label.
- Expected: Each trigger produces the named construct (104 rows in these groups).
- Pass/Fail check: As stated.

### V-0520 | With no saved notes the dialog shows 저장된 노트가 없습니다
- Conventions: set 1
- Manual-only: no
- Area: open dialog
- Source: src/shell/OpenNoteDialog.tsx:70-71
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+O.
  2. Observe `.open-empty`.
- Expected: `저장된 노트가 없습니다`.
- Pass/Fail check: text.

### V-0521 | 보기 → 단축키 일람 opens the panel and the keyboard icon closes it
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기` → `단축키 일람`.
  2. Count `.keys`; observe focus.
  3. Click `.bar-right .icon[data-command="view.shortcuts"]`.
  4. Count `.keys`.
- Expected: 1 with focus `.ProseMirror`; then 0.
- Pass/Fail check: As stated.

### V-0522 | Typing csch inside math produces \operatorname{csch}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcuts.ts:18
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, s, c, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{csch}`.
- Pass/Fail check: field value exactly that string.

### V-0523 | Starting a Korean IME composition while the settings popover is open closes it
- Conventions: set 1
- Manual-only: yes
- Area: settings / IME
- Source: src/shell/SettingsPopover.tsx:65-66
- Preconditions: Real Chrome; Korean IME; Fresh start.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Press the key g with the Korean IME on.
  3. Observe the popover and the editor.
- Expected: the popover closes; nothing is typed into a hidden spot.
- Pass/Fail check: as stated.

### V-0524 | The save cell shows 저장 중… right after a keystroke and 자동 저장됨 about 500 ms after the last keystroke
- Conventions: set 2
- Manual-only: no
- Area: Autosave
- Source: src/state/workspace.ts:66,107-111,182-205
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Observe `[data-status="save"]` immediately.
  3. Wait 300 ms.
  4. Press the key b.
  5. Wait 300 ms.
  6. Observe `[data-status="save"]` and whether a `simplelatex:note:*` key exists.
  7. Wait 300 ms.
  8. Observe `[data-status="save"]` and the note key.
- Expected: Step 2 `저장 중…`; step 6 still `저장 중…` with no note key (the 500 ms timer restarted at `b`); step 8 `자동 저장됨` and the note key exists with text `ab`.
- Pass/Fail check: save text sequence `저장 중…`, `저장 중…`, `자동 저장됨`; localStorage key count 1 → 2.

### V-0525 | Copy all doubles a backslash at the end of text that directly precedes an inline math
- Conventions: set 2
- Manual-only: no
- Area: Copy all / escaping
- Source: src/editor/serialize/toLatex.ts:47-52
- Preconditions: Fresh start; clipboard permission granted.
- Steps:
  1. Press the keys a, n, d, Space, \ one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Ctrl+Shift+C.
  6. Wait 200 ms.
  7. Observe the clipboard text.
- Expected: `and \\$x$` (two backslashes so the opening `$` is not escaped).
- Pass/Fail check: clipboard equals that string.

### V-0526 | 파일 → 이름 바꾸기 from the menu opens the rename box
- Conventions: set 1
- Manual-only: no
- Area: File menu
- Source: src/commands/commands.ts:69,114
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Left-click `.bar .menu` with text `파일`.
  3. Left-click `.dd-item[data-command="note.rename"]`.
  4. Observe `.tab-rename` and the focused element.
- Expected: rename box shown and focused, value `ab`.
- Pass/Fail check: as stated.

### V-0527 | Typing pmat inside math produces a 2x2 pmatrix of placeholders
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / structure
- Source: src/editor/mathlive/shortcuts.ts:13
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, m, a, t one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
  5. Press Escape.
  6. Press Ctrl+Shift+C.
  7. Observe the clipboard text.
- Expected: field `\begin{pmatrix}\placeholder{} & \placeholder{}\\ \placeholder{} & \placeholder{}\end{pmatrix}`; clipboard `$\begin{pmatrix} & \\  & \end{pmatrix}$`.
- Pass/Fail check: field value and clipboard as stated.

### V-0528 | Math still being edited survives a reload
- Conventions: set 1
- Manual-only: no
- Area: autosave / math
- Source: src/state/workspace.ts:264-267,320-323
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys z, +, 1 one at a time.
  3. Reload the page immediately.
  4. Observe the editor JSON.
- Expected: a mathInline with latex `z+1`.
- Pass/Fail check: as stated.

### V-0529 | Ctrl+Shift+M in an empty paragraph turns it into block math and focuses the math field
- Conventions: set 1
- Manual-only: no
- Area: block math insert
- Source: src/editor/nodes/mathKeymap.ts:41-75
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Observe the editor JSON, focus and `mode` cell.
- Expected: JSON `[mathBlock latex '', paragraph]`; `MATH-FIELD` focused; `수식 모드`.
- Pass/Fail check: as stated; `#editor .math-block math-field` exists.

### V-0530 | With no saved notes the open-note dialog shows 저장된 노트가 없습니다 and Enter closes it
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog
- Source: src/shell/OpenNoteDialog.tsx:39-41, src/shell/OpenNoteDialog.tsx:71
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Observe the text of `.open-dialog`
  3. Press ArrowDown
  4. Press Enter
  5. Observe whether `.open-dialog` exists
- Expected: Text "저장된 노트가 없습니다"; after Enter the dialog is closed.
- Pass/Fail check: Text matches; dialog absent at the end.

### V-0531 | Ctrl+Y inside a math field redoes using the document history
- Conventions: set 1
- Manual-only: no
- Area: redo inside math
- Source: src/editor/nodes/mathNodeView.ts:334-336
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the key a.
  3. Wait 700 ms.
  4. Press the key b.
  5. Wait 700 ms.
  6. Press Ctrl+Z.
  7. Observe the math field value.
  8. Press Ctrl+Y.
  9. Observe the math field value.
- Expected: `a` after undo (if the node survives), `ab` after redo.
- Pass/Fail check: values as stated (if the undo removed the node entirely, record that instead).

### V-0532 | Typing lcm in an inline math field converts it to \operatorname{lcm}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:57, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys l, c, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\operatorname{lcm}`.
- Pass/Fail check: `document.activeElement.value` equals `\operatorname{lcm}` exactly (read before the final Escape).

### V-0533 | Pasting HTML that contains span.math-inline[data-latex] creates a real inline math node with that LaTeX
- Conventions: set 3
- Manual-only: no
- Area: Clipboard / paste HTML
- Source: src/editor/nodes/mathInline.ts:21-27
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Dispatch on the focused `.ProseMirror` a `paste` ClipboardEvent whose clipboardData has text/html `<p>a <span class="math-inline" data-latex="\alpha"></span> b</p>` and text/plain `a b`
  2. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph: text "a ", mathInline latex "\alpha", text " b".
- Pass/Fail check: JSON contains `{"type":"mathInline","attrs":{"latex":"\\alpha"}}` between the two text nodes.

### V-0534 | The disabled MathLive shortcut jj does not convert when typed in math (input jj), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys j, j one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `jj` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `jj`.

### V-0535 | Holding Ctrl+= down zooms in repeatedly while the key auto-repeats
- Conventions: set 3
- Manual-only: no
- Area: Zoom / keyboard
- Source: src/commands/keymap.ts:11, src/commands/keymap.ts:66
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press the keys a, b, c one at a time
  2. Press and hold Ctrl+= for about 0.5 s until the key repeats 3 times, then release
  3. Observe the text of `.status [data-status="zoom"]`
  4. Observe the computed font size, `getComputedStyle(document.querySelector("#editor .ProseMirror")).fontSize`
- Expected: Zoom cell "130%"; font size 19.5px.
- Pass/Fail check: Zoom cell text === "130%" and fontSize === "19.5px".

### V-0536 | Selecting a note that is not open in the open-note dialog opens it in a new tab to the right of the current tab
- Conventions: set 3
- Manual-only: no
- Area: Open-note dialog
- Source: src/state/workspace.ts:464-474
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2","n3"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`; `simplelatex:note:n3` = `{"version":1,"id":"n3","title":"third","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"third"}]}]},"updatedAt":1700000002000}`; `simplelatex:note:n4` = `{"version":1,"id":"n4","title":"fourth","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"fourth"}]}]},"updatedAt":<the number Date.now() - 60000, i.e. one minute ago>}`. After the reload three tabs "first", "second" (active), "third" are open; note n4 "fourth" exists in storage but is not open; the editor has focus. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+O
  2. Left-click `.open-item[data-note-id="n4"]`
  3. Observe the tab titles in order, `[...document.querySelectorAll(".tabs .tab")].map(t => (t.classList.contains("on") ? "*" : "") + t.textContent)` in the DevTools console
- Expected: Tabs first, second, *fourth, third.
- Pass/Fail check: Tab list ["first","second","*fourth","third"].

### V-0537 | Leaving a block math to the left when the block before it is another block math inserts a new empty paragraph between them
- Conventions: set 3
- Manual-only: no
- Area: Block math / exit
- Source: src/editor/nodes/mathNodeView.ts:490-495
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"a"}},{"type":"mathBlock","attrs":{"latex":"b"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  3. Press Home
  4. Press ArrowLeft
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: ArrowUp enters block "b" at its end; Home moves to its start; ArrowLeft exits before it, inserting an empty paragraph between block "a" and block "b".
- Pass/Fail check: JSON content = [mathBlock "a", paragraph (empty), mathBlock "b", paragraph].

### V-0538 | Enter on a non-last line of a multi-line block math inserts a new empty line directly after that line without splitting it
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line
- Source: src/editor/mathlive/align.ts:385-394
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0539 | After vec F, typing / makes the whole accented vector the numerator, giving \frac{\vec{F}}{m}
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / accent auto-exit
- Source: src/editor/mathlive/accentExit.ts:45-47
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c, F, /, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\frac{\vec{F}}{m}`.
- Pass/Fail check: `document.activeElement.value` equals `\frac{\vec{F}}{m}` exactly (read before the final Escape).

### V-0540 | Ctrl+Shift+M in the middle of a paragraph splits it and puts the block math between the halves
- Conventions: set 1
- Manual-only: no
- Area: block math insert
- Source: src/editor/nodes/mathKeymap.ts:62-66
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press ArrowLeft.
  3. Press ArrowLeft.
  4. Press Ctrl+Shift+M.
  5. Press the key y.
  6. Press Escape.
  7. Observe the editor JSON.
- Expected: `[paragraph 'hel', mathBlock 'y', paragraph 'lo']`.
- Pass/Fail check: JSON as stated.

### V-0541 | Ctrl+= zooms the editor to 110% and the editor font grows to 16.5px
- Conventions: set 1
- Manual-only: no
- Area: zoom
- Source: src/state/zoom.ts:16-22, src/commands/keymap.ts:26-27
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+=.
  2. Observe the `zoom` cell and the computed font-size of `#editor .ProseMirror`.
- Expected: `110%`; `16.5px`.
- Pass/Fail check: as stated.

### V-0542 | After inserting an empty inline math and leaving it with Esc, one Ctrl+Z should undo the previous real edit instead of spending an invisible undo step
- Conventions: set 3
- Manual-only: no
- Area: Undo / math insert grouping
- Source: src/editor/nodes/mathNodeView.ts:42-46, src/editor/nodes/mathNodeView.ts:517-521, src/editor/nodes/mathKeymap.ts:35
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0543 | Holding Ctrl+Shift+C (key repeat) copies only once
- Conventions: set 1
- Manual-only: no
- Area: global keymap repeat
- Source: src/commands/keymap.ts:11,66
- Preconditions: Fresh start; `navigator.clipboard.writeText` wrapped to count calls (`window.__n=0; const o=navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText=(t)=>{window.__n++; return o(t);}`).
- Steps:
  1. Press the keys a, b one at a time.
  2. Dispatch on `window` a keydown KeyboardEvent `{key:'C', code:'KeyC', ctrlKey:true, shiftKey:true, repeat:false}`.
  3. Dispatch the same event twice more with `repeat:true`.
  4. Observe `window.__n`.
- Expected: 1.
- Pass/Fail check: `window.__n === 1`.

### V-0544 | Typing vec in math converts to a vector arrow accent with an empty placeholder
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:44, src/editor/mathlive/shortcutCatalog.ts:116, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, e, c one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\vec{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.value` equals `\vec{\placeholder{}}` exactly (read before the final Escape).

### V-0545 | In inline math, typing colon then period produces \therefore
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:145
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys :, . one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\therefore`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\therefore` exactly.

### V-0546 | Ctrl+M after Ctrl+A (select all) inserts the inline math at the end of the last paragraph
- Conventions: set 3
- Manual-only: no
- Area: Inline math / insertion
- Source: src/editor/nodes/mathKeymap.ts:19-24
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"one"}]},{"type":"paragraph","content":[{"type":"text","text":"two"}]}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+A
  2. Press Ctrl+M
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: Paragraph "one" unchanged; second paragraph is text "two" followed by math "x".
- Pass/Fail check: Second paragraph content equals `[{"type":"text","text":"two"},{"type":"mathInline","attrs":{"latex":"x"}}]` and the first is still text "one".

### V-0547 | With an AZERTY layout Ctrl plus the key labelled O opens the dialog (letters follow the layout, not the physical position)
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / layouts
- Source: src/editor/keys.ts:1-8
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1","n2"],"activeTabId":"n2","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"first","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"first"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n2` = `{"version":1,"id":"n2","title":"second","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"second"}]}]},"updatedAt":1700000001000}`. After the reload two tabs are shown, "first" (n1) then "second" (n2); "second" is active and the editor has focus with the caret at line 1, column 1. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with the OS keyboard layout set to French AZERTY.
- Steps:
  1. Press Ctrl together with the key that types "o"
  2. Observe whether `.open-dialog` exists
- Expected: Dialog opens.
- Pass/Fail check: As stated.

### V-0548 | An equals sign inside braces or a fraction is not used as the alignment point of a block math line
- Conventions: set 3
- Manual-only: no
- Area: Block math / alignment rules
- Source: src/editor/serialize/aligned.ts:198-203, src/editor/serialize/aligned.ts:45-112
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"n1","titleEdited":false,"doc":{"type":"doc","content":[{"type":"mathBlock","attrs":{"latex":"\\begin{aligned}&\\frac{a=1}{2}+b=c\\\\&=d\\end{aligned}"}},{"type":"paragraph"}]},"updatedAt":1700000000000}`. After the reload one tab (note id n1) is open and active; the editor has focus with the caret at the start of the document (line 1, column 1). Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press ArrowUp
  2. Press Escape
  3. Press Ctrl+Shift+C
  4. Wait 250 ms
  5. Observe `await navigator.clipboard.readText()` in the DevTools console (or paste into a plain-text editor)
- Expected: The first line splits before the top-level "=c": `\frac{a=1}{2}+b &=c`.
- Pass/Fail check: Clipboard equals `$$\begin{aligned} \frac{a=1}{2}+b &=c \\ &=d \end{aligned}$$`.

### V-0549 | Typing Theta in an inline math field converts it to the Greek letter \Theta
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:88, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys T, h, e, t, a one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Theta`.
- Pass/Fail check: `document.activeElement.value` equals `\Theta` exactly (read before the final Escape).

### V-0550 | After bf F, the next letter typed inside math is not bold: \mathbf{F}x
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / styled placeholders
- Source: src/editor/mathlive/styledPlaceholder.ts:62-64
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys b, f one at a time (about 35 ms apart).
  3. Press the key F.
  4. Press the key x.
  5. Wait 200 ms.
  6. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\mathbf{F}x`.
- Pass/Fail check: field value exactly that string.

### V-0551 | The disabled MathLive shortcut vv does not convert when typed in math (input vv), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys v, v one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `vv` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `vv`.

### V-0552 | Typing para inside math produces \parallel
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcuts.ts:69
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys p, a, r, a one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\parallel`.
- Pass/Fail check: field value exactly `\parallel`.

### V-0553 | The disabled MathLive shortcut ft does not convert when typed in math (input ft), so the characters stay as typed
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / disabled
- Source: src/editor/mathlive/shortcuts.ts:87-96, src/editor/mathlive/shortcuts.ts:99-105
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys f, t one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The value is `ft` (no conversion).
- Pass/Fail check: `document.activeElement.value` equals `ft`.

### V-0554 | After moving the caret away and back, Backspace after a converted alpha deletes the whole symbol (default MathLive behaviour)
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts / shortcut backspace
- Source: src/editor/mathlive/shortcutBackspace.ts:16-20
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0555 | Escape in the search box first clears the query and only a second Escape returns focus to the editor
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Click `.keys input`.
  3. Type `SQRT`.
  4. Press Escape.
  5. Read the input value and focus.
  6. Press Escape.
  7. Observe focus.
- Expected: After first Escape: value empty, focus still INPUT; after second: `.ProseMirror`.
- Pass/Fail check: As stated.

### V-0556 | Ctrl+M with a text selection inserts the math at the end of the selection and keeps the selected text
- Conventions: set 2
- Manual-only: no
- Area: Inline math / insert with selection
- Source: src/editor/nodes/mathKeymap.ts:18-39
- Preconditions: Fresh start.
- Steps:
  1. Press the keys h, e, l, l, o one at a time.
  2. Press Shift+ArrowLeft.
  3. Press Shift+ArrowLeft.
  4. Press Ctrl+M.
  5. Press the key x.
  6. Press Escape.
  7. Observe the document JSON.
- Expected: Text `hello` stays complete; math `x` follows it (the selection is not replaced).
- Pass/Fail check: JSON paragraph content `[{"type":"text","text":"hello"},{"type":"mathInline","attrs":{"latex":"x"}}]`.

### V-0557 | Choosing a note that is already open switches to its tab instead of opening a duplicate
- Conventions: set 2
- Manual-only: no
- Area: Open-note dialog
- Source: src/state/workspace.ts:463-470
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":true,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:note:bbb` to `{"version":1,"id":"bbb","title":"B","titleEdited":true,"updatedAt":6,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"b"}]}]}}`.
  4. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa","bbb"],"activeTabId":"aaa"}`.
  5. Reload the page and wait 300 ms.
  6. Press Ctrl+O.
  7. Press Enter (selects `B`, the newest).
  8. Wait 150 ms.
  9. Observe the `.tab` elements in order (titles, and which has class `on`).
- Expected: Still two tabs `A`, `B`; `B` active; no dialog.
- Pass/Fail check: `.tab` count 2.

### V-0558 | Typing f'' inside math produces f^{\prime\prime} instead of the KaTeX-unknown \doubleprime
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / KaTeX compatibility
- Source: src/editor/mathlive/shortcuts.ts:79
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys f, ', ' one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `f^{\prime\prime}`.
- Pass/Fail check: field value exactly that string.

### V-0559 | Edit menu → 블록 수식 넣기 inserts a block math and focuses it
- Conventions: set 3
- Manual-only: no
- Area: Menus / math
- Source: src/commands/commands.ts:55-64
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "편집"
  2. Left-click `.dd-item[data-command="edit.blockMath"]`
  3. Press the key x
  4. Press Escape
  5. Observe `JSON.stringify(window.__simplelatex.editor.getJSON())` in the DevTools console (dev server only)
- Expected: A mathBlock "x".
- Pass/Fail check: As stated.

### V-0560 | An empty note that has been renamed is kept and is listed in the open-note dialog
- Conventions: set 2
- Manual-only: no
- Area: Tabs / rename
- Source: src/state/notes.ts:58-59, src/state/workspace.ts:444-450
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press F2.
  2. Type `Named`.
  3. Press Enter.
  4. Press Alt+N.
  5. Press Ctrl+O.
  6. Observe the `.open-item` entries.
- Expected: One entry: title `Named`, time `오늘 HH:MM`.
- Pass/Fail check: As stated.

### V-0561 | Pasting an internal-format payload that does not fit the schema falls back to the plain-text payload
- Conventions: set 2
- Manual-only: no
- Area: Paste / robustness
- Source: src/editor/serialize/clipboard.ts:50-75
- Preconditions: Fresh start.
- Steps:
  1. Dispatch a synthetic `paste` event at `.ProseMirror` with `application/x-simplelatex+json` = `{"content":[{"type":"bogus"}]}` and `text/plain` = `fallback`.
  2. Observe the document JSON and the console.
- Expected: Paragraph `fallback`; no uncaught error.
- Pass/Fail check: paragraph text `fallback`.

### V-0562 | Clicking the block-math icon in the menu bar from text inserts block math
- Conventions: set 1
- Manual-only: no
- Area: menu icon
- Source: src/commands/commands.ts:83,126, src/shell/MenuBar.tsx:16-29,95-99
- Preconditions: Fresh start.
- Steps:
  1. Left-click `.icon[data-command="edit.blockMath"]`.
  2. Press the key y.
  3. Observe the editor JSON and focus.
- Expected: `[mathBlock 'y', paragraph]`; focus in math.
- Pass/Fail check: as stated.

### V-0563 | Clicking the gear again closes the settings popover
- Conventions: set 3
- Manual-only: no
- Area: Settings
- Source: src/shell/SettingsPopover.tsx:48, src/state/workspace.ts:544-549
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  2. Left-click the gear icon `[data-command="app.settings"]` at the right end of the menu bar
  3. Observe whether `.settings` exists
- Expected: Closed.
- Pass/Fail check: As stated.

### V-0564 | With one menu open, clicking another menu label switches to that menu
- Conventions: set 3
- Manual-only: no
- Area: Menus
- Source: src/shell/MenuBar.tsx:67
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Left-click the menu label "파일"
  2. Left-click the menu label "보기"
  3. Observe the `.menu.open` text
- Expected: Only 보기 is open.
- Pass/Fail check: As stated.

### V-0565 | In inline math, typing defint produces an integral with lower and upper limit placeholders
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:104
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys d, e, f, i, n, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\int_{\placeholder{}}^{\placeholder{}}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\int_{\placeholder{}}^{\placeholder{}}` exactly.

### V-0566 | In inline math, typing mod produces \bmod followed by a placeholder
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/setup.ts:23, src/editor/mathlive/shortcutCatalog.ts:57
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys m, o, d one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\bmod\placeholder{}`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\bmod\placeholder{}` exactly.

### V-0567 | When the clipboard write is refused Ctrl+Shift+C shows 복사하지 못했습니다
- Conventions: set 2
- Manual-only: no
- Area: Copy all / failure
- Source: src/commands/exportCommands.ts:27-38
- Preconditions: Fresh start.
- Steps:
  1. Press the key x.
  2. In the console run `navigator.clipboard.writeText = () => Promise.reject(new Error('no'))` (or deny the clipboard permission for the site).
  3. Press Ctrl+Shift+C.
  4. Wait 200 ms.
  5. Observe `[data-status="mode"]`.
- Expected: `문장 모드 · 복사하지 못했습니다`.
- Pass/Fail check: notice text matches.

### V-0568 | Typing cos inside math produces \cos
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:47
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys c, o, s one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\cos`.
- Pass/Fail check: field value exactly `\cos`.

### V-0569 | Typing dim in an inline math field converts it to \dim
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:27, src/editor/mathlive/shortcutCatalog.ts:56, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys d, i, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\dim`.
- Pass/Fail check: `document.activeElement.value` equals `\dim` exactly (read before the final Escape).

### V-0570 | Clicking a menu or icon does not take focus out of the math being edited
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
- Expected: MATH-FIELD.
- Pass/Fail check: As stated.

### V-0571 | In inline math, typing supset yields \sup followed by s, e, t because sup now converts first
- Conventions: set 2
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:23
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys s, u, p, s, e, t one at a time.
  3. Wait 100 ms.
  4. Observe the value of the focused math field (`document.activeElement.value`).
- Expected: The math field value is `\sup set`.
- Pass/Fail check: `document.activeElement.tagName === 'MATH-FIELD'` and its `value` equals `\sup set` exactly.

### V-0572 | A hidden status bar stays hidden after reload
- Conventions: set 2
- Manual-only: no
- Area: View / status bar
- Source: src/state/session.ts
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Click `보기` → `상태 표시줄`.
  2. Reload the page.
  3. Count `.status`.
- Expected: 0.
- Pass/Fail check: As stated.

### V-0573 | A stored note whose math node has a non-string latex attribute is skipped as unreadable
- Conventions: set 3
- Manual-only: no
- Area: Loading / broken note
- Source: src/state/notes.ts:124-126
- Preconditions: Open the app URL (http://localhost:5173/ by default). In the DevTools console run `localStorage.clear()`, then `localStorage.setItem(key, value)` for each of the following keys with exactly these values, then reload the page: `simplelatex:session` = `{"version":1,"openTabIds":["n1"],"activeTabId":"n1","zoom":100,"theme":"system","shortcutPanelOpen":false,"statusBarVisible":true}`; `simplelatex:note:n1` = `{"version":1,"id":"n1","title":"ok","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"ok"}]}]},"updatedAt":1700000000000}`; `simplelatex:note:n7` = `{"version":1,"id":"n7","title":"n7","titleEdited":false,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"mathInline","attrs":{"latex":5}}]}]},"updatedAt":1700000000000}`. Reload. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Observe the text of `.status [data-status="mode"] .notice`
- Expected: Notice "읽을 수 없는 노트 1개를 건너뛰었습니다".
- Pass/Fail check: Notice text matches.

### V-0574 | Typing artanh inside math produces \operatorname{artanh}
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / functions
- Source: src/editor/mathlive/shortcutCatalog.ts:50
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys a, r, t, a, n, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\operatorname{artanh}`.
- Pass/Fail check: field value exactly `\operatorname{artanh}`.

### V-0575 | The 보기 group lists 단축키 일람, 확대, 축소, 원래 크기 and 확대·축소 Ctrl+휠
- Conventions: set 2
- Manual-only: no
- Area: Shortcut panel
- Source: src/shell/ShortcutPanel.tsx, src/commands/keymap.ts:17-24
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph).
- Steps:
  1. Press Ctrl+/.
  2. Read `.keys-row[data-group="보기"]`.
- Expected: 단축키 일람 Ctrl+/, 확대 Ctrl++, 축소 Ctrl+-, 원래 크기 Ctrl+0, 확대·축소 Ctrl+휠 (상태 표시줄 absent).
- Pass/Fail check: As stated.

### V-0576 | A block math line without any relation operator is aligned with an empty left cell and exported as &x+y
- Conventions: set 3
- Manual-only: no
- Area: Block math / multi-line export
- Source: src/editor/serialize/aligned.ts:220-224, src/editor/serialize/aligned.ts:261-266
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0577 | ArrowRight at the end of an inline math leaves the math to the text after it
- Conventions: set 2
- Manual-only: no
- Area: Inline math / arrow exit
- Source: src/editor/nodes/mathNodeView.ts:230-234
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press ArrowRight.
  5. Press the key c.
  6. Observe the document JSON and `document.activeElement`.
- Expected: Paragraph `ab`, math `x`, text `c`; focus `.ProseMirror`.
- Pass/Fail check: JSON content `[text ab, mathInline x, text c]`.

### V-0578 | Clicking elsewhere in the editor while an empty inline math has focus deletes the empty math
- Conventions: set 1
- Manual-only: no
- Area: empty math cleanup on blur
- Source: src/editor/nodes/mathNodeView.ts:393-406
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+M.
  3. Left-click in the editor area well below the text (e.g., at x=600, y=500 of the viewport).
  4. Wait 100 ms.
  5. Observe the editor JSON.
- Expected: no mathInline node remains.
- Pass/Fail check: JSON has only text `ab`.

### V-0579 | ArrowRight at the end of the paragraph before a block math enters the block at its start
- Conventions: set 2
- Manual-only: no
- Area: Block math / arrow entry
- Source: src/editor/nodes/mathKeymap.ts:124-127
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Press Ctrl+Shift+M.
  3. Press the key z.
  4. Press Escape.
  5. Left-click at the right end of the text `ab`.
  6. Press ArrowRight.
  7. Press the key w.
  8. Wait 100 ms.
  9. Observe the block math value.
- Expected: Value `wz`.
- Pass/Fail check: block value equals `wz`.

### V-0580 | Whether the panel is open is restored after a reload
- Conventions: set 1
- Manual-only: no
- Area: shortcut panel persistence
- Source: src/state/session.ts:50, src/state/workspace.ts:161
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+/.
  2. Wait 600 ms.
  3. Reload the page.
  4. Observe `.keys`.
- Expected: shown.
- Pass/Fail check: as stated.

### V-0581 | Importing the same backup again reports 가져올 새 노트가 없습니다 without asking
- Conventions: set 1
- Manual-only: no
- Area: backup import
- Source: src/state/workspace.ts:602-607
- Preconditions: Fresh start; a backup file `b.json` with 2 notes not in this browser; dialogs accepted.
- Steps:
  1. Left-click `.icon[data-command="app.settings"]`.
  2. Left-click `[data-backup="import"]`.
  3. Choose `b.json` in the file chooser.
  4. Wait 300 ms.
  5. Start recording dialogs (automation: count `dialog` events from here on).
  6. Left-click `.icon[data-command="app.settings"]`.
  7. Left-click `[data-backup="import"]`.
  8. Choose `b.json` again.
  9. Observe whether a confirm appeared after step 5 and the notice.
- Expected: no confirm; `가져올 새 노트가 없습니다`.
- Pass/Fail check: as stated.

### V-0582 | Pressing Backspace in an empty inline math deletes the math node and the caret stays at the text position before it
- Conventions: set 3
- Manual-only: no
- Area: Inline math / empty math cleanup
- Source: src/editor/nodes/mathNodeView.ts:350-355
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0583 | View menu → 상태 표시줄 hides the status bar, the choice survives a reload, and choosing it again shows the bar
- Conventions: set 3
- Manual-only: no
- Area: Status bar / visibility
- Source: src/state/workspace.ts:539-542
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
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

### V-0584 | Typing forall in an inline math field converts it to \forall
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:146, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys f, o, r, a, l, l one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\forall`.
- Pass/Fail check: `document.activeElement.value` equals `\forall` exactly (read before the final Escape).

### V-0585 | Typing Xi in an inline math field converts it to the Greek letter \Xi
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcutCatalog.ts:90, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys X, i one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\Xi`.
- Pass/Fail check: `document.activeElement.value` equals `\Xi` exactly (read before the final Escape).

### V-0586 | Typing th inside math stays the letters th because that built-in shortcut is disabled
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / disabled built-ins
- Source: src/editor/mathlive/shortcuts.ts:88
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys t, h one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `th`.
- Pass/Fail check: field value exactly `th`.

### V-0587 | Delete at the end of the paragraph right before a block math enters the block at its start
- Conventions: set 1
- Manual-only: no
- Area: entering block math from text
- Source: src/editor/nodes/mathKeymap.ts:116-127
- Preconditions: Fresh start.
- Steps:
  1. Press the keys t, o, p one at a time.
  2. Press Enter.
  3. Press Ctrl+Shift+M.
  4. Press the key q.
  5. Press Escape.
  6. Press ArrowUp (enters block at end).
  7. Press ArrowUp (exits to end of `top`).
  8. Press Delete.
  9. Press the key z.
  10. Observe the mathBlock latex.
- Expected: `zq`.
- Pass/Fail check: latex `zq`.

### V-0588 | Enter with the caret in the middle of a line does not split the line and adds an empty line after it
- Conventions: set 2
- Manual-only: no
- Area: Block math / multi-line
- Source: src/editor/mathlive/align.ts:189-198
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+Shift+M.
  2. Press the keys a, b, =, c, d one at a time.
  3. Press ArrowLeft.
  4. Press ArrowLeft.
  5. Press ArrowLeft.
  6. Press ArrowLeft.
  7. Press Enter.
  8. Wait 100 ms.
  9. Observe the math value.
- Expected: `\begin{aligned}ab&=cd\\&\end{aligned}`.
- Pass/Fail check: value equals that string.

### V-0589 | After inserting and abandoning an empty inline math the next Ctrl+Z should undo earlier typing instead of doing nothing visible
- Conventions: set 2
- Manual-only: no
- Area: Undo / empty math grouping
- Source: src/editor/nodes/mathNodeView.ts:35-46 (insert and delete-while-empty share one composition group), src/editor/nodes/mathNodeView.ts:517-530
- Preconditions: Fresh start.
- Steps:
  1. Press the keys a, b one at a time.
  2. Wait 700 ms.
  3. Press Ctrl+M.
  4. Press Escape.
  5. Wait 100 ms.
  6. Press Ctrl+Z.
  7. Wait 100 ms.
  8. Observe the paragraph text.
  9. Press Ctrl+Z.
  10. Observe the paragraph text.
- Expected: (desirable) the first Ctrl+Z removes `ab`.
- Pass/Fail check: after step 6 the paragraph is empty.

### V-0590 | The Ctrl+wheel accumulator resets after 300 ms without wheel events
- Conventions: set 2
- Manual-only: no
- Area: View / zoom wheel
- Source: src/commands/keymap.ts:49-81
- Preconditions: Fresh start (empty storage, one empty tab, caret in the empty paragraph). Mouse over the editor at (400, 300).
- Steps:
  1. Hold Ctrl.
  2. Scroll down by deltaY 20.
  3. Wait 400 ms.
  4. Scroll down by deltaY 40.
  5. Wait 50 ms.
  6. Read the zoom cell.
- Expected: `100%` (20 + 40 never add up).
- Pass/Fail check: Zoom cell as stated.

### V-0591 | Ctrl+M still toggles inline math while the OS input method is in Korean mode
- Conventions: set 3
- Manual-only: yes
- Area: Keyboard shortcuts / Korean layout
- Source: src/editor/keys.ts:7-13, src/editor/nodes/mathNodeView.ts:332-345
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise. Real Chrome with the Korean IME switched to Korean (한) mode.
- Steps:
  1. Press Ctrl+M
  2. Observe the text of `.status [data-status="mode"]`
  3. Switch the IME to English, press the keys x, then switch back to Korean
  4. Press Ctrl+M
  5. Observe the text of `.status [data-status="mode"]`
- Expected: First Ctrl+M enters math (수식 모드); the second exits (문장 모드) although e.key is a jamo/Process.
- Pass/Fail check: Mode cell readings "수식 모드" then "문장 모드".

### V-0592 | Editing a note whose stored time lies in the future still moves its time forward by at least one millisecond
- Conventions: set 2
- Manual-only: no
- Area: Notes / time
- Source: src/state/workspace.ts:256-258
- Preconditions: Browser at http://localhost:5173/ with any state; clipboard permission granted.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"S","titleEdited":true,"updatedAt":9000000000000,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"future"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":1,"openTabIds":["aaa"],"activeTabId":"aaa"}`.
  4. Reload the page and wait 300 ms.
  5. Press End.
  6. Type `X`.
  7. Wait 700 ms.
  8. Read `updatedAt` of the stored note.
  9. Press Ctrl+O.
  10. Read the item time.
- Expected: `updatedAt` 9000000000001; dialog time `3월 14일` (year 2255).
- Pass/Fail check: As stated.

### V-0593 | Typing sim in an inline math field converts it to \sim
- Conventions: set 3
- Manual-only: no
- Area: Inline shortcuts
- Source: src/editor/mathlive/shortcuts.ts:64, src/editor/mathlive/shortcutCatalog.ts:141, src/editor/mathlive/setup.ts:23
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+M
  2. Press the keys s, i, m one at a time
  3. Wait 150 ms
  4. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
  5. Press Escape
- Expected: The math field value is `\sim`.
- Pass/Fail check: `document.activeElement.value` equals `\sim` exactly (read before the final Escape).

### V-0594 | Typing \alpha then Ctrl+M completes the command and exits the math in one step
- Conventions: set 1
- Manual-only: no
- Area: MathLive latex mode
- Source: src/editor/nodes/mathNodeView.ts:342-345,470-474,505-508
- Preconditions: Fresh start.
- Steps:
  1. Press Ctrl+M.
  2. Press the keys \, a, l, p, h, a one at a time.
  3. Press Ctrl+M.
  4. Observe focus and the editor JSON.
- Expected: focus in text; math latex `\alpha` (not lost, not empty).
- Pass/Fail check: JSON latex `\alpha`; activeElement `.ProseMirror`.

### V-0595 | A stored session with version 2 is ignored and defaults are used
- Conventions: set 2
- Manual-only: no
- Area: Persistence / session sanitising
- Source: src/state/session.ts:34-53
- Preconditions: Browser at http://localhost:5173/ with any state.
- Steps:
  1. Run `localStorage.clear()` in the console.
  2. Set localStorage key `simplelatex:note:aaa` to `{"version":1,"id":"aaa","title":"A","titleEdited":false,"updatedAt":5,"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"a"}]}]}}`.
  3. Set localStorage key `simplelatex:session` to `{"version":2,"openTabIds":["aaa"],"activeTabId":"aaa","zoom":200}`.
  4. Reload the page and wait 300 ms.
  5. Observe the `.tab` elements in order (titles, and which has class `on`).
  6. Read the zoom cell.
- Expected: One tab `제목 없음` (note A is not opened); zoom `100%`.
- Pass/Fail check: As stated.

### V-0596 | Zoom changes only the editor area, not the tab bar, menu bar or status bar
- Conventions: set 1
- Manual-only: no
- Area: zoom scope
- Source: src/state/zoom.ts:21-22
- Preconditions: Fresh start.
- Steps:
  1. Observe the computed font-size of `.tab-title`, `.bar .menu` and `[data-status="zoom"]`.
  2. Press Ctrl+= five times.
  3. Observe the same three font-sizes.
- Expected: unchanged.
- Pass/Fail check: values equal before and after.

### V-0597 | When the page becomes hidden the pending save is written immediately
- Conventions: set 2
- Manual-only: no
- Area: Autosave / visibilitychange
- Source: src/state/workspace.ts:316-318,328
- Preconditions: Fresh start.
- Steps:
  1. Press the keys v, i, s one at a time.
  2. Within 100 ms, make the page hidden (switch to another browser tab, or in the console define `document.visibilityState` as `'hidden'` and dispatch `new Event('visibilitychange')` on `document`).
  3. Observe `[data-status="save"]` and localStorage note keys.
- Expected: `자동 저장됨`; a `simplelatex:note:*` key holding `vis` exists without waiting 500 ms.
- Pass/Fail check: note key present immediately.

### V-0598 | Ctrl+Enter inside block math is blocked and adds neither a MathLive placeholder row nor an aligned line
- Conventions: set 3
- Manual-only: no
- Area: Block math / key handling
- Source: src/editor/nodes/mathNodeView.ts:365-367
- Preconditions: Open the app URL (http://localhost:5173/ by default) with empty localStorage for the origin (DevTools console: `localStorage.clear()`, then reload). After the reload exactly one tab titled "제목 없음" is open and active, the editor (`#editor .ProseMirror`) has keyboard focus with the caret at line 1, column 1, the status bar is visible, zoom is 100%, the shortcut panel and all popups are closed, the clipboard may hold anything. Browser window/viewport 1200x800 unless stated otherwise.
- Steps:
  1. Press Ctrl+Shift+M
  2. Press the key x
  3. Press Ctrl+Enter
  4. Press the key y
  5. Observe `document.activeElement.tagName` and, if it is MATH-FIELD, `document.activeElement.value` in the DevTools console
- Expected: Field value "xy".
- Pass/Fail check: `document.activeElement.value === "xy"`.

### V-0599 | Typing => inside math produces \Rightarrow
- Conventions: set 1
- Manual-only: no
- Area: inline shortcuts / relations
- Source: src/editor/mathlive/shortcutCatalog.ts:138
- Preconditions: Fresh start (caret in the empty editor, English keyboard layout).
- Steps:
  1. Press Ctrl+M.
  2. Press the keys =, > one at a time (about 35 ms apart).
  3. Wait 200 ms.
  4. Observe `document.activeElement.value` (the focused `math-field`).
- Expected: `\Rightarrow`.
- Pass/Fail check: field value exactly `\Rightarrow`.

### V-0600 | Enter right after an inline math at the end of a line starts a new paragraph without touching the math
- Conventions: set 1
- Manual-only: no
- Area: text editing with math
- Source: ProseMirror default
- Preconditions: Fresh start.
- Steps:
  1. Press the key a.
  2. Press Ctrl+M.
  3. Press the key x.
  4. Press Escape.
  5. Press Enter.
  6. Press the key b.
  7. Press Ctrl+Shift+C.
  8. Observe the clipboard.
- Expected: `a$x$\n\nb`.
- Pass/Fail check: exact string.
