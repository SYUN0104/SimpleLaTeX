# AGENTS.md

Guide for coding agents working on SimpleLaTeX.

SimpleLaTeX is a minimal LaTeX input editor for writing out problem solutions, run as a local web app. You type plain text as in Notepad; `Ctrl+M` enters math mode, where Desmos-style inline shortcuts (`sqrt`, `/`, `alpha`) turn into math as you type, and copying produces text mixed with `$...$` LaTeX. Built with Tiptap v3 and MathLive.

## Read first

- [`docs/spec.md`](docs/spec.md) — the confirmed spec: screen layout (§2), features (§3), keyboard shortcuts (§4), inline shortcuts (§5), research and verified APIs (§6), tech stack (§7), code structure and the DOM contract the tests rely on (§8).
- [`docs/mockup.html`](docs/mockup.html) — static mockup of the confirmed UI. The reference for sizes, colors and layout.
- [`docs/manual-checklist.md`](docs/manual-checklist.md) — checks in real Chrome for what automation cannot reproduce (Korean IME, browser-reserved shortcuts, pasting into other apps).

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server (http://localhost:5173) |
| `npm run typecheck` | Type check |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright, uses the system Chrome; the full run takes about 15 minutes) |
| `npm run build` | Type check + build |

## Rules

- Keep the UI minimal. Do not add UI elements or formatting features that are not in `docs/spec.md` §2–§3.
- Check Tiptap and MathLive APIs against the official docs before implementing. MathLive is 0.x and pinned to 0.111.4; some modules read its internal model (`_mathfield.model`) and depend on that exact version.
- App UI text is Korean and stays Korean. Code comments and docs are in English.
- When the spec or design changes, update `docs/spec.md` in the same change.
- The DOM contract in `docs/spec.md` §8 (selectors, `window.__simplelatex`, storage keys) is what `tests/e2e` relies on. Change both together.
- The inline shortcut table (`src/editor/mathlive/shortcuts.ts`) and the shortcut panel list (`src/editor/mathlive/shortcutCatalog.ts`) must stay in sync; a test fails when they drift.
- A change is done when the type check, Vitest and Playwright all pass.

## Testing notes

- MathLive fires `input` and `selection-change` tens of milliseconds late. Automated tests wait 30 ms between keys (`pressKeys`).
- MathLive `mf.focus()` moves the real focus 60 ms later. To return to a math field from outside the editor, use `focusMathfield` (`setup.ts`) or `refocusMath` (`mathNodeView.ts`).
- Automated `Ctrl+C/X/V` does not fire copy or paste events. The e2e tests dispatch synthetic `ClipboardEvent`s (`tests/e2e/copy.spec.ts`).
- Editing `src` while the full Playwright run is in progress triggers Vite HMR reloads and unrelated failures. Stop the run, edit, then run again.
- Under load, one of the math-mode "review regressions" tests occasionally fails (a different one each time). Rerun it on its own to confirm.
- Korean IME input and browser shortcut interception cannot be reproduced by automation. Only results from real Chrome count (`docs/manual-checklist.md`).
- Editing files that contain backslashes through a shell heredoc or `python -c` corrupts escapes such as `\b`, `\t` and `\\`. Use an editor tool or a script file, then check for control characters: `LC_ALL=C.UTF-8 grep -lP '[\x00-\x08\x0b\x0c\x0e-\x1f]'`.
