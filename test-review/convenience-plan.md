# Convenience decisions and wave 3

> In a cloud session, `cloud-session.md` (same folder) overrides the branch, push, commit and review-stop rules and the browser-pane steps in this file.

Written 2026-12-16. The user asked for the open items to be decided for convenience, following the recommendations ("편의성을 중점으로 너의 권장 사항대로 결정해줘"). These decisions are final unless the user changes them. Implementation comes after waves 1 and 2 of the fix loop (`fix-loop-plan.md`), because it touches the same files.

## 1. Decisions

| ID | Item | Decision |
|---|---|---|
| C-01 | Leaving a subscript | Leave automatically, by the rule in §2 |
| C-02 | `↑` / `↓` inside inline math | Go to the text line above / below (§3) |
| C-03 | `Home` / `End` in multi-line math | Start / end of the current line; with `Ctrl`, start of the first / end of the last line (§4) |
| C-04 | `Backspace` at the start of a cell in multi-line math | Merge with the line above, or delete into the left cell (§5) |
| C-05 | Dragging a selection into another app | Plain text only, no HTML (§6) |
| C-06 | `Ctrl+Shift+C` in an empty note | Leave the clipboard alone and show no notice (§6) |
| C-07 | Physical unit input, option A | Build a trial behind a development-only switch; the user decides after trying it (§7) |
| C-08 | Save failure while the status bar is hidden (= D-14) | Show the status bar while a save is failing, hide it again after the next success. Done in local-files L2 |

Kept as they are, no work:

