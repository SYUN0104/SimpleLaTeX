import type { MathfieldElement } from 'mathlive';

/**
 * Rewrites inline shortcuts that MathLive cannot reach because a shorter one with a placeholder fires first (docs/spec.md §5 B
 * `liminf` `limsup`, §5 E `braket`). `lim` converts at its third letter into \lim_{□→□} and the caret goes into the first box;
 * `inf` / `sup` then convert there (\lim_{\inf→□}). Likewise `bra` converts into ⟨□| and `ket` converts inside its box (⟨|□⟩|).
 * So right after `inf` / `sup` / `ket` has converted in such a fresh template, the template is replaced with what the longer
 * shortcut gives: \liminf_{□} / \limsup_{□} (MathLive's own values) and ⟨□|□⟩, caret in the first box.
 * Only a fresh template is rewritten: \lim whose first box holds exactly the just-converted \inf / \sup and whose second box is
 * still an empty placeholder; a bra whose box held nothing but the just-converted ket with its empty placeholder.
 * `lim n → inf` (second box) and `bra x ket` stay as typed. MathLive's own matching of the typed letters is not changed.
 *
 * Timing: MathLive converts an inline shortcut synchronously inside its keydown handling (a capture listener on the
 * keyboard-sink in its shadow DOM, which does not stop propagation), and fires `input` only later (setTimeout). The host's
 * bubble keydown listener runs right after that handling. So the rewrite is done before the next key (typed 30 ms later,
 * possibly before the late `input`) arrives, and the NodeView's commit on `input` reads the rewritten value.
 *
 * The template structure is not in the public API, so this reads MathLive internals (_mathfield.model; assumes the pinned
 * 0.111.4). If the structure is not as expected, it does nothing (MathLive's own result stays).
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
};

function modelOf(mf: MathfieldElement): ModelLike | null {
  const model = (mf as unknown as { _mathfield?: { model?: ModelLike } })._mathfield?.model;
  return model && typeof model.at === 'function' && typeof model.offsetOf === 'function' ? model : null;
}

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

export function attachShortcutRewrite(mf: MathfieldElement): () => void {
  const onKeyDownAfter = (e: KeyboardEvent) => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || mf.mode !== 'math') return;
    try {
      const model = modelOf(mf);
      if (model) rewriteTemplate(mf, model, e);
    } catch {
      // If the internal structure is not as expected, MathLive's own result stays
    }
  };
  mf.addEventListener('keydown', onKeyDownAfter);
  return () => mf.removeEventListener('keydown', onKeyDownAfter);
}
