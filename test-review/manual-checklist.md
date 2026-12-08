# SimpleLaTeX — manual checklist from the test review

The 79 MANUAL items and 3 RECHECK items from the test review, merged where they duplicate each other. Work through them by hand in real Chrome on Windows with `npm run dev` running (http://localhost:5173/). The V-ids name the full procedures in `verifier/part-NN.md`.

"Fresh start" = DevTools console `localStorage.clear()`, then reload. Unless a step says otherwise, the Windows input method is English.

Record each result as ✅ / ❌ with a note.

## 1. Korean IME (switch the input method to 한글 mode before the step)

- [ ] **1.1 Ctrl+M with 한글 mode on.** In text, Ctrl+M inserts an inline math and focuses it (`수식 모드`). Type `x` in English, switch to 한글 mode, Ctrl+M exits the math (`문장 모드`) and keeps `x`. — V-0442, V-1731, V-1061, V-0591
- [ ] **1.2 Ctrl+Shift+M with 한글 mode on** inserts block math with focus in it (`수식 모드`). — V-1308
- [ ] **1.3 Alt+N with 한글 mode on** opens a new active `제목 없음` tab on the right, and no jamo lands in either note. — V-0062, V-0106, V-0293
- [ ] **1.4 Ctrl+O, Ctrl+S, Ctrl+Shift+C with 한글 mode on** open the dialog, download the file, copy all (with the notice). — V-1013
- [ ] **1.5 Ctrl+Shift+C during a Hangul composition in text** (type `하` without finishing) copies text containing `하` and shows the notice. — V-0109
- [ ] **1.6 Ctrl+Z in a math field with 한글 mode on** (after typing `x` `y` in English) uses the document undo: the value returns to `x`, or the whole math insert is undone, just as in English mode. — V-0914, V-1280, V-1290
- [ ] **1.7 Hangul typed inside math**: when composition starts the status shows `수식 모드 · 영문으로 전환하세요`; no Hangul appears in the math; after switching back to English, typing continues normally (`x`, `xy`). — V-0927, V-0140, V-0398
- [ ] **1.8 Korean in text**: type `안녕`, Enter, `하세요` → two paragraphs `안녕` / `하세요`, no stray jamo; the Enter that ends the composition does not split a syllable. — V-1676
- [ ] **1.9 Undo after a Korean word**: one Ctrl+Z removes the whole word (the paragraph is empty), not one jamo. — V-1347
- [ ] **1.10 Rename box (F2) with Korean**: typing `가나` (or `한`) and pressing Enter while the last syllable is still composing only finishes the composition and keeps the box open; the second Enter commits. The title is stored without a trailing jamo (`가나`, `한`, `가`, `수학`). — V-0806, V-1263, V-0456, V-0844
- [ ] **1.11 Composition starting while the open-note dialog (Ctrl+O) is open** closes the dialog; the character goes to the editor at the caret or nowhere, never into a hidden element. Record where it lands. — V-1593, V-0962, V-1691
- [ ] **1.12 Composition starting while the settings popover is open** closes the popover. Record whether the jamo lands in the note. — V-1133, V-0523, V-0931
- [ ] **1.13 Shortcut panel search box (Ctrl+/) with Korean**: typing `분수` filters the rows live (the `분수 /` row shows); Esc while still composing finishes the composition and does not clear the query. — V-0980, V-1260

## 2. Shortcuts the browser may reserve

- [ ] **2.1 Ctrl+N, Ctrl+T (and Ctrl+W)** belong to the browser: the app creates or closes no note; its tab list and text are unchanged. Do not press Ctrl+W on unsaved work. — V-0739, V-0260, V-0361
- [ ] **2.2 Ctrl+S** downloads `<title>.md` and never opens Chrome's "Save page as" dialog. — V-1209, V-1453, V-0044
- [ ] **2.3 Ctrl+O** opens only the app's open-note dialog, not Chrome's file dialog. — V-1362, V-0044
- [ ] **2.4 Ctrl+Shift+C** copies the note with the notice and never opens the DevTools element picker; pasting shows the text (`abc`, `hello`). — V-1111, V-0294, V-0467
- [ ] **2.5 Ctrl+/** toggles the shortcut panel. — V-0667
- [ ] **2.6 Alt+N** creates a note and opens no Chrome menu. — V-1123
- [ ] **2.7 F2** opens the rename box on the active tab, focused. — V-0975
- [ ] **2.8 F5 while the settings popover is open** (after typing `ab`) reloads the page, and `ab` is kept. — V-0616 (RECHECK: automated F5 does not reload)

## 3. Zoom

- [ ] **3.1 Ctrl+= / Ctrl+- and Ctrl+wheel** change only the editor zoom (zoom cell `120%` after two Ctrl+=); Chrome shows no page-zoom magnifier in the address bar and the page stays at 100%. — V-0064, V-1392, V-0044
- [ ] **3.2 Touchpad pinch / two-finger Ctrl+scroll** zooms the editor in a few 10% steps at a controllable rate, not tens of steps, and never zooms the whole page. — V-0766, V-0036 (needs a touchpad)
- [ ] **3.3 macOS only: Cmd+= / Cmd+- / Cmd+0** give `110%` then `100%`; browser zoom unchanged. — V-1639 (skip without a Mac)

## 4. Downloads

- [ ] **4.1 Korean title**: a note titled `원의 방정식` (or `한글노트`) saved with Ctrl+S appears in Chrome's downloads list as `원의 방정식.md` (`한글노트.md`), content `원의 방정식` + line break. — V-1594, V-1460

## 5. Pasting into other applications

- [ ] **5.1 Notepad**: select `abc` + math `x^2` + `def` in the app, real Ctrl+C, paste into Notepad → `abc $x^2$ def`. Also check that multi-line copies keep their line breaks. — V-1342, V-1176
- [ ] **5.2 Notion**: pasting a copy holding `$\sqrt{x}$` / `$x^2$` loses no characters (Notion may turn it into an inline equation). — V-1113, V-0820
- [ ] **5.3 Obsidian**: Ctrl+Shift+C output with Korean text, an inline fraction and an aligned block renders: inline math inline, the block as two aligned display lines. — V-1789, V-0736

## 6. Backup import and the file chooser

- [ ] **6.1 Cancel in the file chooser** of gear → `가져오기…` keeps the settings popover open. — V-1773, V-0319
- [ ] **6.2 A backup file larger than 20 MB** is rejected at once with `백업 파일을 읽지 못했습니다`. — V-1124

## 7. Window, tab and browser switches

- [ ] **7.1 Alt+Tab away and back while editing math** (`x+1`): the math keeps focus and content; typing continues inside it. — V-0242
- [ ] **7.2 Switch windows while typing a `\command`** (`\sin` half typed): on return the command is still open and can be finished (math `\sin`). — V-1328
- [ ] **7.3 Switch windows while an empty math has focus**: on return the math still exists and receives `x`. — V-1481
- [ ] **7.4 Switch windows while the rename box is open**: on return the box is still open and focused with the typed text; typing continues (`Win` → `WinX`). — V-1747, V-1548
- [ ] **7.5 Switch to another browser tab right after typing** `vis`: the note is saved at once (storage holds `vis`; status `자동 저장됨` on return). — V-1816
- [ ] **7.6 Close the browser tab right after typing** `bye` and reopen the app: `bye` is there. — V-1331
- [ ] **7.7 Quit and restart Chrome**: tabs (`first`, `second`, active `third`), zoom 110%, dark theme and the open panel are restored exactly. — V-0695
- [ ] **7.8 Two browser tabs on the same note**: the last writer wins without warning (known limitation, spec §3.5). Record the result. — V-1339, V-1201

## 8. Theme, layout, environment

- [ ] **8.1 With `시스템 따름`, switch Windows between light and dark** while the app is open: the app theme changes immediately. — V-0373
- [ ] **8.2 Window width 600 px with the shortcut panel open**: the editor text wraps inside its area, the panel does not cover it, the status bar is fully visible. — V-0738
- [ ] **8.3 Clipboard permission denied for the site** (site settings): Ctrl+Shift+C shows `복사하지 못했습니다`, or the copy still succeeds. Record which. — V-1435
- [ ] **8.4 Site storage blocked** (cookies and site data blocked for localhost): the app still opens with one `제목 없음` tab; after typing the status shows `저장 실패`. — V-0691
- [ ] **8.5 Status bar hidden (보기 → 상태 표시줄) while a save fails**: no warning is visible anywhere. Record whether that is acceptable (spec-silent item S15 in the bug report). — V-1544
- [ ] **8.6 Typing the characters ∂ and ∆** into a math field (for example from the Windows emoji/symbol panel, Win+.) gives `\partial` and `\Delta`. — V-0461, V-0671

## 9. Keyboard layouts (optional: needs an AZERTY layout installed)

- [ ] **9.1 AZERTY**: Ctrl + the key labelled M inserts math (the comma key at the QWERTY M position does not); Ctrl + the key labelled O opens the dialog; Ctrl+S downloads; the panel opens, or the limitation is recorded. — V-0240, V-0547, V-1443

## 10. Re-checks of items explained during triage (optional)

- [ ] **10.1 Home right after leaving inline math** (bug report defect 7): type `ab`, Ctrl+M, `x`, Esc, then Home at once. Check whether a human's normal speed hits the ~200 ms window. — V-0231 (RECHECK), V-0035, V-0446
- [ ] **10.2 Dates in the open-note list depend on the time zone**: with Windows set to Seoul time, a note with `updatedAt: 1` lists as `1월 1일`. — V-1191 (RECHECK)
