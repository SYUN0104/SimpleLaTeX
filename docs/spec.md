# SimpleLaTeX — Spec

The confirmed spec, screen design, keyboard shortcuts and inline shortcuts, research findings, tech stack and structure of a minimal LaTeX input editor for writing out problem solutions. Section numbers continue in the development plan (`PLAN.md`, local-only); §9 onward (development phases, risks, workflow) live there. The manual checklist is [`manual-checklist.md`](manual-checklist.md), and the screen mockup is [`mockup.html`](mockup.html).

---
## 1. Summary of decisions

| Item | Decision |
|---|---|
| Form | Local web app (runs in the browser) |
| Screen | Windows 11 Notepad layout: tab bar / menu bar / editor area / status bar |
| Theme | Dark theme by default. Follows the Windows setting (light/dark) and can be fixed in settings |
| Entering math mode | `Ctrl+M` (inline), `Ctrl+Shift+M` (block) |
| Math placement | Inline + block + multi-line alignment at the equals sign |
| Automatic conversion | Desmos-style inline shortcuts (`sqrt`, `/`, `vec`, `sinh` …). The list is in §5 |
| Vector notation | `vec` → `\vec{F}` (arrow). Bold is `bf` |
| Korean IME | The user switches between Korean and English input manually. Math mode reacts only to English input |
| Copy and export | Text as is, math as `$...$` / `$$...$$` |
| Notes | Multiple notes open in tabs, with autosave |
| Zoom | `Ctrl+휠` (Ctrl + mouse wheel) and `Ctrl` + `+` / `-` zoom the text in and out |
| Shortcut panel | A panel opened from the `보기` (View) menu and the keyboard icon on the right |

---

## 2. Screen layout (final design)

The visual reference is [`docs/mockup.html`](mockup.html). Where the description below and the mockup differ, follow the mockup; for items the mockup does not show (the open-note dialog, the settings popover), follow the description below.

```
┌──────────────────────────────────────────────────────────────┐
│ ▤  전자기 과제   │ 역학 3번  ✕ │  +                           │ tab bar (33px)
├──────────────────────────────────────────────────────────────┤
│ 파일 편집 보기          ƒ  √  ⧉                       ⌨  ⚙  │ menu bar (30px)
├──────────────────────────────────────────┬───────────────────┤
│                                          │ 단축키 일람       │
│  editor area: text mixed with math       │ (only when open)  │
│                                          │                   │
├──────────────────────────────────────────┴───────────────────┤
│ 줄 1, 열 24 │ 132자 │ 수식 모드           100% │ 자동 저장됨 │ status bar (24px)
└──────────────────────────────────────────────────────────────┘
```

