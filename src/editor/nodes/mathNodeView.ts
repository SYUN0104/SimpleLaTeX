import type { Node as PMNode } from '@tiptap/pm/model';
import { closeHistory, redo, redoDepth, undo, undoDepth } from '@tiptap/pm/history';
import { NodeSelection, TextSelection, type EditorState, type Plugin, type Transaction } from '@tiptap/pm/state';
import type { Step } from '@tiptap/pm/transform';
import type { EditorView, NodeView } from '@tiptap/pm/view';
import { MathfieldElement } from 'mathlive';
import { configureMathfield, focusMathfield, type MathDisplay } from '../mathlive/setup';
import { attachImeGuard } from '../mathlive/imeGuard';
import { attachStyledPlaceholderFix } from '../mathlive/styledPlaceholder';
import { attachAccentAutoExit } from '../mathlive/accentExit';
import { attachShortcutBackspace } from '../mathlive/shortcutBackspace';
import { attachShortcutRewrite } from '../mathlive/shortcutRewrite';
import { attachSubscriptExit } from '../mathlive/subscriptExit';
import {
  addAlignedRow,
  atAlignedEdge,
  backspaceAtCellStart,
  besideLine,
  caretToLineAt,
  clampCaret,
  moveToAdjacentRow,
  moveToLineEdge,
  moveToOppositeScript,
  removeEmptyRow,
  tidyField,
} from '../mathlive/align';
import { buildAligned, parseAligned, tidyAligned } from '../serialize/aligned';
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

/** The undo history (prosemirror-history plugin state) at some moment, to be put back by restoreHistory */
interface HistorySnapshot {
  readonly plugin: Plugin;
  readonly value: unknown;
}

/**
 * Takes a snapshot of the undo history. prosemirror-history has no public API to drop an event, so an edit that turns out to change nothing
 * (D-06, D-07) puts back the history from before it instead. Assumption (prosemirror-history 1.5.2, not public API): the history plugin's
 * state has `done` / `undone` branches whose `eventCount` is what undoDepth / redoDepth return; that is how the plugin is found.
 * null if it cannot be found (the caller then keeps the old behaviour: the no-op stays in the history as one invisible undo step).
 */
function historySnapshot(state: EditorState): HistorySnapshot | null {
  try {
    const done = undoDepth(state);
    const undone = redoDepth(state);
    for (const plugin of state.plugins) {
      const value = plugin.getState(state) as { done?: { eventCount?: unknown }; undone?: { eventCount?: unknown } } | undefined;
      if (value?.done?.eventCount === done && value?.undone?.eventCount === undone) return { plugin, value };
    }
  } catch {
    // Unexpected structure: no snapshot
  }
  return null;
}

/**
 * Makes the transaction put the undo history back to the snapshot. Only valid when the transaction's document equals the document the
 * snapshot was taken on (the history's steps refer to its positions; a math node's latex may differ by MathLive's whitespace, see sameRows).
 * Assumption (prosemirror-history 1.5.2, not public API): a transaction carrying the plugin's meta `{ redo, historyState }` makes the plugin
 * adopt `historyState` as is (`applyTransaction`: `if (historyTr) return historyTr.historyState`; undo and redo use the same path).
 * The e2e tests for D-06/D-07 fail if this stops working.
 */
function restoreHistory(tr: Transaction, snapshot: HistorySnapshot): Transaction {
  return tr.setMeta(snapshot.plugin, { redo: false, historyState: snapshot.value });
}

/**
 * Same math value up to the whitespace MathLive's serialization puts around aligned cells (`a & =b` and `a&=b`; the equivalence tidyField
 * uses to decide that there is nothing to clean up)
 */
function sameRows(a: string, b: string): boolean {
  if (a === b) return true;
  const rowsA = parseAligned(a);
  const rowsB = parseAligned(b);
  return rowsA !== null && rowsB !== null && buildAligned(rowsA) === buildAligned(rowsB);
}

