# Handoff: fix loop for the test-review findings

> In a cloud session, `cloud-session.md` (same folder) overrides the branch, push, commit and review-stop rules and the browser-pane steps in this file.

Written 2026-12-05 at the end of the test-and-debug session, for the session that designs and runs the fix loop. It is self-contained: read it together with `bug-report.md` (the evidence) in the same folder.

## 0. What the user decided

- **Fix every finding except the manual checks** (user, 2026-12-05). That means: the 13 defects (§3) and the 14 spec-silent behaviours (§4).
- The §4 items have no spec answer. Each lists options and a recommendation; **get the user's choice before implementing them**. Several are recorded in `PLAN.md` §9 as known limitations or as deliberate decisions from earlier reviews; that is noted per item.
- Not to be fixed in the app: wrong test expectations and automation artifacts (§5). The manual checklist (`manual-checklist.md`) is for the user to work through by hand.
- The fix loop itself is designed in the new session. §6 suggests how to split it.

## 1. Where everything is

| What | Where |
|---|---|
| Repository | GitHub `SYUN0104/SimpleLaTeX` (`main` is the public branch) |
| Branch checked out now | `claude/inspiring-carson-s68pk0` (temporary; holds the review material in `test-review/`) |
| Copy of the whole review folder | on the user's PC only (the verifiers' own scripts `results/v1`–`v4` were not pushed) |
| Bug report (evidence, repro, suspect lines) | `bug-report.md` |
| Manual checklist (user's hand checks) | `manual-checklist.md` |
| Verifier results, one row per item | `results/part-01.tsv` … `part-19.tsv` (`id verdict actual note`) |
| Test items as run | `verifier/part-NN.md` (`V-0001`…`V-1834`), `verifier/conventions.md` |
| Reviewers' originals and the V→T map | `authors/`, `shuffled-test-items.map.tsv` |
| Lead's scripts and logs | `results/lead/` (see §7) |
| Joined table (verdict + reviewer's observation per item) | `results/lead/joined.json` |

`.git/info/exclude` contains `test-review/`, so the untracked results and reports can never be committed by accident. When you check out `main`, the tracked part of `test-review/` (`README.md`, `verifier/`, `authors/`, the map and the item list) disappears from the working tree; the untracked part (`results/`, the reports, this file) stays. Work from the copy if you need the item texts.

## 2. Rules carried over from the user's instructions

1. Before leaving the temporary branch, the whole `test-review/` folder was copied to `..\SimpleLaTeX-test-review`. If anything in `test-review/` changes later, copy it again.
2. Create a **new branch from `main`** for the fixes. `test-review/` must not be committed on it.
3. Fix only what the user approved: here, everything in §3, and the §4 items once the user has chosen.
4. Follow `AGENTS.md`:
   - update `docs/spec.md` in the same change when behaviour or the DOM contract changes;
   - keep `src/editor/mathlive/shortcuts.ts` and `src/editor/mathlive/shortcutCatalog.ts` in sync (a test fails when they drift);
   - a fix is done only when `npm run typecheck`, `npm test` (Vitest) and the full `npm run test:e2e` (Playwright, about 15 minutes) all pass;
   - do not skip or weaken a test to get there.
5. **Do not push, open a pull request, or delete any branch** (local or remote) unless the user asks. The user also wants to review each step before moving on (`PLAN.md` §0.4, §12.2 step 7).
6. `CLAUDE.local.md` / `PLAN.md` §12: roles (executor for code, test-engineer writing tests from the spec, an independent code-reviewer, the user for manual checks), check Tiptap/MathLive APIs against the official docs, talk with the user in Korean, app UI text stays Korean, docs and comments in English, verify behaviour in the built-in browser pane or real Chrome, rewrite `PLAN.md` §0.6 at the end of the session.

Baseline on the temporary branch (identical app code to `main`): type check passes; Vitest 9 files / 753 tests pass. The full Playwright suite was not run in this session.

## 3. Defects to fix (13)

Ordered by severity. "Repro" uses real keystrokes about 35 ms apart, Fresh start = `localStorage.clear()` + reload. Each has a suggested approach; it is a starting point, not a verified design.

### F-01 Ctrl+S / Ctrl+Shift+C drop a `\command` still being typed (high)
- Repro: type `ab`, Ctrl+M, `\` `p` `i`, Ctrl+S → file `ab` + LF (expected `ab$\pi$` + LF). Ctrl+Shift+C after `a+\beta` → `$a+$`.
- V-ids: V-0084, V-0413, V-0843, V-1617.
- Cause: `src/commands/exportCommands.ts:12` `currentDocJson()` → `commitFocusedMath()` → `MathNodeView.commitOrEmptyPos()` (`src/editor/nodes/mathNodeView.ts:311`) commits without `completeLatex()`. Reload, tab switch and backup export already complete the command (`completeFocusedLatex()`, `mathNodeView.ts:120`).
- Approach: complete the latex-mode input before committing in the export/copy path. Check the undo grouping (Phase 4 fixed a similar loss for tab switch / F2 / click / window close).
- Tests: e2e in `copy.spec.ts` for Ctrl+S and Ctrl+Shift+C while `\pi` is open.
- Spec: §3.4 could state that export and copy-all complete a command being typed.

### F-02 Space right after `vec`/`hat`/`dot`…, or Backspace in an emptied accent, leaves an empty arrow (high)
- Repro A: Ctrl+M, `vec` Space `F` → `\vec{}F` (expected `\vec{F}`). Trace: `vec` → `\vec{\placeholder{}}`, Space → `\vec{}` (placeholder removed, caret leaves), `F` → `\vec{}F`. Same for `hat`, `dot`, `bar`…; `bf` Space `F` works. A space after a letter inside an accent also exits (`vec a` Space `b` → `\vec{a}b`).
- Repro B: Ctrl+M, `vecF`, Backspace ×3 → `\vec{}` after the first; further Backspaces do nothing; Esc keeps `\vec{}` in the note (not treated as empty).
- V-ids: V-0680, plus the follow-up probe (`results/lead/vec.mjs`, `vec2.mjs`, `vec3.mjs`, screenshot `results/lead/vec-input.png`). The user reported this ("벡터를 입력하려고 하니까 오류").
- Cause: MathLive 0.111.4 itself. A plain `<math-field>` with only the inline shortcut `vec: \vec{#?}` behaves the same (`vec3.mjs`). `src/editor/mathlive/accentExit.ts:42` intends "Letters and spaces stay inside the accent", but MathLive handles Space first.
- Approach: intercept Space in the capture phase when the caret is inside an accent body (accentExit already reads the internal model) and keep the caret there (ignore the space, since spaces are invisible in math). For Backspace on an empty accent body, remove the accent atom. Watch the interaction with `shortcutBackspace.ts` and with the undecided unit option A (`PLAN.md` §13.1: Space right after a number opens a unit cell).
- Tests: e2e in `math-mode.spec.ts`: `vec F` with a space, `hat x` with a space, `vecF` + Backspace ×2 → empty math, Esc removes it.
- Spec: §5 E (say what Space does inside an accent, and what Backspace does on an empty accent).

### F-03 Unit shortcuts convert with no number before them (medium)
- Repro: Ctrl+M `rad` → `\mathrm{rad}`; `mm` → `\operatorname{mm}`; `rm` `kg` → `\operatorname{kg}` (expected letters `rad`, `mm`, and `\mathrm{kg}`).
- V-ids: V-0741, V-1338, V-0620, V-1603, V-0519 (mm row); V-0090 asserts the current, wrong behaviour.
- Cause: `src/editor/mathlive/shortcuts.ts:76` `rad` uses `after: 'nothing+digit+operator'` against its comment "only right after a number"; the built-in `mm` `cm` `km` `kg` come from MathLive's table with a similar context and are not overridden.
- Approach: give all unit entries `after: 'digit'` (check MathLive's context keywords in the docs/source first). Keep `3 rm k g` working (V-0463).
- Tests: `tests/shortcuts.test.ts` for the contexts; e2e for `rad`, `mm` at the start, `3mm`, `3rad`, `rm kg`.
- Spec: §5 G already says "right after a number"; no change, unless the user wants `rad` after an operator.

### F-04 `liminf` / `limsup` cannot be typed (medium)
- Repro: Ctrl+M `liminf` → `\lim_{\inf\to\placeholder{}}` (expected `\liminf`); `limsup` likewise.
- V-ids: V-0219, V-0668, V-1445, V-0754, V-0826, V-1493.
- Cause: MathLive's built-in `lim` fires at the third letter.
- Options: (a) after `lim` converted, rewrite to `\liminf`/`\limsup` when `inf`/`sup` is typed into its first placeholder; (b) drop `liminf`/`limsup` from the panel and spec §5 B. Needs a user choice of approach; (a) keeps the spec.
- Tests: e2e; the catalog sync test covers the panel.

### F-05 `braket` produces a nested, malformed bra-ket (medium)
- Repro: Ctrl+M `braket` → `\left\langle\left|\placeholder{}\right\rangle\right|` (expected `\left\langle\placeholder{}\middle|\placeholder{}\right\rangle`).
- V-ids: V-1102, V-1129, V-1468, V-0519.
- Cause: `src/editor/mathlive/shortcuts.ts:52-54`: the shorter `bra` matches before `braket` is complete, then `ket` converts inside it.
- Options: same two as F-04 (rewrite when `ket` is typed into a fresh `bra` placeholder, or change/drop the trigger and update spec §5 E and the panel).

### F-06 `저장 실패` sticks after a failed session write when the session returns to its last saved value (medium)
- Repro: make `Storage.prototype.setItem` throw for `simplelatex:session`, Ctrl+= (`저장 실패`), restore `setItem`, Ctrl+- → still `저장 실패`, also after later successful note saves.
- V-ids: V-0103.
- Cause: `src/state/workspace.ts:114-119` `emit()` writes only when the serialized session differs from `lastSession`; going back to the last written value skips the write, so `sessionFailed` is never reset.
- Approach: when `sessionFailed` is true, write even if the value equals `lastSession` (or reset `lastSession` on failure).
- Tests: e2e in `tabs-autosave.spec.ts` with the failing `setItem` stub.

### F-07 Home / Ctrl+Home ignored for about 200 ms after leaving inline math (medium)
- Repro: Fresh start, `ab`, Ctrl+M, `x`, Esc, Home within ~200 ms, type `Z` → `Z` lands after the math. Timing probe (`results/lead/home2.mjs`): Home 50 or 150 ms after Esc fails 3/3; 250 ms or later works 3/3. `ab`, Ctrl+M, `x`, Esc, `cd`, Home (35 ms gaps) fails 5/5; with a 500 ms pause it works.
- V-ids: V-0035, V-0446, V-0231, V-0938 (verifier PASS, lead re-run FAIL 5/5), the Home step of V-1592.
- Suspect: `MathNodeView.exit()` / `leaveTo()` (`src/editor/nodes/mathNodeView.ts:470-498`) and ProseMirror's DOM selection next to the non-editable inline node; something settles about 200 ms later (MathLive's delayed focus/blur handling is a candidate). Root cause not found yet: investigate first.
- Note: the reviewers saw Home fail in headless Chromium even in cases that pass in headed Chrome (V-1724), so confirm the regression test fails before the fix in the headless e2e run.

### F-08 Uncaught TypeError on ArrowUp out of a first-block block math (low)
- Repro: Fresh start, Ctrl+Shift+M, `y`, ArrowUp → result correct, but `TypeError: Cannot read properties of undefined (reading 'host')` at MathLive `_Model.announce` ← `handleDeadEnd` ← `moveUpward` ← `onKeystroke`.
- V-ids: V-1164. Already listed in `PLAN.md` §9 Phase 3 known limitations ("No effect on behavior").
- Approach: the `move-out` (upward) handler exits and recreates the node synchronously inside MathLive's keystroke; defer the exit (microtask/timeout) so MathLive finishes first, without letting typed keys leak (see the 60 ms focus notes in `AGENTS.md`).
- Tests: e2e asserting no `pageerror`.

### F-09 Ctrl+S right after emptying a math field names the file after the deleted math (low)
- Repro: `ab`, Ctrl+M, `x`, wait 200 ms, Backspace, Ctrl+S → `abx.md` with content `ab` + LF.
- V-ids: V-1386.
- Cause: `src/commands/exportCommands.ts:12-19, 45-49`: the content comes from an undispatched copy with the math emptied; `fileName()` reads the workspace title derived from `abx`.
- Approach: derive the auto title for the file name from the same document copy (when the title is not manually set).

### F-10 An imported empty, untitled note is counted but cannot be opened (low)
- Repro: import a backup with one note (empty doc, `titleEdited: false`) → `노트 1개를 가져왔습니다`, Ctrl+O shows `저장된 노트가 없습니다`.
- V-ids: V-1787. Listed in `PLAN.md` §9 Phase 5 known limitations.
- Cause: `src/state/workspace.ts:623-637` counts `incoming.length`; the dialog (`workspace.ts:577`) drops disposable notes.
- Approach: skip disposable notes on import (and leave them out of the count), or count only what the dialog will show. Decide which with the user if unsure; the first matches "empty notes are not saved" (spec §3.5).

### F-11 The `//` shortcut can never fire (low)
- Repro: Ctrl+M `a//b` → `\frac{a}{\frac{b}{\placeholder{}}}` (expected `a/b` per spec §5 I).
- V-ids: V-0685, V-0818, V-1138.
- Cause: `src/editor/mathlive/shortcuts.ts:83` cannot win over MathLive's `/` key binding; the first `/` makes a fraction at once.
- Options: (a) remove the entry and the `//` line in spec §5 I; (b) implement it in keydown (a second `/` in the empty denominator of a fraction just created turns it back into `a/`). Ask the user; (b) adds an input feature.

### F-12 A stored note ending with block math loads without a trailing paragraph; Ctrl+A, Ctrl+M then does nothing (low)
- Repro: seed a note with `[paragraph "p", mathBlock "E=mc^2"]` and open it → no paragraph after the block (a block-only note does get one, V-1800); Ctrl+A, Ctrl+M → no change, focus stays in `.ProseMirror`.
- V-ids: V-0174.
- Suspect: the load normalization (it appends a paragraph only in the block-only case) and `src/editor/nodes/mathKeymap.ts:18` (selection-end helper).
- Approach: on load (and on import), append a paragraph whenever the document ends with block math (spec §3.2: "There is always a paragraph after block math"); then Ctrl+M has a paragraph to use.

### F-13 Shortcut panel shows the wrong glyph for `phi` and `epsilon` (low)
- Repro: Ctrl+/, search `phi` → row `phi` shows φ, row `varphi` shows ϕ; MathLive renders `\phi` as ϕ and `\varphi` as φ. `epsilon` shows ε, but `\epsilon` renders ϵ.
- V-ids: V-0196, V-0390.
- Cause: `src/editor/mathlive/shortcutCatalog.ts:67, 82, 96, 98` labels.
- Approach: swap the labels to match what each command renders.

## 4. Spec-silent behaviours: user decision first (14)

| ID | Behaviour now | V-ids | Status in PLAN.md | Options (recommended first) |
|---|---|---|---|---|
| D-01 | Tab in text moves focus to BODY; the next typed characters are lost | V-1170, V-1286, V-1538 | not recorded | Keep focus in the editor and ignore Tab; or insert a tab character (Notepad does). Inside math, Tab already exits the math (V-0977). |
| D-02 | A menu dropdown stays open while typing, and stays open when Ctrl+O opens the dialog (both visible) | V-1009, V-1198 | Phase 4 fixed "closing the dialog first when another command runs" for the dialog, not for menus | Close an open menu on any key that reaches the editor and when a command opens another popup. |
| D-03 | Clicking empty tab-bar space while the panel search box has focus leaves focus on BODY; the next key is lost | V-1082 | Phase 4 fixed "keeping editor and math focus when the shell area is clicked"; this path was missed | Return focus to the editor (or to the math being edited). |
| D-04 | Open-note list shows `11월 14일` without the year for a 2023 note | V-0108 | not recorded | Show `YYYY년 M월 D일` for dates outside the current year. |
| D-05 | Malformed backup entries are skipped silently; an all-malformed backup says `가져올 새 노트가 없습니다` | V-0384, V-0917, V-1526 (V-0867 asserts silent) | not recorded | Mention the skipped count in the notice; `parseBackup` already returns `skipped` (`src/state/backup.ts:32-53`). |
| D-06 | Undo spends an invisible step: (a) inserting empty inline math and leaving with Esc; (b) Enter then Esc in single-line block math (tidied back unchanged) | V-0542, V-0589, V-0312 | (a) is a Phase 1 known limitation | Make the no-op insert/delete (and the no-op Enter+tidy) leave no history entry. |
| D-07 | Esc in an empty block math inserted mid-paragraph leaves `abc`/`def` split; at the end of the last paragraph it leaves an extra empty paragraph | V-0445, V-0799 | not recorded | Restore the document as it was (as already happens at the start of a paragraph, V-0343). |
| D-08 | Deleting math characters one by one, then removing the math, then undo restores the last committed intermediate value (`x`), not `xy` | V-0383 | Phase 4 known limitation covers a related window-close case | Keep and document (the doc follows each committed keystroke); or restore the value from before the deletion run. |
| D-09 | Ctrl+S while the rename box is open exports with the old title and leaves the box open | V-1551 (V-0340, V-0759 assert current) | not recorded | Commit the typed name first, as Alt+N already does (V-0282). |
| D-10 | Renaming to exactly the current auto title does not pin it | V-1592 | **Deliberate**: Phase 4 review "keeping the auto title when the same name is confirmed" | Keep; document in spec §3.5. |
| D-11 | Editing a note whose stored time is in the future keeps a future time | V-1595 (V-0072, V-0592 assert current) | **Deliberate**: Phase 5 second review round (`max(now, prev + 1)`); known limitation | Keep; document in spec §3.5. |
| D-12 | Shift+Backspace in math does nothing (after `alpha` the value stays `\alpha`; a plain Backspace afterwards deletes the whole `\alpha`) | V-0215 | not recorded | Treat Shift+Backspace like Backspace. |
| D-13 | The `상태 표시줄` menu item has no on/off check mark | V-1153 | mockup (`docs/mockup.html:160`) shows none | Add a check mark like the theme items in settings (a design change: needs user approval under the minimal-UI rule); or keep. |
| D-14 | With the status bar hidden, a save failure is not visible anywhere | V-1544 (manual) | Phase 4 known limitation | Show the failure somewhere minimal (e.g., the tab) or warn on window close; or keep. |

## 5. Not to be fixed in the app

Wrong test expectations (details and evidence in `bug-report.md`): V-1022, V-1677, V-1694 (list order is correct, newest first; dates depend on the time zone), V-1704 (wrong element checked), V-1121 (auto title includes LaTeX by spec §3.5), V-1574 (spec §5 F: use `xin`), V-1737 (`\in ch` is per spec), V-1478 (emptied field is not committed, so `x` is right), V-0613 (one Escape too many), V-1486 (needs five ArrowLefts), V-1274 (`bf` placeholder shows `\bm` until a letter is typed), V-0998 (BLOCKED: procedure cannot be followed; works with two ArrowUps).

Automation artifacts: V-0225 and V-1492 (an automated F5 does not reload; with `page.reload()` both pass), V-1191 (time zone of this PC, America/Los_Angeles), V-0616 (F5; moved to the manual checklist).

If the fix loop regenerates or reuses these items as regression tests, correct them as noted rather than changing the app.

## 6. Suggested split for the loop

Files overlap, so parallel agents must not share files (`PLAN.md` §12.5). A split that keeps them apart:

| Track | Items | Main files |
|---|---|---|
| A. Shortcut table and panel | F-03, F-04, F-05, F-11, F-13 | `src/editor/mathlive/shortcuts.ts`, `shortcutCatalog.ts`, possibly a new rewrite helper in `src/editor/mathlive/`; spec §5 |
| B. Accents | F-02, D-12 | `src/editor/mathlive/accentExit.ts`, `shortcutBackspace.ts`; spec §5 E, §3.2 |
| C. Math node lifecycle and export | F-01, F-07, F-08, F-09, D-06, D-07, D-08 | `src/editor/nodes/mathNodeView.ts`, `mathKeymap.ts`, `src/commands/exportCommands.ts` |
| D. Workspace, storage, import | F-06, F-10, F-12, D-04, D-05, D-09, D-10, D-11 | `src/state/workspace.ts`, `backup.ts`, `notes.ts`, `src/shell/OpenNoteDialog.tsx`, load normalization |
| E. Shell focus and menus | D-01, D-02, D-03, D-13, D-14 | `src/shell/*`, `src/commands/keymap.ts` |

Track A's rewrite helper (F-04/F-05) and track B both read MathLive's internal model; coordinate on a shared helper or keep them separate. F-12 touches both `mathKeymap.ts` (track C) and load normalization (track D): assign it to one track.

Highest value first: F-01, F-02, F-03–F-05, F-06, F-07. Each fix adds a regression test written from the spec (test-engineer), and gets an independent review.

## 7. Testing facts and tools from this session

- **Headed vs headless.** The repo's e2e run is headless (`playwright.config.ts`). In headed system Chrome (`chromium.launch({ channel: 'chrome', headless: false })`): automated Ctrl+C/X/V fire real clipboard events and use the OS clipboard; Korean download names are reported correctly. In headless they do not (the e2e tests use synthetic `ClipboardEvent`s, `tests/e2e/copy.spec.ts`).
- **Typing `?` and `|` into a math field.** `page.keyboard.type('?')` arrives as `/` (it makes a fraction) and `type('|')` as `\`. Use `press('Shift+Slash')` and `press('Shift+Backslash')`. Other shifted characters arrive correctly.
- **F5** pressed by automation does not reload. Use `page.reload()`.
- **Windows clipboard** returns CRLF when read back multi-line text the app wrote with LF; compare against what the app passed to `writeText`.
- **Time zone.** This PC is America/Los_Angeles; date checks written for Korea need `timezoneId: 'Asia/Seoul'` in the context.
- **Timing.** About 35 ms between keys; about 100 ms after Ctrl+M / Ctrl+Shift+M before typing (MathLive focus delay). F-07 is timing-dependent: keep key gaps short in its test.
- **Built-in browser pane.** Its `type` action inserts text, so inline shortcuts do not fire there; use one key at a time or Playwright for math input.
- **Telling MathLive defaults from app code.** `results/lead/vec3.mjs` adds a plain `<math-field>` (default settings plus one inline shortcut) at the top of the page and replays the same keys. It shows above the tab bar in its test window; that is the probe, not the app.
- **Backslashes.** Editing files that contain backslashes through a shell heredoc or `python -c` corrupts escapes (also inside JS string literals written that way). Use the Write/Edit tools and `String.raw`.
- **Dev server and Playwright runs.** Do not edit `src/` during a full Playwright run (Vite reloads cause unrelated failures); one math-mode "review regressions" test sometimes fails under load, so re-run it alone.

Scripts in `results/lead/`:

| File | What it does |
|---|---|
| `harness-template.mjs` | Helpers the verifiers used: launch, fresh context, `typeChars` (handles `?` `|`), clipboard lock |
| `envfacts*.mjs`, `pilot-v0001.mjs` | Phase 0 environment facts and pilot |
| `check.py` | Checks every V-id has exactly one row and counts verdicts |
| `join.py`, `joined.json`, `sib.py`, `siblings.txt`, `show.py`, `brief.py` | Join verdicts with reviewers' observations, find same-behaviour items, print items |
| `rerun.mjs`, `rerun1.log` | Lead's re-runs of disagreements and mixed groups (`node rerun.mjs V-0103 …` runs a subset) |
| `home.mjs`, `home2.mjs` | F-07 timing probes |
| `stack.mjs` | F-08 stack trace |
| `vec.mjs`, `vec.log`, `vec2.mjs`, `vec3.mjs`, `vec-shot.mjs`, `vec-input.png` | F-02 probes and screenshot |

The verifiers' own scripts are in `results/v1/` … `results/v4/`.
