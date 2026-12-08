# SimpleLaTeX test and debug pass — bug report

Branch `claude/inspiring-carson-s68pk0` (commit `88e1647`), Vite dev server on http://localhost:5173/, system Chrome driven by Playwright with a visible window, Windows 11, machine time zone America/Los_Angeles. Date 2026-12-05.

## Summary

- Phase 0 baseline: `npm run typecheck` passed; Vitest 9 files, 753 tests passed.
- Phase 1: 4 independent verifiers ran all 1,834 items. Each V-id has exactly one row in `results/part-01.tsv` … `part-19.tsv`.

  | PASS | FAIL | RECHECK | BLOCKED | MANUAL | Total |
  |---|---|---|---|---|---|
  | 1,686 | 65 | 3 | 1 | 79 | 1,834 |

- Phase 2: the 65 FAILs, 3 RECHECKs and 1 BLOCKED item fall into:
  - **13 distinct defects** (below; 31 of the FAIL items). One item the verifier recorded as PASS (V-0938) also belongs to defect 7, and one RECHECK (V-0231) is defect 7. Defect 2 was found after the first version of this report, in a follow-up check of vector input requested by the user; V-0680 moved there from the spec-silent list.
  - **14 behaviours where the spec is silent** and the items assume a choice (21 FAIL items; S15 is a manual item; S12 is now part of defect 2). These need your decision; they are not counted as defects.
  - **Wrong test expectations**: 11 FAIL items and the BLOCKED item.
  - **Automation artifacts**: 2 FAIL items (V-0225, V-1492), plus 2 RECHECKs explained by the environment.
  - 31 + 21 + 11 + 2 = 65: every FAIL is in exactly one of these lists (checked mechanically).
- I re-ran every disagreement between the verifiers and the reviewers myself, and the mixed-verdict groups (scripts and output in `results/lead/`, `rerun.mjs`, `rerun1.log`, `home.mjs`, `home2.mjs`). Re-run results are quoted below where they matter.

