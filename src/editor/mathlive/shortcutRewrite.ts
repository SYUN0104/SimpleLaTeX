import type { MathfieldElement } from 'mathlive';

/**
 * Inline shortcut fixes that act on MathLive's own matching (docs/spec.md §5).
 *
 * 1. Rewrites inline shortcuts that MathLive cannot reach because a shorter one with a placeholder fires first
 *    (§5 B `liminf` `limsup`, §5 E `braket`). `lim` converts at its third letter into \lim_{□→□} and the caret goes into the
 *    first box; `inf` / `sup` then convert there (\lim_{\inf→□}). Likewise `bra` converts into ⟨□| and `ket` converts inside
 *    its box (⟨|□⟩|). So right after `inf` / `sup` / `ket` has converted in such a fresh template, the template is replaced
 *    with what the longer shortcut gives: \liminf_{□} / \limsup_{□} (MathLive's own values) and ⟨□|□⟩, caret in the first box.
 *    Only a fresh template is rewritten: \lim whose first box holds exactly the just-converted \inf / \sup and whose second
 *    box is still an empty placeholder; a bra whose box held nothing but the just-converted ket with its empty placeholder.
 *    `lim n → inf` (second box) and `bra x ket` stay as typed.
 *
 * 2. Keeps a later shortcut from starting inside the letters of one that already converted. MathLive keeps the typed letters
 *    after a conversion so that a longer shortcut can extend it (sin → sinh, in → int), but it also tries every shorter tail:
 *    after `int` → ∫, the next `r` matched `tr` from the `t` of `int` and restored the state before that `t`, so `int r`
 *    became \in tr (∫ r dr typed as `intrdr` gave \in\operatorname{tr}dr). While MathLive matches a key, the letters of each
 *    conversion in its input history are merged into one entry, so a shortcut can start where a conversion started
 *    (extension) or after it, but not inside it. Right after the key, the per-letter entries are put back, because
 *    shortcutBackspace.ts steps back through them one letter at a time.
 *
 * Timing: MathLive converts an inline shortcut synchronously inside its keydown handling (a capture listener on the
 * keyboard-sink in its shadow DOM, which does not stop propagation), and fires `input` only later (setTimeout). The host's
 * capture keydown listener runs right before that handling and its bubble listener right after it. So the rewrite is done
 * before the next key (typed 30 ms later, possibly before the late `input`) arrives, and the NodeView's commit on `input`
 * reads the rewritten value.
 *
 * The template structure and the input history are not in the public API, so this reads MathLive internals (_mathfield;
 * assumes the pinned 0.111.4). If the structure is not as expected, it does nothing (MathLive's own behaviour stays).
 */
type AtomLike = {
  type?: string;
  command?: string;
  parent?: AtomLike;
  parentBranch?: unknown;
  leftSibling?: AtomLike;
  rightSibling?: AtomLike;
  isLastSibling?: boolean;
  leftDelim?: string;
  rightDelim?: string;
};
type ModelLike = {
  position: number;
  at(offset: number): AtomLike | undefined;
  offsetOf(atom: AtomLike): number;
  setState(state: unknown, options?: unknown): void;
};
/**
 * One entry of MathLive's inline-shortcut input history, pushed for each typed character: the model state before that
 * character, and every character typed so far (entry i has i + 1 of them; a fresh history starts empty).
 */
type BufferEntry = { state: unknown; keystrokes: string[] };
type MathfieldInternal = { model?: ModelLike; inlineShortcutBuffer?: BufferEntry[] };

function internalOf(mf: MathfieldElement): MathfieldInternal | null {
  const mfi = (mf as unknown as { _mathfield?: MathfieldInternal })._mathfield;
  const model = mfi?.model;
  return model && typeof model.at === 'function' && typeof model.offsetOf === 'function' ? mfi : null;
}

// ---------- 1. Rewrite of liminf, limsup and braket ----------

/** What to replace: the template atom and the LaTeX of the longer shortcut (#? = placeholder, the caret goes into the first) */
type Rewrite = { target: AtomLike; latex: string };

/** Whether the atom is the only content of its branch (right after the branch's 'first' marker, and last) */
const isOnlyChild = (atom: AtomLike): boolean => atom.leftSibling?.type === 'first' && atom.isLastSibling === true;