| Item | Why |
|---|---|
| Dynamic import of KaTeX | The first copy could miss the "unknown command" warning. The installed app caches the bundle, so 77 KB matters even less |
| `Ctrl+Shift+V` pastes math as math | More useful inside the app than literal `$...$` |
| `x^2_1\degree`, `\text{30\degree}` on export | Rare |
| A lone `\` confirmed as `\` | User decision of 2026-12-04 |
| Subscript inside an accent (`\vec{v_0}`), `rm d x` → `\mathrm{dx}` | Existing rules; changing them would break the common cases |
| A screen for original backups (`:broken`), more than one backup slot | Notes become ordinary files in L2, so this storage goes away |

## 2. C-01 Leaving a subscript

Today `v_0=` becomes `v_{0=}` until `→` or Space is pressed. Physics solutions hit this constantly.

The rule applies on keydown when there is no selection and the caret is at the end of a **non-empty** subscript:

| Key | Behaviour |
|---|---|
| `=` `<` `>` `*` | Leave the subscript, then insert |
| `^` | Leave, then superscript on the same base: typing `v_0^2` gives `v_0^2` (today `v_{0^2}`) |
| `/` | Leave, then let MathLive build the fraction with its own implicit numerator: `v_0/t` → `\frac{v_0}{t}`, `2v_0/t` → `\frac{2v_0}{t}`. Do not extend the selection as `accentExit.ts` does: the subscript belongs to a separate `subsup` atom |
| `+` `-` | Leave. Exception: if the last character of the subscript is an italic index letter `i j k l m n`, the operator goes inside **for now** and the next key decides (below) |
| `)` `]` | Leave if the matching opening bracket is outside the subscript: `f(x_0)` |
| Letters, digits, `,` and everything else | Stay |

The next key after `+` / `-` behind an index letter: a digit or `i j k n` keeps the operator inside (`a_n+1` → `a_{n+1}`, `x_i+j` → `x_{i+j}`). Anything else moves the operator out first and is then inserted after it (`E_k+E_p` → `E_k+E_p`, `v_i+at` → `v_i+at`). Leaving the math or moving the caret in between leaves it inside.

So `v_0+`, `F_x+F_y`, `m_1/m_2`, `v_i/t` and `m_e*c` leave.

Details:
- Big operators and named functions (`\sum`, `\prod`, `\int`, `\lim`, `\max`, `\log` …) keep their subscript for every key except `^`: `sum` needs `n=1` in its lower limit. With `^` they move to the upper limit, reusing an existing upper placeholder. MathLive's own `smartSuperscript` check (`atom.parent.type` is `mop`, `operator` or `extensible-symbol`) shows how to recognise them.
- A letter typed upright through `rm` is not an index letter: `v_{\mathrm{min}}+` leaves.
- Known costs: `a_n + 1` meant as a sum needs `→` after `a_n`, and `t_1/2` no longer gives `t_{1/2}`. Typing `/` first in the empty subscript still does (`t_` `/` `1` `↓` `2`); put this in spec §3.2.
- Operator shortcuts of several characters must still convert, and end up outside: `x_0->`, `a_n->`, `x_0<=`, `x_0>=`, `x_0!=`, `x_0~~`, `x_0+-`. If the first character stayed inside, move the converted symbol out on `input`, as `accentExit.ts` does for `times`. A later key must never be separated from a pending first character.
- `Backspace` right after an automatic exit deletes the typed operator and nothing else. One undo step as for any typed character.
- Implement it as a new file `src/editor/mathlive/subscriptExit.ts`, modelled on `accentExit.ts` (capture-phase keydown, internal model of the pinned 0.111.4, fall back to the default behaviour when the structure is not as expected). It must not fight with `accentExit.ts`: inside an accent, the accent rule goes first.
- Superscripts are unchanged (`x^2` already leaves after one digit).

## 3. C-02 `↑` / `↓` inside inline math

- If MathLive can move inside the formula, it does, as now. In 0.111.4 that is only between numerator and denominator and between array rows (`moveUpward` / `moveDownward`).
- It fires `move-out` from subscripts, superscripts and the limits of `\sum`, `\int`, `\lim`. There, if the same atom already has the opposite branch, go to it: `↑` from a subscript or lower limit to the superscript or upper limit, `↓` the other way. Check that the branch exists first, because `moveToOpposite` creates a missing one.
- Otherwise (`move-out` with `upward` / `downward`) the text cursor goes to the visual line above / below, at about the same horizontal position, as in Notepad. Wrapped lines of the same paragraph count as lines.
- If the neighbour is block math, enter it (`↓` at its start, `↑` at its end), as the arrow keys in text already do. If the target position falls on inline math, put the cursor beside it rather than entering it.
- With no line above / below, keep today's behaviour (before / after the math).
- Empty math is still deleted on the way out. F-08's deferred exit applies here too.
- Starting points: `MathNodeView` `move-out` handler and `exit()`; the caret's screen position; ProseMirror `view.posAtCoords` / `coordsAtPos`.

## 4. C-03 `Home` / `End` in multi-line math

- `End`: end of the right cell of the caret's line. `Home`: start of the left cell, or of the right cell when the left one is empty.
- `Ctrl+Home` / `Ctrl+End`: start of the first line / end of the last line.
- `Shift` extends the selection to the same place if the selection stays within one cell; otherwise leave it to MathLive.
- A click outside the array goes to the end of the line at the click's height. If MathLive does not give a reliable position, leave the click as it is and report it.
- Single-line math and inline math are unchanged.

## 5. C-04 `Backspace` at the start of a cell

In multi-line math, with no selection and the caret at the start of a cell:
- **Right cell, left cell not empty:** delete the last element of the left cell (what an ordinary `Backspace` would do, ignoring the alignment point).
- **Start of the line's content** (left cell, or right cell when the left is empty), not on the first line: append the line's content to the line above and remove the line. The caret goes to the joint. The merged line is realigned at its first top-level relation operator.
- **First line:** nothing.
- An empty line behaves as today. One merge is one undo step (`commitRowEdit`).
- Keep internal-model access in `align.ts` and the string work in `serialize/aligned.ts`.

## 6. C-05, C-06

- C-05: after ProseMirror's `dragstart`, remove `text/html` from `dataTransfer` and make sure `text/plain` is the same text as `Ctrl+C`. Dragging inside the editor still moves the content with its math.
- C-06: "empty" means the LaTeX text of the whole note is empty. `Ctrl+Shift+C` must not call `writeText`.

## 7. C-07 Unit input trial (option A)

Physics solutions use units all the time, and today every unit other than `mm cm km kg rad` needs `rm`. Single letters such as `m s N J` cannot be told from variables, so conversion needs an explicit signal: **Space right after a number**.

| Input | Screen | Copy result |
|---|---|---|
| `9.8 m/s^2` | 9.8 m/s² | `9.8\,\mathrm{m/s^{2}}` |
| `5 kg*m/s` | 5 kg·m/s | `5\,\mathrm{kg\cdot m/s}` |
| `2 kohm` | 2 kΩ | `2\,\mathrm{k\Omega}` |
| `3 um` | 3 μm | `3\,\mu\mathrm{m}` |
| `25 degC` | 25 °C | `25\,{}^{\circ}\mathrm{C}` |

- Space after a digit opens an upright unit cell. Space or `→` leaves it; leaving it empty removes it together with its `\,`.
- Inside: `/` is a slash, `^` an exponent, `*` a middle dot. Ordinary inline shortcuts are off; only `ohm` → Ω, `u` + unit → μ and `deg` → ° convert.
- Only at the top level of the math, in an `aligned` cell, or directly inside brackets. In subscripts, superscripts, accents and fractions Space keeps its current meaning.
- While the trial is on, the built-in conversion of `mm cm km kg rad` after a number is off.
- **Switch:** only in development builds and only with `?units` in the address (`http://localhost:5173/?units`). Without it nothing changes, and the production build contains none of it. Keep the code in `src/editor/mathlive/unitInput.ts`.
- No spec, README or shortcut-panel change during the trial. Tests: `tests/e2e/unit-input.spec.ts` with `?units`, plus one test that Space behaves as before without it.
- The user tries it at Gate 2. **Adopted:** remove the switch and the old unit conversions, update spec §3.2, §4, §5 G and the shortcut panel. **Rejected:** delete the file and its tests.
- If `/` or the shortcuts inside the cell cannot be handled without patching MathLive after 3 attempts, stop this item and report; do not hold up the rest.

## 8. Wave 3 split

| Track | Items | Files |
|---|---|---|
| F | C-01 | new `src/editor/mathlive/subscriptExit.ts`, new `tests/e2e/subscript-exit.spec.ts`; one line in `mathNodeView.ts` to attach it, added by the lead |
| G | C-02, C-03, C-04 | `src/editor/nodes/mathNodeView.ts`, `src/editor/mathlive/align.ts`, `src/editor/serialize/aligned.ts`, `tests/aligned.test.ts`, `tests/e2e/multiline.spec.ts`, new `tests/e2e/arrow-lines.spec.ts` |
| H | C-05, C-06 | `src/editor/serialize/clipboard.ts`, `src/commands/exportCommands.ts`, `tests/e2e/copy.spec.ts` |

C-07 follows on its own after Gate 1. Existing tests that assert the old behaviour of C-01 – C-06 are changed to the new one, and each such change is listed in the report. Spec sections to update: §3.2, §3.3, §3.4, §4.
