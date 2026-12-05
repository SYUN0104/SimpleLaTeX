import type { Node as PMNode } from '@tiptap/pm/model';
import { closeHistory, redo, undo } from '@tiptap/pm/history';
import { NodeSelection, TextSelection, type Transaction } from '@tiptap/pm/state';
import type { EditorView, NodeView } from '@tiptap/pm/view';
import { MathfieldElement } from 'mathlive';
import { configureMathfield, focusMathfield, type MathDisplay } from '../mathlive/setup';
import { attachImeGuard } from '../mathlive/imeGuard';
import { attachStyledPlaceholderFix } from '../mathlive/styledPlaceholder';
import { attachAccentAutoExit } from '../mathlive/accentExit';
import { attachShortcutBackspace } from '../mathlive/shortcutBackspace';
import {
  addAlignedRow,
  atAlignedEdge,
  clampCaret,
  moveToAdjacentRow,
  removeEmptyRow,
  tidyField,
} from '../mathlive/align';
import { tidyAligned } from '../serialize/aligned';
import { setMode, showNotice } from '../status';
import { shortcutLetter } from '../keys';

const HANGUL_NOTICE = '영문으로 전환하세요';

const viewsByDom = new WeakMap<Node, MathNodeView>();
/** math-field element → NodeView (for finding the focused math) */
const viewsByField = new WeakMap<Element, MathNodeView>();
const EMPTY_STYLE_GROUP = /\\(?:mathbf|bm|boldsymbol|mathrm)\{\s*\}/g;
const isMath = (node: PMNode | null | undefined): boolean =>
  node?.type.name === 'mathInline' || node?.type.name === 'mathBlock';

let insertSeq = 0;
let rowEditSeq = 0;
/**
 * Tags the transaction that inserts empty math with an undo group mark. When that math's first commit (or its deletion while empty) carries
 * the same value, prosemirror-history groups them as one unit regardless of the time gap (its rule: same composition meta, same group).
 * So undo never returns to "a state with only the empty math".
 *
 * Assumption: no other transaction recorded in the undo history may come between the insert and the first commit (prosemirror-history 1.5
 * always merges into the previous group when composition matches). Recheck this if a feature is added that changes the document while empty math has focus.
 */
export function markMathInsert(tr: Transaction): string {
  const group = `math-insert-${++insertSeq}`;
  tr.setMeta('composition', group);
  return group;
}

/** Deletes a math node. If no block would be left in the document, replaces it with an empty paragraph. */
function deleteMath(tr: Transaction, pos: number, node: PMNode): void {
  if (node.isBlock && tr.doc.childCount === 1) {
    tr.replaceWith(pos, pos + node.nodeSize, tr.doc.type.schema.nodes.paragraph.create());
  } else {
    tr.delete(pos, pos + node.nodeSize);
  }
}

/**
 * Places the cursor at the text position next to where math was deleted (pos). Never creates a math node selection (NodeSelection)
 * (the next Backspace would delete the neighboring math whole). If there is no paragraph between blocks, creates an empty one (same rule as exit).
 */
function caretAt(tr: Transaction, pos: number, side: 'before' | 'after'): void {
  const $pos = tr.doc.resolve(pos);
  let target: number | null = pos;
  if (!$pos.parent.inlineContent) {
    const before = $pos.nodeBefore?.isTextblock ? pos - 1 : null;
    const after = $pos.nodeAfter?.isTextblock ? pos + 1 : null;
    target = side === 'before' ? (before ?? after) : (after ?? before);
  }
  if (target === null) {
    tr.insert(pos, tr.doc.type.schema.nodes.paragraph.create());
    target = pos + 1;
  }
  tr.setSelection(TextSelection.create(tr.doc, target));
}

/** If the selection is a math node selection, changes it to the text position before the node */
function avoidMathNodeSelection(tr: Transaction): void {
  const sel = tr.selection;
  if (sel instanceof NodeSelection && isMath(sel.node)) caretAt(tr, sel.from, 'before');
}

/**
 * After undo or redo, deletes empty math left in the document that is not being edited (not recorded in the undo history).
 * Attached via appendTransaction, prosemirror-history would not remap positions in the undo-side history, so it is dispatched separately.
 */
