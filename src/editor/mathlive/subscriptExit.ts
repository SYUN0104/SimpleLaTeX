import type { MathfieldElement } from 'mathlive';

/**
 * C-01 (docs/spec.md §3.2): leaving a subscript automatically. MathLive keeps everything typed after `v_0` inside the subscript
 * until → or Space (`v_0=` gave v_{0=}). Here a key pressed with no selection at the end of a non-empty subscript decides:
 *
 * - `=` `<` `>` `*` `^` `/` leave it first and are then handled by MathLive outside: `v_0=`, `m_e*c` → m_e\cdot c,
 *   `v_0^2` → v_0^2 (the superscript goes onto the same subsup atom), `v_0/t` → \frac{v_0}{t} (MathLive's `/` takes the
 *   implicit numerator from the caret position, so the selection is not extended as accentExit.ts does).
 * - `+` `-` leave it, except behind an italic index letter i j k l m n: then the operator goes in for now and the next key
 *   decides. A digit or i j k n keeps it inside (`a_n+1` → a_{n+1}); any other key first moves the operator out and is then
 *   typed after it (`E_k+E_p`). Leaving the math or moving the caret in between leaves it inside.
 * - `)` `]` leave it when no bracket is open inside the subscript (`f(x_0)`), so MathLive's smart fence closes the outer one.
 * - `|` leaves it when the subscript's base sits in an outer |…| and no | pair is open inside the subscript (`|v_0|` →
 *   \left|v_0\right|); otherwise MathLive's smart fence would open a new pair inside (`x_|a|` → x_{\left|a\right|} stays).
 * - Letters, digits, `,` and everything else stay.
 * - Limits of named functions (`\lim`, `\min`, `\log`: MathLive `operator` / `mop` atoms) keep every key, `^` included, so the
 *   one-sided limit \lim_{x\to0^{+}} still works. Limits of big operators (`\sum`, `\prod`, `\int`: `extensible-symbol` atoms)
 *   keep every key except `^`, which moves to the upper limit (MathLive reuses an existing upper placeholder).
 *   These are the atom types MathLive's own smartSuperscript check excludes.
 * - Inline shortcuts made of several characters are never split: if the key continues a shortcut with the characters typed
 *   before it (`x_0!=`, `x_0~~`, `a_n->` with the waiting `-`), the key goes in with them and MathLive converts there. For a
 *   symbol trigger (no letters) the result is then moved out if it is an operator or relation, or if the completing key is
 *   one that leaves (`x_0\ne`, `a_{n}\to`). Shortcuts typed with letters stay inside as typed, like the letters themselves
 *   (`x_0in` → x_{0\in}, `x_0divv` → x_{0\nabla\cdot v}). A leaving key that starts a shortcut (`<` of `<=`) is already
 *   outside, so the shortcut converts outside.
 *
 * Inside an accent the accent rule (accentExit.ts, attached earlier on the host) goes first, then this one: both run in the
 * same capture phase before MathLive inserts the key, and this one reads the caret where the accent rule left it. So in a
 * subscript ending with an accent, `x_{\vec{v}}` `=` leaves the accent and then the subscript (x_{\vec{v}}=); the key is
 * still inserted once, by MathLive. For `/` the accent rule selects the accent as the numerator, and with a selection this
 * rule does nothing. Backspace right after an automatic exit is MathLive's own and deletes the typed operator only;
 * the exit itself changes no content, so a key still makes one document change (one undo step).
 *
 * The public API cannot tell whether the caret is at the end of a subscript, so this reads MathLive's internal model and
 * input history (assumes the pinned 0.111.4). If the structure is not as expected, it does nothing (MathLive's default).
 */
type AtomLike = {
  type?: string;
  value?: string;
  style?: { variantStyle?: string };
  parent?: AtomLike;
  parentBranch?: unknown;
  leftSibling?: AtomLike;
  isLastSibling?: boolean;
  leftDelim?: string;
  rightDelim?: string;
};
type ModelLike = { position: number; at(offset: number): AtomLike | undefined; offsetOf(atom: AtomLike): number };
type MathfieldInternal = { model?: ModelLike; inlineShortcutBuffer?: { keystrokes?: string[] }[] };

