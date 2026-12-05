import type { MathfieldElement } from 'mathlive';

/**
 * The `vec` `hat` `dot` `ddot` `bar` `tilde` inline shortcuts put the caret into the placeholder, as in \vec{□},
 * and MathLive keeps putting whatever is typed after that inside the accent (`vec a = ...` → `\vec{a=...}`).
 * In physics solutions an accent almost always sits on a single letter (or a Greek letter such as \theta),
 * so a non-letter key (= + / ^ _ digits, etc.) pressed at the end inside an accent first exits the accent and is then inserted.
 * Letters must keep going inside, so that inline shortcuts such as `dot theta` → \dot{\theta} work.
 *
 * The public API cannot tell whether the caret is inside an accent, so this reads MathLive's internal model
 * (assumes the pinned 0.111.4; if the structure differs, it does nothing).
 */
type AtomLike = { type?: string; parent?: AtomLike; isLastSibling?: boolean; leftSibling?: AtomLike };
type ModelLike = { position: number; at(offset: number): AtomLike | undefined };

function modelOf(mf: MathfieldElement): ModelLike | null {
  const model = (mf as unknown as { _mathfield?: { model?: ModelLike } })._mathfield?.model;
  return model && typeof model.at === 'function' ? model : null;
}

/** The atom right before the caret (only when there is no selection) */
function atomBeforeCaret(mf: MathfieldElement): AtomLike | null {
  const model = modelOf(mf);
  if (!model) return null;
  const [start, end] = mf.selection.ranges[0];
  if (start !== end) return null;
  return model.at(model.position) ?? null;
}

/**
 * Whether the caret is at the very end of the accent body, after its content.
 * 'first' marks the start of an empty body, so it is excluded (after deleting the F of vec F with Backspace, 2 must give \vec{2}).
 */
function caretAtAccentEnd(mf: MathfieldElement): boolean {
  const atom = atomBeforeCaret(mf);
  return !!atom && atom.type !== 'first' && atom.parent?.type === 'accent' && atom.isLastSibling === true;
}

export function attachAccentAutoExit(mf: MathfieldElement): () => void {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length !== 1 || /[A-Za-z\s]/.test(e.key)) return; // Letters and spaces stay inside the accent
    try {
      if (!caretAtAccentEnd(mf)) return;
      mf.executeCommand('moveAfterParent');
      // `/` uses the selection as the numerator → selecting the whole accent makes vec F / m become \frac{\vec{F}}{m}
      if (e.key === '/') mf.executeCommand('extendSelectionBackward');
    } catch {
      // If the internal structure is not as expected, keep the default behavior
    }
  };

  /**
   * Operator inline shortcuts typed as letters (`times`, `cross`, etc.) are letters, so they convert inside the accent (vec F times → \vec{F\times}).
   * If an operator or relation symbol appears at the end of the accent right after a conversion, that symbol is moved out of the accent.
   * input arrives late, so if more was typed in the meantime (the caret is not right after that symbol), nothing is touched.
   */
  const onInput = (e: Event) => {
    if ((e as InputEvent).inputType !== 'insertText') return;
    try {
      const atom = atomBeforeCaret(mf);
      if (!atom || atom.parent?.type !== 'accent' || atom.isLastSibling !== true) return;
      if (atom.type !== 'mbin' && atom.type !== 'mrel') return;
      if (!atom.leftSibling || atom.leftSibling.type === 'first') return; // Left as is if the accent has no other content
      const pos = mf.position;
      const op = mf.getValue(pos - 1, pos, 'latex');
      if (!op) return;
      mf.executeCommand('deleteBackward');
      mf.executeCommand('moveAfterParent');
      mf.executeCommand(['insert', op]);
    } catch {
      // If the internal structure is not as expected, leave it as is
    }
  };

  mf.addEventListener('keydown', onKeyDown, { capture: true });
  mf.addEventListener('input', onInput);
  return () => {
    mf.removeEventListener('keydown', onKeyDown, { capture: true });
    mf.removeEventListener('input', onInput);
  };
}
