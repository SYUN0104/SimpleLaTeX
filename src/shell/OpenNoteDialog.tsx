import { useEffect, useRef, useState } from 'react';
import { commandForKey } from '../commands/keymap';
import { formatUpdated } from '../state/notes';
import { focusEditor, listNotes, openNote, setOpenDialog } from '../state/workspace';

/** Keeps the editor's focus and selection when pressed */
const keepFocus = (e: React.MouseEvent): void => e.preventDefault();

/**
 * Open-note dialog (Ctrl+O): saved notes, most recently edited first. ↑/↓ to choose, Enter or click to open, Esc or outside click to close.
 * The focus stays in the editor (math included) while keys are received first in a window capture listener (so math does not take Esc or Enter).
 */
export function OpenNoteDialog() {
  const [items] = useState(listNotes);
  const [now] = useState(Date.now);
  const [sel, setSel] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (): void => {
      setOpenDialog(false);
      // If the dialog was opened from the rename box or the shortcut search box, the input box keeps the focus
      // (moving the focus to the editor would commit the name on blur)
      if (!(document.activeElement instanceof HTMLInputElement)) focusEditor();
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.isComposing) return;
      if (e.ctrlKey || e.metaKey || e.altKey) {
        // Global keyboard shortcuts (Ctrl+O, Ctrl+S, Alt+N, zoom, etc.) were already handled by keymap.ts (it closes the dialog and runs them).
        // Other editing combinations (Ctrl+V/X/Z/Y, etc.) are blocked while the dialog is open so they do not reach the editor behind it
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
      // Other input keys (letters, Backspace, Delete, Tab, etc.) are blocked so they do not go into the editor behind it.
      // F keys and the modifier keys themselves pass through
      else if (/^(F\d+|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const onDown = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpenDialog(false);
    };
    // Hangul composition does not stop even if keydown is blocked. When composition starts, the dialog closes so nothing is typed into the hidden spot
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
