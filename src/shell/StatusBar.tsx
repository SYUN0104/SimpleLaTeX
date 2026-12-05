import { runCommand } from '../commands/commands';
import { useEditorStatus } from '../editor/status';
import { useWorkspace, type SaveState } from '../state/workspace';

const SAVE_LABEL: Record<SaveState, string> = {
  saved: '자동 저장됨',
  saving: '저장 중…',
  failed: '저장 실패',
};

/** 눌러도 편집기의 포커스·선택이 빠지지 않게 한다 */
const keepFocus = (e: React.MouseEvent): void => e.preventDefault();

/** 상태 표시줄: 줄·열 · 글자 수 · 모드 · 배율(누르면 100%) · 저장 상태 (PLAN 2.5) */
export function StatusBar() {
  const { mode, notice, line, col, chars } = useEditorStatus();
  const { zoom, save } = useWorkspace();
  return (
    // 어느 칸을 눌러도 편집기·수식의 포커스가 빠지지 않게 한다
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
