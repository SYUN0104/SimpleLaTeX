import type { MathfieldElement } from 'mathlive';

/**
 * Backspace right after a symbol produced by an inline shortcut (docs/spec.md §3.2, Phase 1 user decision "option A").
 *
 * MathLive default: it deletes the whole symbol (\operatorname{km}, \alpha, \sin …) but removes only the last character
 * from the input history it uses to detect inline shortcuts (inlineShortcutBuffer). Screen and history disagree, so the next character
 * joins the invisible characters and the symbol comes back (3km ⌫ g → 3 kg, although right after ⌫ the screen shows "3").
 * (MathLive also has a path that turns Backspace right after an inline shortcut into undo, but the snapshot() at the end of
 * inline-shortcut handling overwrites undoManager.lastOp with '', so it does not work in 0.111.4.)
 *
 * Here, like Desmos, it goes back to "the state just before the last character was typed": 3km ⌫ → 3k, alpha ⌫ → alph,
 * sinh ⌫ → sin (the function), -> ⌫ → -. The last entry of the input history holds exactly that state, so it is used as is,
 * and only the last entry is removed from the history so it matches the screen. So 3km ⌫ g → the unit 3 kg.
 *
 * This applies only "right after typing an inline shortcut". After a caret move or click MathLive clears the history, so the default applies (the whole symbol is deleted).
 * Conversions that are not inline shortcuts, such as auto-closing brackets and automatic exponent notation (2e3 → 2×10³), are also left to the default.
 *
 * The input history and model state are not in the public API, so this uses MathLive internals (_mathfield) (assumes the pinned 0.111.4).
 * If the structure is not as expected, it does nothing and leaves it to MathLive's default behavior.
 */
type BufferEntry = { state: unknown; keystrokes: string[] };
type MathfieldInternal = {
  inlineShortcutBuffer?: BufferEntry[];
  flushInlineShortcutBuffer?: () => void;
  undoManager?: { lastOp?: string };
  model?: { setState(state: unknown, options?: { silenceNotifications?: boolean }): void };
};

function internalOf(mf: MathfieldElement): MathfieldInternal | null {
  const mfi = (mf as unknown as { _mathfield?: MathfieldInternal })._mathfield;
  return mfi && Array.isArray(mfi.inlineShortcutBuffer) && typeof mfi.model?.setState === 'function' ? mfi : null;
}

/**
 * Shift+Backspace in math behaves exactly like Backspace (D-12; Shift is often still held after typing a capital letter).
 * MathLive binds it to deleteForward, and in math mode to removeColumn (which does nothing outside a matrix), and the Backspace
 * rules here and in MathNodeView did not all accept it. Instead of teaching every path about Shift, the event itself is made to
 * read shiftKey = false (an own property shadows the KeyboardEvent getter). Every listener after this one on the host, and
 * MathLive's own handling in its shadow DOM, which runs after the host's capture listeners, then sees a plain Backspace:
 * MathLive's keybinding lookup (deleteBackward, also in LaTeX command mode), its inline-shortcut input history (one entry
 * popped, where shift+[Backspace] would flush it), the rule below, and MathNodeView's empty-math and empty-line rules.
 * The empty-accent rule in accentExit.ts runs before this listener and accepts Shift itself.
 * (Rebinding shift+[Backspace] through the public keybindings option would still flush the input history.)
 */
