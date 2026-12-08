# Starting the fix loop in a cloud session

Written 2026-12-07 for a Claude Code cloud session. The fix loop was planned on the user's PC; this file carries what that session knew and the cloud cannot see (the local-only docs `PLAN.md` and `CLAUDE.local.md` are not in GitHub).

## 1. Get the material

The cloud session starts from `main`. The review material lives only on this temporary branch. Read it without switching branches:

```bash
git fetch origin claude/inspiring-carson-s68pk0
git worktree add ../review origin/claude/inspiring-carson-s68pk0   # read-only reference copy
```

Then read, in order:
1. `../review/test-review/fix-loop-plan.md`: the fix-loop instruction doc (waves, tracks, decisions, procedure). Read §0 and §1 with the notes in §4 below.
2. `../review/test-review/fix-loop-handoff.md`: every item (F-01 – F-13, D-01 – D-14), cause, suggested approach, testing facts.
3. `../review/test-review/bug-report.md`: evidence and repro steps.
4. `AGENTS.md`, `docs/spec.md` in the working checkout.

Reproduction scripts are in `../review/test-review/results/lead/` (`vec*.mjs`, `home*.mjs`, `stack.mjs`, `harness-template.mjs`), the verdict per item in `results/part-NN.tsv`, the item texts in `verifier/part-NN.md`. The verifiers' own scripts (`results/v1`–`v4`) stayed on the PC.

## 2. Environment

- Node 24 (the PC uses v24.15.0, npm 11). `npm ci`.
- Playwright uses the **system Google Chrome** (`playwright.config.ts`: `channel: 'chrome'`, headless). Install it once: `npx playwright install --with-deps chrome` (needs network access to Google's download and apt). Do not change the config to bundled Chromium in the fix commits.
- Check: `npm run typecheck`, `npm test` (Vitest, 753 tests on `main`), `npm run test:e2e` (431 tests, about 15 minutes on the PC; run it in the background and do not edit `src/` while it runs: Vite HMR reloads cause unrelated failures).
- The PC's time zone is America/Los_Angeles; the cloud is probably UTC. A test that depends on the local date may behave differently; if one fails on `main` before any change, record it as a baseline failure rather than "fixing" it.
- Baseline on the PC (2026-12-07, branch `fix/test-review` = `main`): type check passes, Vitest 9 files / 753 pass.

## 3. Rules from the user's local docs

- Talk with the user in **Korean**. App UI text stays Korean; code comments and docs stay English.
- Review gates: the user reviews every step. **Get the user's answers to the decisions in `fix-loop-plan.md` §2 before implementing them.** They were proposed on 2026-12-07 with recommendations; the user has not confirmed them yet. After each wave, report and stop for review before committing.
- Keep the UI as simple as Notepad: no UI elements or features beyond `docs/spec.md` §2–§3 without asking.
- Check Tiptap / MathLive APIs against the official docs or the pinned source (`node_modules/mathlive`, 0.111.4) before using them.
- Roles per wave: implementer, a separate test writer working from the spec, and an independent reviewer; the author does not approve its own work.
- Stop and ask when a fix needs a new UI element or feature, when the same item still fails after 3 attempts (F-07's root cause is unknown), or when a fix conflicts with the undecided unit-input option A (Space right after a number opens a unit cell).
- Report format per wave: (1) done, per item; (2) not done and known problems; (3) differences from the plan; (4) what the user should check by hand and how; (5) next wave.

## 4. Git in the cloud (replaces the local-only rules in `fix-loop-plan.md` §0)

- Work on the cloud session's own branch cut from `main` (the PC's local `fix/test-review` has no commits and was not pushed; ignore it).
- Never commit `test-review/` or anything from `../review` to the fix branch.
- Commit only after the user approves a wave (message `fix: <summary>`). Pushing the session's own branch is how the work gets back to the PC: push it after an approved commit. Do not push to `main`, open a pull request, merge, or delete branches unless the user asks.
- `docs/spec.md` changes go in the same commit as the behaviour they describe. `PLAN.md` lives only on the PC: write what should change there (§0.5, §0.6, §9 known limitations) in the wave report instead, and the PC session will apply it.

## 5. What cannot be checked in the cloud

Korean IME, browser-reserved shortcuts and pasting into other apps need the user's real Chrome (`docs/manual-checklist.md`, `test-review/manual-checklist.md`). The desktop app's browser pane is not available; verify behaviour with Playwright (headless, or `headless: false` under `xvfb-run` if a visible run is needed).
