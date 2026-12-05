# SimpleLaTeX

English | [한국어](README.ko.md)

A minimal LaTeX input editor for writing out problem solutions. You write text as in Notepad, and when you enter math with `Ctrl+M`, inline shortcuts such as `sqrt`, `/` and `alpha` turn into math as you type. Copying produces LaTeX text mixed with `$...$`, which you can paste as is into apps that render LaTeX, such as Obsidian and Notion.

> **Prototype (v0.1.0)** — Every planned feature works, but the app has not yet had feedback from real use. It is a local web app that runs in the browser and sends nothing to a server.

## Features

- **Text + math editing**: inline math (`Ctrl+M`), block math (`Ctrl+Shift+M`). The math editor is [MathLive](https://mathlive.io/), the document editor is [Tiptap](https://tiptap.dev/).
- **Inline shortcuts**: fractions `/`, superscripts and subscripts `^` `_`, `sqrt`, Greek letters (`alpha`, `theta` …), calculus (`int`, `sum`, `lim` …), vector and physics notation (`vec`, `hat`, `dot` …), units (`3mm`, `5kg` …). The full list is searchable in the app's shortcut panel (`Ctrl+/`).
- **Multi-line alignment**: in block math, lines added with `Enter` are aligned at the first relation operator (`=` and the like), and the output uses the `aligned` environment.
- **Copy and export as LaTeX**: selection `Ctrl+C`, whole note `Ctrl+Shift+C`, export to a `.md` file `Ctrl+S`. Commands that would not render elsewhere are replaced with standard commands, or a warning appears in the status bar.
- **Note tabs**: open several notes in tabs; they are saved automatically to browser storage (localStorage). Tabs, content and zoom survive a reload.
- **Settings**: theme (`시스템 따름` (Follow system) / `어둡게` (Dark) / `밝게` (Light)), export and import of all notes as a JSON file (backup).

## Getting started

Requirements: [Node.js](https://nodejs.org/) 22.12 or later (development verified on 24), npm, Chrome (tested only in Chrome).

```bash
git clone https://github.com/SYUN0104/SimpleLaTeX.git
cd SimpleLaTeX
npm install
npm run dev
```

Open <http://localhost:5173> in the browser.

To build for deployment:

```bash
npm run build     # writes static files to dist/
npm run preview   # serves the build at http://localhost:4173 for checking
```

`dist/` contains only static files, so any static web server can host it.

## Usage

| Category | Action | Keys |
|---|---|---|
| `모드` (Modes) | `인라인 수식 넣기 / 나가기` (Insert / exit inline math) | `Ctrl+M` |
| | `블록 수식 넣기` (Insert block math) | `Ctrl+Shift+M` |
| | `수식에서 나가기` (Exit math) | `Esc` |
| | `블록 수식에서 줄 추가` (Add a line in block math) | `Enter` |
| `파일` (File) | `새 노트` (New note) | `Alt+N` |
| | `노트 열기` (Open note) | `Ctrl+O` |
| | `이름 바꾸기` (Rename) | `F2` |
| | `파일로 내보내기` (Export to file; writes a `.md` file) | `Ctrl+S` |
| `편집` (Edit) | `실행 취소 / 다시 실행` (Undo / Redo) | `Ctrl+Z` / `Ctrl+Y` |
| | `선택 영역을 LaTeX로 복사` (Copy selection as LaTeX) | `Ctrl+C` |
| | `전체를 LaTeX로 복사` (Copy all as LaTeX) | `Ctrl+Shift+C` |
| `보기` (View) | `단축키 일람` (Shortcut panel) | `Ctrl+/` |
| | `확대 / 축소 / 원래 크기` (Zoom in / Zoom out / Original size) | `Ctrl+휠` (Ctrl + mouse wheel), `Ctrl` + `+` / `-` / `0` |

- The browser takes `Ctrl+N`, `Ctrl+T` and `Ctrl+W` first, so a new note is `Alt+N` and tabs are closed with the mouse.
- Inside math, inline shortcuts work only in English input mode. Typing in Korean input mode shows a notice in the status bar.

Example: type the text `원의 방정식은 ` (example input, "The equation of the circle is "), then `Ctrl+M` → `x^2+y^2=r^2` in the math → `Esc` → copy with `Ctrl+Shift+C`, and you get `원의 방정식은 $x^2+y^2=r^2$`.

### Saving and backup

Notes are stored only in this browser's localStorage. Clearing the browser data deletes the notes too, so download a backup file (`simplelatex-backup-YYYY-MM-DD.json`) now and then with the gear icon → **`모든 노트 내보내기…`** (Export all notes…). In another browser or on another PC, bring the notes over with **`가져오기…`** (Import…). Where the same note exists, the more recently edited copy is kept.

## Development

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server (http://localhost:5173) |
| `npm run typecheck` | Type check |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright, uses the system Chrome; the full run takes about 15 minutes) |
| `npm run build` | Type check + build |

The confirmed spec (screen, features, all keyboard shortcuts and inline shortcuts, structure) is in [`docs/spec.md`](docs/spec.md), the screen mockup in [`docs/mockup.html`](docs/mockup.html), and the manual checklist for items that automation cannot verify in [`docs/manual-checklist.md`](docs/manual-checklist.md). Guidance for coding agents is in [`AGENTS.md`](AGENTS.md).

The inline shortcut table is in `src/editor/mathlive/shortcuts.ts`, and the list shown in the shortcut panel is in `src/editor/mathlive/shortcutCatalog.ts`. A test fails when the two drift apart.

```
src/
  shell/      tab bar, menus, status bar, shortcut panel, settings popover (React)
  commands/   definitions of all actions and keyboard shortcuts, global key handling, copy and export
  editor/     Tiptap editor, math nodes (MathLive), inline shortcuts, LaTeX conversion
  state/      saving notes and the session, autosave, backup
  styles/     theme colors and sizes, screen layout
tests/        Vitest unit tests, e2e/ Playwright tests
docs/         spec, screen mockup, manual checklist
```

Tech stack: TypeScript, React, Vite, Tiptap 3, MathLive 0.111.4 (version pinned because it is 0.x), KaTeX (checks whether math renders elsewhere), Tabler Icons.

## Known limitations

- In multi-line math, `End` goes to the end of the last line instead of the current line, and `Backspace` at the start of a cell does not merge the line with the one above.
- When the status bar is hidden, the `저장 실패` (Save failed) notice is not visible.
- If the app is open in two browser tabs, one tab's saves can overwrite the other's.
- Mobile and touch input were not considered.

## License

[MIT](LICENSE)
