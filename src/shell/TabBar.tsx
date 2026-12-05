import { useEffect, useRef } from 'react';
import { IconNotes, IconPlus, IconX } from '@tabler/icons-react';
import { commands, commandTitle, runCommand } from '../commands/commands';
import {
  activate,
  closeTab,
  finishRename,
  focusEditor,
  startRename,
  useWorkspace,
  type TabInfo,
} from '../state/workspace';

/**
 * 탭 줄을 눌러도 편집기(수식 포함)의 포커스가 빠지지 않게 한다. 노트를 바꾸기 전에 편집 중인 수식을
 * 반영·정리하는 일은 전환이 한다. 이름 바꾸기 입력칸이 열려 있으면 먼저 닫아(확정) 둔다.
 */
function keepFocus(e: React.MouseEvent): void {
  if ((e.target as Element).closest('input')) return; // 입력칸 안 클릭은 그대로
  e.preventDefault();
  const active = document.activeElement;
  if (active instanceof HTMLInputElement) active.blur();
}

/** 탭 제목 자리의 이름 바꾸기 입력칸. Enter·포커스 이동 → 확정, Esc → 취소. 끝나면 편집기로 포커스 */
function RenameInput({ tab }: { tab: TabInfo }) {
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    input.focus();
    // 전체 선택. 캐럿을 앞쪽에 두어 긴 제목의 앞부분이 보이게 한다
    input.setSelectionRange(0, input.value.length, 'backward');
  }, []);

  const finish = (value: string | null, refocus: boolean): void => {
    if (done.current) return;
    done.current = true;
    if (refocus) focusEditor();
    finishRename(tab.id, value);
  };

  return (
    <input
      ref={ref}
      className="tab-rename"
      defaultValue={tab.title}
      spellCheck={false}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          finish(e.currentTarget.value, true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finish(null, true);
        }
      }}
      // 다른 곳을 눌러 나가면 확정. 포커스가 갈 곳이 없으면 편집기로.
      // 창 전환으로 잃은 포커스면 확정하지 않는다 (돌아오면 입력칸에 그대로 포커스가 온다)
      onBlur={(e) => {
        if (document.hasFocus()) finish(e.currentTarget.value, e.relatedTarget === null);
      }}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    />
  );
}

/** 탭 줄: 앱 아이콘, 열린 노트 탭, 새 노트. 탭 전환은 클릭으로만 (4장 브라우저 제약). */
export function TabBar() {
  const { tabs, activeId, renamingId } = useWorkspace();
  const activeRef = useRef<HTMLDivElement>(null);

  // 선택된 탭이 넘친 탭 줄 밖에 있으면 보이게 스크롤
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeId, tabs.length]);

  return (
    // 탭 줄 어디를 눌러도(빈 곳 포함) 편집기·수식의 포커스가 빠지지 않게 한다
    <div className="tabs" onMouseDown={keepFocus}>
      <div className="app-icon">
        <IconNotes size={15} />
      </div>
      {tabs.map((tab) => {
        const on = tab.id === activeId;
        return (
          <div
            key={tab.id}
            ref={on ? activeRef : undefined}
            className={on ? 'tab on' : 'tab'}
            data-note-id={tab.id}
            title={tab.title}
            onClick={() => {
              // 이름 바꾸기 입력칸에서 시작한 드래그가 탭 위에서 끝나도 확정되지 않게
              if (renamingId !== tab.id) activate(tab.id);
            }}
            onDoubleClick={(e) => {
              if (!(e.target as Element).closest('.tab-close')) startRename(tab.id);
            }}
          >
            {renamingId === tab.id ? <RenameInput tab={tab} /> : <span className="tab-title">{tab.title}</span>}
            <span
              className="tab-close"
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.id);
              }}
            >
              <IconX size={12} />
            </span>
          </div>
        );
      })}
      <div
        className="tab-new"
        title={commandTitle(commands['note.new'])}
        onClick={() => runCommand('note.new')}
      >
        <IconPlus size={14} />
      </div>
    </div>
  );
}