Environment facts (Phase 0): in headed Chrome, automated Ctrl+C/X/V fire real clipboard events; `keyboard.type('?')` reaches a math field as `/` and `|` as `\` (sent as Shift+Slash / Shift+Backslash instead); Korean download names are reported correctly; an automated F5 does not reload the page.

---

## Defects (most severe first)

### 1. Ctrl+S and Ctrl+Shift+C drop a `\command` that is still being typed
- Severity: high (the exported file and the clipboard silently miss content that is on screen).
- Repro: Fresh start → type `a` `b` → Ctrl+M → type `\` `p` `i` (LaTeX command mode shows `\pi`) → Ctrl+S.
- Expected: file content `ab$\pi$` + LF, as reload, tab switch and backup export do (V-1792, V-0742, V-0517, V-1598 pass).
- Actual: file content `ab` + LF. Ctrl+Shift+C after `a` `+` `\beta` copies `$a+$`. After Esc the document does hold `\pi` / `\beta`.
- V-ids: V-0084, V-0413, V-0843, V-1617.
- Suspect: `src/commands/exportCommands.ts:12` `currentDocJson()` → `commitFocusedMath()` → `MathNodeView.commitOrEmptyPos()` (`src/editor/nodes/mathNodeView.ts:311`) commits `mf.value` without calling `completeLatex()` first (which `completeFocusedLatex()` at `mathNodeView.ts:120` does for the reload path).

### 2. A space right after `vec` / `hat` / `dot` …, or Backspace in an emptied accent, leaves an empty arrow
- Severity: high (typing `vec F` with a space, the way the spec and the panel write it, silently produces a wrong formula, and it is saved and copied that way).
- Repro A (space): Fresh start → Ctrl+M → type `v` `e` `c` Space `F` `=` `m` Space `v` `e` `c` Space `a`.
- Expected: `\vec{F}=m\vec{a}`, the same as without spaces (spec §5 E: letters stay inside the accent; `src/editor/mathlive/accentExit.ts:42` says "Letters and spaces stay inside the accent").
- Actual: `\vec{}F=m\vec{}a`. Key trace: `vec` → `\vec{\placeholder{}}`, Space → `\vec{}` (the placeholder is removed and the caret leaves the accent), `F` → `\vec{}F`. On screen an empty arrow stands before F; the note stores and copies `$\vec{}F=m\vec{}a$`. Same for `hat` (`\hat{}x`), `dot` (`\dot{}\theta`) and `m vec a` with a space. `bf` Space `F` works (`\mathbf{F}`), and a space after a letter inside the accent exits it (`\vec{a}b`, V-0680).
- Repro B (Backspace): Fresh start → Ctrl+M → `v` `e` `c` `F` → Backspace ×3.
- Expected: the first Backspace deletes `F`, the next removes the empty accent (then the math is empty).
- Actual: `\vec{}` after the first Backspace, and further Backspaces do nothing: the empty arrow cannot be deleted with Backspace. The math is not treated as empty, so Esc keeps `\vec{}` in the note. Same for `hat x`.
- V-ids: V-0680 (the only test item that covered a space inside an accent). Found by a follow-up probe: `results/lead/vec.mjs`, `vec2.mjs`, `vec3.mjs`, screenshot `results/lead/vec-input.png`. Typing without spaces works (`\vec{F}=m\vec{a}`), as do the 30 other vector items in the review.
- Cause: MathLive 0.111.4 itself. A plain `<math-field>` outside the editor, given only the inline shortcut `vec: \vec{#?}`, behaves the same for both A and B (`vec3.mjs`). So the app needs its own handling in `src/editor/mathlive/accentExit.ts` (where Space is meant to stay inside, but MathLive handles Space before that code acts), and a Backspace rule for an empty accent next to `shortcutBackspace.ts`.

### 3. Unit shortcuts convert with no number before them
- Severity: medium (spec §5 G: units convert "right after a number"; letters such as `rad`, `mm` typed as variables turn into units).
- Repro: Fresh start → Ctrl+M → type `r` `a` `d` → value `\mathrm{rad}`. Ctrl+M → `m` `m` → `\operatorname{mm}`. Ctrl+M → `r` `m` `k` `g` → `\operatorname{kg}` (it should be `\mathrm{kg}`; this one is also exported as `\operatorname{kg}` because normalization only rewrites `\operatorname{\mathrm{X}}`).
- Expected: `rad`, `mm` stay letters at the start of a field; `rm` + `kg` gives `\mathrm{kg}`.
- V-ids: V-0741, V-1338, V-0620, V-1603, V-0519 (the `mm` row). V-0090 passes because it asserts the current conversion; the panel text itself says units work after a number.
- Suspect: `src/editor/mathlive/shortcuts.ts:76` `rad` uses `after: 'nothing+digit+operator'` (`nothing` = start of the field, `operator` = after `+` etc.), against its own comment "only right after a number". The built-in `mm` `cm` `km` `kg` entries come from MathLive's default table with the same kind of context and are not overridden.

### 4. `liminf` and `limsup` cannot be typed
- Severity: medium (listed in spec §5 B and in the shortcut panel).
- Repro: Fresh start → Ctrl+M → type `l` `i` `m` `i` `n` `f`.
- Expected: `\liminf`. Actual: `\lim_{\inf\to\placeholder{}}` (`lim` converts at the third letter, then `inf` converts inside its subscript). `limsup` gives `\lim_{\sup\to\placeholder{}}`. Slower typing gives the same result.
- V-ids: V-0219, V-0668, V-1445, V-0754, V-0826, V-1493.
- Suspect: `src/editor/mathlive/shortcuts.ts` (no handling for the longer entries) together with MathLive's built-in `lim` entry; the panel row comes from `src/editor/mathlive/shortcutCatalog.ts`.

### 5. `braket` produces a nested, malformed bra-ket
- Severity: medium (listed in spec §5 E and in the panel).
- Repro: Fresh start → Ctrl+M → type `b` `r` `a` `k` `e` `t`.
- Expected: `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle` (⟨□|□⟩). Actual: `\left\langle\left|\placeholder{}\right\rangle\right|` (`bra` converts first, then `ket` inside it).
- V-ids: V-1102, V-1129, V-1468, V-0519.
- Suspect: `src/editor/mathlive/shortcuts.ts:52-54` (`ket`, `bra`, `braket`: the shorter `bra` matches before `braket` is complete).

### 6. `저장 실패` stays forever after a failed session write when the session returns to its last saved value
- Severity: medium (a false "save failed" warning that does not clear, even after later note saves succeed).
- Repro: Fresh start → DevTools: make `Storage.prototype.setItem` throw for key `simplelatex:session` → Ctrl+= (save cell `저장 실패`) → restore `setItem` → Ctrl+- → wait, then type a character and wait 1 s.
- Expected: `자동 저장됨` once writing works again (stored session is correct: zoom 100).
- Actual: `저장 실패` remains (re-run: still `저장 실패` after 1.5 s and after a successful note save).
- V-ids: V-0103.
- Suspect: `src/state/workspace.ts:114-119` `emit()`: it writes the session only when the serialized session differs from `lastSession`. Going back to the last successfully written value skips the write, so `sessionFailed` is never reset.

### 7. Home / Ctrl+Home are ignored for about 200 ms after leaving inline math
- Severity: medium (the key is lost and the next typed text lands after the math instead of at the line start).
- Repro: Fresh start → type `a` `b` → Ctrl+M → `x` → Esc → Home within ~200 ms → type `Z`.
- Expected: caret at the line start (`줄 1, 열 1`), `Z` before `ab`.
- Actual: caret stays after the math (`selection.from` 4, `열 4`), `Z` is appended. My timing probe: Home 50 ms or 150 ms after Esc fails 3/3; 250 ms or later works 3/3. Typing `c` `d` right after Esc and then Home (35 ms apart) also fails 5/5; with a 500 ms pause it works 5/5. Ctrl+Home behaves the same.
- V-ids: V-0035, V-0446, V-0231 (recorded RECHECK because it flipped), V-0938 (recorded PASS by its verifier; fails 5/5 in my re-runs at 35 ms key gaps), and the Home step of V-1592.
- Suspect: the exit path `MathNodeView.exit()` / `leaveTo()` in `src/editor/nodes/mathNodeView.ts:470-498` and ProseMirror's DOM selection next to the non-editable inline math node: until the selection is synced, the browser's native Home has nothing to move.

### 8. ArrowUp out of a block math that is the first block throws an uncaught TypeError
- Severity: low (the result is correct: an empty paragraph is created above and gets the caret).
- Repro: Fresh start → Ctrl+Shift+M → `y` → ArrowUp.
- Actual: page error `TypeError: Cannot read properties of undefined (reading 'host')` at MathLive `_Model.announce` ← `handleDeadEnd` ← `moveUpward` ← `onKeystroke`.
- V-ids: V-1164.
- Suspect: the app's `move-out` (upward) handling in `src/editor/nodes/mathNodeView.ts` (`exit('before')` inserts a paragraph and the NodeView is recreated) runs synchronously inside MathLive's keystroke, which then calls `announce` on a disposed field.

### 9. Ctrl+S right after emptying a math field names the file after the deleted math
- Severity: low.
- Repro: Fresh start → type `a` `b` → Ctrl+M → `x` → wait 200 ms → Backspace → Ctrl+S.
- Expected: name and content agree (`ab.md`, content `ab` + LF).
- Actual: file `abx.md` with content `ab` + LF; the tab title also still reads `abx`.
- V-ids: V-1386.
- Suspect: `src/commands/exportCommands.ts:12-19, 45-49`: `currentDocJson()` empties the math only in an undispatched copy, while `fileName()` reads the workspace title, which still comes from `abx`.

### 10. Importing a backup with an empty, untitled note reports it as imported, but it cannot be opened
- Severity: low.
- Repro: Fresh start → gear → `가져오기…` → choose a backup holding one note with an empty doc, `titleEdited: false` → accept → Ctrl+O.
- Expected: the note is either not counted or reachable.
- Actual: notice `노트 1개를 가져왔습니다`, but the open-note dialog shows `저장된 노트가 없습니다`.
- V-ids: V-1787.
- Suspect: `src/state/workspace.ts:623-637` counts `incoming.length`, while the dialog list (`workspace.ts:577`) drops disposable notes (`isDisposable`).

### 11. The `//` shortcut can never fire
- Severity: low (spec §5 I maps `//` → `/`; the items expect `a//b` → `a/b`).
- Repro: Fresh start → Ctrl+M → `a` `/` `/` `b`.
- Actual: `\frac{a}{\frac{b}{\placeholder{}}}`: the first `/` makes a fraction at once, so the two-key sequence never reaches the inline shortcut matcher. Same with 10–250 ms gaps.
- V-ids: V-0685, V-0818, V-1138.
- Suspect: `src/editor/mathlive/shortcuts.ts:83` (`'//': '/'`) cannot win over MathLive's `/` key binding. Either remove the entry or handle `//` in a keydown handler; the spec line would change with it.

### 12. A stored note ending with block math loads without a paragraph after it, and Ctrl+A, Ctrl+M then does nothing
- Severity: low (needs a note from storage or an import; the editor itself always keeps a paragraph after block math, spec §3.2).
- Repro: seed note `{"doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"p"}]},{"type":"mathBlock","attrs":{"latex":"E=mc^2"}}]}}` with a session opening it → reload → Ctrl+A → Ctrl+M.
- Expected: per `mathKeymap.ts` ("the nearest position inside a paragraph"), an inline math at the end of `p` with focus in it.
- Actual: the loaded document has no trailing paragraph (a note of only block math does get one, V-1800); Ctrl+M changes nothing and focus stays in `.ProseMirror`.
- V-ids: V-0174.
- Suspect: `src/editor/nodes/mathKeymap.ts:18` (selection-end helper finds no paragraph position after the block) and the load normalization that appends a paragraph only in the block-only case.

### 13. The shortcut panel shows the wrong glyph for `phi` and `epsilon`
- Severity: low (cosmetic).
- Repro: Ctrl+/ → search `phi`.
- Expected: the row label matches what `\phi` renders (ϕ, U+03D5), and `epsilon` (ϵ, U+03F5).
- Actual: `phi` row shows φ, `varphi` row shows ϕ; `epsilon` row shows ε. In the math field `\phi` renders ϕ and `\varphi` renders φ.
- V-ids: V-0196, V-0390.
- Suspect: `src/editor/mathlive/shortcutCatalog.ts:67, 82, 98` (labels for `epsilon`, `phi`, `varphi`).

---

## Behaviours where the spec is silent (decision needed)

Each of these FAILs is a faithful observation; whether it is a defect depends on a decision the spec does not make. Where other items document the current behaviour as intended, they are named.

| # | Behaviour observed | V-ids (FAIL) | Notes |
|---|---|---|---|
| S1 | Tab in text moves focus out of the editor (to BODY); the next typed characters are lost | V-1170, V-1286, V-1538 | Spec §3.1 only says text is typed "as in an ordinary text editor". Tab inside math exits the math (V-0977 passes). |
| S2 | An open menu dropdown stays open while typing, and stays open when Ctrl+O opens the open-note dialog (both visible) | V-1009, V-1198 | Esc and clicking the label close it (V-1268, V-1729 pass). |
| S3 | Clicking an empty area of the tab bar while the panel search box has focus leaves focus on BODY; the next key is lost | V-1082 | |
| S4 | The open-note list shows `11월 14일` without a year for a note from 2023 | V-0108 | Spec §3.5: "title + modified time" only. |
| S5 | Malformed entries in a backup are skipped silently; a backup of only malformed notes says `가져올 새 노트가 없습니다` | V-0384, V-0917, V-1526 | V-0867 asserts the silent skip as intended. |
| S6 | Ctrl+Z spends an invisible step: after inserting an empty inline math and leaving it with Esc, the first Ctrl+Z changes nothing visible; after Enter + Esc in single-line block math (tidied back), the first Ctrl+Z changes nothing | V-0542, V-0589, V-0312 | Spec §3.3: "One Enter is one undo step". |
| S7 | Esc in an empty block math inserted mid-paragraph leaves the paragraph split (`abc` / `def`); at the end of the last paragraph it leaves an extra empty paragraph | V-0445, V-0799 | At the start of a paragraph the document is restored (V-0343); Ctrl+Z restores the split (V-1454). |
| S8 | Undoing the removal of a math whose characters were deleted one by one restores the last committed intermediate value (`x`), not the original `xy` | V-0383 | Timing-dependent: the doc follows each committed keystroke; deleting all at once (Ctrl+A, Backspace) restores `xy` (V-1413). |
| S9 | Ctrl+S while the rename box is open exports with the old title and leaves the box open | V-1551 | V-0340 and V-0759 assert the old title as intended. |
| S10 | Renaming to exactly the current auto title does not pin it; the title keeps following the text | V-1592 | Spec §3.5: auto title "until the user renames the note". The Home step of this item is defect 7. |
| S11 | Editing a note whose stored time is in the future keeps a future time (`max(now, updatedAt + 1)`) | V-1595 | Deliberate in `workspace.ts:258`; V-0072 and V-0592 assert it. |
| S12 | (moved) Space inside an accent | — | Now part of defect 2, after the follow-up probe showed that a space right after `vec` leaves an empty arrow. |
| S13 | Shift+Backspace in math does nothing (after `alpha`, the value stays `\alpha`); a plain Backspace afterwards deletes the whole `\alpha` | V-0215 | Spec §3.2 covers plain Backspace only. |
| S14 | The `상태 표시줄` menu item has no check mark showing whether the bar is on | V-1153 | The mockup (`docs/mockup.html:160`) shows no check mark either. |
| S15 | With the status bar hidden, a save failure is not visible anywhere | (V-1544, manual) | Listed for completeness; it is in the manual checklist. |

## Wrong test expectations

| V-id | Verdict | Why the expectation is wrong |
|---|---|---|
| V-1022, V-1677, V-1694 | FAIL | The open-note list is newest first (spec §3.5). Gamma (`updatedAt` 2026-01-15) is newer than Alpha (2025-12-02), so Beta, Gamma, Alpha is correct; the items assume Beta, Alpha, Gamma. The dates in V-1694 also depend on the time zone (re-run: `1월 14일 / 12월 1일` here, `1월 15일 / 12월 2일` with Asia/Seoul). |
| V-1704 | FAIL | Checks the computed background of `#editor`, which is transparent; the dark background (`rgb(39, 39, 39)`) is on `body` (V-1284 checks body and passes). |
| V-1121 | FAIL | Spec §3.5: the auto title includes math as LaTeX and is cut to 40 characters, which is what it shows. |
| V-1574 | FAIL | Spec §5 F: `in` converts only when not preceded by a letter; spaces are not characters in math, so `x in` is `xin`. The spec says to use `xin` for x∈. |
| V-1737 | FAIL | Per spec §5 F/H, `in` at the start converts and `inch` is disabled, so `\in ch` is the specified result (V-1060 and V-1062 expect it and pass). |
| V-1478 | FAIL | Step 5 expects `xy`, but an emptied field is not committed, so the document keeps the last non-empty value `x` (the item itself says "empty values are not committed"). The final step passes. |
| V-0613 | FAIL | The first Escape in the empty search box already returns focus to the math (as V-0302 expects); the second Escape then exits the math. The procedure has one Escape too many. |
| V-1486 | FAIL | Four ArrowLeft presses do not reach the start of the first line of `a=b`; the fifth exits correctly and creates the paragraph (re-run trace: presses 1–4 in the field, 5 in text). |
| V-1274 | FAIL | `bf` alone shows `\bm{\placeholder{}}` internally; the typed letter becomes `\mathbf{F}` as the spec describes (V-1343, V-1718, V-0621 pass). |
| V-0998 | BLOCKED | Step 5 cannot be done: the caret is already on the empty middle line after the 2nd ArrowUp, and after the 3rd it is on line 1. With two ArrowUps the item's check passes (re-run: `\begin{aligned}a&=b\\&=cZ\end{aligned}`). |

## Automation artifacts

| V-id | Verdict | Explanation |
|---|---|---|
| V-0225, V-1492 | FAIL | An automated F5 does not reload the page, so the verifiers read the un-reloaded page (math still in command mode, latex `""`). With `page.reload()` both pass (re-run: `\gamma`, `\alpha`), as V-0742 and V-1792 do. |
| V-1191 | RECHECK | Time zone of this machine: `updatedAt: 1` lists as `12월 31일` here and `1월 1일` (as expected) with Asia/Seoul. The skip notice matched. Not a defect. |
| V-0616 | RECHECK | An automated F5 does not reload; the keydown reached the page and was not default-prevented. Moved to the manual checklist. |

Reviewer-side artifacts (the reviewer saw FAIL, the verifier PASS): V-0029 (headless typed `?` as `/`; passes with Shift+Slash), V-1724 (headless only; passes here). V-0938 is not an artifact; see defect 7.

## RECHECK and BLOCKED items

- V-0231 (RECHECK): resolved as defect 7 (timing).
- V-1191 (RECHECK): time zone; see above.
- V-0616 (RECHECK): F5 under automation; manual checklist.
- V-0998 (BLOCKED): wrong procedure; see wrong expectations.

## Notes on the runs

- Verdict disagreements between verifiers and reviewers (both directions): V-0029, V-0103, V-0225, V-0231, V-0383, V-0613, V-0938, V-1022, V-1191, V-1478, V-1486, V-1492, V-1677, V-1694, V-1704, V-1724. I re-ran all of them; the outcome of each is in the sections above. The reviewers' headless Chromium explains V-0029 and V-1724; for the others the reviewer's PASS did not reproduce in headed Chrome.
- Mixed-verdict groups re-run: Home (V-0035, V-0446, V-0231, V-0938, V-1724, V-1383), reload during a `\command` (V-0225, V-1492, V-0742, V-1792), open-note list (V-1022, V-1677, V-1694, V-1353), `inch` (V-1737, V-1060, V-1062), units at the start (V-0741, V-1338, V-0090). Other mixed groups differ only in which behaviour the item asserts as intended (S5, S9, S11 above).
- Shared-window runs: V-0101 to V-0156 and V-1601, V-1602, V-1604, V-1606 ran in one browser window, reset with `localStorage.clear()` and a reload between items, during a mode the user withdrew later. Their FAILs (V-0103, V-0108) were confirmed in fresh contexts; their PASS rows were not re-run.
- Windows clipboard line endings: `navigator.clipboard.readText()` returns CRLF for multi-line text the app wrote with LF. Verifiers judged these items on the exact text the app passed to `writeText` and recorded PASS with a note (V-0156, V-0192, V-0329, V-0364, V-0423, V-0458, V-1071, V-1590, V-1654, V-1817 and others in parts 06–10). Pasting into other apps is in the manual checklist.
- Simulated input that automation cannot produce (recorded as PASS with a note): Caps Lock (V-1180), key auto-repeat (V-1303, V-0535, V-0883), file chooser cancel left unanswered (V-1194), two tabs as two pages in one context (V-1466), Korean text via `insertText` (several items).
- MathLive focus delay: verifiers added about 100 ms after Ctrl+M / Ctrl+Shift+M before typing.
