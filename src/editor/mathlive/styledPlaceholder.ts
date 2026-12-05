import type { MathfieldElement, Style } from 'mathlive';

/**
 * MathLive treats \mathbf and \mathrm not as groups but as a style attached to each character.
 * So typing a character into the placeholder of the inline shortcut `bf` → \mathbf{□} replaces the placeholder with the new character and the style is lost
 * (`bf` `F` → `F`). The style returned by the onInsertStyle hook is not applied (measured in 0.111.4),
 * so the moment the caret selects a styled placeholder, its position and style are remembered,
 * and when a character arrives at that position, the style is applied with applyStyle.
 *
 * MathLive's selection-change and input events arrive late (with fast typing the next character is already in),
 * and the inline-shortcut conversion itself also fires input. So the check is not the caret position but
 * "is there one unstyled character at the remembered position".
 */
const STYLED_PLACEHOLDERS: ReadonlyArray<[RegExp, Style]> = [
  [/^\\(?:mathbf|bm|boldsymbol)\{\\placeholder\{\}\}$/, { variantStyle: 'bold' }],
  [/^\\mathrm\{\\placeholder\{\}\}$/, { variant: 'normal', variantStyle: 'up' }],
];
const PLAIN_CHAR = /^[A-Za-z0-9]$/;

function styleOf(latex: string): Style | null {
  for (const [re, style] of STYLED_PLACEHOLDERS) if (re.test(latex)) return style;
  return null;
}

/**
 * Must be attached before the NodeView's document update (its input listener) so that the styled value goes into the document.
 * reset: must be called whenever the field value is changed programmatically (undo, etc.). A change with silenceNotifications fires no input,
 * so the remembered placeholder is not cleared, and a drop in the placeholder count is mistaken for "filled", styling the wrong character.
 */
export function attachStyledPlaceholderFix(mf: MathfieldElement): { detach: () => void; reset: () => void } {
  /**
   * placeholders: number of placeholders in the value when remembered. Used to check that the placeholder really became a character (the count dropped).
   * null means continued rm typing (the style goes onto the character at the next position, with no placeholder).
   */
  let pending: { style: Style; at: number; placeholders: number | null } | null = null;
  const countPlaceholders = () => mf.value.split('\\placeholder').length - 1;

  const onSelectionChange = () => {
    const [start, end] = mf.selection.ranges[0];
    const style = start === end ? null : styleOf(mf.getValue(start, end, 'latex'));
    if (style) {
      pending = { style, at: Math.min(start, end), placeholders: countPlaceholders() };
      return;
    }
    if (!pending) return;
    // Forgotten if the caret left without filling the placeholder (same count), or moved back before the continued-typing position
    const leftPlaceholder = pending.placeholders !== null && countPlaceholders() >= pending.placeholders;
    if (leftPlaceholder || Math.max(start, end) < pending.at) pending = null;
  };

  const onInput = (e: Event) => {
    if (!pending) return;
    const type = (e as InputEvent).inputType ?? '';
    if (type.startsWith('delete') || type.startsWith('history')) {
      pending = null;
      return;
    }
    const p = pending;
    if (p.placeholders !== null && countPlaceholders() >= p.placeholders) return; // The placeholder is still there
    if (p.at + 1 > mf.lastOffset) return;
    if (!PLAIN_CHAR.test(mf.getValue(p.at, p.at + 1, 'latex'))) return; // Still a placeholder, or something else
    mf.applyStyle(p.style, { range: [p.at, p.at + 1] });
    // Upright text (rm) is written as several characters, as in units and subscripts, so it keeps being applied to the characters typed right after
    pending = p.style.variantStyle === 'up' ? { style: p.style, at: p.at + 1, placeholders: null } : null;
    onInput(e); // If fast typing already brought in the next character, handle it too
  };

  const onBlur = () => {
    pending = null;
  };

  mf.addEventListener('selection-change', onSelectionChange);
  mf.addEventListener('input', onInput);
  mf.addEventListener('blur', onBlur);
  return {
    detach: () => {
      mf.removeEventListener('selection-change', onSelectionChange);
      mf.removeEventListener('input', onInput);
      mf.removeEventListener('blur', onBlur);
    },
    reset: () => {
      pending = null;
    },
  };
}
