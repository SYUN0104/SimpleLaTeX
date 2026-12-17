// Global keyboard shortcuts (docs/spec.md §4): a single window capture keydown listener and Ctrl + mouse wheel.
// It runs in the capture phase, before the keydown handlers of math (MathLive) and the editor.
// Handled keys get preventDefault (blocks browser zoom, open and save).
// Ctrl+M / Ctrl+Shift+M / Ctrl+Z / Ctrl+Y are not handled here (the editor and math handle them).
// Tab / Shift+Tab in the editor's text is ignored (default prevented) so the focus does not leave the editor.
// The rename input box, the open-note dialog, the settings popover and the shortcut search box take Esc/Enter/arrow keys directly (keys not handled here).
// In an input box F2 keeps the input's default behavior; in the shortcut search box only the inSearch commands run.
import { shortcutLetter } from '../editor/keys';
import { runCommand, type CommandId } from './commands';

/** Commands that run only once even while the key is held down (so that several files are not downloaded, etc.) */
const once: ReadonlySet<CommandId> = new Set(['note.new', 'note.open', 'note.rename', 'note.export', 'edit.copyLatex', 'view.shortcuts']);

/**
 * Commands that also work in the shortcut panel's search box. Other keys (F2, Ctrl+S, Ctrl+Shift+C, etc.) are left to the input
 * (but Ctrl+S and Ctrl+Shift+C are blocked, so the browser's save-page dialog and element inspector do not open)
 */
const inSearch: ReadonlySet<CommandId> = new Set([
  'view.shortcuts',
  'note.open',
  'note.new',
  'view.zoomIn',
  'view.zoomOut',
  'view.zoomReset',
]);

const isZoomIn = (e: KeyboardEvent): boolean =>
  e.key === '+' || e.key === '=' || e.code === 'NumpadAdd' || e.code === 'Equal';
const isZoomOut = (e: KeyboardEvent): boolean =>
  e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract' || e.code === 'Minus';
const isZoomReset = (e: KeyboardEvent): boolean => e.key === '0' || e.code === 'Digit0' || e.code === 'Numpad0';

/** Key → command. null for a key that is not handled */
export function commandForKey(e: KeyboardEvent, inInput: boolean): CommandId | null {
  const mod = e.ctrlKey || e.metaKey;
  if (e.altKey && !mod && !e.shiftKey && shortcutLetter(e) === 'n') return 'note.new';
  if (!mod && !e.altKey && !e.shiftKey && e.key === 'F2') return inInput ? null : 'note.rename';
  if (!mod || e.altKey) return null;
  const letter = shortcutLetter(e);
  if (!e.shiftKey && letter === 'o') return 'note.open';
  if (!e.shiftKey && letter === 's') return 'note.export';
  if (e.shiftKey && letter === 'c') return 'edit.copyLatex';
  if (!e.shiftKey && (e.key === '/' || e.code === 'Slash')) return 'view.shortcuts';
  if (isZoomIn(e)) return 'view.zoomIn';
  if (isZoomOut(e)) return 'view.zoomOut';
  if (isZoomReset(e)) return 'view.zoomReset';
  return null;
}

/**
 * Tab / Shift+Tab in the editor's text. The editor has no use for Tab, and the browser's default would move the focus out of the editor
 * (to the page body or the shortcut search box), so the next typed keys would be lost. Inside math the key is left to MathLive (it exits the math).
 */
function isTextTab(e: KeyboardEvent, target: EventTarget | null): boolean {
  if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey || !(target instanceof Element)) return false;
  // At window level the target of a key typed in math is the <math-field> host (retargeted out of its shadow DOM)
  return target.closest('#editor .ProseMirror') !== null && target.closest('math-field') === null;
}

/** Vertical delta counted as one Ctrl + mouse wheel notch. Fine-grained touchpad deltas are accumulated */
const WHEEL_STEP = 50;

/** Installs the global keyboard shortcuts and Ctrl + mouse wheel zooming. Returns a function that removes them */
export function installKeymap(): () => void {
  const onKeyDown = (e: KeyboardEvent): void => {
    if (isTextTab(e, e.target)) {
      e.preventDefault(); // Ignored: the focus and the caret stay where they are
      return;
    }
    const target = e.target as Element | null;
    const inInput = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
    const id = commandForKey(e, inInput);
    if (!id) return;
    if (inInput && target?.closest('.keys') && !inSearch.has(id)) {
      // Browser features (save page, inspect element) are not opened either
      if (id === 'note.export' || id === 'edit.copyLatex') e.preventDefault();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat && once.has(id)) return;
    runCommand(id);
  };

  let wheelSum = 0;
  let wheelTimer: ReturnType<typeof setTimeout> | undefined;
  const onWheel = (e: WheelEvent): void => {
    if (!e.ctrlKey) return;
    e.preventDefault(); // Editor-area zoom instead of browser page zoom
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => (wheelSum = 0), 300);
    wheelSum += e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? e.deltaY : e.deltaY * WHEEL_STEP;
    if (Math.abs(wheelSum) < WHEEL_STEP) return;
    runCommand(wheelSum < 0 ? 'view.zoomIn' : 'view.zoomOut');
    wheelSum = 0;
  };

  window.addEventListener('keydown', onKeyDown, { capture: true });
  window.addEventListener('wheel', onWheel, { passive: false });
  return () => {
    window.removeEventListener('keydown', onKeyDown, { capture: true });
    window.removeEventListener('wheel', onWheel);
    clearTimeout(wheelTimer);
  };
}
