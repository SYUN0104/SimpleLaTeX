import { useEffect, useRef, useState } from 'react';
import { commandForKey } from '../commands/keymap';
import { formatUpdated } from '../state/notes';
import { focusEditor, listNotes, openNote, setOpenDialog } from '../state/workspace';

/** 눌러도 편집기의 포커스·선택이 빠지지 않게 한다 */
const keepFocus = (e: React.MouseEvent): void => e.preventDefault();

/**
 * 노트 열기 (Ctrl+O): 저장된 노트를 최근 수정 순으로. ↑/↓ 로 고르고 Enter·클릭으로 열기, Esc·바깥 클릭으로 닫기.
 * 포커스는 편집기(수식 포함)에 둔 채로 키를 window capture 에서 먼저 받는다 (수식이 Esc·Enter 를 가져가지 않게).
 */
export function OpenNoteDialog() {
  const [items] = useState(listNotes);
  const [now] = useState(Date.now);
  const [sel, setSel] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (): void => {
      setOpenDialog(false);
      // 이름 바꾸기·단축키 검색 칸에서 연 팝업이면 입력칸을 그대로 둔다 (편집기로 포커스를 옮기면 blur 로 이름이 확정된다)
      if (!(document.activeElement instanceof HTMLInputElement)) focusEditor();
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.isComposing) return;
      if (e.ctrlKey || e.metaKey || e.altKey) {
        // 전역 단축키(Ctrl+O, Ctrl+S, Alt+N, 배율 등)는 keymap.ts 가 먼저 처리했다 (팝업을 닫고 실행).
        // 그 밖의 편집 조합(Ctrl+V/X/Z/Y 등)은 팝업이 떠 있는 동안 뒤의 편집기에 닿지 않게 막는다
        if (commandForKey(e, false)) return;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const plain = !e.shiftKey;
      if (plain && e.key === 'ArrowDown') setSel((i) => Math.min(i + 1, items.length - 1));
      else if (plain && e.key === 'ArrowUp') setSel((i) => Math.max(i - 1, 0));
      else if (plain && e.key === 'Enter') {
        if (items[sel]) openNote(items[sel].id);
        else close();
      } else if (plain && e.key === 'Escape') close();
      // 그 밖의 입력 키(글자, Backspace, Delete, Tab 등)는 뒤의 편집기로 들어가지 않게 막는다. F 키·조합 키 자체는 둔다
      else if (/^(F\d+|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const onDown = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpenDialog(false);
    };
    // 한글 조합은 keydown 을 막아도 멈추지 않는다. 조합이 시작되면 팝업을 닫아 가려진 곳에 입력되지 않게 한다
    const onComposition = (): void => setOpenDialog(false);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('mousedown', onDown, true);
    window.addEventListener('compositionstart', onComposition, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('mousedown', onDown, true);
      window.removeEventListener('compositionstart', onComposition, true);
    };
  }, [items, sel]);

  useEffect(() => {
    ref.current?.querySelector('.open-item.sel')?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  return (
    <div className="open-dialog" ref={ref} role="listbox" aria-label="노트 열기" onMouseDown={keepFocus}>
      {items.length === 0 ? (
        <div className="open-empty">저장된 노트가 없습니다</div>
      ) : (
        items.map((n, i) => (
          <div
            key={n.id}
            className={i === sel ? 'open-item sel' : 'open-item'}
            data-note-id={n.id}
            role="option"
            aria-selected={i === sel}
            title={n.title}
            onClick={() => openNote(n.id)}
          >
            <span className="open-title">{n.title}</span>
            <span className="open-time">{formatUpdated(n.updatedAt, now)}</span>
          </div>
        ))
      )}
    </div>
  );
}
