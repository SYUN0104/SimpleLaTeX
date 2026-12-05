/** 메뉴·아이콘·전역 단축키(keymap.ts)가 함께 읽는 명령 정의. 모두 같은 `run` 을 부른다. */
import { getEditor } from '../editor/noteSwitch';
import { focusedMathHistory, focusedMathPos, leaveFocusedMath } from '../editor/nodes/mathNodeView';
import { insertBlockMath, insertInlineMath } from '../editor/nodes/mathKeymap';
import { safeFileName } from '../state/notes';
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

/** 실행 취소·다시 실행: 수식 편집 중이면 수식 안 Ctrl+Z/Y 와 같은 경로, 아니면 문서의 기록 */
function history(kind: 'undo' | 'redo'): void {
  if (focusedMathHistory(kind)) return;
  const ed = getEditor();
  if (!ed) return;
  ed.view.focus();
  if (kind === 'undo') ed.commands.undo();
  else ed.commands.redo();
}

/** 인라인·블록 수식 넣기: Ctrl+M / Ctrl+Shift+M 과 같다 (수식 안에서 Ctrl+M 은 나가기, Ctrl+Shift+M 은 아무 일도 안 함) */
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

const list: readonly Command[] = [
  { id: 'note.new', label: '새 노트', shortcut: 'Alt+N', run: newNote },
  { id: 'note.open', label: '노트 열기', shortcut: 'Ctrl+O', run: () => setOpenDialog(!getWorkspace().openDialog) },
  { id: 'note.rename', label: '이름 바꾸기', shortcut: 'F2', run: () => startRename() },
  {
    id: 'note.export',
    label: '파일로 내보내기',
    shortcut: 'Ctrl+S',
    run: () => {
      const ed = getEditor();
      if (ed) exportMarkdown(ed, () => `${safeFileName(activeTitle())}.md`);
    },
  },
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

/** 메뉴 항목 목록. 'sep' 은 구분선. */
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

/** 메뉴 줄 가운데·오른쪽 아이콘이 가리키는 명령 */
export const centerIcons: readonly CommandId[] = ['edit.inlineMath', 'edit.blockMath', 'edit.copyLatex'];
export const rightIcons: readonly CommandId[] = ['view.shortcuts', 'app.settings'];

/**
 * 명령 실행. 메뉴·아이콘·전역 단축키·탭 줄·상태 표시줄이 모두 이것을 부른다.
 * 노트 열기·설정 팝업이 떠 있으면 먼저 닫는다 (노트 열기·설정 자체는 열고 닫기를 바꾼다).
 */
export function runCommand(id: CommandId): void {
  if (id !== 'note.open' && getWorkspace().openDialog) setOpenDialog(false);
  if (id !== 'app.settings' && getWorkspace().settingsOpen) setSettingsOpen(false);
  commands[id].run?.();
}

/** 아이콘 버튼의 title: 이름과 단축키 */
export function commandTitle(c: Command): string {
  return c.shortcut ? `${c.label} (${c.shortcut})` : c.label;
}