### 2.1 Tab bar
- The app icon on the left, then the tabs of the open notes, and `+` (new note) at the end.
- Tabs have a fixed width (150px). Only the selected tab continues into the body in the same background color and shows its close button (✕). Other tabs show ✕ on hover.
- When there are more tabs than fit, the tab bar scrolls horizontally.
- There are no window minimize or close buttons (the browser's are used).

### 2.2 Menu bar
- Left: `파일` (File) `편집` (Edit) `보기`. Borderless 12px text, with a faint background only on hover.
- Center: 3 icons — inline math, block math, and copy all as LaTeX. Hovering shows the name and the keyboard shortcut.
- Right: shortcut panel (keyboard icon), settings (gear icon).

Menu items:

| Menu | Item | Keyboard shortcut |
|---|---|---|
| `파일` (File) | `새 노트` (New note) | `Alt+N` |
| | `노트 열기` (Open note) | `Ctrl+O` |
| | `이름 바꾸기` (Rename) | `F2` |
| | `파일로 내보내기` (Export to file) | `Ctrl+S` |
| | `노트 삭제` (Delete note) | |
| `편집` (Edit) | `실행 취소 / 다시 실행` (Undo / Redo) | `Ctrl+Z` / `Ctrl+Y` |
| | `인라인 수식 넣기` (Insert inline math) | `Ctrl+M` |
| | `블록 수식 넣기` (Insert block math) | `Ctrl+Shift+M` |
| | `전체를 LaTeX로 복사` (Copy all as LaTeX) | `Ctrl+Shift+C` |
| `보기` (View) | `단축키 일람` (Shortcut panel) | `Ctrl+/` |
| | `확대 / 축소 / 원래 크기` (Zoom in / Zoom out / Original size) | `Ctrl` + `+` / `-` / `0` |
| | `상태 표시줄` (Status bar) | |

- Details (fix loop, 2026-12-17):
  - `보기 → 상태 표시줄` shows a check mark while the status bar is visible: the same check as the theme items in settings, in the shortcut column (D-13).
  - An open menu closes on any key other than a modifier alone, and the key still does its own work (a character is typed into the editor or the math, `Ctrl+O` opens the open-note dialog). `Esc` closes only the menu, even while math is being edited. Keys that only switch the input mode (`한/영`, `한자`, `AltGr`, `NumLock`, like `CapsLock`) leave the menu open, as a modifier alone does (D-02).

### 2.3 Editor area
- A blank page with only margins. Text and math mix in one document.
- Only the math being edited is shown with an accent-color border and a faint background. All other math has no decoration and looks like body text.
- Block math is centered.

### 2.4 Shortcut panel
- Closed by default. When opened, it attaches to the right of the editor area, about 214px wide. It can stay open beside the text while writing.
- A search box at the top, and below it a list by category: `모드` (Modes) / `파일·편집` (File / Edit) / `보기` / `수식 입력` (Math input) (§5 A–G).
- The list is generated automatically from the actual keyboard shortcut and inline shortcut definitions, so what it shows never drifts from what the keys do.
- The open/closed state is remembered.
- Details (Phase 5, user-confirmed 2026-12-04): `수식 입력` is divided into the §5 subgroups (`구조` (Structure), `함수` (Functions), `그리스 문자` (Greek letters), `미적분·벡터해석` (Calculus and vector analysis), `물리 표기` (Physics notation), `관계·연산 기호` (Relations and operators), `단위` (Units)). The title and the search box stay at the top when the list scrolls. Opening and closing the panel leaves the focus in the editor or the math field unchanged. Each Greek-letter row shows the glyph its command renders in MathLive (`epsilon` ϵ, `varepsilon` ε, `phi` ϕ, `varphi` φ; fix loop F-13). If the search box loses the focus with nowhere for it to go (a click on empty tab-bar space, for example), the focus returns to the editor at the previous caret, or to the math being edited if the search box was entered from math (fix loop D-03). Switching to another window and back while the search box has the focus keeps that math, so a later `Esc` or a click on empty tab-bar space still returns to it.

### 2.5 Status bar
Five cells separated by vertical dividers.

| Cell | Content |
|---|---|
| Line, column | The line is the paragraph number, the column is the position within the paragraph (a formula counts as one column) |
| Character count | Character count of the text (math excluded) |
| Mode | `문장 모드` (text mode) / `수식 모드` (math mode). Math mode is shown in the accent color. When Korean is typed inside math, `영문으로 전환하세요` (Switch to English input) appears here briefly |
| Zoom | `100%`. Clicking it resets the zoom to 100% |
| Save state | `자동 저장됨` (Autosaved) / `저장 중…` (Saving…) / `저장 실패` (Save failed) (the failure is shown in the warning color) |

### 2.6 Settings (gear)
One small popover covers everything.
- `테마` (Theme): `시스템 따름` (Follow system) (default) / `어둡게` (Dark) / `밝게` (Light)
- `백업` (Backup): export all notes to a single file / import
- Details (Phase 5, user-confirmed 2026-12-04): It opens below the gear and looks like the menu dropdowns. Three theme items (the chosen one checked) / divider / two backup items. Import goes through a confirm dialog; it adds notes that do not exist yet, and where the same note exists it keeps the more recently edited copy. Imported notes are not opened in tabs; they are opened from the open-note dialog (`Ctrl+O`).
- Import details (fix loop, 2026-12-17): empty notes whose title was not changed by hand are skipped: they are not counted, stored or listed (an empty note that was renamed is imported) (F-10). If the file has entries that cannot be read as notes, the import notice ends with `(읽을 수 없는 노트 M개 건너뜀)` (Skipped M unreadable notes), e.g. `노트 2개를 가져왔습니다 (읽을 수 없는 노트 1개 건너뜀)`, and stays 4 s; without such entries the notices are unchanged (D-05).

### 2.7 Colors and sizes (initial values)

| | Dark theme | Light theme |
|---|---|---|
| Tab bar background | `#202020` | `#f3f3f3` |
| Body and menu bar background | `#272727` | `#ffffff` |
| Text | `#ffffff` / secondary `#c5c5c5` | `#1a1a1a` / secondary `#5f5f5f` |
| Divider | white 8% | black 8% |
| Accent color | `#60cdff` | `#005fb8` |

- Font: the UI shell uses the system font (Malgun Gothic / Segoe UI) at 12px. Body text is 15px multiplied by the zoom level.
- Menus and icons have no border and 4px rounded corners, and get a background only on hover.
- Colors are CSS variables, so a theme switch changes them all at once.

---

## 3. Features

### 3.1 Text mode (default)
- Korean and English text is typed as in an ordinary text editor. `Enter` splits paragraphs.
- There is no formatting (bold, headings, lists).
- `Tab` and `Shift+Tab` in text do nothing: the focus and the caret stay in the editor and nothing is inserted. Inside math, `Tab` still exits the math (MathLive `move-out`) (fix loop D-01).

### 3.2 Math mode
- `Ctrl+M`: creates inline math at the cursor and enters it.
- `Ctrl+Shift+M`: creates block math on a new line and enters it.
- Exit: `Esc`, pressing `Ctrl+M` again, or `→` at the end of the math (`←` at the start).
- When the cursor reaches math from the text with the arrow keys, it moves into the math. Clicking math with the mouse also enters it.
- Exiting an empty formula or pressing `Backspace` in it deletes the formula.
- Detailed behavior (set in Phase 1, 2026-12-02):
  - `Enter` inside inline math exits to after the math. `Enter` inside block math adds a line (§3.3).
  - While a LaTeX command is being typed after `\`, `Enter` and `Esc` confirm the command and `Backspace` deletes only the typed characters (MathLive default behavior). The math is not considered empty at that point.
  - In text, `Backspace` right after math and `Delete` right before math do not delete the math; they move into it (this prevents deleting a long formula in one keystroke by mistake).
  - `Backspace` right after a symbol produced by an inline shortcut deletes only the last typed character (Desmos style; user decision: option A): `3km` ⌫ → `3k` (then `g` → 3 kg), `alpha` ⌫ → `alph`, `sinh` ⌫ → `sin`, `->` ⌫ → `-`. Further `Backspace` presses also revert one character at a time (`alpha` `b` ⌫⌫ → `alph`, `sinh` ⌫⌫ → `si`). This applies only right after an inline shortcut is typed. After the caret is moved with the arrow keys or a click, or after an automatic conversion that is not an inline shortcut (closing brackets, `2e3` → 2×10³), MathLive's default behavior applies (the whole symbol is deleted). Inline shortcuts that create placeholders, such as `sqrt` and `vec`, also keep the default behavior.
  - `Shift+Backspace` behaves exactly like `Backspace`, in math (every rule above, empty math, empty lines of multi-line math, a LaTeX command being typed) and in text (right after math it moves into the math) (fix loop D-12, 2026-12-17).
  - `Ctrl+M` with text selected does not delete the selection; it inserts math at the end of the selection.
  - `Ctrl+Shift+M` places block math as follows: in an empty paragraph, in place of that paragraph; at the end of a paragraph, after it; at the start, before it; in the middle, it splits the paragraph and fills the gap. There is always a paragraph after block math. A note whose document ends with block math (stored or imported) gets an empty paragraph after it when it is opened; the stored note gets it at its next save (fix loop F-12).
- Fix loop details (2026-12-17):
  - Math that is inserted and left untouched restores the document exactly as it was before `Ctrl+M` / `Ctrl+Shift+M` (a paragraph split by block math is joined again, the paragraph added after the block is removed, the caret returns to where it was; with `↑` / `↓` out of inline math it goes to the line above / below instead) and leaves no undo step, whichever way it is left (`Esc`, `Ctrl+M`, an arrow key, `Backspace`, a click elsewhere, a note switch). The next `Ctrl+Z` undoes the edit before. This also holds when the focus moves straight from the fresh empty math into another formula, except for block math inserted in the middle of a paragraph: then the empty block is removed, the halves stay split, and one `Ctrl+Z` joins them again (rejoining them re-creates the views of the second half, which would destroy the focused formula if it is there; the app does not tell the cases apart).
  - Undo after deleting a formula's characters one by one: the document follows each committed keystroke, and an empty value is never committed. So after `xy` ⌫ ⌫ and the removal of the emptied formula, `Ctrl+Z` brings the formula back with the last non-empty value (`x`), and the next `Ctrl+Z` gives `xy`. Deleting everything at once (select all, `Backspace`) restores the whole formula with one `Ctrl+Z`. (Kept as is: D-08.)
  - After leaving math, keys act on the text at once (`Home` / `Ctrl+Home` right after `Esc` move the caret immediately). The same holds whenever the app hands the focus back to the editor: from the shortcut search box, a dialog, a note switch, undo / redo from the menu.
  - Leaving math with an arrow key happens once MathLive has finished that keystroke. `↑` out of block math that is the first block creates an empty paragraph above and puts the caret there; a key typed right after lands there.
- Convenience details (2026-12-17):
  - Leaving a subscript (C-01): with no selection, at the end of a non-empty subscript, `=` `<` `>` `*` `^` `/` leave the subscript before they are typed (`v_0=` → v₀ =, `v_0^2` → v₀², `v_0/t` → `\frac{v_0}{t}`). `+` and `-` leave it too, except behind an italic `i` `j` `k` `l` `m` `n`, where the next key decides: a digit or `i` `j` `k` `n` keeps the operator inside (`a_n+1` → `a_{n+1}`), anything else moves it out first (`E_k+E_p`). An arrow key, `Space`, `Esc`, `Backspace`, a click or leaving the math ends the wait with the operator inside. `)` and `]` leave it when their opening bracket is outside the subscript or there is none (`f(x_0)`), and `|` when it closes an absolute value opened before the subscript and no `|…|` is open inside the subscript (`|v_0|` → `\left|v_0\right|`, also in the `abs` template); otherwise it opens a new `|…|` inside the subscript as before (`x_|a|` → `x_{\left|a\right|}`). Letters, digits and other keys stay. The lower limits of `\lim`, `\min`, `\max`, `\log` and other operator names keep every key (`\lim_{x\to0^{+}}`); those of `\sum`, `\prod`, `\int`, `\oint` keep every key except `^`, which goes to the upper limit (`sumi=1^n` → `\sum_{i=1}^{n}`). Operator and relation shortcuts typed with symbols (`->` `<=` `>=` `!=` `~~` `+-` `:=`) still convert and the result ends up after the subscript (`...` gives `\ldots` inside), even when their first character went into it, unless the result would be the subscript's only content (`x_!=` → `x_{\ne}`); shortcuts typed with letters (`in`, `times`, `alpha`, `divv`) stay in the subscript like any letter (`x_0in` → `x_{0\in}`). When a shortcut converts after its first character went into the subscript and the result is moved out, `Backspace` right after it deletes the whole symbol (`x_0!=` ⌫ → `x_0`); a shortcut that converted outside keeps the one-character rule above (`x_0->` ⌫ → `x_0-`). In a subscript that ends with an accent, the accent is left first, then the subscript (`x_vecv=` → `x_{\vec{v}}=`); `/` there makes the accent the numerator of a fraction inside the subscript. The rule only looks at the caret position, so `=` cannot be typed at the end of a non-empty subscript; it is off while a LaTeX command is typed after `\` (`x_\alpha=` → `x_{\alpha=}`, while `x_alpha=` → `x_{\alpha}=`).
    - Known costs: `a_n + 1` meant as a sum needs `→` after `a_n`; `t_1/2` gives `\frac{t_1}{2}`. For `t_{1/2}`, type `/` first in the empty subscript: `t_` `/` `1` `↓` `2` gives `t_{\frac{1}{2}}`. Typed faster than about 10 ms per key (a macro, not a person), a letter just made upright by `rm` still counts as italic (`v_rmn+` waits inside). A keyboard layout where `^` is a dead key falls back to MathLive's default.
  - `↑` / `↓` inside inline math (C-02): MathLive still moves inside the formula where it can (between numerator and denominator). From a subscript or lower limit, `↑` goes to the superscript or upper limit of the same atom if it already has one, and `↓` the other way; the caret lands at the position nearest to its x, and a placeholder there is selected. A missing one is not created. Otherwise the caret leaves the math for the visual line above / below at about the same horizontal position, as in Notepad: wrapped lines of the same paragraph count, a shorter line gives its end, and an empty paragraph receives the caret. Block math there is entered (`↓` at its start, `↑` at the end of its last line). Inline math there is not entered; the caret goes beside it, on the side nearer to its x. With no line above / below, `↑` leaves before the math and `↓` after it, as before. Empty math is still deleted on the way out. Block math is unchanged.
    - Known costs: `Shift+↑` / `Shift+↓` where MathLive cannot move inside inline math act like `↑` / `↓` (the selection is not extended). At a soft wrap after a space, the caret lands after the space, as Chrome's own `↑` / `↓` do. Entering block math this way does not scroll the page to it.
  - A click in the blank space beside block math, from the text or from math, enters that math: single-line block math at its end (click on the right) or start (click on the left), multi-line block math as in §3.3. A drag that starts there enters the math instead of starting a text selection.
- Hangul composition input does not go into math and is ignored. The status bar briefly shows a notice.
- Inside math, the inline shortcuts in §5 are converted automatically.

### 3.3 Multi-line alignment
- Pressing `Enter` in block math adds a line, and the lines are aligned vertically at the first relation operator of each line (`=`, `<`, `≈` and so on).
- Pressing `Backspace` on an empty line deletes that line.
- To exit block math, press `Esc`, or `↓` at the end of the last line.
- Copy result: `$$\begin{aligned} a &= b \\ &= c \end{aligned}$$`
- Details (set in Phase 3, 2026-12-02):
  - `Enter` inserts an empty line **after** the line with the caret (it does not split the line, even in the middle) and moves to the right cell of the new line. In empty math it does nothing. One `Enter` is one undo step; if the lines it added are removed again by the cleanup on exit (`Enter` then `Esc`), it leaves no undo step at all. `Ctrl/Alt+Enter` does nothing inside math.
  - The alignment point is the first **top-level** relation operator of the line (`=` `<` `>` `\le` `\ge` `\ne` `\approx` `\equiv` `\sim` `\propto` `\to` `\Rightarrow` `\iff` `\overset{?}{=}` and so on; operators inside brackets, groups and matrices are ignored). A line without a relation operator starts at the alignment point.
  - Lines are realigned on `Enter` (that line) and when math is exited (all lines), not while typing. On exit, empty lines are removed, and if only one line remains, `aligned` is unwrapped back into ordinary single-line math. A line where `=` was typed in the left cell is also realigned at this point.
  - `Backspace` on an empty line deletes the line and moves the caret to the end of the previous line. `Backspace` at the start of a cell, with no selection (C-04): at the start of the right cell when the left cell is not empty, it deletes the last element of the left cell, as an ordinary `Backspace` there would. At the start of a line's content (its left cell, or its right cell when the left one is empty; the caret in an empty left cell counts too), not on the first line, the line is appended to the line above and removed. The caret goes to the joint, and the merged line is realigned at its first top-level relation operator: `a&=b` + `&+c` → `a&=b+c`; `&a+b` + `&=c` → `a+b&=c`; `a&=b` + `y&=2` → `a&=by=2`. A command stays apart from a following letter (`\alpha b`). One merge is one undo step. On the first line it does nothing.
  - The caret is always inside a cell (so that input never lands outside the array and `Backspace` never deletes the whole array). `End` goes to the end of the right cell of the caret's line. `Home` goes to the start of its left cell, or of its right cell when the left one is empty. `Ctrl+End` / `Ctrl+Home` go to the end of the last line / the start of the first line, with the same rule for an empty left cell. With `Shift`, the selection is extended to the same place when it stays within one cell; otherwise MathLive's default applies (to the very end / start of the formula). A click beside the formula enters it at the line at the click's height (above the first line: the first; below the last: the last). Right of the formula or of that line's content, the caret goes to the end of the line; left of it, to the start of the line (as `Home`). A click on the formula's content places the caret as usual (C-03). In single-line block math and inline math, `Home` / `End` go to the start / end of the whole formula, as before. `→` at the end of the last line and `←` at the start of the first line also exit.
  - Output: `\begin{aligned} ` + the lines joined with ` \\ ` + ` \end{aligned}`; each line is `왼쪽 &오른쪽` (left &right) or `&오른쪽`. Empty lines are dropped, and a single line is output without `aligned`. A trailing top-level `\\` is removed.

### 3.4 Copy and export
- Drag over a part or select all, then `Ctrl+C` → the clipboard receives mixed LaTeX text.
- `Ctrl+Shift+C` or the copy icon in the center: copies the whole current note.
- `Ctrl+S`: downloads the same content as a `.md` file.
- Rules: inline math becomes `$...$`, block math becomes `$$...$$` on a line of its own, paragraphs are separated by an empty line, and a `$` character in the text becomes `\$`.
- Details (set in Phase 2, 2026-12-02): Empty paragraphs are not output. Math that held only a placeholder box is dropped; math whose structure remains, such as a fraction with both slots empty, comes out as `$\frac{}{}$` (the editor does not treat it as empty math either). When two inline math nodes are adjacent, a space is inserted between them (`$a$ $b$`, so that they are not read as `$$`). A `\` in the text right before `$` is output as `\\`. The copy result has no trailing line break, and the `.md` file ends with a single line break. Until notes get titles (Phase 4), the file name is `제목 없음.md` (Untitled.md).
- The clipboard receives plain text only (if HTML is included, Obsidian and similar apps read the HTML first and the math disappears). For cut and paste inside the app, an app-specific format is added as well, so math stays math.
- `Ctrl+C` inside math copies the whole formula (or the selected part, if there is a selection) as `$...$` / `$$...$$` by the same rules.
- Pressing `Ctrl+Shift+C` briefly shows `전체를 LaTeX로 복사했습니다` (Copied all as LaTeX) in the status bar, unless the note's LaTeX text is empty: when the whole note exports to nothing (only empty lines, spaces or empty math), `Ctrl+Shift+C` and the copy icon do nothing; the clipboard keeps what it held and no notice is shown (C-06).
- Dragging a selection out of the editor carries only plain text: the same `$...$` text as `Ctrl+C`, with no HTML. Dragging inside the editor moves the text with its math; `Ctrl` held during the drop copies it. A drag from one SimpleLaTeX window into another inserts the plain `$...$` text (copy and paste between windows keeps the math) (C-05).
- Output LaTeX follows the compatibility rules in §5 I.
- Math that contains commands that will not render elsewhere (a hand-typed typo such as `\thta`) is copied as is, and the status bar briefly shows `수식 N개에 알 수 없는 명령이 있습니다` (N formulas contain unknown commands) (user decision, 2026-12-02).
- `Ctrl+S`, `Ctrl+Shift+C` and the copy icon first complete a LaTeX command still being typed after `\`, in the field itself (as `Enter` does), so the file and the clipboard hold what is on screen. The math keeps the focus, and the next letter goes after the command (`\pi`, then `x` gives `\pi x`) (fix loop F-01).
- If the math being edited was just emptied, the automatic title used for the `Ctrl+S` file name is taken from the exported content, so name and content agree (`ab` + emptied math → `ab.md`). A title set by hand is always kept (fix loop F-09).
- `Ctrl+S` (or `파일 → 파일로 내보내기`) while the rename box is open first commits the typed name, as `Enter` does: the box closes, the focus returns to the editor, and the file is named after the new title (fix loop D-09).

### 3.5 Notes and tabs
- Notes are kept in browser storage, and open notes appear as tabs.
- `+` or `Alt+N`: a new note. Its title is `제목 없음` (Untitled).
- Title: generated automatically from the first line until the user renames the note (`F2` or double-clicking the tab).
- ✕ on a tab: closes only the tab. The note is not deleted.
- `Ctrl+O`: a list of all saved notes (most recently modified first). Pick one to reopen it.
- `파일 → 노트 삭제` (File → Delete note): deletes the note permanently after a confirmation.
- When the app is reopened, the tabs that were open last and the selected tab are restored as they were.
- Details (set in Phase 4, 2026-12-03):
  - The auto title comes from the first non-empty paragraph (or block math). Math is included as LaTeX, and the title is cut to 40 characters.
  - Rename edits the title in place on the tab. `Enter` confirms, `Esc` cancels, and confirming an empty name reverts to the auto title.
  - Closing the last tab opens a new empty note (there is never a screen without tabs).
  - A note that has no content and has not been renamed is not saved (it disappears when it is closed or when the user switches to another note, and it is not in the open-note dialog either).
  - The open-note dialog is a small list below the menu bar (title + modified time; arrow keys, `Enter`, click). If the note is already open, it switches to that tab.
  - The note delete confirmation uses the browser's built-in confirm dialog.
  - Each note keeps its own undo history while the app is open (undo never steps back into another tab's history). When the app is reopened, the history is empty.
  - If the same app is open in two browser tabs, whichever saved last wins (not handled in v1).
  - When the user switches to another tab, an empty note is removed from storage only; its tab stays. After a reload that tab is gone.
  - A rename value has runs of whitespace collapsed to one and is trimmed at both ends (it is not cut to 40 characters).
  - The undo history of a closed tab is discarded. A reopened note starts with an empty history.
  - New and reopened notes open to the right of the current tab. Closing a tab selects the tab to its right, or the tab to its left if there is none.
  - The `Ctrl+S` file name is the note title (with characters that file names cannot contain replaced) + `.md`.
  - The open-note dialog does not take focus (opening and closing it while editing math leaves the focus in the math).
- Details (fix loop, 2026-12-17):
  - The open-note dialog shows the modified time as `오늘 HH:MM` (today), `M월 D일` (other days of the current year) or `YYYY년 M월 D일` (other years), in local time (D-04).
  - Confirming a rename whose cleaned-up value equals the current title changes nothing: an automatic title stays automatic and keeps following the document, and a hand-set title stays hand-set. Only a different name pins the title (kept as is: D-10).
  - Each save sets the modified time to max(now, previous time + 1 ms). A note whose stored time is in the future (imported from a PC whose clock was ahead, for example) keeps a future time when edited and moves forward 1 ms per save, so it stays newer than its copy in that backup file; the open-note dialog sorts and dates it by that time (kept as is: D-11).

### 3.6 Autosave
- The note is saved 0.5 s after typing stops. It is saved immediately when the user switches tabs and when the window is closed or another window gets focus.
- While saving, the status bar shows `저장 중…`, and `자동 저장됨` when done.
- If saving fails (storage quota exceeded, for example), `저장 실패` stays in the warning color and the content stays on screen. After a failure, every later change is written again, including a change back to the last saved value, so `저장 실패` clears as soon as writing works again (fix loop F-06).
- There is no save button and no "Save changes?" confirmation.

### 3.7 Zoom
- `Ctrl+휠`, `Ctrl` + `+` / `-`: zoom the body text in or out in 10% steps. The range is 50%–300%.
- `Ctrl+0` or clicking the zoom level in the status bar resets it to 100%.
- Only the text and math in the editor area get larger. The tab bar, menu bar and status bar stay the same.
- The zoom level applies to all notes and persists when the app is reopened.
- The app handles these keys instead of the browser's own page zoom.

### 3.8 Theme
- By default the theme follows the Windows setting. Settings can fix it to dark or light.
- Math colors also follow the theme.

### 3.9 Out of scope (not in v1)
- Text formatting (bold, headings, lists, tables), images and graphs
- PDF output, generating a complete `.tex` document
- Cloud sync, collaboration, mobile support
- Evaluating or checking math
- Drawing a custom window frame (turning it into a desktop app)

---

## 4. All keyboard shortcuts

| Category | Action | Key |
|---|---|---|
| `모드` (Modes) | `인라인 수식 넣기 / 나가기` (Insert / exit inline math) | `Ctrl+M` |
| | `블록 수식 넣기` (Insert block math) | `Ctrl+Shift+M` |
| | `수식에서 나가기` (Exit math) | `Esc` |
| | `블록 수식에서 줄 추가` (Add a line in block math) | `Enter` |
| `파일` (File) | `새 노트` (New note) | `Alt+N` |
| | `노트 열기` (Open note) | `Ctrl+O` |
| | `이름 바꾸기` (Rename) | `F2` |
| | `파일로 내보내기` (Export to file) | `Ctrl+S` |
| `편집` (Edit) | `실행 취소 / 다시 실행` (Undo / Redo) | `Ctrl+Z` / `Ctrl+Y` |
| | `선택 영역을 LaTeX로 복사` (Copy selection as LaTeX) | `Ctrl+C` |
| | `전체를 LaTeX로 복사` (Copy all as LaTeX) | `Ctrl+Shift+C` |
| `보기` (View) | `단축키 일람` (Shortcut panel) | `Ctrl+/` |
| | `확대 / 축소` (Zoom in / Zoom out) | `Ctrl+휠`, `Ctrl` + `+` / `-` |
| | `원래 크기` (Original size) | `Ctrl+0` |

Browser constraints:
- `Ctrl+N`, `Ctrl+T`, `Ctrl+W` and `Ctrl+Tab` are taken by the browser and cannot be used in a web app. That is why a new note is `Alt+N`, and tabs are closed and switched with the mouse.
- `Ctrl+휠`, `Ctrl` + `+` / `-` / `0`, `Ctrl+O` and `Ctrl+S` are believed to be interceptable by the app, but this will be verified in practice in Phase 0.

---

## 5. Inline shortcut list

Written after checking MathLive 0.111's default inline shortcut table (source `shortcuts-definitions.ts`). Meaning of the Type column:
- **Built-in**: already in MathLive and used as is.
- **Added**: not in the default table, so this app adds it.
- **Changed**: the default behavior is inconvenient for writing solutions, so this app changes it.

□ is a placeholder that the cursor moves into after the input.

MathLive matches a shortcut against all the letters typed so far, including letters an earlier shortcut already converted: `sint` gives `\sin t` at the `t`, and `theta` still converts (`sintheta` → `\sin\theta`, `dell` → `d\ell`). The cost: `int` then `rdr` gives `\in\operatorname{tr}dr`, because `tr` starts at the `t` of `int` (type `int r dr` with a space after `int`: Space ends the match). (A fix-loop change that stopped matching inside earlier conversions broke `sintheta` and `dell` and was removed after review.)

**A. Structure** (`구조`)

| Input | Result | Type |
|---|---|---|
| `/` | Fraction | Built-in |
| `^` `_` | Superscript / subscript | Built-in |
| `sqrt` `cbrt` `nthroot` | √□, ∛□, ⁿ√□ | Built-in |
| `(` `[` `{` | Brackets that resize to fit their content | Built-in |
| `abs` `norm` | Absolute value bars, norm double bars | Added |
| `pmat` `bmat` | 2×2 parenthesized / bracketed matrix (rows and columns can be added) | Added |

**B. Functions** (`함수`)

| Category | Input | Type |
|---|---|---|
| Trigonometric | `sin` `cos` `tan` `cot` `sec` `csc` | Built-in |
| Inverse trigonometric | `arcsin` `arccos` `arctan` `arcsec` `arccsc` | Built-in |
| Inverse trigonometric | `arccot` | Added |
| Hyperbolic | `sinh` `cosh` `tanh` `coth` `sech` | Built-in |
| Hyperbolic | `csch` | Added |
| Inverse hyperbolic | `arsinh` `arcosh` `artanh` `arccosh` `arctanh` `arcsech` `arccsch` | Built-in |
| Inverse hyperbolic | `arcsinh` `arcoth` `arccoth` | Added |
| Exponential / logarithm | `exp` `ln` `lg` | Built-in |
| Exponential / logarithm | `log` | Changed: the default is `log_□`, which always attaches a base placeholder. Changed to plain `log`; type the base yourself with `log_` |
| Limit | `lim` (→ `lim_{□→□}`) | Built-in |
| Limit | `liminf` `limsup` (→ `liminf_{□}`, `limsup_{□}`) | Built-in values, reached through `lim`: `lim` converts at its third letter, and `inf` / `sup` typed as the first thing in its first box turn it into `\liminf_{□}` / `\limsup_{□}` (fix loop F-04). In the second box they stay `\inf` / `\sup` (`infty` gives ∞) |
| Max / min | `max` `min` `argmax` `argmin` | Built-in |
| Supremum / infimum | `sup` | Changed: by default it turns into the superset symbol ⊃. Changed to the supremum `\sup` |
| Supremum / infimum | `inf` | Added (`\inf`). Infinity is `infty` or `oo` |
| Linear algebra | `det` | Built-in |
| Linear algebra | `tr` `rank` `dim` `ker` | Added. `tr` applies only when not preceded by a letter (it conflicts with `trace` and others, §6.4) |
| Integer | `gcd` `lcm` `mod` | Built-in |
| Complex number | `Re` `Im` `arg` | Built-in |
| Other | `erf` `erfc` | Built-in |
| Other | `sgn` | Added |

To write an inverse function in the `sin^-1` form, simply type `sin^-1` as is.

**C. Greek letters (all built-in)** (`그리스 문자`)

`alpha` `beta` `gamma` `delta` `epsilon` `zeta` `eta` `theta` `iota` `kappa` `lambda` `mu` `nu` `xi` `pi` `rho` `sigma` `tau` `upsilon` `phi` `chi` `psi` `omega`
Uppercase: `Gamma` `Delta` `Theta` `Lambda` `Xi` `Pi` `Sigma` `Phi` `Psi` `Omega`
Variants: `varepsilon` `vartheta` `varphi`

**D. Calculus and vector analysis** (`미적분·벡터해석`)

| Input | Result | Type |
|---|---|---|
| `sum` `prod` | Σ, Π with upper and lower placeholders | Built-in |
| `int` | ∫ (indefinite integral) | Changed: by default upper and lower placeholders are always attached. Changed to ∫ without placeholders. Applies only when not preceded by a letter (it conflicts with `mint`) |
| `defint` | ∫ with upper and lower placeholders (definite integral) | Built-in |
| `oint` `iint` `iiint` | ∮ ∬ ∭ | Added |
| `dv` `pdv` | d□/d□, ∂□/∂□ fraction templates | Added |
| `partial` | ∂ | Added (`del` → ∂ is built-in) |
| `nabla` `grad` | ∇ | Built-in |
| `div` `curl` `lap` | ∇· , ∇× , ∇² | Added |
| `infty` `oo` | ∞ | Built-in |

**E. Physics notation (all added)** (`물리 표기`)

| Input | Result |
|---|---|
| `vec` | `\vec{□}` arrow vector |
| `bf` | `\mathbf{□}` bold vector (the single letter typed into the placeholder becomes bold) |
| `hat` | `\hat{□}` unit vector |
| `dot` `ddot` | `\dot{□}` `\ddot{□}` time derivatives |
| `bar` `tilde` | `\bar{□}` `\tilde{□}` |
| `cross` | × (cross product). The dot product is `*` → · |
| `ket` `bra` `braket` | ∣□⟩, ⟨□∣, ⟨□∣□⟩. `braket` is reached through `bra`: `ket` typed into the fresh, empty box of a `bra` turns it into ⟨□∣□⟩ with the caret in the first box; a bra that already has content stays as typed (`bra x ket` → a ket inside the bra) (fix loop F-05) |
| `avg` | ⟨□⟩ average / expectation value |
| `dag` | Superscript † |
| `hbar` `ell` | ℏ, ℓ |
| `rm` | `\mathrm{□}` upright text for units and subscripts (the letters typed from the placeholder onward become upright) |

At the end of the placeholder of an accent (`vec` `hat` `dot` `ddot` `bar` `tilde`), pressing a key that is not a letter (`=` `+` `/` `^` `_`, digits and so on) first exits the accent. Letters stay inside, so `dot theta` becomes `\dot{\theta}`. `vec F / m` becomes `\frac{\vec{F}}{m}` (set in Phase 1).

Space inside an accent body, including the empty body right after `vec` `hat` …, is ignored and the caret stays inside, so `vec F = m vec a` typed with spaces gives `\vec{F}=m\vec{a}`. Like Space elsewhere in math, it still ends the letters typed so far for inline shortcuts (`vec p` Space `i` → `\vec{pi}`). `Backspace` in an empty accent body removes the accent: `vecF` ⌫ → `\vec{□}`, ⌫ → empty math (still in math mode), ⌫ → the empty math is deleted (fix loop F-02, 2026-12-17).

**F. Relations and operators** (`관계·연산 기호`)

| Input | Result | Type |
|---|---|---|
| `*` `times` | · , × | Built-in |
| `+-` | ± | Built-in |
| `<=` `>=` `!=` | ≤ ≥ ≠ | Built-in |
| `->` `=>` `<=>` | → ⇒ ⇔ | Built-in |
| `~~` `-=` | ≈ ≡ | Built-in |
| `prop` `:.` | ∝ ∴ | Built-in |
| `in` `forall` `exists` | ∈ ∀ ∃ | Built-in. `in` changed to apply only when not preceded by a letter (it conflicts with `pin`). For `x∈`, use the built-in `xin` |
| `NN` `ZZ` `QQ` `RR` `CC` | Number set symbols | Built-in |
| `-+` | ∓ | Added |
| `approx` `sim` `propto` | ≈ ∼ ∝ | Added |
| `>>` `<<` | ≫ ≪ | Added |
| `perp` `para` `ang` | ⊥ ∥ ∠ | Added |
| `therefore` | ∴ | Added |

**G. Units** (`단위`)
- `mm` `cm` `km` `kg` right after a number turn into upright units (built-in values; changed: MathLive also converts them at the start of a field and after a function such as `\sin`, so the app restricts them to right after a digit).
- `rad` right after a number becomes `\mathrm{rad}` (added; user request, Phase 1). It does not overlap with `grad` (∇).
- All five convert only when the character right before their first letter is a digit (`3mm`, `2.5mm`, `3 rm kg`). At the start of a field or a bracket, after letters, operators or functions they stay plain letters (`rad` alone, `\sin mm`). `rm kg` gives `\mathrm{kg}` (fix loop F-03).
- Other units are entered with `rm`.

**H. Disabled built-in shortcuts**

The default table has entries that conflict with products of variables in physics solutions, so they are disabled.

| Disabled entry | Reason |
|---|---|
| `ch` `sh` `th` `tg` `ctg` `cth` `cotg` `cosec` `arctg` | European function notation. Writing the products `c·h` or `t·h` as adjacent letters turns them into functions |
| `ii` `jj` `ee` | They turn into dedicated symbols for the imaginary unit and Euler's number e. Conflicts with tensor indices such as `T_{ii}` |
| `vv` `nn` `uu` `AA` `EE` `xx` | They turn into logic and set symbols. Conflicts with products such as `E·E` and `v·v` |
| `dx` `dy` `dt` | They are output as MathLive-only commands that standard LaTeX does not have. Left as the ordinary letters `dx` |
| `lb` `mi` `ft` `inch` | Rarely needed |
| `>->>` `::` | They produce commands KaTeX does not have (`\twoheadrightarrowtail` `\Colon`) and are rarely needed (measured in Phase 1) |
| `//` | It can never fire: the first `/` already makes a fraction. Its built-in output `\slash` is not in KaTeX either (fix loop F-11; `a//b` gives two nested fractions, as before) |

**I. Output LaTeX compatibility rules**
- Function names that standard LaTeX and KaTeX do not have are output as `\operatorname{...}`. These are: `sech` `csch` `arcsec` `arccsc` `arccot`, all inverse hyperbolic functions, and `sgn` `erf` `erfc` `lcm` `tr` `rank` `Re` `Im`. (Checked against the KaTeX support list: `\sin` `\cosh` `\coth` `\arctan` `\ln` `\det` `\dim` `\ker` `\sup` `\inf` and the like are used as the standard commands.)
- If MathLive-only commands (`\degree`, `\doubleprime` and so on) remain, they are substituted with standard commands on export.
- An automated test checks that the output of every inline shortcut parses in KaTeX without errors. It checks the whole merged inline shortcut table of the real app (`e2e/math-mode.spec.ts`).
- Built-in entries caught by that check were changed to standard commands (Phase 1): `''` → `^{\prime\prime}` (default `\doubleprime`), `∂` → `\partial`, `∆` → `\Delta` (default `\differentialD`), `?=` → `\overset{?}{=}` (default `\questeq`). (`//` → `/` was here until the fix loop; it is now disabled, §5 H.)
- MathLive-only outputs that remain for inline shortcuts: `deg` → `\degree` (KaTeX supports it), and the unit `3mm` → `\operatorname{\mathrm{mm}}` (KaTeX parses it, but it is cleaned up to `\mathrm{mm}` on export, Phase 2).
- Normalization on export (Phase 2, `serialize/normalize.ts`): placeholders `\placeholder{}` are removed (argument slots become `{}`), `\operatorname{\mathrm{X}}` → `\mathrm{X}` for the units of §5 G (`mm` `cm` `km` `kg`) and `\operatorname{X}` for anything else (MathLive writes a function name such as `\operatorname{sech}` that way once more is typed after it; fix loop), `\degree` → `^{\circ}` (the default MathJax configuration in Obsidian does not know `\degree`; after a superscript it becomes `{}^{\circ}`), `\differentialD` `\capitalDifferentialD` `\exponentialE` `\imaginaryI` → `\mathrm{d}` `\mathrm{D}` `\mathrm{e}` `\mathrm{i}`, `\doubleprime` → `^{\prime\prime}`, `\questeq` → `\overset{?}{=}`, `\mleft`/`\mright` → `\left`/`\right`, `\error{x}` → `x`, `\unicode{"…}` → the character itself (special characters and surrogates stay as is), `\middle{|}` → `\middle|` (a delimiter in braces, which KaTeX rejects; fix loop), and trailing whitespace is removed (including a trailing `\ `). Any other math that KaTeX cannot parse is exported as is, with a warning (§3.4).

---

## 6. Research findings

### 6.1 Math input libraries

| | MathLive | MathQuill (original) | Desmos fork |
|---|---|---|---|
| Latest | 0.111.4 (2026-10-31), active | npm frozen since 2016 | No releases or npm package; build it yourself |
| License | MIT | MPL-2.0 | Not stated |
| Integration | `<math-field>` web component | jQuery-era API | Same |
| Physics notation | `\vec \dot \ddot \hat \nabla \partial \hbar \mathbf` built in, matrix editing supported | Weak on `\dot` and matrices | Same |
| Multi-line | Editing of `align` `split` `gather` `\displaylines` supported (since 0.104.0) | None | None |

**Choice: MathLive.** It is the only maintained MIT option, and it has physics notation and multi-line editing built in.

APIs verified in the official docs (re-verified in Phase 0 against the 0.111.4 source and by measurement, 2026-12-02):
- `inlineShortcuts`: add to the defaults with `{ ...mf.inlineShortcuts, key: '\\latex' }`. To disable a default entry, `delete` it from a copy and assign the whole object. A `#?` in a value creates a placeholder. A context condition is written `{ value, after: 'nothing+digit+…' }`. There is no global setting, so it is set on each math field.
- **Options can be read and written only after mount.** Touching `menuItems`, `inlineShortcuts` and the like before the element is attached to the DOM throws a `Mathfield not mounted` error. The NodeView constructor waits for the `mount` event before setting them.
- `move-out` event: fires when an arrow key or Tab has nowhere further to go. `detail.direction` is `forward | backward | upward | downward`. If it is not canceled, nothing happens (only a sound). After `preventDefault()`, the host moves the focus itself.
- **`mf.focus()` moves the real focus 60 ms late** (`setTimeout(…, 60)`). Keys typed in the meantime leak into the text. Calling `focus()` directly on the internal `[part=keyboard-sink]` element moves it immediately instead (this is internal structure, so the version must be pinned). The caret position is set with `executeCommand('moveToMathfieldStart' | 'moveToMathfieldEnd')`.
- The default action of `Esc` is to toggle LaTeX source mode. The host intercepts `keydown` in the capture phase to block it. `\` also enters LaTeX mode by default.
- `mathVirtualKeyboardPolicy = "manual"`, `menuItems = []`, and CSS hides `::part(virtual-keyboard-toggle)` and `::part(menu-toggle)`.
- LaTeX is read with `mf.value` / `getValue('latex')`. `setValue(..., { silenceNotifications: true })` prevents event loops. A programmatic `setValue` does not fire an `input` event, so the document must be updated directly.
- `getValue('latex-expanded')` expands only macros (`\imaginaryI` `\differentialD` `\exponentialE`). `\degree`, `\doubleprime` and the `\operatorname{\mathrm{mm}}` of units stay as they are, so export needs a substitution table. `latex-without-placeholders` drops the placeholder boxes.
- Sound: `MathfieldElement.soundsDirectory = null`. Fonts: `import 'mathlive/fonts.css'` (bundled by Vite) + `MathfieldElement.fontsDirectory = null`.
- Multi-line: array environments, `aligned` included, are editable. However, the default `Enter` adds a line only in `lines`, `align`, `split`, `gather` and similar environments, not in `aligned`. `executeCommand('addRowAfter')` works in `aligned`; called outside an array, it wraps the whole content in `\displaylines{}`.
  - Verified in Phase 3 (2026-12-02, 0.111.4 source + running it): `aligned` is not in MathLive's multiline list, so it has neither the default `Enter` add-a-line nor `Backspace` deletion of an empty line (the app implements both). `addRowAfter` puts a real `\placeholder` in the new cells, so □ shows, but empty cells inserted with `setValue`, such as `\\&`, have no placeholder and show nothing (a line with too few cells is padded with placeholders, so every line uses the two cells `L&R`). The caret's line and cell cannot be read through the public API, so the internal `mf._mathfield.model.at(offset).parentBranch` (`[row, col]`) is used. `↑` on the first line and `↓` on the last line fire `move-out` (`upward`/`downward`). The keyboard `&` inserts the `\&` character, and the default `Ctrl/Alt+Enter` runs `addRowAfter`. After editing, serialization adds spaces, as in `a & =b\\  & =c`.
- `executeCommand(['typedText', …])` does not apply inline shortcuts the way real keystrokes do. Tests of inline shortcut behavior use real keystrokes (Playwright `keyboard.press`).
- (measured in Phase 1) `input` arrives tens of ms late through `setTimeout`, and inline shortcut conversion also fires `input`. The document is updated on every `input`, and once more on exit and on blur. Automated tests wait 30 ms between keys (human typing speed).
- (measured in Phase 1) `\mathbf` and `\mathrm` are styles attached to each character, not groups, so typing into a `\mathbf{□}` placeholder loses the style. The style returned by the `onInsertStyle` hook was not applied. As a workaround, the style is remembered when the placeholder is selected and applied with `applyStyle` when a character lands in that spot (`styledPlaceholder.ts`).
- (measured in Phase 1) The default `onInsertStyle` gives a new character the style of the character right before it (`x` after `\mathrm{d}` comes out upright). It is disabled with `() => ({})`. `null` is turned into a non-function during option merging and throws an error.
- (measured in Phase 1, MathLive defect) Backspace after a symbol produced by an inline shortcut deletes the whole symbol but removes only the last character from the input history (`inlineShortcutBuffer`). So after `3km` ⌫ the screen shows `3`, yet typing `g` brings `kg` back. The same happens in a MathLive field with default settings. (MathLive has a path that turns Backspace right after an inline shortcut into undo, but it does not work because the unnamed `snapshot()` at the end of inline shortcut processing overwrites `undoManager.lastOp` with `''`.) The last entry of the input history holds "the state just before the last character was typed", so the workaround calls `model.setState` with that state and removes only the last entry from the history (`shortcutBackspace.ts`). The workaround applies only to entries of keys that an inline shortcut converted: right after a single key is processed (in the host's bubble-phase `keydown`; MathLive handles the key synchronously in the capture phase inside its shadow DOM), the entry is marked if a new entry appeared and `lastOp === ''`. Auto-closing brackets leave `insert-fence`, and exponent notation conversion happens separately 1 s later, so neither is caught. Ordinary characters are inserted by the sink's `input` after keydown, so the character right after an inline shortcut is marked too, but the check "if the text before the caret is exactly the last typed character, use the default behavior" filters it out (a safeguard that must not be removed). Marking on the `input` event fails under fast repeated typing, because the next key arrives first and the mark is lost; deciding by `lastOp` at the moment of Backspace goes wrong, because the default Backspace and window switches interfere. `setState` does not redraw, so `mf.selection = mf.selection` flags the field for redraw and the `scrollIntoView` command draws it on the spot (the setter alone defers it to the next animation frame). `setValue` does not clear the input history, so when a document value is put into the field by undo or a similar action (`setFieldValue`), the history is cleared as well (`flushInlineShortcutBuffer`). If it is not cleared, the old history brings deleted symbols back.
- (measured in Phase 1) Inside an accent (`\vec` and the like), everything typed keeps going into the accent. Whether the caret is inside an accent cannot be read through the public API, so the code reads the internal model (`_mathfield.model`, assuming the pinned 0.111.4) to decide (`accentExit.ts`).
- (measured in Phase 1) The `::part(container)` padding must be 0 so that inline math does not exceed the line height (15px × 2).
- Verified in the fix loop (2026-12-17, 0.111.4 source and measurement):
  - The inline shortcut context (`after`) is checked against the atom right before the first typed letter, skipping `subsup` and `placeholder` atoms: `digit` means an upright-mode `mord` whose value ends in a digit; `operator` means a `mop` / `operator` / `extensible-symbol` atom such as `\sin` or `\int` (not `+`). The built-in units used `nothing+digit+operator`.
  - Space in math (no `mathModeSpace`) flushes the inline-shortcut input history and runs `moveAfterParent`; with the `\vec{□}` placeholder selected it deletes the placeholder first. `deleteBackward` at the start of an empty accent body does nothing. `Shift+Backspace` is bound to `deleteForward` (and `removeColumn` in math mode), and any keystroke string other than `[Backspace]` flushes the whole input history, so the app makes the event read `shiftKey = false` instead of adding a keybinding (`shortcutBackspace.ts`).
  - A shortcut with a placeholder clears the input history when the caret moves into its box, so a longer shortcut that starts with it (`liminf` after `lim`, `braket` after `bra`) can never be matched; `shortcutRewrite.ts` rewrites the fresh template right after `inf` / `sup` / `ket` converts in it (a bubble-phase keydown listener runs synchronously right after MathLive's own key handling, before the late `input`). MathLive also tries every shorter tail of the input history, so a later shortcut can start inside the letters of an earlier conversion (`intrdr`); this is kept, because common input depends on it (`sintheta`, `dell`).
  - The braket template can serialize its middle delimiter as `\middle{|}`, which KaTeX rejects; normalization writes `\middle|`.

### 6.2 Document editor frameworks

| | Tiptap (ProseMirror) | Lexical | CodeMirror 6 |
|---|---|---|---|
| Inserting math nodes | Possible with a NodeView | Possible with a DecoratorNode | Unsuitable (oriented to source text) |
| Copy → LaTeX | Solved with a single `clipboardTextSerializer` hook | Write the handlers yourself | Natural fit |
| Korean IME | Refined over a long time | Little evidence | Good |

**Choice: Tiptap v3.** The official Mathematics extension is KaTeX rendering + raw LaTeX editing, which does not match the requirements. The app builds its own custom node that wraps MathLive.

Verified in Phase 2 (2026-12-02, prosemirror-view 1.44, MathLive 0.111.4):
- `clipboardTextSerializer` alone is not enough for copy: the default PM copy also writes text/html, and apps such as Obsidian read the HTML first, so math (spans without content) disappears. `handleDOMEvents.copy/cut` returns true and writes only text/plain + the app-specific MIME type (`application/x-simplelatex+json`, `Slice.toJSON()`) itself; cut also runs `deleteSelection`. On paste, if the app-specific MIME type is present, `handlePaste` inserts the content after `Slice.fromJSON` + `check()` validation. A round trip of a custom MIME type within the same page works in Chromium.
- Because `MathNodeView.stopEvent()` returns true, copy/cut/paste inside math never reach PM. Copy inside math is handled by MathLive `onCopy`, and its text/plain is the result of `mf.onExport(mf, latex, range)` (the default is `$$ latex $$`, where latex is `latex-expanded`). This hook applies normalization and adds `$`/`$$`.
- MathLive `validateLatex` only checks "is this a command MathLive knows" (MathLive-only commands such as `\nicefrac` and `\imaginaryJ` pass). Whether the math renders elsewhere is checked by KaTeX parsing (`displayMode: true` for block math).
- MathLive has no function that converts latex → latex without a field. Normalization is done with a string scanner.
- `Ctrl+C/X/V` keys sent by automation tools (Playwright, the built-in browser pane) do not fire copy/paste events (the browser handles those keyboard shortcuts). Automated tests dispatch a synthetic `ClipboardEvent`, and the real keys are verified in a user check. `navigator.clipboard.writeText` is called inside keydown without await (user activation). Automated tests swap in a stub for it so that they do not overwrite the system clipboard.

Verified in Phase 4 (2026-12-03, Tiptap 3.35.1 / prosemirror-state and prosemirror-view):
- `editor.commands.setContent` goes into the undo history, and Tiptap has no command to clear the history. So each note's `EditorState` is kept in a Map and swapped in with `editor.view.updateState(state)`. A note opened for the first time is created with `EditorState.create({ schema, doc: schema.nodeFromJSON(json), plugins: view.state.plugins, selection })`, so it starts with an empty history.
- `updateState` does not fire Tiptap's `update` or `transaction` events. The status bar and other parts are updated directly after the switch.
- So that PM does not reuse a math NodeView for a node of another note during the swap, `MathNodeView.update()` returns false while the switch is in progress (`whileReplacingDoc`).
- Before the switch, the math being edited is committed and cleaned up the same way as on `Esc` (`leaveFocusedMath`), and a scheduled save runs immediately.

Verified in the fix loop (2026-12-17, prosemirror-view 1.44, prosemirror-history 1.5):
- prosemirror-view treats a DOM selection that lands on the start of the document within 200 ms of the editor's `focus` event as "the browser reset the selection after focus" and restores the state's selection. After the app focuses the editor itself (leaving math), that heuristic swallowed `Home` / `Ctrl+Home`; the app clears `view.input.lastFocus` right after its own `view.focus()` (guarded internal).
- Leaving block math upward inside MathLive's keystroke handling made ProseMirror re-render the block while MathLive was still using its model (`announce` on a disposed field). The `move-out` exit runs in a microtask, after MathLive's handler returns and before the next key.
- prosemirror-history has no API to drop an event. To leave no undo step for a math insert that ends with nothing, the app records the history plugin state before the insert and, when the math is left untouched, dispatches the inverse steps with the history plugin's own meta (`historyState`) so that state is restored as it was (guarded: if the plugin state cannot be found, the old behaviour stays).

### 6.3 Existing projects for reference (not used as is)

| Project | Use |
|---|---|
| [ibastawisi/matheditor](https://github.com/ibastawisi/matheditor) (MIT, Lexical + MathLive) | The app closest to the requirements. It has far more features and is too heavy to fork. Reference for the math node implementation |
| [obsidian-latex-suite](https://github.com/artisticat1/obsidian-latex-suite) (MIT) | Reference for inline shortcut design |
| [benrbray/prosemirror-math](https://github.com/benrbray/prosemirror-math) (MIT, inactive since 2024-09) | Reference for the code that moves into and out of math with arrow keys |

No finished Tiptap + MathLive integration that meets the requirements as is was found. The app builds its own.

### 6.4 Phase 0 measurements (2026-12-02)

Validation code: `spike/` (deleted in Phase 1; it is in the phase-0 commit in the git history). Verified with keystrokes in Tiptap 3.35.1 and MathLive 0.111.4 in the built-in browser (Chromium). ✅ verified. ⏳ items were checked by the user in real Chrome on 2026-12-02, and all of them passed.

| # | Item | Result |
|---|---|---|
| 1 | Focus handoff between text and math | ✅ All of these work: create math with `Ctrl+M` and type right away; exit with `→`/`←`/`Esc`/`Ctrl+M`; from text, enter the end/start of math with `←`/`→`; delete empty math on `Backspace` or on blur. Method: a ProseMirror `handleKeyDown` plugin enters the math, and exiting cancels `move-out` and moves the selection directly. One problem: because of the 60 ms delay of `mf.focus()`, characters typed quickly right after `Ctrl+M` leaked into the text → fixed by focusing `keyboard-sink` directly (correct even when `Ctrl+M a b Ctrl+M c` is typed in a row) |
| 2 | Typing Korean text before and after math | ⏳ IME composition cannot be reproduced by automation |
| 3 | Blocking Korean inside math | ✅ (partial) Canceling Korean in the `beforeinput` that MathLive sends to the host blocks the insertion and shows a notice (verified through the text insertion path). ⏳ The real IME composition path is for the user to check. A character may briefly appear and then disappear during composition |
| 4 | Block math `Enter` for multiple lines + alignment at the equals sign | ✅ Works as originally planned (editing `aligned` directly). The app handles `Enter` itself: on a single line it inserts `&` before the first relation operator and wraps the content in `aligned`; if the content is already `aligned`, it runs `addRowAfter`; then it moves the caret to the right cell of the new line. The 3-line solution in §3.3 aligns at the equals sign, and `↓` on the last line exits. Left for Phase 3: the placeholder box (□) showing in the empty left cell of a new line, deleting an empty line with `Backspace`, and handling `=` typed in the left cell |
| 5 | Zoom | ✅ The app receives and handles `Ctrl` + `+` / `-` / `0`, and math follows the body font size (`font-size: inherit`; at 130% the math height goes 33→41px). ⏳ Whether the browser's own zoom is blocked in real Chrome, and `Ctrl+휠` (Ctrl + mouse wheel), are for the user to check |
| 6 | Short inline shortcut conflicts | See below |
| – | `latex-expanded` | Expands only macros. A substitution table is needed (§6.1) |
| – | Intercepting `Ctrl+O` `Ctrl+S` `Ctrl+/` | `Ctrl+S` ✅ (Phase 2, verified by the user in real Chrome). `Ctrl+O` `Ctrl+/` ⏳ to be checked when those features are built |

Inline shortcut measurements for item 6 (real keystrokes):
- `theta` `sinh` `arcsinh` `log` (→ `\log`) `int` (→ `\int`) `sup` (→ `\sup`) `infty` `rank` `ddot` `abs` `pmat` `pdv` convert as intended. Because `th` has been removed, `with` also stays as typed. When a longer inline shortcut is completed, MathLive reverts the earlier conversion, so `theta` works even when `th` exists.
- Disabled entries (`ii` `xx` `ch` `sh` and so on) stay as typed letters. So does `Tii`.
- **Conflicts found**: `trace` → `\operatorname{tr}ace`, `abar` → `a\bar{□}`, `pin` → `p\in` (built-in `in`), `mint` → `m\int` (`int`). When a product of variables is written without spaces, the end of the word turns into an inline shortcut.
- Countermeasure (applied in Phase 1, exactly as planned in the local development doc `PLAN.md` §10): inline shortcuts that overlap English words or products of variables, such as `tr` `bar` `in` `int`, get the context condition "only when the preceding character is not a letter". If one still converts, pressing `Backspace` right away returns to the typed letters minus the last one (§3.2, `shortcutBackspace.ts`). Words that start with an inline shortcut, like `trace`, cannot be protected.
- Units: `3mm` → `3\operatorname{\mathrm{mm}}`. On export it is normalized to `\mathrm{mm}` (Phase 2).

Other items to fix in Phase 1:
- The inline math height (33px at 15px) is larger than the line height (30px), so only lines with math get wider spacing.
- `(` is inserted as `\left(…\right)` (smartFence). This is standard LaTeX, so it can stay.

### 6.5 Notes as files, phase L0: cloud part (2026-12-17)

Plan: `local-files-plan.md` §4 L0 (development material, not in this repository). The user's results from the test page in real Chrome are added here in stage 2.

File System Access, checked against the WHATWG `fs` and WICG `file-system-access` sources, MDN, and Chromium behaviour (OPFS in Playwright where it can be run; Chromium source where it cannot):
- `requestPermission()` needs a user gesture when the state is `prompt`; without one it rejects with `SecurityError`. `queryPermission()` never prompts.
- `createWritable()` writes to a swap file next to the target (`<name>.crswap`, visible in a listing while the stream is open) and replaces the file only on `close()`; `abort()` keeps the old content.
- `removeEntry()` deletes permanently (no recycle bin). `getDirectoryHandle(name)` without `create` rejects with `NotFoundError` (missing) or `TypeMismatchError` (a file of that name); with `create: true` it returns an existing folder.
- `FileSystemHandle.move()` / `remove()` exist in Chromium only (not in the WHATWG text or MDN). In OPFS, `move()` onto an existing name silently replaces that file, so the app must check the target name first (a name collision never overwrites a file).
- Names are not Unicode-normalized (an NFD name stays NFD). A `File` taken before the file was rewritten throws `NotReadableError` when read.
- Chrome refuses to let a site pick the home, Documents, Desktop or Downloads folder itself (subfolders are allowed).
- Chromium keeps a granted permission across a restart without a click only for an installed app whose scope contains the origin's root URL. A GitHub Pages project site (scope `/SimpleLaTeX/`) does not qualify, so after a restart a click is expected (the reconnect bar of L2). The test page uses scope `/spike/` to match that shape.
- Uninstalling an installed app with Chrome's "also delete app data" clears all site data of its origin. The notes live in `localStorage` of `http://localhost:5173`, so the test page runs on another origin, from its own Vite config (`npx vite --config spike/vite.config.js`, `http://localhost:5174/spike/`; Vite refuses a second dev server with the same config for the same project), and refuses to run on an origin that holds notes (a `simplelatex:note:` key, also when the page cannot read `localStorage`; a note written while it is open blocks it at once) or on port 5173 outside automated tests. A blocked page offers no install (its manifest link is added only when it is not blocked) and registers no service worker.

MathLive re-read of normalized LaTeX (`tests/e2e/latex-reread.spec.ts`):
- MathLive keeps each parsed command's source text and returns it as `value` until that atom is edited, so stored text read back into a field comes out unchanged. After an edit the atom is re-serialized: braces around a single character can go (`mv^{2}` → `mv^2`) and `\middle|` becomes `\middle{|}` (fixed by normalization, §5 I).
- The test stores `normalizeLatex(field.value)` as the app does, reads it into a fresh field and compares the expanded forms (`getValue('latex-expanded')`, which ignores the source text). Every inline shortcut of the catalog, as typed and with the first box filled, reads back the same with no syntax errors, except three empty boxes as typed: `\sqrt[]{}` reads back as `\sqrt{}`, an empty `\bm{}` and `\mathrm{}` as nothing. They render the same; their filled forms survive. 27 whole-solution strings are stable after one re-read and parse in KaTeX.

Test page `spike/` (temporary, deleted in L2): choose a folder, write, rename, delete, read `lastModified`, an edit from outside, and the stored folder after a full restart, first without and then with a click, in a tab and as an installed app. It works only inside a `SimpleLaTeX-시험-<time>` subfolder it creates, logs to `localStorage` (`simplelatex-spike:log`) and keeps the folder handle in IndexedDB (`simplelatex-spike`). `?opfs` runs it on the origin private file system for the e2e test.

---

## 7. Tech stack

| Area | Choice | Notes |
|---|---|---|
| Build | Vite + TypeScript | |
| UI | React | For tabs, menus and panels. The math NodeView is written in plain DOM for focus control |
| Editor | Tiptap v3 (minimal setup with only paragraph, text and undo enabled) | No formatting extensions |
| Math | MathLive 0.111.x | Version pinned because the API can change in 0.x |
| Icons | Tabler Icons (MIT) | 5 menu bar icons + 3 tab bar icons |
| Styles | Plain CSS + CSS variables | No UI library |
| Storage | `localStorage` (storage module separated behind an interface) | Text only, so capacity is ample |
| Render check | KaTeX (runtime dependency since Phase 2) | Parses the math to be copied to check whether it renders elsewhere (Notion and so on), and warns |
| Tests | Vitest (serialization, storage), Playwright (keyboard flows), KaTeX (parse check of the output LaTeX) | From Phase 1 on, each Phase adds Playwright tests for its own flows right away (the local development doc `PLAN.md` §12.4) |

Running: start it with `npm run dev`. The build output is static files, so it can later be hosted on GitHub Pages or similar if wanted. Browser storage is separate for each address, so running the app at a different address shows a separate set of notes (they can be moved with the backup in settings).

---

## 8. Structure

```
src/
  main.tsx, App.tsx
  styles/
    theme.css               color and size CSS variables (dark/light theme)
    app.css
  shell/
    TabBar.tsx              note tabs, new note
    MenuBar.tsx             File/Edit/View menus, center and right icons
    StatusBar.tsx           line and column, character count, mode, zoom, save state
    ShortcutPanel.tsx       shortcut panel (generated from commands.ts + shortcutCatalog.ts, search)
    OpenNoteDialog.tsx      list of saved notes
    SettingsPopover.tsx     theme, backup
  commands/
    commands.ts             definitions of every action (name, keyboard shortcut, run function), menu and icon placement
    keymap.ts               global keyboard shortcuts (window capture keydown), Ctrl+휠 handling
    exportCommands.ts       actual behavior of copy-all and .md export (called by commands.ts)
  editor/
    Editor.tsx              Tiptap instance
    noteSwitch.ts           per-note EditorState storage and switching (view.updateState, separate undo history)
    cursorInfo.ts           status bar line, column and character count (pure function)
    nodes/
      mathInline.ts         inline math node (atom, attrs: latex)
      mathBlock.ts          block math node (attrs: latex)
      mathNodeView.ts       NodeView that wraps <math-field>, focus and arrow-key handoff
      mathKeymap.ts         Ctrl+M / Ctrl+Shift+M, entering math from text with arrow keys, Backspace, Delete
    status.ts               mode (text/math) and brief notices; the status bar reads them
    keys.ts                 keyboard shortcut character detection (physical key in Korean input mode)
    mathlive/
      setup.ts              font path, sound off, virtual keyboard off
      shortcuts.ts          inline shortcut table (the file users edit)
      shortcutCatalog.ts    inline shortcuts shown in the shortcut panel (category, name, trigger); a test fails if it drifts from the inline shortcut table
      styledPlaceholder.ts  bold/upright style for characters typed into bf/rm placeholders (works around a MathLive limit)
      accentExit.ts         non-letter key at the end inside an accent → move out of the accent; Space stays inside; Backspace removes an empty accent
      subscriptExit.ts      operator key at the end of a subscript → leave the subscript first (C-01)
      shortcutBackspace.ts  Backspace after an inline shortcut symbol → delete only the last letter (MathLive defect workaround); Shift+Backspace = Backspace
      shortcutRewrite.ts    liminf / limsup / braket reached through lim / bra
      imeGuard.ts           blocks Hangul composition inside math + notice
      align.ts              block math Enter, empty-line Backspace, Backspace at the start of a cell, Home / End and clicks beside the array, cleanup on exit, keeping the caret in cells; ↑ / ↓ between the scripts of one atom (reads MathLive's internal model, as do accentExit.ts, subscriptExit.ts, shortcutBackspace.ts, shortcutRewrite.ts and focusMathfield in setup.ts)
    serialize/
      toLatex.ts            document/selection (JSON) → text mixed with `$...$` (pure function)
      normalize.ts          MathLive-only commands → standard LaTeX (pure function)
      aligned.ts            multi-line (aligned) reading, line alignment, cleanup, output format (pure function)
      validate.ts           counts math that will not render elsewhere (KaTeX parsing) + status bar warning
      clipboard.ts          copy, cut and paste on the text side (text + app-specific format)
  state/
    notes.ts                note format, read and write, auto title, file name (pure functions + storage access, importable in node)
    session.ts              open tabs, selected tab, zoom, theme, panel open state (read and write)
    zoom.ts                 zoom calculation (pure function)
    workspace.ts            app state (useWorkspace): tabs, new/close/open/delete/rename note, autosave scheduling, session saving
    storage.ts              localStorage wrapper (failures come back as result values, not exceptions)
    backup.ts               create, read and merge backup files (pure functions); the actual export and import are in workspace.ts
tests/
  toLatex.test.ts, normalize.test.ts, aligned.test.ts, validate.test.ts, keys.test.ts, shortcuts.test.ts, notes.test.ts, shortcutCatalog.test.ts, backup.test.ts
  e2e/math-mode.spec.ts, copy.spec.ts, multiline.spec.ts, tabs-autosave.spec.ts, zoom.spec.ts, panel-settings.spec.ts,
      accents.spec.ts, shortcut-input.spec.ts, shell-focus.spec.ts,
      subscript-exit.spec.ts, arrow-lines.spec.ts, latex-reread.spec.ts, spike.spec.ts
spike/                      temporary File System Access test page for phase L0 (§6.5), served at /spike/ (own config: vite.config.js, port 5174); deleted in L2
```

Design principles:
- The source of truth for a document is Tiptap JSON. A math node has a single attribute, the `latex` string. MathLive is only the UI that edits that attribute; copy, export and saving all work from the document JSON.
- Menus, icons, global keyboard shortcuts and the shortcut panel all read the single `commands.ts`. Each action is defined in one place only, so they cannot drift apart.

DOM and global contract the tests rely on (set in Phase 1; if you change it, update `tests/e2e` too):
- Editor area `#editor .ProseMirror`. Inline math `span.math-inline > math-field`, block math `div.math-block > math-field`.
- Status bar mode cell `[data-status="mode"]` (`문장 모드` (text mode) / `수식 모드` (math mode); the Korean input notice is appended to the same cell).
- In dev mode, `window.__simplelatex.editor` (Tiptap Editor). Math nodes are `{ type: 'mathInline' | 'mathBlock', attrs: { latex } }`.
- While math is being edited, `document.activeElement.tagName === 'MATH-FIELD'`, and the value is `math-field.value`.
- (Phase 4) Tabs `.tab[data-note-id]`, selected tab `.tab.on`, `.tab-title`, `.tab-close`, `.tab-new`, rename input box `input.tab-rename`. Menu items `.dd-item[data-command]` (the status bar item `.dd-item[data-command="view.statusBar"]` is `role="menuitemcheckbox"` with `aria-checked="true|false"` and a `span.dd-check` holding an `svg` while the bar is visible; fix loop D-13), icons `.icon[data-command]`. Open-note dialog `.open-dialog`, `.open-item[data-note-id]` (selected: `.sel`), empty list `.open-empty`. Status bar `[data-status="position" | "chars" | "mode" | "zoom" | "save"]`. Storage keys `simplelatex:note:<id>`, `simplelatex:session` (`version: 1`).
- (Phase 5) Shortcut panel `.keys` (in the DOM only while open), fixed top area `.keys-top`, title row `.keys-head`, close `.keys-close`, search `.keys input`, category headings `.keys h3`, rows `.keys-row[data-group]`, no results `.keys-empty`. Settings popover `.settings`, theme items `.settings-item[data-theme-choice="system" | "dark" | "light"]` (the chosen one: `.on`), backup items `.settings-item[data-backup="export" | "import"]`. Backup file `{ app: "simplelatex", version: 1, exportedAt, notes, broken }`.

Stored data:

```
note     { id, title, titleEdited, doc(Tiptap JSON), updatedAt }
session  { openTabIds, activeTabId, zoom, theme, shortcutPanelOpen, statusBarVisible }
```
