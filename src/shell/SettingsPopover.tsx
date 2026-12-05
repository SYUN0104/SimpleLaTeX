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

/** Size limit for a backup file to import */
const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

/** Keeps the editor's focus and selection when pressed */
const keepFocus = (e: React.MouseEvent): void => e.preventDefault();

/** "Export all notes…": downloads simplelatex-backup-YYYY-MM-DD.json */
function exportBackup(): void {
  setSettingsOpen(false);
  const now = new Date();
  downloadFile(backupFileName(now), backupText(now.getTime()), 'application/json');
}

/**
 * Settings (gear, docs/spec.md §2.6): a right-aligned popover below the gear. 3 theme items and 2 backup items.
 * Works like the open-note dialog: the focus stays in the editor while keys are received first in a window capture listener. Esc or an outside click closes it
 * (for the gear icon, the command toggles it open or closed), other commands close the popover and run (keymap.ts → runCommand),
 * and other input keys are blocked so they do not go into the editor behind it.
 */
export function SettingsPopover() {
  const { theme } = useWorkspace();
  const ref = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const close = (): void => {
      setSettingsOpen(false);
      // If the popover was opened from the rename box or the shortcut search box, the focus stays in that input box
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
        // Global keyboard shortcuts were already handled by keymap.ts (it closes the popover and runs them).
        // Other editing combinations (Ctrl+V/X/Z/Y, etc.) are blocked
        if (commandForKey(e, false)) return;
      } else if (!e.shiftKey && e.key === 'Escape') {
        close(); // Even while math is being edited, only the popover closes; the math is not exited
      } else if (/^(F\d+|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };
    // Hangul composition does not stop even if keydown is blocked. When composition starts, the popover closes so nothing is typed into the hidden spot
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

  /** Reads and imports the chosen backup file (if file selection is canceled, the popover stays open) */
  const onFile = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    setSettingsOpen(false);
    // A file too large to fit in storage (a few MB) is not read (so the tab does not freeze)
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
