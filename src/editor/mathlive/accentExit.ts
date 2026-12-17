import type { MathfieldElement } from 'mathlive';

/**
 * The `vec` `hat` `dot` `ddot` `bar` `tilde` inline shortcuts put the caret into the placeholder, as in \vec{□},
 * and MathLive keeps putting whatever is typed after that inside the accent (`vec a = ...` → `\vec{a=...}`).
 * In physics solutions an accent almost always sits on a single letter (or a Greek letter such as \theta),
 * so a non-letter key (= + / ^ _ digits, etc.) pressed at the end inside an accent first exits the accent and is then inserted.
 * Letters must keep going inside, so that inline shortcuts such as `dot theta` → \dot{\theta} work.
 * Space inside the accent body is ignored (the caret stays inside), and Backspace in an empty accent body removes the accent.
 *
 * The public API cannot tell whether the caret is inside an accent, so this reads MathLive's internal model
 * (assumes the pinned 0.111.4; if the structure differs, it does nothing).
 */
type AtomLike = {
  type?: string;
  parent?: AtomLike;
  isLastSibling?: boolean;
  leftSibling?: AtomLike;
  siblings?: AtomLike[];
};
type ModelLike = { position: number; at(offset: number): AtomLike | undefined };
type MathfieldInternal = { model?: ModelLike; flushInlineShortcutBuffer?: () => void };

function internalOf(mf: MathfieldElement): MathfieldInternal | undefined {
  return (mf as unknown as { _mathfield?: MathfieldInternal })._mathfield;
}

function modelOf(mf: MathfieldElement): ModelLike | null {
  const model = internalOf(mf)?.model;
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

/**
 * Whether the caret, or a selection that stays within one accent body, is directly inside an accent body.
 * Right after `vec` the selection is the placeholder: the atom before its start is the body's 'first' atom and the atom at its end
 * is the placeholder, both children of the accent. Inside a superscript or a fraction within the accent the parent is not the accent.
 */
function selectionInAccentBody(mf: MathfieldElement): boolean {
  const model = modelOf(mf);
  if (!model) return false;
  const [start, end] = mf.selection.ranges[0];
  const parent = model.at(start)?.parent;
  return parent?.type === 'accent' && model.at(end)?.parent === parent;
}

/** Whether the caret is in an accent body that holds nothing (or only a placeholder), as after `vecF` Backspace */
function caretInEmptyAccent(mf: MathfieldElement): boolean {
  const atom = atomBeforeCaret(mf);
  if (!atom || atom.parent?.type !== 'accent' || !Array.isArray(atom.siblings)) return false;
  return atom.siblings.every((a) => a.type === 'first' || a.type === 'placeholder');
}

export function attachAccentAutoExit(mf: MathfieldElement): () => void {
  /**
   * MathLive moves the caret out of the parent on Space (`moveAfterParent`; with the \vec{□} placeholder selected it first deletes
   * the placeholder), so `vec F` became \vec{}F (F-02). Spaces are invisible in math, so Space inside the accent body is ignored
   * and the caret stays where it is. Like MathLive's own Space, it still ends the letters typed so far for inline-shortcut
   * matching (the input history is flushed), so `vecp i` stays \vec{pi}, as `p i` stays pi outside an accent.
   * A non-letter typed after the space still exits the accent (exitBeforeNonLetter), so `vec F = m` gives \vec{F}=m.
   */
  const keepSpaceInside = (e: KeyboardEvent) => {
    if (mf.mode !== 'math') return; // In LaTeX command mode Space completes the command; in text mode it is a real space
    try {
      if (!selectionInAccentBody(mf)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      internalOf(mf)?.flushInlineShortcutBuffer?.();
    } catch {
      // If the internal structure is not as expected, keep the default behavior
    }
  };

  /**
   * MathLive's Backspace at the start of an empty accent body does nothing, so the empty arrow could not be deleted and the math
   * no longer counted as empty (F-02). Here it removes the accent: the caret moves out after the accent and the default
   * deleteBackward deletes the accent atom (`vecF` ⌫ ⌫ → empty field; a further ⌫ deletes the empty math, docs/spec.md §3.2).
   * Shift+Backspace is accepted too (D-12): this listener runs before shortcutBackspace.ts turns it into a plain Backspace.
   */
  const removeEmptyAccent = (e: KeyboardEvent) => {
    if (mf.mode !== 'math') return;
    try {
      if (!caretInEmptyAccent(mf)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      mf.executeCommand('moveAfterParent');
      mf.executeCommand('deleteBackward');
    } catch {
      // If the internal structure is not as expected, keep the default behavior
    }
  };

  const exitBeforeNonLetter = (e: KeyboardEvent) => {
    try {
      if (!caretAtAccentEnd(mf)) return;
      mf.executeCommand('moveAfterParent');
      // `/` uses the selection as the numerator → selecting the whole accent makes vec F / m become \frac{\vec{F}}{m}
      if (e.key === '/') mf.executeCommand('extendSelectionBackward');
    } catch {
      // If the internal structure is not as expected, keep the default behavior
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ') keepSpaceInside(e);
    else if (e.key === 'Backspace') removeEmptyAccent(e);
    else if (e.key.length === 1 && !/[A-Za-z\s]/.test(e.key)) exitBeforeNonLetter(e); // Letters stay inside the accent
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