function treatShiftBackspaceAsBackspace(e: KeyboardEvent): void {
  if (e.key !== 'Backspace' || !e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  try {
    Object.defineProperty(e, 'shiftKey', { value: false });
  } catch {
    // If the property cannot be redefined, Shift+Backspace keeps MathLive's default
  }
}

export function attachShortcutBackspace(mf: MathfieldElement): { detach: () => void; reset: () => void } {
  // History entries of key input converted by an inline shortcut. The conversion ends synchronously inside keydown and leaves an unnamed
  // snapshot() at the end, so lastOp becomes ''. Auto-closing brackets leave 'insert-fence' inside keydown; exponent conversion happens
  // separately 1 second later and creates no new history entry. So right after keydown handling, if that key created a new entry
  // and lastOp is '', the entry is marked. MathLive handles keys synchronously in a capture listener on the keyboard-sink inside its
  // shadow DOM and does not stop propagation, so the host's ordinary (bubble) keydown listener runs right after that handling.
  // Ordinary characters go in through the sink's input after keydown, so lastOp then holds the previous operation. The character right
  // after an inline shortcut (the x of 3kmx) is thus marked too; the check below, "is the character before the caret the last one typed",
  // filters it out (a safeguard that must stay). Rare inline shortcuts where keypress re-calls onKeystroke stay unmarked (default behavior).
  // (Deciding by lastOp at the moment of Backspace, or by the late input event, would make the result depend on a default Backspace
  // ('deleteBackward') in between, window switches (focus/blur → ''), and fast repeated keystrokes.)
  const shortcutEntries = new WeakSet<BufferEntry>();
  let entryBeforeKey: BufferEntry | undefined;
  const lastEntry = (mfi: MathfieldInternal | null) => mfi?.inlineShortcutBuffer?.at(-1);
  const onKeyDownAfter = () => {
    try {
      const mfi = internalOf(mf);
      const entry = lastEntry(mfi);
      if (entry && entry !== entryBeforeKey && mfi!.undoManager?.lastOp === '') shortcutEntries.add(entry);
    } catch {
      // If the internal structure differs, nothing is marked (→ default behavior)
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    treatShiftBackspaceAsBackspace(e);
    try {
      entryBeforeKey = lastEntry(internalOf(mf));
    } catch {
      entryBeforeKey = undefined;
    }
    // (Shift+Backspace already reads shiftKey = false here)
    if (e.key !== 'Backspace' || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (mf.mode !== 'math') return;
    try {
      const mfi = internalOf(mf);
      if (!mfi) return;
      const [start, end] = mf.selection.ranges[0];
      if (start !== end || start === 0) return;
      const buffer = mfi.inlineShortcutBuffer!;
      const last = buffer[buffer.length - 1];
      if (!last?.state || last.keystrokes.length < 2 || !shortcutEntries.has(last)) return;
      // If the character before the caret is exactly the last one typed, no inline shortcut converted it → default behavior (this also filters out the false marks above)
      const lastKey = last.keystrokes[last.keystrokes.length - 1];
      if (mf.getValue(start - 1, start, 'latex') === lastKey) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      // An input event must fire for the document to be updated. (A listener that cancels beforeinput would block the restore,
      // but imeGuard, the current beforeinput listener, does not cancel this event because its data is empty.)
      mfi.model!.setState(last.state, { silenceNotifications: false });
      mfi.inlineShortcutBuffer = buffer.slice(0, -1);
      // setState does not re-render. Setting the same selection again through the public setter marks the field "needs render"
      // (no caret move, no history clearing, no event), and the scrollIntoView command renders on the spot and brings the caret into view.
      // (The setter alone defers rendering to the next animation frame.)
      mf.selection = mf.selection;
      mf.executeCommand('scrollIntoView');
    } catch {
      // If the internal structure is not as expected, default behavior (if it failed before setState, the key was not blocked)
    }
  };
  mf.addEventListener('keydown', onKeyDown, { capture: true });
  mf.addEventListener('keydown', onKeyDownAfter);
  return {
    detach: () => {
      mf.removeEventListener('keydown', onKeyDown, { capture: true });
      mf.removeEventListener('keydown', onKeyDownAfter);
    },
    // Call this when the field value is changed from outside (undo, etc.). setValue does not clear the input history,
    // so the old history can restore deleted content or trigger the wrong inline shortcut.
    reset: () => {
      try {
        internalOf(mf)?.flushInlineShortcutBuffer?.();
      } catch {
        // If the internal structure differs, leave it
      }
    },
  };
}
