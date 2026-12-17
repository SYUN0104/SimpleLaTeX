# Fix loop instruction doc — test-review findings

> In a cloud session, `cloud-session.md` (same folder) overrides the branch, push, commit and review-stop rules and the browser-pane steps in this file.

Written 2026-12-07. Source: `test-review/fix-loop-handoff.md` (items, causes, suggested approaches) and `test-review/bug-report.md` (evidence).

## 0. Scope and rules

- Fix the 13 defects (F-01 – F-13) and the 14 spec-silent behaviours (D-01 – D-14) as decided in §2. Manual checks (`test-review/manual-checklist.md`) are the user's.
- Branch `fix/test-review`, created from `main` on 2026-12-07. `test-review/` is excluded by `.git/info/exclude` and is never committed. No push, PR or branch deletion unless the user asks.
- The uncommitted `.gitignore` change (personal launcher files) carried over from the temporary branch is the user's; leave it out of the fix commits.
- `AGENTS.md` rules apply: update `docs/spec.md` in the same change; keep `shortcuts.ts` and `shortcutCatalog.ts` in sync; a wave is done only when `npm run typecheck`, `npm test` and the full `npm run test:e2e` pass; never skip or weaken a test.
- Roles (`PLAN.md` §12.1): executor per track, test-engineer writing regression tests from this doc and the spec (not from the implementation), an independent code-reviewer per wave, the Orchestrator checks each fix in the browser pane, the user reviews each wave.

Baseline on `fix/test-review` (2026-12-07): type check passes, Vitest 9 files / 753 pass; Playwright: see §5.

## 1. Waves and tracks

Two waves here; wave 3 (convenience items) is in `convenience-plan.md` (local: `.omc/plans/convenience.md`). Inside a wave, tracks run in parallel because their files do not overlap (`PLAN.md` §12.5). No `src/` edits while a full Playwright run is in progress, so each wave ends with one integrated check.

| Wave | Track | Items | Files the track owns | Executor |
|---|---|---|---|---|
| 1 | A. Shortcut table and panel | F-03, F-04, F-05, F-11, F-13 | `src/editor/mathlive/shortcuts.ts`, `shortcutCatalog.ts`, a new rewrite helper `src/editor/mathlive/shortcutRewrite.ts` if F-04/F-05 take option (a); tests `tests/shortcuts.test.ts`, `tests/shortcutCatalog.test.ts`, new `tests/e2e/shortcut-input.spec.ts` | opus |
| 1 | B. Accents | F-02, D-12 | `src/editor/mathlive/accentExit.ts`, `shortcutBackspace.ts`; new `tests/e2e/accents.spec.ts` | opus |
| 1 | C. Math node lifecycle and export | F-01, F-07, F-08, F-09, D-06, D-07, D-08 | `src/editor/nodes/mathNodeView.ts`, `mathKeymap.ts`, `src/commands/exportCommands.ts`; tests in `tests/e2e/copy.spec.ts`, `math-mode.spec.ts` | opus |
| 2 | D. Workspace, storage, import | F-06, F-10, F-12, D-04, D-05, D-10, D-11 | `src/state/*`, `src/editor/noteSwitch.ts` (`docFromJSON`, for F-12), `src/shell/OpenNoteDialog.tsx`; tests `tests/notes.test.ts`, `backup.test.ts`, `tests/e2e/tabs-autosave.spec.ts`, `panel-settings.spec.ts` | sonnet |
| 2 | E. Shell focus and menus | D-01, D-02, D-03, D-09, D-13, D-14 | `src/shell/*` except `OpenNoteDialog.tsx`, `src/commands/keymap.ts`, `commands.ts`; new `tests/e2e/shell-focus.spec.ts` | sonnet |

Notes on the split:
- F-12 goes to D (load and import normalization). If `mathKeymap.ts` still needs a change once the trailing paragraph exists, D makes it in wave 2, after C has finished with that file.
- D-09 (Ctrl+S with the rename box open) moves from D to E: the rename box and the key routing are shell code.
- Tracks A and B both read MathLive's internal model (`_mathfield.model`). Each keeps its own code; neither edits the other's file. If a shared helper turns out to be needed, the Orchestrator adds it between waves.
- `docs/spec.md` is edited by the Orchestrator after each wave from the tracks' notes (one writer, no conflicts).

## 2. Decisions (confirmed)

The user confirmed every recommendation below on 2026-12-16. Implement the "Recommendation" column; do not ask again.