export function removeStrayEmptyMath(view: EditorView): void {
  const { state } = view;
  const active = document.activeElement;
  const stray: Array<[number, PMNode]> = [];
  state.doc.descendants((node, pos) => {
    if (!isMath(node)) return true;
    const editing = active !== null && (view.nodeDOM(pos)?.contains(active) ?? false);
    // Multi-line math with only empty cells left (`\begin{aligned}&\end{aligned}`) is empty math too
    if (tidyAligned(node.attrs.latex).trim() === '' && !editing) stray.push([pos, node]);
    return false;
  });
  if (stray.length === 0) return;
  const tr = state.tr.setMeta('addToHistory', false);
  for (const [pos, node] of stray.reverse()) deleteMath(tr, pos, node);
  avoidMathNodeSelection(tr);
  view.dispatch(tr);
}

/** NodeView of the math node at document position pos (null if none) */
export function mathViewAt(view: EditorView, pos: number): MathNodeView | null {
  const dom = view.nodeDOM(pos);
  return dom ? (viewsByDom.get(dom) ?? null) : null;
}

/**
 * If math has focus, commits the field value to the document at once (called before copying everything, since the input event arrives late).
 * If the field is empty, it does not commit (because of undo, commit never writes an empty value to the document) and returns the node's document position.
 * The caller treats that node as empty math when serializing. null if the field is not empty or no math has focus.
 */
export function commitFocusedMath(): number | null {
  return focusedView()?.commitOrEmptyPos() ?? null;
}

/** If the focused math is in the middle of typing a LaTeX command with `\`, completes what was typed (when the window closes) */
export function completeFocusedLatex(): void {
  focusedView()?.completeLatex();
}

/**
 * Re-enters math that focus had left for outside the editor (the shortcut panel search box). The caret returns to where it was (inside a cell for multi-line math).
 * false if the math was deleted from the document.
 */
export function refocusMath(el: Element): boolean {
  const view = el.isConnected ? viewsByField.get(el) : undefined;
  if (!view) return false;
  view.focus();
  return true;
}

/** NodeView of the focused math (undefined if none) */
function focusedView(): MathNodeView | undefined {
  const active = document.activeElement;
  return active ? viewsByField.get(active) : undefined;
}

/** Document position of the focused math (for the status bar line and column). null if none */
export function focusedMathPos(): number | null {
  return focusedView()?.pos() ?? null;
}

/**
 * Exits the focused math into the text after it (same handling as Esc: commit and clean up, delete empty math).
 * Called before switching notes. If no math has focus, does nothing and returns false.
 */
export function leaveFocusedMath(): boolean {
  const nv = focusedView();
  if (!nv) return false;
  nv.leaveForSwitch();
  return true;
}

/** Undo and redo from the menu: while editing math, the same path as Ctrl+Z/Y inside math. false if no math has focus */
export function focusedMathHistory(kind: 'undo' | 'redo'): boolean {
  const nv = focusedView();
  if (!nv) return false;
  nv.history(kind);
  return true;
}

/** true while a note is being swapped in (meanwhile a NodeView is not reused for another node via update()) */
let replacingDoc = false;

/**
 * Calls fn while the document is swapped for another note's. Meanwhile the previous note's math NodeViews are not reused for other nodes
 * of the other note via update() but are created anew (so instance state such as insertGroup and rowEditGroup, and late-running empty-math
 * deletion, do not carry over to the other note). Nodes with identical content (node.eq) are reused by PM as is, without update().
 */
export function whileReplacingDoc(fn: () => void): void {
  replacingDoc = true;
  try {
    fn();
  } finally {
    replacingDoc = false;
  }
}