function internalOf(mf: MathfieldElement): MathfieldInternal | undefined {
  return (mf as unknown as { _mathfield?: MathfieldInternal })._mathfield;
}

/** The atom right before the caret (only when there is no selection) */
function atomBeforeCaret(mf: MathfieldElement): AtomLike | null {
  const model = internalOf(mf)?.model;
  if (!model || typeof model.at !== 'function') return null;
  const [start, end] = mf.selection.ranges[0];
  if (start !== end) return null;
  return model.at(model.position) ?? null;
}

/**
 * If the atom is the last one of a non-empty subscript, the atom that carries the subscript (a `subsup` atom after an
 * ordinary base, or the operator itself for `\sum`, `\lim` and the like). 'first' marks an empty subscript, and a lone
 * placeholder counts as empty.
 */
function subscriptBase(atom: AtomLike | null): AtomLike | null {
  if (!atom || atom.type === 'first' || atom.type === 'placeholder') return null;
  if (atom.parentBranch !== 'subscript' || atom.isLastSibling !== true) return null;
  const base = atom.parent;
  return base?.parent ? base : null; // moveAfterParent needs the base's own parent
}

/** Limits: `extensible-symbol` (\sum, \int) has an upper limit to go to, `operator` / `mop` (\lim, \min, \operatorname) does not */
function limitKind(base: AtomLike): 'big-operator' | 'function' | null {
  if (base.type === 'extensible-symbol') return 'big-operator';
  if (base.type === 'operator' || base.type === 'mop') return 'function';
  return null;
}

/** An italic i j k l m n (an upright letter typed through `rm` is not an index letter) */
function isIndexLetter(atom: AtomLike): boolean {
  if (atom.type !== 'mord' || !/^[ijklmn]$/.test(atom.value ?? '')) return false;
  const shape = atom.style?.variantStyle;
  return !shape || shape === 'italic' || shape === 'bolditalic';
}

const OPENING = new Set(['(', '\\lparen', '[', '\\lbrack', '{', '\\{', '\\lbrace']);
const CLOSING = new Set([')', '\\rparen', ']', '\\rbrack', '}', '\\}', '\\rbrace']);

/**
 * Whether a bracket opened inside the subscript is still open before the caret: a smart fence without its right delimiter
 * (`\left(…\right?`) or a plain opening bracket without its closing one. Then `)` / `]` closes it inside (`x_(i)`).
 */
function bracketOpenInside(atom: AtomLike): boolean {
  let closed = 0;
  for (let a: AtomLike | undefined = atom; a && a.type !== 'first'; a = a.leftSibling) {
    if (a.type === 'leftright' && (a.rightDelim === '?' || a.rightDelim === '.') && OPENING.has(a.leftDelim ?? '')) return true;
    if (a.type === 'mclose' && CLOSING.has(a.value ?? '')) closed += 1;
    else if (a.type === 'mopen' && OPENING.has(a.value ?? '')) {
      if (closed === 0) return true;
      closed -= 1;
    }
  }
  return false;
}

/**
 * Whether the key continues an inline shortcut together with characters typed right before it (`!` then `=` of `!=`), so
 * that it must not be separated from them. MathLive's input history holds the characters typed since the caret last moved
 * (moving it, entering the subscript included, clears the history). Prefixes count too (`|-` of `|->`), so a key is never
 * separated from a shortcut still being typed; the `after` conditions of the table are not checked.
 * null if it does not; otherwise the trigger the key completes now (null while it is only a prefix). Like MathLive's own
 * matching (onKeystroke), the longest typed sequence that is a trigger wins.
 */
function shortcutAhead(mf: MathfieldElement, key: string): { completes: string | null } | null {
  const typed = internalOf(mf)?.inlineShortcutBuffer?.at(-1)?.keystrokes;
  if (!Array.isArray(typed) || typed.length === 0) return null;
  const table = mf.inlineShortcuts ?? {};
  const triggers = Object.keys(table);
  let continues = false;
  for (let i = 0; i < typed.length; i++) {
    const sequence = typed.slice(i).join('') + key;
    if (Object.prototype.hasOwnProperty.call(table, sequence)) return { completes: sequence };
    continues ||= triggers.some((trigger) => trigger.startsWith(sequence));
  }
  return continues ? { completes: null } : null;
}

