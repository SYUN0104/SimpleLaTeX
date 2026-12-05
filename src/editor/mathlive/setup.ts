import 'mathlive/fonts.css';
import { MathfieldElement } from 'mathlive';
import { buildShortcuts } from './shortcuts';
import { normalizeLatex } from '../serialize/normalize';
import { warnInvalidMath } from '../serialize/validate';

export type MathDisplay = 'inline' | 'block';

/** Called once at app start. Vite bundles the fonts from fonts.css above; sounds are turned off. */
export function initMathLive(): void {
  MathfieldElement.fontsDirectory = null;
  MathfieldElement.soundsDirectory = null;
  MathfieldElement.keypressSound = null;
  MathfieldElement.plonkSound = null;
}

function applyOptions(mf: MathfieldElement, display: MathDisplay): void {
  mf.mathVirtualKeyboardPolicy = 'manual';
  mf.defaultMode = display === 'inline' ? 'inline-math' : 'math';
  mf.menuItems = [];
  mf.popoverPolicy = 'off';
  mf.environmentPopoverPolicy = 'off';
  mf.inlineShortcuts = buildShortcuts(mf.inlineShortcuts);
  // The default hook gives a new character the style of the character right before it (x after \mathrm{d} becomes upright).
  // It is turned off; styledPlaceholder.ts applies bold and upright only to bf and rm placeholders.
  // (null turns into a non-function value when options are merged, causing a "hook is not a function" error)
  mf.onInsertStyle = () => ({});
  // text/plain for copying inside math (Ctrl+C, cut). Matches the format of copying on the text side
  mf.onExport = (_mf, latex) => {
    const body = normalizeLatex(latex);
    if (body === '') return '';
    warnInvalidMath([{ latex: body, display: display === 'block' }]);
    return display === 'inline' ? `$${body}$` : `$$${body}$$`;
  };
}

/**
 * Options can be set only after mount (before that: "Mathfield not mounted").
 * If not yet mounted, waits for the mount event.
 * When detached from the DOM and reattached, MathLive creates a new internal field, so the caller calls this again on every mount.
 */
export function configureMathfield(mf: MathfieldElement, display: MathDisplay): Promise<void> {
  try {
    applyOptions(mf, display);
    return Promise.resolve();
  } catch {
    // Not mounted yet
  }
  return new Promise((resolve) => {
    mf.addEventListener(
      'mount',
      () => {
        applyOptions(mf, display);
        resolve();
      },
      { once: true },
    );
  });
}

/**
 * mf.focus() moves the real focus 60ms late, and key input in between leaks into the text.
 * Focusing the internal keyboard-sink directly moves it at once (internal structure, so this assumes the pinned MathLive version).
 * Without where, the caret stays where it was before.
 */
export function focusMathfield(mf: MathfieldElement, where?: 'start' | 'end'): void {
  const sink = mf.shadowRoot?.querySelector<HTMLElement>('[part=keyboard-sink]');
  if (sink) sink.focus({ preventScroll: true });
  else mf.focus();
  if (where) mf.executeCommand(where === 'start' ? 'moveToMathfieldStart' : 'moveToMathfieldEnd');
}
