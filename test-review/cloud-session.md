# Cloud session guide: fix loop, convenience items, local files and PWA

Rewritten 2026-12-16 (replaces the 2026-12-07 version, which covered the fix loop only). It carries everything a cloud session needs from the user's PC. `PLAN.md`, `CLAUDE.local.md` and `.omc/plans/` named in these docs exist only on the PC.

**Goal:** finish all remaining work on SimpleLaTeX, from the fix loop to the installable PWA with notes as local files.

## 1. Get the material

Start from `main`. The plans live only on the temporary branch:

```bash
git fetch origin claude/inspiring-carson-s68pk0:refs/remotes/origin/claude/inspiring-carson-s68pk0
git worktree add ../review origin/claude/inspiring-carson-s68pk0   # read-only reference copy
```

Read in this order:

| File (in `../review/test-review/`) | Contents |
|---|---|
| this file | Order of work, gates, git, environment |
| `fix-loop-plan.md` | Waves 1 and 2: items, confirmed decisions, file split, procedure |
| `fix-loop-handoff.md` | Each item F-01 – F-13, D-01 – D-14: repro, cause, approach, testing facts |
| `convenience-plan.md` | Wave 3 (C-01 – C-06, C-08) and the unit-input trial (C-07) |
| `local-files-plan.md` | L0 – L4: notes as files, PWA |
| `bug-report.md` | Evidence, when an item is unclear |

Then `AGENTS.md` and `docs/spec.md` in the working checkout. Reproduction scripts are in `results/lead/`; to run one, copy it to an uncommitted folder inside the checkout (it imports `@playwright/test`) and use `headless: true` or `xvfb-run -a`. Where these docs disagree, this file wins, then the newer plan.

## 2. What is decided

All product decisions are made. Do not ask about them again:
- `fix-loop-plan.md` §2: every recommendation confirmed (2026-12-16).
- `convenience-plan.md` §1: decided.
- `local-files-plan.md` §7, D1 – D6: confirmed (2026-12-05).

Make smaller choices yourself in the spirit of "as simple as Notepad, as few keystrokes as possible", and list them in the gate report.

**Stop and ask only when:** a UI element or feature outside these plans seems necessary; the same item still fails after 3 attempts (report the cause and options, and continue with the items that do not depend on it); or a change could lose the user's notes (`local-files-plan.md` §3.11 lists the rules; a conflict with one of them is such a case).

## 3. Order and gates

The user chose three review gates. Between gates, do not stop: commit and push after each step that passes its checks.

| Stage | Steps | Commit after each |
|---|---|---|
| 1 | Wave 1 → wave 2 → wave 3 → L0 cloud part and the spike page | `fix: …`, `feat: …` |
| **Gate 1** | The user checks stage 1 and runs the spike page in real Chrome | |
| 2 | L0 results into `docs/spec.md` §6 → C-07 unit trial → L1 → L2 | `feat: …` |
| **Gate 2** | The user tries notes as files and the unit trial, and decides on units | |
| 3 | Adopt or remove the unit trial → L3 → L4 | `feat: …`, `docs: …` |
| **Gate 3** | The user checks the installed app; on their OK, release (§5) | |

Each step follows `fix-loop-plan.md` §3: implementation and tests written from the plan and spec by separate agents, then type check, Vitest and the full Playwright run, then an independent review; fix critical and major findings and run the checks again. The author does not approve its own work. The browser-pane step becomes a Playwright check. Parallel agents never share a file.

**Gate report** (in Korean): (1) done, per item; (2) not done and known problems; (3) differences from the plans and small choices made; (4) what to check by hand: exact keys and the expected result; (5) changes for `PLAN.md`, which only the PC session can make; (6) next stage. Include the branch name and these PC commands:

```powershell
git fetch origin
git switch <branch>
npm ci
npm run dev
```

Hand checks to put in the reports:
- **Gate 1:** the fixes in text with Korean before and after math; `v_0=`, `F_x+F_y`, `a_n+1`, `x_0->` (C-01); `↑` `↓` from inline math (C-02); `Home` `End` `Backspace` in multi-line math (C-03, C-04); dragging into Notepad and Notion (C-05); the spike page at `http://localhost:5173/spike/`, in a tab and installed, including a full Chrome restart.
- **Gate 2:** first export a backup. Then choose a new, empty folder; type, rename, delete, edit a file in Notepad while the app is open, restart Chrome. Migration copies the existing notes and keeps the originals in the browser: compare a few. Then `?units` with the five examples.
- **Gate 3:** `npm run build`, then `npm run preview`, at `http://localhost:4173/SimpleLaTeX/` (a separate address, so the folder is chosen again): install, start offline, open a `.md` by double-click, Korean IME in the installed window.

## 4. Environment

- Node 24, `npm ci`. Checks: `npm run typecheck`, `npm test` (753 on `main`), `npm run test:e2e` (431 on `main`, about 15 minutes on the PC). Run the full e2e in the background and do not edit `src/` meanwhile: Vite reloads cause unrelated failures.
- **First, record a baseline on `main`** with all three. A test that fails before any change is a baseline failure: note it, do not "fix" it. The PC's time zone is America/Los_Angeles; set `TZ=America/Los_Angeles` if date tests differ.
- Playwright uses the system Google Chrome (`channel: 'chrome'`): `npx playwright install --with-deps chrome`. If its download is blocked, use bundled Chromium (`npx playwright install --with-deps chromium`) through an **uncommitted** config that spreads `playwright.config.ts` and drops `channel`; say so in the report. If neither can be installed, stop and tell the user which hosts the environment has to allow. Do not go on without e2e.
- Not possible in the cloud: Korean IME, shortcuts the browser reserves, pasting or dragging into other apps, the folder picker, installing the PWA. Never report these as verified.
- Type into math one key at a time with about 35 ms between keys. `fix-loop-handoff.md` §7 has the rest of the testing facts.
- Files with backslashes: use the edit tools, not a heredoc or `python -c`.

## 5. Git and release

- Work on the session's own branch, cut from `main`. One branch for everything.
- Never commit `test-review/` or anything from `../review`. Do not touch `.gitignore`: the user has an uncommitted change there.
- `docs/spec.md` changes go in the same commit as the behaviour. Everything pushed is public: no personal data, no paths from the user's PC.
- No force push, no deleting branches, no change to `main` before Gate 3.

**Release.** The user approved merging and deploying (2026-12-16), after their OK at Gate 3 and with every check green:
1. Open a pull request from the working branch to `main`.
2. Pages has to be enabled once: repository Settings → Pages → Source: **GitHub Actions** (it was off on 2026-12-16). If this session cannot change it, ask the user to, before merging.
3. Merge, watch the deploy workflow, and check that `https://syun0104.github.io/SimpleLaTeX/` starts and loads its assets.
4. Tell the user how to install it, and that notes at `localhost:5173` do not appear there by themselves: choose the same notes folder there, or import a backup. Use one address at a time.

If this session is not able to merge, leave the pull request open and say so. Do not work around it.

## 6. Rules from the user

- Talk with the user in **Korean**. App UI text is Korean; code comments and docs are English.
- The UI stays as simple as Notepad. No UI beyond `docs/spec.md` and these plans.
- Check Tiptap, MathLive and browser APIs against the official docs or the installed source before using them. MathLive stays at 0.111.4.
- Never skip or weaken a test to make it pass. A test that asserts behaviour these plans change is updated, and listed in the report.
- Say plainly what was not done or not verified.