/** A trigger made of symbols only (`!=`, `->`, `~~`); shortcuts typed with letters (`in`, `times`, `divv`) are not moved */
const isSymbolTrigger = (trigger: string | null): boolean => trigger !== null && !/[A-Za-z]/.test(trigger);

const isBarFence = (atom: AtomLike | undefined): boolean => atom?.type === 'leftright' && atom.leftDelim === '|';
const isOpenFence = (atom: AtomLike): boolean => atom.rightDelim === '?' || atom.rightDelim === '.';

/**
 * Whether `|` at the end of the subscript should close an outer |…| rather than open a new pair inside the subscript (which
 * is what MathLive's smart fence does there): the atom carrying the subscript sits directly in a `|` fence that is still
 * open (`|v_0`), or that is closed and ends with it (the `abs` template \left|v_0\right|), and no `|` pair is open inside
 * the subscript itself. After leaving, MathLive's `|` closes the fence (or steps out of the closed one).
 */
function closesOuterBar(atom: AtomLike, base: AtomLike): boolean {
  const fence = base.parent;
  if (!fence || !isBarFence(fence) || (!isOpenFence(fence) && base.isLastSibling !== true)) return false;
  for (let a: AtomLike | undefined = atom; a && a.type !== 'first'; a = a.leftSibling) {
    if (isBarFence(a) && isOpenFence(a)) return false; // x_{|a} : the | closes that pair inside
  }
  return true;
}

/**
 * Moves the atom right before the caret (at the end of a subscript, after other content) out, to right after the subscript.
 * The atom's range starts at the offset of its left sibling: an atom with a body of its own (\ne is an overlay over =,
 * \longrightarrow an over-under atom) occupies several offsets, so [pos - 1, pos] would not hold it. Deleting the selected
 * range removes exactly that atom, whatever MathLive's Backspace would do with it.
 */
function moveLastAtomOut(mf: MathfieldElement, atom: AtomLike): void {
  const model = internalOf(mf)?.model;
  if (!model || typeof model.offsetOf !== 'function' || !atom.leftSibling) return;
  const pos = mf.position;
  const start = model.offsetOf(atom.leftSibling);
  if (start < 0 || start >= pos) return;
  const latex = mf.getValue(start, pos, 'latex');
  if (!latex) return;
  mf.selection = { ranges: [[start, pos]], direction: 'forward' };
  mf.executeCommand('deleteBackward');
  mf.executeCommand('moveAfterParent');
  mf.executeCommand(['insert', latex]);
}

/** Keys that only change the input state and do not end the wait of a `+` / `-` behind an index letter */
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'NumLock', 'Dead']);
const LEAVING_KEYS = new Set(['=', '<', '>', '*', '^', '/']);

type Waiting = { letter: AtomLike; base: AtomLike };

