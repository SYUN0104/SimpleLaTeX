# SimpleLaTeX — Manual checklist (Phase 5, real Chrome)

This list collects only what automated tests cannot reproduce (the Korean IME, keyboard shortcuts the browser handles, pasting into other apps). Go through it once before a release and after any change to key handling or focus. It assumes the Windows Korean IME (Dubeolsik).

**A. Korean input (text)**
1. In an empty note, type Korean mixed with digits and spaces, such as `질량이 2배가 되면` (Korean IME test input, "if the mass doubles"). No characters are dropped or doubled.
2. Type Korean right before and right after inline math (`힘 $F$ 는` (Korean IME test input, "the force $F$ is")). The character being composed does not go into the math and is not garbled.
3. During Hangul composition (only `ㅎ` typed), press `Ctrl+M` → the composed character stays in the text and math opens.
4. During Hangul composition, press `Enter` → the paragraph splits and the character stays.

**B. Math in Korean input mode**
1. In Korean input mode, press `Ctrl+M` and then any key → the character does not go into the math, and the switch-to-English notice briefly appears in the status bar.
2. In Korean input mode, press `Ctrl+Z` / `Ctrl+Y` inside math → the document undo / redo runs once per press.
3. In Korean input mode, press `Enter` inside block math → a line is added.
4. After switching to English input, `sqrt`, `vec` and `alpha` turn into math as inline shortcuts.

**C. Tab and note names (Phase 4)**
1. Press `F2`, type a Korean name in the rename box and press `Enter` → the name is confirmed up to the last character.
2. While renaming, with a character still being composed, press `Esc` → the rename is canceled and the original name remains.
3. Typing Korean while the open-note dialog (`Ctrl+O`) is showing closes the dialog (the input does not go into a hidden element).

**D. Shortcut panel search (Phase 5)**
1. Type Korean such as `제곱` (Korean IME test input, "square") in the search box → the list is filtered each time a character finishes composing, and the characters are not garbled.
2. Press `Esc` twice in the search box → the query is cleared, and then focus returns to the editor.

**E. Intercepting browser shortcuts**
1. `Ctrl+O`, `Ctrl+S`, `Alt+N`, `F2` and `Ctrl+/` are handled by the app and do not open browser features (open file, save page, address bar and so on).
2. `Ctrl+휠` (Ctrl + mouse wheel) and `Ctrl` + `+` / `-` / `0` change only the zoom of the note text, not the browser zoom. The text size of the tab bar, menu bar and status bar stays the same.

**F. Pasting into other apps (Phase 2 and 3)**
1. Copy a note that mixes text with inline, block and multi-line math using `Ctrl+Shift+C`, and paste it into Obsidian and Notion → the math renders.
2. Select only part of it, copy with `Ctrl+C` and paste → same result.

**G. Backup (Phase 5)**
1. `설정` (Settings) → `모든 노트 내보내기…` (Export all notes…) → `simplelatex-backup-날짜.json` (`날짜` = date; the real name is `simplelatex-backup-YYYY-MM-DD.json`) is downloaded.
2. In another Chrome profile (or after clearing storage), choose `가져오기…` (Import…) → confirm dialog → the notes appear in the open-note dialog, with the same content and math.