/** NodeView shared by inline math and block math. Wraps a <math-field> and handles focus, arrow keys and deletion. */
export class MathNodeView implements NodeView {
  readonly dom: HTMLElement;
  private readonly mf: MathfieldElement;
  private node: PMNode;
  private destroyed = false;
  /** For math just inserted empty, the value from markMathInsert. Groups the first commit or deletion-while-empty with the insert as one undo unit */
  insertGroup: string | null = null;
  private readonly detachImeGuard: () => void;
  private readonly styleFix: { detach: () => void; reset: () => void };
  private readonly detachAccentExit: () => void;
  private readonly shortcutBackspace: { detach: () => void; reset: () => void };
  /**
   * If the last commit was a line add or delete, the name of its undo group (composition meta). The next input commit starts a new unit,
   * and the cleanup (tidy) commit on exit joins this group (after Enter → Esc, one Ctrl+Z goes back to before the Enter).
   */
  private rowEditGroup: string | null = null;
  /** The document right after a line edit was committed (decides whether the cleanup on exit may join the same unit) */
  private rowEditDoc: PMNode | null = null;

  constructor(
    node: PMNode,
    private readonly view: EditorView,
    private readonly getPos: () => number | undefined,
    private readonly display: MathDisplay,
  ) {
    this.node = node;
    this.dom = document.createElement(display === 'block' ? 'div' : 'span');
    this.dom.className = display === 'block' ? 'math-block' : 'math-inline';
    this.dom.contentEditable = 'false';

    const mf = new MathfieldElement();
    this.mf = mf;
    mf.value = node.attrs.latex;
    void configureMathfield(mf, display);
    this.dom.appendChild(mf);
    viewsByDom.set(this.dom, this);
    viewsByField.set(mf, this);

    // When detached from the DOM and reattached, MathLive creates a new internal field → options and value are set again
    mf.addEventListener('unmount', () => {
      mf.addEventListener('mount', () => this.remount(), { once: true });
    });
    // The style fix must run before the document commit
    this.styleFix = attachStyledPlaceholderFix(mf);
    this.detachAccentExit = attachAccentAutoExit(mf);
    this.shortcutBackspace = attachShortcutBackspace(mf);
    mf.addEventListener('input', () => this.commit());
    mf.addEventListener('move-out', (e) => {
      const dir = e.detail.direction;
      e.preventDefault();
      this.exit(dir === 'forward' || dir === 'downward' ? 'after' : 'before');
    });
    // If the caret reaches outside the multi-line array (very start or end), moves it into a cell (after command handling, so as not to interrupt it)
    mf.addEventListener('selection-change', () => {
      if (this.display === 'block') queueMicrotask(() => !this.destroyed && clampCaret(mf));
    });
    mf.addEventListener('focus', () => setMode('math'));
    mf.addEventListener('blur', () => this.onBlur());
    mf.addEventListener('keydown', (e) => this.onKeyDown(e), { capture: true });
    this.detachImeGuard = attachImeGuard(mf, () => showNotice(HANGUL_NOTICE));
  }

  /** Sets the field to the document's value (without an input event). Also clears the style fix's memory and the inline-shortcut input history. */
  private setFieldValue(latex: string): void {
    this.forgetFieldInput();
    this.mf.setValue(latex, { silenceNotifications: true });
    if (this.display === 'block') clampCaret(this.mf);
  }

  /** Clears the style fix's memory and the inline-shortcut input history when the field value is changed programmatically */
  private forgetFieldInput(): void {
    this.styleFix.reset();
    this.shortcutBackspace.reset();
  }

  /**
   * Commits a line add or delete (align.ts changes the field value) as one undo unit.
   * The value before the change must be committed before calling (so it does not get mixed into this unit).
   */
  private commitRowEdit(): void {
    this.forgetFieldInput();
    this.commit('row-edit');
  }

  /** Cleans up multi-line math on exit (realign, delete empty lines, drop aligned if one line is left). Commits pending input first */
  private tidyRows(): void {
    if (this.display !== 'block') return;
    this.commit();
    if (tidyField(this.mf)) {
      this.forgetFieldInput();
      this.commit('tidy');
    }
    // Ends the group on exit (even if there was nothing to clean up, so the next edit does not join the old line-edit unit)
    this.rowEditGroup = null;
  }

  /** Moves focus into the math and places the caret at the start/end (without where, where it was before; inside a cell for multi-line math) */
  focus(where?: 'start' | 'end'): void {
    focusMathfield(this.mf, where);
    if (this.display === 'block') clampCaret(this.mf);
    setMode('math');
  }

