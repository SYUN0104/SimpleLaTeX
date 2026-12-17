/** Command definitions shared by the menus, icons and global keyboard shortcuts (keymap.ts). All of them call the same `run`. */
import { getEditor } from '../editor/noteSwitch';
import { focusEditorView, focusedMathHistory, focusedMathPos, leaveFocusedMath } from '../editor/nodes/mathNodeView';
import { insertBlockMath, insertInlineMath } from '../editor/nodes/mathKeymap';
import {
  activeTitle,
  deleteActiveNote,
  newNote,
  setOpenDialog,
  setSettingsOpen,
  startRename,
  toggleShortcutPanel,
  toggleStatusBar,
  getWorkspace,
  zoomBy,
} from '../state/workspace';
import { copyAllAsLatex, exportMarkdown } from './exportCommands';
export type CommandId =
  | 'note.new'
  | 'note.open'
  | 'note.rename'
  | 'note.export'
  | 'note.delete'
  | 'edit.undo'
  | 'edit.redo'
  | 'edit.inlineMath'
  | 'edit.blockMath'
  | 'edit.copyLatex'
  | 'view.shortcuts'
  | 'view.zoomIn'
  | 'view.zoomOut'
  | 'view.zoomReset'
  | 'view.statusBar'
  | 'app.settings';

export interface Command {
  readonly id: CommandId;
  readonly label: string;
  readonly shortcut?: string;
  readonly run?: () => void;
}

/** Undo / redo: while math is being edited, the same path as Ctrl+Z/Y inside the math field; otherwise the document history */
function history(kind: 'undo' | 'redo'): void {
  if (focusedMathHistory(kind)) return;
  const ed = getEditor();
  if (!ed) return;
  focusEditorView(ed.view);
  if (kind === 'undo') ed.commands.undo();
  else ed.commands.redo();
}

/** Insert inline / block math: same as Ctrl+M / Ctrl+Shift+M (inside math, Ctrl+M exits and Ctrl+Shift+M does nothing) */
function insertMath(display: 'inline' | 'block'): void {
  const ed = getEditor();
  if (!ed) return;
  if (focusedMathPos() !== null) {
    if (display === 'inline') leaveFocusedMath();
    return;
  }
  if (display === 'inline') insertInlineMath(ed.view);
  else insertBlockMath(ed.view);
}

/**
 * Commits an open rename box, as Enter does, so the export is named with the typed name (Alt+N commits it in the same way, through the focus
 * moving to the new note). Blurring the box commits the name and returns the focus to the editor (RenameInput in TabBar.tsx).
 */
function commitRename(): void {
  const active = document.activeElement;
  if (active instanceof HTMLInputElement && active.classList.contains('tab-rename')) active.blur();
}

/** Ctrl+S / "File → Export to file": exports the selected note as Markdown named after its title */
function exportNote(): void {
  commitRename();
  const ed = getEditor();
  if (ed) exportMarkdown(ed, activeTitle);
}

const list: readonly Command[] = [
  { id: 'note.new', label: '새 노트', shortcut: 'Alt+N', run: newNote },
  { id: 'note.open', label: '노트 열기', shortcut: 'Ctrl+O', run: () => setOpenDialog(!getWorkspace().openDialog) },
  { id: 'note.rename', label: '이름 바꾸기', shortcut: 'F2', run: () => startRename() },
  { id: 'note.export', label: '파일로 내보내기', shortcut: 'Ctrl+S', run: exportNote },
  { id: 'note.delete', label: '노트 삭제', run: deleteActiveNote },
  { id: 'edit.undo', label: '실행 취소', shortcut: 'Ctrl+Z', run: () => history('undo') },
  { id: 'edit.redo', label: '다시 실행', shortcut: 'Ctrl+Y', run: () => history('redo') },
  { id: 'edit.inlineMath', label: '인라인 수식 넣기', shortcut: 'Ctrl+M', run: () => insertMath('inline') },
  { id: 'edit.blockMath', label: '블록 수식 넣기', shortcut: 'Ctrl+Shift+M', run: () => insertMath('block') },
  {
    id: 'edit.copyLatex',
    label: '전체를 LaTeX로 복사',
    shortcut: 'Ctrl+Shift+C',
    run: () => {
      const ed = getEditor();
      if (ed) void copyAllAsLatex(ed);
    },
  },
  { id: 'view.shortcuts', label: '단축키 일람', shortcut: 'Ctrl+/', run: toggleShortcutPanel },
  { id: 'view.zoomIn', label: '확대', shortcut: 'Ctrl++', run: () => zoomBy('in') },
  { id: 'view.zoomOut', label: '축소', shortcut: 'Ctrl+-', run: () => zoomBy('out') },
  { id: 'view.zoomReset', label: '원래 크기', shortcut: 'Ctrl+0', run: () => zoomBy('reset') },
  { id: 'view.statusBar', label: '상태 표시줄', run: toggleStatusBar },
  { id: 'app.settings', label: '설정', run: () => setSettingsOpen(!getWorkspace().settingsOpen) },
];

export const commands: Readonly<Record<CommandId, Command>> = Object.fromEntries(
  list.map((c) => [c.id, c]),
) as Record<CommandId, Command>;

/** Menu item list. 'sep' is a divider. */
export type MenuEntry = CommandId | 'sep';

export interface MenuDef {
  readonly label: string;
  readonly items: readonly MenuEntry[];
}

export const menus: readonly MenuDef[] = [
  { label: '파일', items: ['note.new', 'note.open', 'note.rename', 'sep', 'note.export', 'sep', 'note.delete'] },
  {
    label: '편집',
    items: ['edit.undo', 'edit.redo', 'sep', 'edit.inlineMath', 'edit.blockMath', 'sep', 'edit.copyLatex'],
  },
  {
    label: '보기',
    items: ['view.shortcuts', 'sep', 'view.zoomIn', 'view.zoomOut', 'view.zoomReset', 'sep', 'view.statusBar'],
  },
];

/** Commands behind the icons in the center and at the right of the menu bar */
export const centerIcons: readonly CommandId[] = ['edit.inlineMath', 'edit.blockMath', 'edit.copyLatex'];
export const rightIcons: readonly CommandId[] = ['view.shortcuts', 'app.settings'];

/**
 * Runs a command. The menus, icons, global keyboard shortcuts, tab bar and status bar all call this.
 * If the open-note dialog or the settings popover is open, it is closed first ("Open note" and "Settings" themselves toggle it open or closed).
 */
export function runCommand(id: CommandId): void {
  if (id !== 'note.open' && getWorkspace().openDialog) setOpenDialog(false);
  if (id !== 'app.settings' && getWorkspace().settingsOpen) setSettingsOpen(false);
  commands[id].run?.();
}

/** Title of an icon button: name and keyboard shortcut */
export function commandTitle(c: Command): string {
  return c.shortcut ? `${c.label} (${c.shortcut})` : c.label;
}
