import { useEffect, useRef } from 'react';
import { IconCheck } from '@tabler/icons-react';
import { downloadFile } from '../commands/exportCommands';
import { commandForKey } from '../commands/keymap';
import { showNotice } from '../editor/status';
import { backupFileName } from '../state/backup';
import type { Theme } from '../state/session';
import { backupText, focusEditor, importBackup, setSettingsOpen, setTheme, useWorkspace } from '../state/workspace';

const THEMES: readonly (readonly [Theme, string])[] = [
  ['system', '시스템 따름'],
  ['dark', '어둡게'],
  ['light', '밝게'],
];

/** 가져올 백업 파일 크기 상한 */
const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

/** 눌러도 편집기의 포커스·선택이 빠지지 않게 한다 */
const keepFocus = (e: React.MouseEvent): void => e.preventDefault();

/** 모든 노트 내보내기: simplelatex-backup-YYYY-MM-DD.json 을 내려받는다 */
function exportBackup(): void {
  setSettingsOpen(false);
  const now = new Date();
  downloadFile(backupFileName(now), backupText(now.getTime()), 'application/json');
}

/**
 * 설정 (톱니바퀴, PLAN 2.6): 톱니바퀴 아래 오른쪽 정렬 팝업. 테마 3항목과 백업 2항목.
 * 노트 열기 목록과 같은 방식: 포커스는 편집기에 둔 채 키를 window capture 에서 먼저 받는다. Esc·바깥 클릭으로 닫고
 * (톱니바퀴 아이콘은 명령이 열고 닫기를 바꾼다), 다른 명령은 팝업을 닫고 실행하며(keymap.ts → runCommand),
 * 그 밖의 입력 키는 뒤의 편집기에 들어가지 않게 막는다.
 */
export function SettingsPopover() {
  const { theme } = useWorkspace();
  const ref = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const close = (): void => {
      setSettingsOpen(false);
      // 이름 바꾸기·단축키 검색 칸에서 연 팝업이면 입력칸에 그대로 둔다
      if (!(document.activeElement instanceof HTMLInputElement)) focusEditor();
    };
    const onDown = (e: MouseEvent): void => {
      const t = e.target as Element;
      if (ref.current?.contains(t) || t.closest('[data-command="app.settings"]')) return;
      setSettingsOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.isComposing) return;
      if (e.ctrlKey || e.metaKey || e.altKey) {
        // 전역 단축키는 keymap.ts 가 먼저 처리했다 (팝업을 닫고 실행). 그 밖의 편집 조합(Ctrl+V/X/Z/Y 등)은 막는다
        if (commandForKey(e, false)) return;
      } else if (!e.shiftKey && e.key === 'Escape') {
        close(); // 수식 편집 중이어도 팝업만 닫고 수식에서 나가지 않는다
      } else if (/^(F\d+|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };
    // 한글 조합은 keydown 을 막아도 멈추지 않는다. 조합이 시작되면 팝업을 닫아 가려진 곳에 입력되지 않게 한다
    const onComposition = (): void => setSettingsOpen(false);
    window.addEventListener('mousedown', onDown, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('compositionstart', onComposition, true);
    return () => {
      window.removeEventListener('mousedown', onDown, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('compositionstart', onComposition, true);
    };
  }, []);

  /** 고른 백업 파일을 읽어 가져온다 (파일 고르기를 취소하면 팝업은 그대로) */
  const onFile = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    setSettingsOpen(false);
    // 저장소(수 MB)에 다 들어가지 못할 만큼 큰 파일은 읽지 않는다 (탭이 멈추지 않게)
    const fail = (): void => {
      showNotice('백업 파일을 읽지 못했습니다', 4000);
      focusEditor();
    };
    if (file.size > MAX_BACKUP_BYTES) {
      fail();
      return;
    }
    file.text().then(importBackup, fail);
  };

  return (
    <div className="settings" ref={ref} role="menu" aria-label="설정" onMouseDown={keepFocus}>
      <div className="settings-title">테마</div>
      {THEMES.map(([value, label]) => (
        <div
          key={value}
          className={value === theme ? 'settings-item on' : 'settings-item'}
          data-theme-choice={value}
          role="menuitemradio"
          aria-checked={value === theme}
          onClick={() => setTheme(value)}
        >
          <span className="settings-check">{value === theme && <IconCheck size={13} />}</span>
          <span>{label}</span>
        </div>
      ))}
      <div className="dd-sep" />
      <div className="settings-title">백업</div>
      <div className="settings-item" data-backup="export" role="menuitem" onClick={exportBackup}>
        <span>모든 노트 내보내기…</span>
      </div>
      <div className="settings-item" data-backup="import" role="menuitem" onClick={() => fileRef.current?.click()}>
        <span>가져오기…</span>
      </div>
      <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={onFile} />
    </div>
  );
}