  private remount(): void {
    if (this.destroyed) return;
    void configureMathfield(this.mf, this.display);
    if (this.mf.value !== this.node.attrs.latex) {
      this.setFieldValue(this.node.attrs.latex);
    }
  }

  /**
   * Math holding only placeholder boxes (\placeholder) also counts as empty (for example after typing only `bf` and leaving).
   * Removing the placeholders leaves font groups such as `\bm{}` (measured in 0.111.4), so those are removed too. Visible structures such as `\frac{}{}` stay.
   */
  private isEmpty(): boolean {
    // While a LaTeX command is being typed with `\` (latex mode), those characters are not in the value yet, so it looks empty
    if (this.mf.mode === 'latex') return false;
    // Multi-line math with only empty cells left (`\begin{aligned}&\end{aligned}`) is empty too
    return tidyAligned(this.mf.getValue('latex-without-placeholders')).replace(EMPTY_STYLE_GROUP, '').trim() === '';
  }

  /** Document position (null if deleted) */
  pos(): number | null {
    return this.destroyed ? null : (this.getPos() ?? null);
  }

  /** If the field is empty, returns the document position; otherwise commits the value and returns null */
  commitOrEmptyPos(): number | null {
    if (this.destroyed) return null;
    if (this.isEmpty()) return this.getPos() ?? null;
    this.commit();
    return null;
  }

  /** For math not yet committed since insertion, groups the transaction into the same undo unit as the insert */
  private groupWithInsert(tr: Transaction): Transaction {
    if (this.insertGroup && this.node.attrs.latex === '') tr.setMeta('composition', this.insertGroup);
    return tr;
  }

  private onKeyDown(e: KeyboardEvent): void {
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const handled = () => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    // Undo uses only the document's single history, even during Hangul composition. The keyboard shortcut letter comes from shortcutLetter (Korean input mode included)
    const letter = mod ? shortcutLetter(e) : '';
    const undoKey = letter;
    if (mod && !e.altKey && (undoKey === 'z' || undoKey === 'y')) {
      handled(); // Uses only the document's single undo history instead of MathLive's own undo
      this.history(undoKey === 'y' || e.shiftKey ? 'redo' : 'undo');
      return;
    }
    if (e.isComposing) return;
    // While a LaTeX command is being typed with `\`, Esc, Enter and Backspace are left to MathLive
    // (Enter/Esc complete the command, Backspace deletes typed characters; fixes the whole math being deleted because the value looked empty)
    if (this.mf.mode === 'latex' && !mod) return;
    if (key === 'Escape' || (mod && !e.shiftKey && !e.altKey && letter === 'm')) {
      handled();
      this.exit('after');
    } else if (mod && e.shiftKey && letter === 'm') {
      handled(); // Does nothing inside math
    } else if (key === 'Backspace' && !mod && !e.altKey && this.display === 'block' && this.removeRow()) {
      handled(); // Delete an empty line (docs/spec.md §3.3)
    } else if (key === 'Backspace' && !mod && tidyAligned(this.mf.getValue('latex-without-placeholders')).trim() === '') {
      // (latex mode was already handed to MathLive above)
      // Truly empty fields only. If an empty box remains, like the \mathbf{□} of `bf`, MathLive deletes the box first
      // Multi-line math with only empty cells left (`\begin{aligned}&\end{aligned}`) also counts as an empty field
      handled();
      this.remove('before');
    } else if (key === 'Enter' && !mod && !e.altKey) {
      handled();
      if (this.display === 'inline') {
        this.exit('after');
      } else {
        // Add a line (docs/spec.md §3.3). Does nothing if the math is empty
        this.commit();
        if (addAlignedRow(this.mf)) this.commitRowEdit();
      }
    } else if (key === 'Enter') {
      // Ctrl/Alt/Cmd+Enter: MathLive's default is addRowAfter, which creates a line holding □ (\displaylines for inline). Blocked
      handled();
    } else if (this.display === 'block' && !mod && !e.altKey && !e.shiftKey && this.onAlignedArrow(key)) {
      handled();
    }
  }