/**
 * Gives the focus to the editor's text from the app's own code (leaving math, a note switch, the shortcut search box or a dialog handing
 * the focus back, undo from the menu). Every such call goes through here.
 * prosemirror-view treats a DOM selection change to the very start of the document within 200 ms of a `focus` event on the editor as the
 * browser resetting the selection after focus, and puts the state's selection back (DOMObserver.flush, prosemirror-view 1.44:
 * `view.input.lastFocus > Date.now() - 200`). After the app's own view.focus() the selection is already the one in the state (view.focus()
 * writes it to the DOM), so that rule would only swallow Home / Ctrl+Home pressed right away (F-07). The focus time is therefore cleared when
 * this call moved the focus. If the editor already had the focus, no `focus` event ran and the time is left alone.
 * Assumption (not public API): `view.input.lastFocus` is that focus time (a number). If it is missing, nothing is changed. The F-07 e2e tests
 * and the shell-focus "Home right after the focus returns to the editor" tests fail if this stops working.
 */
export function focusEditorView(view: EditorView): void {
  const hadFocus = view.hasFocus();
  view.focus();
  if (hadFocus) return;
  const input = (view as unknown as { input?: { lastFocus?: unknown } }).input;
  if (input && typeof input.lastFocus === 'number') input.lastFocus = 0;
}

/**
 * A math insert that can still be taken back without a trace (D-06, D-07). While the inserted math is empty and the document has not changed
 * since the insert, leaving it (Esc, Backspace, a click elsewhere, the focus moving into another formula, a note switch) restores the document
 * from before the insert (a block insert that split a paragraph joins it again) and the undo history from before it, so the next Ctrl+Z undoes
 * the previous real edit. (Exception in MathNodeView.remove: a split paragraph is not joined while another formula has the focus.)
 */
export interface MathInsert {
  /** Undo group (composition meta) of the insert; the first commit joins it (see markMathInsert) */
  readonly group: string;
  /** The document right after the insert */
  readonly doc: PMNode;
  /** Steps that take `doc` back to the document from before the insert */
  readonly inverse: readonly Step[];
  /** Text position of the caret in the document from before the insert (the caret goes back there) */
  readonly caret: number;
  /** Undo history from before the insert (null if it cannot be read: then the take-back is not used) */
  readonly history: HistorySnapshot | null;
  /** Whether the insert split a paragraph (block math in the middle of one): taking it back joins the halves again */
  readonly splitParagraph: boolean;
}

/**
 * Tags the transaction that inserts empty math with an undo group mark, and records what is needed to take the insert back (MathInsert).
 * Call it after the last step of tr and before dispatching it. caret: the text position the insert was made at, in the document before tr.
 * splitParagraph: whether tr split a paragraph to make room for the math.
 *
 * When that math's first commit (or its deletion while empty, if the insert cannot be taken back) carries the same composition value,
 * prosemirror-history groups them as one unit regardless of the time gap (its rule: same composition meta, same group).
 * So undo never returns to "a state with only the empty math".
 *
 * Assumption: no other transaction recorded in the undo history may come between the insert and the first commit (prosemirror-history 1.5
 * always merges into the previous group when composition matches). Recheck this if a feature is added that changes the document while empty math has focus.
 */