/** liminf / limsup: \lim_{\inf\to□} (caret right after \inf, typed last) → \liminf_{□} */
function limRewrite(model: ModelLike, key: string): Rewrite | null {
  const name = key === 'f' ? 'inf' : key === 'p' ? 'sup' : null;
  const fn = model.at(model.position); // The atom right before the caret
  if (!name || fn?.type !== 'operator' || fn.command !== `\\${name}`) return null;
  const lim = fn.parent;
  if (lim?.type !== 'operator' || lim.command !== '\\lim' || fn.parentBranch !== 'subscript') return null;
  // First box: exactly \inf / \sup. Second box: still the empty placeholder
  const to = fn.rightSibling;
  const second = to?.rightSibling;
  if (fn.leftSibling?.type !== 'first' || to?.command !== '\\to') return null;
  if (second?.type !== 'placeholder' || second.isLastSibling !== true) return null;
  return { target: lim, latex: `\\lim${name}_{#?}` };
}

/** braket: ⟨|□⟩| (the new ket's placeholder selected) → ⟨□|□⟩ */
function braRewrite(model: ModelLike, key: string): Rewrite | null {
  if (key !== 't') return null;
  const placeholder = model.at(model.position); // The selected placeholder of the ket just inserted
  if (placeholder?.type !== 'placeholder' || !isOnlyChild(placeholder)) return null;
  const ket = placeholder.parent;
  if (ket?.type !== 'leftright' || ket.leftDelim !== '|' || ket.rightDelim !== '\\rangle') return null;
  if (placeholder.parentBranch !== 'body' || ket.parentBranch !== 'body' || !isOnlyChild(ket)) return null;
  const bra = ket.parent;
  if (bra?.type !== 'leftright' || bra.leftDelim !== '\\langle' || bra.rightDelim !== '|') return null;
  return { target: bra, latex: '\\left\\langle#?\\middle|#?\\right\\rangle' };
}

/** Right after `inf` / `sup` / `ket` converted (a plain letter that MathLive consumed itself), replaces a fresh template */
function rewriteTemplate(mf: MathfieldElement, model: ModelLike, e: KeyboardEvent): void {
  // For a letter key, defaultPrevented means an inline shortcut converted (an ordinary character is left to the browser
  // and arrives through the keyboard-sink's input)
  if (!e.defaultPrevented || (e.key !== 'f' && e.key !== 'p' && e.key !== 't')) return;
  const rewrite = limRewrite(model, e.key) ?? braRewrite(model, e.key);
  if (!rewrite) return;
  const { target } = rewrite;
  const start = target.leftSibling ? model.offsetOf(target.leftSibling) : -1;
  const end = model.offsetOf(target);
  if (start < 0 || end <= start) return;
  // Select the whole template and insert the longer shortcut over it. insert() also clears the inline-shortcut input
  // history, so later keys cannot match across the rewrite (lim inf + ty would otherwise restore \lim_{\infty→□}).
  // It fires its own input event, and the caret ends up in the first placeholder.
  mf.selection = { ranges: [[start, end]], direction: 'forward' };
  mf.insert(rewrite.latex, { insertionMode: 'replaceSelection', selectionMode: 'placeholder', format: 'latex', mode: 'math' });
}

// ---------- 2. No shortcut starting inside the letters of an earlier conversion ----------

/** A conversion in the input history: the entries of its first and of its last character */
type Span = { first: BufferEntry; last: BufferEntry };

/** Index ranges [first, last] of the spans still in the history, with nested or overlapping ones joined (sin inside sinh) */
function spanRanges(buffer: BufferEntry[], spans: Span[]): Array<[number, number]> {
  const ranges = spans
    .map(({ first, last }): [number, number] => [buffer.indexOf(first), buffer.indexOf(last)])
    .filter(([s, e]) => s >= 0 && e > s)
    .sort((a, b) => a[0] - b[0]);
  const joined: Array<[number, number]> = [];
  for (const [s, e] of ranges) {
    const prev = joined[joined.length - 1];
    if (prev && s <= prev[1]) prev[1] = Math.max(prev[1], e);
    else joined.push([s, e]);
  }
  return joined;
}

/**
 * The history with the characters of each range merged into one entry (the state before its first character).
 * MathLive builds the candidates as tails of the last entry's character list and restores the state of the entry where a
 * tail begins (entry i for a tail that drops i characters), so a merged range can only be matched from its start.
 */
function mergeRanges(buffer: BufferEntry[], ranges: Array<[number, number]>): { entries: BufferEntry[]; keys: string[] } {
  const keys = buffer[buffer.length - 1]!.keystrokes;
  const entries: BufferEntry[] = [];
  const merged: string[] = [];
  let i = 0;
  const take = (to: number) => {
    for (; i < to; i++) {
      entries.push(buffer[i]!);
      merged.push(keys[i]!);
    }
  };
  for (const [s, e] of ranges) {
    take(s);
    merged.push(keys.slice(s, e + 1).join(''));
    entries.push({ ...buffer[s]!, keystrokes: merged.slice() });
    i = e + 1;
  }
  take(buffer.length);
  return { entries, keys: merged };
}