  /** Arrow keys inside multi-line math: ←/→ at the array edge exits the math, ↑/↓ at the very start of a cell moves to the adjacent line. True if handled */
  private onAlignedArrow(key: string): boolean {
    if (key === 'ArrowRight' || key === 'ArrowLeft') {
      const forward = key === 'ArrowRight';
      if (!atAlignedEdge(this.mf, forward ? 'forward' : 'backward')) return false;
      this.exit(forward ? 'after' : 'before');
      return true;
    }
    if (key === 'ArrowUp' || key === 'ArrowDown') return moveToAdjacentRow(this.mf, key === 'ArrowUp' ? 'up' : 'down');
    return false;
  }

  /** Deletes the empty line holding the caret (when there are two or more lines). True if deleted */
  private removeRow(): boolean {
    this.commit();
    if (!removeEmptyRow(this.mf)) return false;
    this.commitRowEdit();
    return true;
  }

  private onBlur(): void {
    setMode('text');
    // If focus was lost to a window switch (activeElement unchanged), no cleanup, so typing can continue on return
    if (document.activeElement !== this.mf) {
      this.completeLatex();
      this.tidyRows();
    }
    this.commit();
    // Empty math left by clicking elsewhere is deleted. Left alone if focus came back (window switches included) or it is already deleted.
    setTimeout(() => {
      if (this.destroyed || document.activeElement === this.mf || !this.isEmpty()) return;
      this.remove(null);
    }, 0);
  }

  /**
   * MathLive value → the node's latex attribute.
   * MathLive sends the input event late via setTimeout (later still when keystrokes pile up), so this is also called on exit and on focus loss.
   * An empty value (including one with only placeholders) is not committed. Empty math is deleted on exit, so the last content must remain
   * in the document and the undo history; then undoing the deletion brings back that content instead of empty math.
   */
  commit(kind: 'input' | 'row-edit' | 'tidy' = 'input'): void {
    if (this.destroyed || this.isEmpty()) return;
    const pos = this.getPos();
    if (pos === undefined) return;
    const latex = this.mf.value;
    if (latex === this.node.attrs.latex) return;
    const tr = this.view.state.tr.setNodeMarkup(pos, undefined, { ...this.node.attrs, latex });
    if (kind === 'row-edit') {
      // A line add or delete is an undo unit separate from the input before and after it
      closeHistory(tr);
      this.rowEditGroup = `row-edit-${++rowEditSeq}`;
      tr.setMeta('composition', this.rowEditGroup);
    } else if (this.rowEditGroup) {
      // The commit right after a line add or delete: the cleanup on exit joins that unit (regardless of the time gap), input starts a new unit.
      // If the document changed for another reason in between, no merge (prosemirror-history always merges into the previous group when composition matches)
      if (kind === 'tidy' && this.view.state.doc === this.rowEditDoc) tr.setMeta('composition', this.rowEditGroup);
      else closeHistory(tr);
      this.rowEditGroup = null;
    }
    this.view.dispatch(this.groupWithInsert(tr));
    if (kind === 'row-edit') this.rowEditDoc = this.view.state.doc;
  }

  /**
   * Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z inside math → the document's undo history. Commits any pending value first.
   * update() puts the changed value into the field. If the node remains, focus stays in the field; if it is gone, focus exits to the text.
   */
  history(kind: 'undo' | 'redo'): void {
    const pos = this.getPos();
    if (pos === undefined) return;
    if (kind === 'undo' && this.isEmpty() && this.node.attrs.latex !== '') {
      // Reverts the last edit not committed to the document (deleting all content)
      this.setFieldValue(this.node.attrs.latex);
      this.mf.executeCommand('moveToMathfieldEnd');
      return;
    }
    this.commit();
    this.rowEditGroup = null;
    let mapped: { pos: number; deleted: boolean } | null = null;
    (kind === 'undo' ? undo : redo)(this.view.state, (tr) => {
      mapped = tr.mapping.mapResult(pos);
      this.view.dispatch(tr);
    });
    if (!this.destroyed) return;
    // If the parent paragraph changed and the node was recreated, moves to the new NodeView; if the node is gone, exits to the text
    const m = mapped as { pos: number; deleted: boolean } | null;
    const next = m && !m.deleted ? mathViewAt(this.view, m.pos) : null;
    if (next) {
      next.focus('end');
    } else {
      this.view.focus();
      setMode('text');
    }
  }