export function markMathInsert(view: EditorView, tr: Transaction, caret: number, splitParagraph = false): MathInsert {
  const group = `math-insert-${++insertSeq}`;
  tr.setMeta('composition', group);
  return {
    group,
    doc: tr.doc,
    inverse: tr.steps.map((step, i) => step.invert(tr.docs[i])).reverse(),
    caret,
    history: historySnapshot(view.state),
    splitParagraph,
  };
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

/** Where ↑ / ↓ out of inline math go (C-02): a text position, or block math entered at its start / end. Positions in the current document */
type VerticalTarget = { kind: 'text'; pos: number } | { kind: 'math'; pos: number; where: 'start' | 'end' };

/**
 * Screen x of the caret in a math field: the right edge of MathLive's caret element, or else the right edge of the atom before the caret
 * (public getElementInfo; a selection has no caret element), or else the field's left edge. The field is rendered first, so a change
 * from the current keystroke is on screen. Assumption (MathLive 0.111.4 internals): the caret is a `.ML__caret` element (`.ML__text-caret`
 * in text mode, `.ML__latex-caret` while a command is typed) in the field's shadow DOM, as MathLive's own getCaretPoint reads it.
 */
function mathCaretX(mf: MathfieldElement): number {
  try {
    mf.executeCommand('scrollIntoView');
    const caret = mf.shadowRoot?.querySelector('.ML__caret, .ML__text-caret, .ML__latex-caret');
    if (caret) return caret.getBoundingClientRect().right;
    const bounds = mf.getElementInfo(mf.position)?.bounds;
    if (bounds && bounds.width > 0) return bounds.right;
  } catch {
    // Unexpected structure: the field's edge
  }
  return mf.getBoundingClientRect().left;
}

/**
 * Vertical middle of the nearest visual line above / below the math in the same textblock (a wrapped paragraph), or null if the math
 * is on its first / last line. A box of the block's content (a text line fragment, another formula) counts as above / below by
 * ProseMirror's own test for "the caret is on the first / last line" (endOfTextblockVertical in prosemirror-view), with the math's box
 * in place of the caret's.
 */
function wrappedLineY(blockDom: HTMLElement, skip: Node, math: DOMRect, dir: 'up' | 'down'): number | null {
  let best: DOMRect | null = null;
  for (let child = blockDom.firstChild; child; child = child.nextSibling) {
    if (child === skip) continue;
    let boxes: DOMRectList;
    if (child instanceof Element) {
      boxes = child.getClientRects();
    } else if (child instanceof Text) {
      const range = document.createRange();
      range.selectNodeContents(child);
      boxes = range.getClientRects();
    } else {
      continue;
    }
    for (const box of boxes) {
      if (box.bottom <= box.top + 1) continue;
      const beyond =
        dir === 'up'
          ? math.top - box.top > (box.bottom - math.top) * 2
          : box.bottom - math.bottom > (math.bottom - box.top) * 2;
      if (beyond && (!best || (dir === 'up' ? box.bottom > best.bottom : box.top < best.top))) best = box;
    }
  }
  return best ? (best.top + best.bottom) / 2 : null;
}

/**
 * The text position in the textblock at blockPos nearest to the screen point (x, y), y being on one of its visual lines. ProseMirror's
 * posAtCoords does the hit test; if it gives nothing inside the block (the point scrolled out of sight, say), the block's positions are
 * compared by their caret rectangles. Inline math at the point is not entered: the position goes beside it, on the side nearer to x.
 */
function textPosNear(view: EditorView, blockPos: number, x: number, y: number): number {
  const { doc } = view.state;
  const from = blockPos + 1;
  const to = from + (doc.nodeAt(blockPos)?.content.size ?? 0);
  let pos = view.posAtCoords({ left: x, top: y })?.pos ?? -1;
  if (pos < from || pos > to) {
    let best = Infinity;
    for (let p = from; p <= to; p++) {
      const r = view.coordsAtPos(p);
      const off = (y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0) * 1e4 + Math.abs(r.left - x);
      if (off < best) {
        best = off;
        pos = p;
      }
    }
  }
  const $pos = doc.resolve(pos);
  const beside: Array<[PMNode | null, number]> = [
    [$pos.nodeBefore, pos - ($pos.nodeBefore?.nodeSize ?? 0)],
    [$pos.nodeAfter, pos],
  ];
  for (const [node, start] of beside) {
    if (node?.type.name !== 'mathInline') continue;
    const dom = view.nodeDOM(start);
    const field = dom instanceof Element ? (dom.querySelector('math-field') ?? dom) : null;
    if (!field) continue;
    const r = field.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
    return x < (r.left + r.right) / 2 ? start : start + node.nodeSize;
  }
  return pos;
}

/**
 * Where ↑ / ↓ go from inline math at mathPos whose caret is at screen x (C-02), as in Notepad: the visual line above / below at about x,
 * wrapped lines of the same paragraph included. Block math there is entered (↓ at its start, ↑ at its end). null when there is no line
 * above / below (the caller leaves the math before / after it, as before).
 */
function verticalTarget(view: EditorView, mathPos: number, mathDom: Node, mathBox: DOMRect, x: number, dir: 'up' | 'down'): VerticalTarget | null {
  const { doc } = view.state;
  const $math = doc.resolve(mathPos);
  if ($math.depth === 0 || !$math.parent.isTextblock) return null;
  const blockPos = $math.before();
  const blockDom = view.nodeDOM(blockPos);
  if (!(blockDom instanceof HTMLElement)) return null;
  const y = wrappedLineY(blockDom, mathDom, mathBox, dir);
  if (y !== null) return { kind: 'text', pos: textPosNear(view, blockPos, x, y) };
  const next = dir === 'up' ? doc.resolve(blockPos).nodeBefore : doc.resolve($math.after()).nodeAfter;
  if (!next) return null;
  const nextPos = dir === 'up' ? blockPos - next.nodeSize : $math.after();
  if (next.type.name === 'mathBlock') return { kind: 'math', pos: nextPos, where: dir === 'up' ? 'end' : 'start' };
  if (!next.isTextblock) return null;
  if (next.content.size === 0) return { kind: 'text', pos: nextPos + 1 };
  // The last visual line of the block above holds its end, the first one of the block below its start
  const edge =
    dir === 'up' ? view.coordsAtPos(nextPos + 1 + next.content.size, -1) : view.coordsAtPos(nextPos + 1, 1);
  return { kind: 'text', pos: textPosNear(view, nextPos, x, (edge.top + edge.bottom) / 2) };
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
 * of the other note via update() but are created anew (so instance state such as insert and rowEditGroup, and late-running empty-math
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
  /**
   * For math just inserted empty, the record from markMathInsert. Groups the first commit (or a deletion-while-empty that cannot take the
   * insert back) with the insert as one undo unit, and lets leaving it empty take the insert back (takeBackInsert)
   */
  insert: MathInsert | null = null;
  private readonly detachImeGuard: () => void;
  private readonly styleFix: { detach: () => void; reset: () => void };
  private readonly detachAccentExit: () => void;
  private readonly detachSubscriptExit: () => void;
  private readonly shortcutBackspace: { detach: () => void; reset: () => void };
  private readonly detachShortcutRewrite: () => void;
  /**
   * If the last commit was a line add or delete, the name of its undo group (composition meta). The next input commit starts a new unit,
   * and the cleanup (tidy) commit on exit joins this group (after Enter → Esc, one Ctrl+Z goes back to before the Enter).
   */
  private rowEditGroup: string | null = null;
  /** The document right after a line edit was committed (decides whether the cleanup on exit may join the same unit) */
  private rowEditDoc: PMNode | null = null;
  /**
   * The value and the undo history from before the first of the line edits committed one right after another (with no other document
   * change in between). If the cleanup on exit brings the value back to it (Enter then Esc), the history is put back too, so the line
   * edits and the cleanup leave no undo step (D-06).
   */
  private rowEditStart: { latex: string; history: HistorySnapshot | null } | null = null;
  /** Screen y of the pointerdown being dispatched (undefined otherwise), for placing a click beside the multi-line array (C-03) */
  private clickY: number | undefined;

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
    // After the accent rule (inside an accent it goes first), before the Backspace and rewrite helpers (C-01)
    this.detachSubscriptExit = attachSubscriptExit(mf);
    this.shortcutBackspace = attachShortcutBackspace(mf);
    // Rewrites longer shortcuts reached through a shorter one (liminf after lim, braket after bra) before the value is committed
    this.detachShortcutRewrite = attachShortcutRewrite(mf);
    mf.addEventListener('input', () => this.commit());
    mf.addEventListener('move-out', (e) => {
      const { direction } = e.detail;
      const side = direction === 'forward' || direction === 'downward' ? 'after' : 'before';
      e.preventDefault();
      // MathLive dispatches move-out in the middle of its keystroke handling and then still uses its model (announce, preventDefault).
      // Exiting here at once can detach the field (inserting a paragraph before a block math that is the first block re-renders it), and
      // MathLive then fails on its disposed model (F-08). A microtask runs once MathLive's keydown handler has returned, but still within
      // the same keystroke task, so a key typed right after already goes to the text.
      queueMicrotask(() => {
        if (this.destroyed) return;
        if (this.display === 'inline' && (direction === 'upward' || direction === 'downward')) {
          this.leaveVertically(direction === 'upward' ? 'up' : 'down');
        } else {
          this.exit(side);
        }
      });
    });
    mf.addEventListener('pointerdown', (e) => this.onPointerDown(e), { capture: true });
    if (display === 'block') this.dom.addEventListener('mousedown', (e) => this.onBlankMouseDown(e));
    // If the caret reaches outside the multi-line array (very start or end), moves it into a cell (after command handling, so as not to interrupt it)
    mf.addEventListener('selection-change', () => {
      if (this.display !== 'block') return;
      const clickY = this.clickY;
      queueMicrotask(() => !this.destroyed && clampCaret(mf, clickY));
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
    this.rowEditStart = null;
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
    if (this.insert && this.node.attrs.latex === '') tr.setMeta('composition', this.insert.group);
    return tr;
  }

  /**
   * If this math is still the untouched result of an insert (the document has not changed since, so nothing was committed), returns a
   * transaction that restores the document and the undo history from before the insert (D-06, D-07). null otherwise.
   */
  private takeBackInsert(): Transaction | null {
    const ins = this.insert;
    const { state } = this.view;
    if (!ins?.history || state.doc !== ins.doc) return null;
    const tr = state.tr;
    for (const step of ins.inverse) if (tr.maybeStep(step).failed) return null;
    return restoreHistory(tr, ins.history);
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
    } else if (key === 'Backspace' && !mod && !e.altKey && this.display === 'block' && this.backspaceAtCellStart()) {
      handled(); // Start of a cell in multi-line math (docs/spec.md §3.3, C-04)
    } else if ((key === 'Home' || key === 'End') && !e.altKey && this.display === 'block') {
      // Multi-line math: the caret's line, with Ctrl the whole math (docs/spec.md §3.3, C-03). Otherwise MathLive's default
      if (moveToLineEdge(this.mf, key === 'Home' ? 'home' : 'end', mod, e.shiftKey)) handled();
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

  /**
   * Block math: a click beside the formula enters it (C-03). Right of the field: the end of the line at the click's height (multi-line;
   * above the first line the first, below the last the last) or of the formula (single-line); left of it: the start of that line (as
   * Home) or of the formula. Only moves the caret: no document change, no undo step.
   */
  private enterBeside(x: number, y: number): void {
    const box = this.mf.getBoundingClientRect();
    const edge = x >= (box.left + box.right) / 2 ? 'end' : 'start';
    if (document.activeElement !== this.mf) focusMathfield(this.mf);
    if (caretToLineAt(this.mf, y, edge)) setMode('math');
    else this.focus(edge);
  }

  /**
   * mousedown on the block math node view's own box: the blank space beside the centred field, which is as wide as its content
   * (events inside the field reach here retargeted to the math-field host, so they never have this target). ProseMirror ignores events
   * in the node view (stopEvent), so the browser's default would put the DOM selection somewhere near (the paragraph after, or the
   * document start) and take the focus out of the math. That default is prevented (no focus or selection change) and the math is
   * entered instead (enterBeside). Cost: a drag that starts in this blank space does not start a text selection.
   */
  private onBlankMouseDown(e: MouseEvent): void {
    if (e.target !== this.dom || e.button !== 0 || e.shiftKey) return;
    e.preventDefault();
    this.enterBeside(e.clientX, e.clientY);
  }

  /**
   * pointerdown on the field (capture, before MathLive's own handling) in block math (C-03):
   * - On the field's own padding (the event's original target is the host itself) MathLive does nothing at all (its pointer handling
   *   only takes points in its content and container boxes; measured in 0.111.4): handled as a click beside the formula.
   * - Multi-line, in the field box but right of the content of the line at the click's height (or left of it, or on an empty line):
   *   MathLive takes the atom nearest to the point, which beside a short line can be on another line, so the caret goes to the end
   *   (start) of the line at that height here.
   * Both keep MathLive out with preventDefault (its listeners skip a handled event). Clicks on a line's content keep MathLive's default.
   * The click's height is also kept in clickY while this pointerdown is being dispatched, for clampCaret: if MathLive puts the caret at
   * the very end (start) anyway, the selection-change it fires queues clampCaret in a microtask that runs within the same dispatch.
   */
  private onPointerDown(e: PointerEvent): void {
    this.clickY = e.clientY;
    setTimeout(() => (this.clickY = undefined), 0);
    if (this.display !== 'block' || e.button !== 0 || e.shiftKey) return;
    if (e.composedPath()[0] === this.mf) {
      e.preventDefault();
      this.enterBeside(e.clientX, e.clientY);
      return;
    }
    const edge = besideLine(this.mf, e.clientX, e.clientY);
    if (!edge) return;
    e.preventDefault();
    if (document.activeElement !== this.mf) focusMathfield(this.mf);
    if (!caretToLineAt(this.mf, e.clientY, edge)) clampCaret(this.mf);
    setMode('math');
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

  /**
   * Backspace at the start of a cell of multi-line math (C-04, see backspaceAtCellStart in align.ts): deletes in the left cell, merges
   * the line into the one above (one undo step), or does nothing on the first line. True if handled (MathLive must not act)
   */
  private backspaceAtCellStart(): boolean {
    this.commit();
    const result = backspaceAtCellStart(this.mf);
    if (result === 'merged') this.commitRowEdit();
    return result !== null;
  }

  /**
   * ↑ / ↓ that MathLive cannot carry out inside inline math (move-out, C-02): to the opposite script of the same atom if it exists;
   * otherwise out of the math to the visual line above / below at about the caret's x (verticalTarget), and with no line there, before
   * / after the math as before. Empty math is deleted on the way out (exit).
   */
  private leaveVertically(dir: 'up' | 'down'): void {
    const x = mathCaretX(this.mf);
    if (moveToOppositeScript(this.mf, dir, x)) return;
    // Pending input is committed before the target is found: that changes only the node's attribute, so neither positions nor the
    // layout move (update() leaves the field alone when the values match)
    this.completeLatex();
    this.commit();
    const pos = this.getPos();
    const target = pos === undefined ? null : verticalTarget(this.view, pos, this.dom, this.mf.getBoundingClientRect(), x, dir);
    this.exit(dir === 'up' ? 'before' : 'after', target ?? undefined);
  }

  /**
   * Finishes leaving the math for a vertical target (C-02): dispatches tr (whose steps the target is mapped through) with the caret
   * there and gives the focus to the text, or enters the block math there.
   */
  private leaveToTarget(tr: Transaction, target: VerticalTarget): void {
    const pos = tr.mapping.map(target.pos);
    if (target.kind === 'text') {
      tr.setSelection(TextSelection.create(tr.doc, pos)).scrollIntoView();
      this.leaveTo(tr);
      return;
    }
    avoidMathNodeSelection(tr);
    this.view.dispatch(tr);
    const next = mathViewAt(this.view, pos);
    if (next) {
      next.focus(target.where);
    } else {
      focusEditorView(this.view);
      setMode('text');
    }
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
      // A run of line edits starts unless this one follows the previous line edit with nothing else in between
      if (!this.rowEditGroup || this.view.state.doc !== this.rowEditDoc) {
        this.rowEditStart = { latex: this.node.attrs.latex, history: historySnapshot(this.view.state) };
      }
      // A line add or delete is an undo unit separate from the input before and after it
      closeHistory(tr);
      this.rowEditGroup = `row-edit-${++rowEditSeq}`;
      tr.setMeta('composition', this.rowEditGroup);
    } else if (this.rowEditGroup) {
      // The commit right after a line add or delete: the cleanup on exit joins that unit (regardless of the time gap), input starts a new unit.
      // If the document changed for another reason in between, no merge (prosemirror-history always merges into the previous group when composition matches)
      const start = this.rowEditStart;
      if (kind === 'tidy' && this.view.state.doc === this.rowEditDoc) {
        // The cleanup brings back the value from before the line edits (Enter then Esc): the document is as it was before them, so the
        // history from before them is put back and the no-op leaves no undo step (D-06)
        if (start?.history && sameRows(latex, start.latex)) restoreHistory(tr, start.history);
        else tr.setMeta('composition', this.rowEditGroup);
      } else {
        closeHistory(tr);
      }
      this.rowEditGroup = null;
      this.rowEditStart = null;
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
    this.rowEditStart = null;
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
      focusEditorView(this.view);
      setMode('text');
    }
  }

  /**
   * Moves the text cursor outside the math (before/after). Deletes the math if empty.
   * vertical: where ↑ / ↓ out of inline math go instead (C-02, see leaveVertically).
   */
  exit(side: 'before' | 'after', vertical?: VerticalTarget): void {
    const pos = this.getPos();
    if (pos === undefined) return;
    // Every exit path (Ctrl+M, move-out, etc.) completes latex mode input first (if committed later on blur, it would mix into another undo unit)
    this.completeLatex();
    this.tidyRows();
    if (this.isEmpty()) {
      this.remove(side, vertical);
      return;
    }
    this.commit(); // The node size is unchanged, so pos stays valid
    const { state } = this.view;
    const tr = state.tr;
    if (vertical) {
      this.leaveToTarget(tr, vertical);
      return;
    }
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

  /**
   * Deletes the math node. With side, moves the cursor to the text on that side and focuses the editor.
   * Math that is still the untouched result of an insert takes the insert back instead (document and undo history as before it, D-06/D-07),
   * also when the focus has moved straight from it into another formula (side null). Taking back an inline insert, or a block insert that
   * did not split a paragraph, only removes the inserted nodes (or turns the block back into the empty paragraph it replaced): every other
   * node stays the same object, so ProseMirror keeps the focused formula's node view and field (only its position shifts; getPos follows).
   * The one exception is a block insert that split a paragraph while another formula has the focus: joining the halves again builds a new
   * paragraph, and ProseMirror re-creates the node views of the second half instead of moving them, so a focused field there would be
   * replaced and lose the focus. That case keeps the plain deletion (the halves stay split; the insert and the deletion are one undo step).
   * vertical: ↑ / ↓ out of inline math (C-02): the caret goes to that target instead of beside the math or back to where the insert was made.
   */
  remove(side: 'before' | 'after' | null, vertical?: VerticalTarget): void {
    const pos = this.getPos();
    if (pos === undefined || this.destroyed) return;
    const other = focusedView();
    const back = other && other !== this && this.insert?.splitParagraph ? null : this.takeBackInsert();
    if (back && this.insert) {
      if (side === null) {
        // The selection (a click elsewhere, or where it was while another formula took the focus) follows the restored document as is
        avoidMathNodeSelection(back);
        this.view.dispatch(back);
        return;
      }
      if (vertical) {
        this.leaveToTarget(back, vertical);
        return;
      }
      back.setSelection(TextSelection.create(back.doc, this.insert.caret));
      this.leaveTo(back.scrollIntoView());
      return;
    }
    const tr = this.groupWithInsert(this.view.state.tr);
    deleteMath(tr, pos, this.node);
    if (side === null) {
      // Left by clicking elsewhere: the selection follows as is, but must not turn into a node selection of the neighboring math
      avoidMathNodeSelection(tr);
      this.view.dispatch(tr);
      return;
    }
    if (vertical) {
      this.leaveToTarget(tr, vertical);
      return;
    }
    caretAt(tr, pos, side);
    this.leaveTo(tr.scrollIntoView());
  }

  private leaveTo(tr: Transaction): void {
    this.view.dispatch(tr);
    focusEditorView(this.view);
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
    this.detachSubscriptExit();
    this.shortcutBackspace.detach();
    this.detachShortcutRewrite();
    if (this.dom.contains(document.activeElement)) setMode('text');
  }
}