export function attachSubscriptExit(mf: MathfieldElement): () => void {
  /** A `+` / `-` typed behind an index letter, waiting for the next key: the letter and the atom carrying the subscript */
  let waiting: Waiting | null = null;
  /** The keydown after which a symbol shortcut converted inside the subscript is moved out (see shortcutAhead) */
  let convertCheck: KeyboardEvent | null = null;

  /**
   * If the key continues a shortcut, it stays with the characters before it (true). When it completes a symbol trigger,
   * the converted result is checked after MathLive's handling (onKeyDownAfter); a shortcut typed with letters stays inside
   * as typed (`x_0in` → x_{0\in}, `x_0divv` → x_{0\nabla\cdot v}).
   */
  const keepWithShortcut = (e: KeyboardEvent): boolean => {
    const ahead = shortcutAhead(mf, e.key);
    if (!ahead) return false;
    if (isSymbolTrigger(ahead.completes)) convertCheck = e;
    return true;
  };

  /** The waiting operator if it is still right before the caret, at the end of the same subscript */
  const waitingOperatorAtCaret = (w: Waiting): AtomLike | null => {
    const op = atomBeforeCaret(mf);
    return op?.type === 'mbin' && op.leftSibling === w.letter && subscriptBase(op) === w.base ? op : null;
  };

  /** The key after a waiting `+` / `-`. True if it decided (nothing more is done for the key) */
  const decideWaiting = (w: Waiting, e: KeyboardEvent): boolean => {
    const op = waitingOperatorAtCaret(w);
    if (!op) return false;
    if (/^[0-9ijkn]$/.test(e.key)) return true; // a_{n+1}, x_{i+j}: the operator stays inside
    if (keepWithShortcut(e)) return true; // a_n-> : `->` converts inside, then \to is moved out
    moveLastAtomOut(mf, op); // E_k+E: the operator goes out, and the key is then typed after it
    return true;
  };

  const leaveSubscript = () => mf.executeCommand('moveAfterParent');

  /** The rule for a key at the end of a non-empty subscript */
  const decideAtSubscriptEnd = (e: KeyboardEvent) => {
    const atom = atomBeforeCaret(mf);
    const base = subscriptBase(atom);
    if (!atom || !base) return;
    const key = e.key;
    const limits = limitKind(base);
    if (limits === 'function') return;
    if (limits === 'big-operator') {
      if (key === '^') leaveSubscript(); // \sum_{n=1}^{N}: MathLive's ^ then goes to the operator's upper limit
      return;
    }
    if (keepWithShortcut(e)) return;
    if (LEAVING_KEYS.has(key)) leaveSubscript();
    else if (key === '+' || key === '-') {
      if (isIndexLetter(atom)) waiting = { letter: atom, base };
      else leaveSubscript();
    } else if ((key === ')' || key === ']') && !bracketOpenInside(atom)) leaveSubscript();
    else if (key === '|' && closesOuterBar(atom, base)) leaveSubscript(); // |v_0| → \left|v_0\right|
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.isComposing || MODIFIER_KEYS.has(e.key)) return;
    const w = waiting;
    waiting = null;
    convertCheck = null;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ' || mf.mode !== 'math') return;
    // The caret is read as it is now, after accentExit.ts may have moved it out of an accent for this key
    try {
      if (w && decideWaiting(w, e)) return;
      decideAtSubscriptEnd(e);
    } catch {
      // If the internal structure is not as expected, keep the default behavior
    }
  };

  /**
   * After MathLive's own keydown handling (it converts inline shortcuts synchronously, then prevents the default): what a
   * symbol shortcut (a trigger without letters) started inside the subscript produced at its end is moved out if it is an
   * operator or relation (`!=`, `~~`),
   * or if the key that completed it leaves the subscript on its own (`:=` → \coloneq, `-->` → \longrightarrow, which
   * MathLive builds as other atom types). `...` → \ldots stays (x_{1,\ldots}). Nothing moves if the result is the
   * subscript's only content. This runs before the next key, and the late input event commits the final value.
   */
  const onKeyDownAfter = (e: KeyboardEvent) => {
    if (convertCheck !== e) return;
    convertCheck = null;
    if (!e.defaultPrevented) return; // Nothing converted: the key is typed inside as it is (a shortcut still being typed)
    try {
      const atom = atomBeforeCaret(mf);
      const base = subscriptBase(atom);
      if (!atom || !base || limitKind(base)) return;
      const operator = atom.type === 'mbin' || atom.type === 'mrel';
      if (!operator && !LEAVING_KEYS.has(e.key) && e.key !== '+' && e.key !== '-') return;
      if (!atom.leftSibling || atom.leftSibling.type === 'first') return;
      moveLastAtomOut(mf, atom);
    } catch {
      // If the internal structure is not as expected, leave it as is
    }
  };

  const forgetWaiting = () => {
    waiting = null;
  };

  mf.addEventListener('keydown', onKeyDown, { capture: true });
  mf.addEventListener('keydown', onKeyDownAfter);
  mf.addEventListener('pointerdown', forgetWaiting, { capture: true });
  mf.addEventListener('blur', forgetWaiting);
  return () => {
    mf.removeEventListener('keydown', onKeyDown, { capture: true });
    mf.removeEventListener('keydown', onKeyDownAfter);
    mf.removeEventListener('pointerdown', forgetWaiting, { capture: true });
    mf.removeEventListener('blur', forgetWaiting);
  };
}