  /** Moves the text cursor outside the math (before/after). Deletes the math if empty. */
  exit(side: 'before' | 'after'): void {
    const pos = this.getPos();
    if (pos === undefined) return;
    // Every exit path (Ctrl+M, move-out, etc.) completes latex mode input first (if committed later on blur, it would mix into another undo unit)
    this.completeLatex();
    this.tidyRows();
    if (this.isEmpty()) {
      this.remove(side);
      return;
    }
    this.commit(); // The node size is unchanged, so pos stays valid
    const { state } = this.view;
    const tr = state.tr;
    let target: number;
    if (this.display === 'inline') {
      target = side === 'after' ? pos + this.node.nodeSize : pos;
    } else if (side === 'after') {
      const after = pos + this.node.nodeSize;
      if (!state.doc.resolve(after).nodeAfter?.isTextblock) tr.insert(after, state.schema.nodes.paragraph.create());
      target = after + 1;
    } else if (state.doc.resolve(pos).nodeBefore?.isTextblock) {
      target = pos - 1;
    } else {
      tr.insert(pos, state.schema.nodes.paragraph.create());
      target = pos + 1;
    }
    tr.setSelection(TextSelection.create(tr.doc, target)).scrollIntoView();
    this.leaveTo(tr);
  }

  /**
   * While a LaTeX command is being typed with `\` (latex mode), completes the typed characters as they are ('accept' of MathLive's `complete` command:
   * the same as Esc inside math, without taking a suggestion). Leaving the math without completing makes the value look empty, so the typed
   * characters vanish and a math node with empty latex remains. Called on exit (exit: paths other than Esc, note switches), on real focus loss, and when the window closes.
   */
  completeLatex(): void {
    // (An e2e test verified that calling this during focus loss does not scroll the editor area to the math)
    if (this.mf.mode === 'latex') this.mf.executeCommand(['complete', 'accept']);
  }

  /** Exits before a note switch or close (exit completes latex mode first). If the node latex is still empty after exiting, deletes the node */
  leaveForSwitch(): void {
    this.exit('after');
    if (!this.destroyed && this.node.attrs.latex === '') this.remove(null);
  }

  /** Deletes the math node. With side, moves the cursor to the text on that side and focuses the editor. */
  remove(side: 'before' | 'after' | null): void {
    const pos = this.getPos();
    if (pos === undefined || this.destroyed) return;
    const tr = this.groupWithInsert(this.view.state.tr);
    deleteMath(tr, pos, this.node);
    if (side === null) {
      // Left by clicking elsewhere: the selection follows as is, but must not turn into a node selection of the neighboring math
      avoidMathNodeSelection(tr);
      this.view.dispatch(tr);
      return;
    }
    caretAt(tr, pos, side);
    this.leaveTo(tr.scrollIntoView());
  }

  private leaveTo(tr: Transaction): void {
    this.view.dispatch(tr);
    this.view.focus();
    setMode('text');
  }

  update(node: PMNode): boolean {
    if (node.type !== this.node.type || replacingDoc) return false;
    const prev = this.node.attrs.latex;
    this.node = node;
    // Puts the value into the field only when the document's latex changed (undo, etc.). During input the values match, so it is not touched (the caret stays),
    // and while commits are deferred because the field was emptied, another transaction does not restore the old content.
    if (node.attrs.latex !== prev && this.mf.value !== node.attrs.latex) {
      this.setFieldValue(node.attrs.latex);
    }
    return true;
  }

  // A node selection is only shown. Moving focus here would silently fight with the editor's focus.
  selectNode(): void {
    this.dom.classList.add('ProseMirror-selectednode');
  }

  deselectNode(): void {
    this.dom.classList.remove('ProseMirror-selectednode');
  }

  stopEvent(): boolean {
    return true;
  }

  ignoreMutation(): boolean {
    return true;
  }

  destroy(): void {
    this.destroyed = true;
    viewsByField.delete(this.mf);
    this.detachImeGuard();
    this.styleFix.detach();
    this.detachAccentExit();
    this.shortcutBackspace.detach();
    if (this.dom.contains(document.activeElement)) setMode('text');
  }
}