### Defects with a choice
| ID | Choice | Recommendation |
|---|---|---|
| F-03 | Units convert only right after a digit, or also after an operator/at the start | Only right after a digit (spec §5 G already says so); `rad`, `mm`, `cm`, `km`, `kg` all |
| F-04 | `liminf`/`limsup`: (a) rewrite `\lim` when `inf`/`sup` is typed into its first box; (b) drop them from the spec and the panel | (a): keeps the spec |
| F-05 | `braket`: (a) rewrite a fresh `bra` when `ket` is typed into its box; (b) change the trigger or drop it | (a): keeps the spec |
| F-10 | Imported empty untitled notes: skip them and leave them out of the count; or count only what the dialog shows | Skip and do not count ("empty notes are not saved", spec §3.5) |
| F-11 | `//`: (a) remove the entry and the spec line; (b) implement in keydown | (a): no new input feature |

### Spec-silent behaviours
| ID | Behaviour now | Recommendation |
|---|---|---|
| D-01 | Tab in text drops focus to BODY and the next keys are lost | Keep focus in the editor and ignore Tab |
| D-02 | A menu stays open while typing and next to the open-note dialog | Close an open menu on any key that reaches the editor and when another popup opens |
| D-03 | Clicking empty tab-bar space from the panel search box leaves focus on BODY | Return focus to the editor (or the math being edited) |
| D-04 | Open-note list shows `11월 14일` for a note from another year | `YYYY년 M월 D일` outside the current year |
| D-05 | Malformed backup entries are skipped silently | Mention the skipped count in the notice |
| D-06 | Undo spends an invisible step after a no-op math insert/Enter+tidy | Leave no history entry for the no-op |
| D-07 | Esc in an empty block math inserted mid-paragraph leaves the paragraph split / an extra empty paragraph | Restore the document as it was |
| D-08 | Undo after deleting math characters one by one restores the last committed intermediate value | Keep; document in spec §3.2 |
| D-09 | Ctrl+S with the rename box open exports the old title and leaves the box open | Commit the typed name first (as Alt+N does) |
| D-10 | Renaming to exactly the current auto title does not pin it (deliberate, Phase 4) | Keep; document in spec §3.5 |
| D-11 | A note with a future stored time keeps the future time when edited (deliberate, Phase 5) | Keep; document in spec §3.5 |
| D-12 | Shift+Backspace in math does nothing | Treat it like Backspace |
| D-13 | `상태 표시줄` menu item has no on/off check mark | Add a check mark like the theme items (a small design change) |
| D-14 | With the status bar hidden, a save failure is invisible | No change in wave 2. In local-files L2, show the status bar while a save is failing (`convenience-plan.md` C-08) |

## 3. Per-wave procedure

1. API check (docs or the pinned 0.111.4 source in `node_modules/mathlive`) for what the wave uses: wave 1 = inline shortcut `after` contexts, the model API used by accentExit and the rewrite helper, `completeLatex` path; wave 2 = none expected beyond Tiptap focus/keymap.
2. Per track in parallel: executor implements; test-engineer writes regression tests from §2 and the spec. For each defect, the regression test must fail before the fix (F-07 especially: confirm it fails headless).
3. Integrated check: `npm run typecheck`, `npm test`, full `npm run test:e2e`.
4. Independent review (code-reviewer, one per wave across all its tracks). Fix critical/major findings and repeat step 3.
5. The Orchestrator reproduces each item's repro in the browser pane (or Playwright headed where the pane cannot type math) and records the result.
6. Update `docs/spec.md`, `PLAN.md` §9 known limitations that the fixes remove, and §0.5/§0.6.
7. Report (`PLAN.md` §12.7) and stop for the user's review. After approval, commit on `fix/test-review` (message `fix: <summary>`), no push.

Stop and ask (`PLAN.md` §12.6): a fix needs a UI element or feature not in the spec; the same item is still failing after 3 attempts (F-07's root cause is unknown, so it may hit this); a fix conflicts with the unit-input trial (`convenience-plan.md` §7, Space after a number).

## 4. Done when

- Every item in §2 behaves as decided, shown in the pane or a headed run.
- Type check, Vitest and the full Playwright run pass; regression tests exist for every fixed item.
- No critical or major review findings remain.
- `docs/spec.md` and `PLAN.md` are updated; each wave is committed after the user's approval.

## 5. Log

- 2026-12-07: branch created; type check and Vitest pass on it.
- 2026-12-07: the user moved the loop to a cloud session. A copy of this doc (`test-review/fix-loop-plan.md`) and `test-review/cloud-session.md` were pushed on `claude/inspiring-carson-s68pk0` (`baf1e75`). Decisions in §2 still unconfirmed.
- 2026-12-16: nothing had come back from the cloud (no branch or PR on GitHub). The user confirmed all of §2, asked for the convenience items to be decided, and extended the cloud work to the local-files/PWA plan.
