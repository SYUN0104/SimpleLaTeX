import { runCommand } from '../commands/commands';
import { useEditorStatus } from '../editor/status';
import { useWorkspace, type SaveState } from '../state/workspace';

const SAVE_LABEL: Record<SaveState, string> = {
  saved: '자동 저장됨',
  saving: '저장 중…',
  failed: '저장 실패',
};

/** Keeps the editor's focus and selection when pressed */
const keepFocus = (e: React.MouseEvent): void => e.preventDefault();

/** Status bar: line and column · character count · mode · zoom (click for 100%) · save state (docs/spec.md §2.5) */
export function StatusBar() {
  const { mode, notice, line, col, chars } = useEditorStatus();
  const { zoom, save } = useWorkspace();
  return (
    // Pressing any cell does not take the focus away from the editor or math
    <div className="status" onMouseDown={keepFocus}>
      <span data-status="position" className="status-cell">
        줄 {line}, 열 {col}
      </span>
      <span data-status="chars" className="status-cell">
        {chars}자
      </span>
      <span data-status="mode" className={mode === 'math' ? 'status-cell mode-math' : 'status-cell'}>
        {mode === 'math' ? '수식 모드' : '문장 모드'}
        {notice && <span className="notice"> · {notice}</span>}
      </span>
      <span
        data-status="zoom"
        className="status-cell right zoom"
        onClick={() => runCommand('view.zoomReset')}
      >
        {zoom}%
      </span>
      <span data-status="save" className={save === 'failed' ? 'status-cell warn' : 'status-cell'}>
        {SAVE_LABEL[save]}
      </span>
    </div>
  );
}