export function attachShortcutRewrite(mf: MathfieldElement): () => void {
  /** Conversions in the current input history (dropped once their entries leave it: Backspace, caret moves, flushes) */
  let spans: Span[] = [];
  /** While MathLive handles a key with the history merged: what to put back afterwards */
  let merged: { buffer: BufferEntry[]; original: BufferEntry[]; entries: BufferEntry[]; last: BufferEntry; lastKeys: string[] } | null =
    null;
  /** The history state MathLive restored while handling the current key (only when it converts) */
  let restored: unknown;
  let spied: ModelLike | null = null;

  /**
   * To convert, MathLive restores the history entry where the matched characters begin (model.setState(entry.state)) and
   * inserts the shortcut there. While it handles a key, setState on the model instance is wrapped to record that state
   * object, which tells exactly where the conversion began (MathLive's own choice, context rules included).
   */
  const spy = (model: ModelLike) => {
    restored = undefined;
    if (spied === model) return; // Still wrapped (the bubble listener of the previous key did not run)
    if (Object.hasOwn(model, 'setState')) return; // Not the plain prototype method: leave it alone
    const setState = model.setState;
    model.setState = function (this: ModelLike, state: unknown, options?: unknown) {
      restored = state;
      return setState.call(this, state, options);
    };
    spied = model;
  };
  const unspy = () => {
    if (spied) delete (spied as Partial<ModelLike>).setState; // The prototype method shows through again
    spied = null;
  };

  /** Puts the per-letter entries back after MathLive handled the key, keeping the entry it pushed (same object) */
  const unmerge = (mfi: MathfieldInternal) => {
    const m = merged;
    merged = null;
    if (!m) return;
    m.last.keystrokes = m.lastKeys;
    const { buffer, entries } = m;
    // Left alone if MathLive emptied the history (flush) or it is not the array that was merged
    if (mfi.inlineShortcutBuffer !== buffer || buffer.length < entries.length) return;
    if (!entries.every((entry, i) => buffer[i] === entry)) return;
    const added = buffer.slice(entries.length);
    if (added.length > 1) return; // Unexpected: leave it
    const entry = added[0];
    if (entry) entry.keystrokes = [...m.lastKeys, entry.keystrokes[entry.keystrokes.length - 1]!];
    buffer.splice(0, buffer.length, ...m.original, ...added);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key.length !== 1 || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || mf.mode !== 'math') return;
    try {
      const mfi = internalOf(mf);
      if (!mfi?.model || typeof mfi.model.setState !== 'function') return;
      spy(mfi.model);
      const buffer = mfi.inlineShortcutBuffer;
      if (!Array.isArray(buffer) || buffer.length === 0) {
        spans = [];
        return;
      }
      spans = spans.filter(({ first, last }) => buffer.includes(first) && buffer.includes(last));
      const last = buffer[buffer.length - 1]!;
      const ranges = spanRanges(buffer, spans);
      if (ranges.length === 0 || last.keystrokes.length !== buffer.length) return;
      const { entries, keys } = mergeRanges(buffer, ranges);
      // MathLive takes the new character list from the last entry: the merged copy, or the original (restored afterwards)
      const lastKeys = last.keystrokes;
      entries[entries.length - 1]!.keystrokes = keys;
      merged = { buffer, original: buffer.slice(), entries, last, lastKeys };
      buffer.splice(0, buffer.length, ...entries);
    } catch {
      // If the internal structure differs, MathLive's matching stays as it is
    }
  };

  const onKeyDownAfter = (e: KeyboardEvent) => {
    const state = restored;
    restored = undefined;
    try {
      unspy();
      const mfi = internalOf(mf);
      if (!mfi?.model) return;
      unmerge(mfi);
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || mf.mode !== 'math') return;
      // A conversion: from the entry whose state MathLive restored to the entry it pushed for this key
      const buffer = mfi.inlineShortcutBuffer;
      if (state !== undefined && Array.isArray(buffer) && buffer.length > 1) {
        const first = buffer.find((entry) => entry.state === state);
        const last = buffer[buffer.length - 1]!;
        if (first && first !== last) spans.push({ first, last });
      }
      rewriteTemplate(mf, mfi.model, e);
    } catch {
      // If the internal structure is not as expected, MathLive's own result stays
    }
  };

  mf.addEventListener('keydown', onKeyDown, { capture: true });
  mf.addEventListener('keydown', onKeyDownAfter);
  return () => {
    unspy();
    mf.removeEventListener('keydown', onKeyDown, { capture: true });
    mf.removeEventListener('keydown', onKeyDownAfter);
  };
}
