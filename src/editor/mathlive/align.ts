import type { MathfieldElement } from 'mathlive';
import {
  alignRow,
  buildAligned,
  isBlankCell,
  mergeRowUp,
  parseAligned,
  realignRow,
  tidyAligned,
} from '../serialize/aligned';

/**
 * Multi-line alignment of block math (docs/spec.md §3.3). Edits math whose whole value is one top-level `aligned` directly.
 *
 * MathLive's `addRowAfter` puts real placeholder (\placeholder) atoms into the cells of the new line, so a □ shows in the empty left cell.
 * So the new value is built as a string (two cells `L&R` per line, empty cells left empty), set with setValue, and the caret is placed in the wanted cell.
 * Empty cells parsed by setValue have no placeholder atom (only the start marker 'first'), so nothing shows.
 *
 * The public API does not say which line and cell the caret is in or what a cell's offset is, so this reads MathLive's internal model
 * (`at`, `offsetOf`, `lastOffset`, `anchor` of `_mathfield.model`, an atom's `type`, `parent` and `parentBranch`, an array atom's
 * `environmentName` and `branch([line, cell])`, another atom's `branch('superscript' | 'subscript')`; assumes the pinned 0.111.4).
 * Screen positions come from the public `getElementInfo(offset).bounds`. Internal access stays in this file only (it also serves the
 * ↑ / ↓ move between the scripts of one atom in inline math, moveToOppositeScript); if the structure is not as expected, functions
 * return false and leave it to the default behavior.
 *
 * Functions that change the value do so without an input event (silenceNotifications). The caller applies the change to the document right away.
 */
type Cell = [row: number, col: number];
type AtomLike = {
  type?: string;
  parent?: AtomLike;
  parentBranch?: unknown;
  environmentName?: string;
  rowCount?: number;
  /** A cell of an array atom (`[line, cell]`), or a named branch such as 'superscript' (undefined if the atom does not have it) */
  branch?(name: Cell | 'superscript' | 'subscript'): AtomLike[] | undefined;
};
type ModelLike = {
  position: number;
  anchor: number;
  lastOffset: number;
  at(offset: number): AtomLike | undefined;
  offsetOf(atom: AtomLike): number;
};

function modelOf(mf: MathfieldElement): ModelLike | null {
  const model = (mf as unknown as { _mathfield?: { model?: ModelLike } })._mathfield?.model;
  return model && typeof model.at === 'function' && typeof model.offsetOf === 'function' ? model : null;
}

const isCell = (b: unknown): b is Cell =>
  Array.isArray(b) && b.length === 2 && typeof b[0] === 'number' && typeof b[1] === 'number';

/** The top-level aligned array atom that is the whole value (if the value is one aligned, the root's last atom) */
function topArray(model: ModelLike): AtomLike | null {
  const atom = model.at(model.lastOffset);
  return atom?.type === 'array' && atom.environmentName === 'aligned' && atom.parent?.type === 'root'
    ? atom
    : null;
}

/**
 * [line, cell] of the top-level aligned that holds the offset (default: the caret). If it is inside a matrix, cases, etc., walks up to the
 * outer array. After the array (the very end): the right cell of the last line; before the array (the very start): the left cell of the
 * first line. null if unknown.
 */
function caretCell(model: ModelLike, array: AtomLike, rowCount: number, position = model.position): Cell | null {
  if (position >= model.lastOffset) return [rowCount - 1, 1];
  if (position <= 0) return [0, 0];
  let atom = model.at(position);
  while (atom && atom.parent !== array) atom = atom.parent;
  return atom && isCell(atom.parentBranch) ? atom.parentBranch : null;
}

/** Where in a cell: its start, its end, or after its n-th atom (n = 0 is the start; past the end is the end) */
type CellPlace = 'start' | 'end' | number;

/** Offset of a place in a cell */
function cellOffset(model: ModelLike, cell: Cell, where: CellPlace): number | null {
  const array = topArray(model);
  const atoms = array?.branch?.(cell);
  if (!atoms || atoms.length === 0) return null;
  const index = where === 'start' ? 0 : where === 'end' ? atoms.length - 1 : Math.min(Math.max(where, 0), atoms.length - 1);
  const offset = model.offsetOf(atoms[index]);
  return offset >= 0 ? offset : null;
}

/**
 * Places the caret at the place in the cell. True if it moved.
 * Renders right away: if rendering is deferred to the next frame after setValue, ↑/↓ in between cannot get the caret's screen position and do not move.
 */
function placeCaret(mf: MathfieldElement, model: ModelLike, cell: Cell, where: CellPlace): boolean {
  const offset = cellOffset(model, cell, where);
  if (offset === null) return false;
  mf.position = offset;
  mf.executeCommand('scrollIntoView');
  return true;
}

/** Replaces the value and places the caret at the place in the cell */
function replaceValue(mf: MathfieldElement, latex: string, cell: Cell, where: CellPlace): void {
  mf.setValue(latex, { silenceNotifications: true });
  const model = modelOf(mf);
  if (model) placeCaret(mf, model, cell, where);
}

/** Model and array atom when the value is one top-level aligned (null otherwise) */
function alignedModel(mf: MathfieldElement): { model: ModelLike; array: AtomLike; rowCount: number } | null {
  const model = modelOf(mf);
  const array = model && topArray(model);
  const rowCount = array?.rowCount;
  if (!model || !array || typeof rowCount !== 'number' || rowCount < 1) return null;
  // No other atom may come before the array (not `y\begin{aligned}…`): the first cell starts at offset 1
  if (cellOffset(model, [0, 0], 'start') !== 1) return null;
  return { model, array, rowCount };
}

/** Whether the cell has content (has an atom other than the start marker 'first') */
function cellHasContent(array: AtomLike, cell: Cell): boolean {
  return (array.branch?.(cell)?.length ?? 0) > 1;
}

/** Start of a line's content: its left cell, or its right cell when the left one is empty */
const lineStart = (array: AtomLike, row: number): Cell => [row, cellHasContent(array, [row, 0]) ? 0 : 1];

/** Screen box of a line's content */
type LineBox = { top: number; bottom: number; left: number; right: number; empty: boolean };

/**
 * Screen box of a line: the union of its atoms' bounds (public getElementInfo). A line with no atom but its cells' start markers is
 * `empty`, and its box is theirs. null if not rendered.
 */
function lineBox(mf: MathfieldElement, model: ModelLike, array: AtomLike, row: number): LineBox | null {
  const content = { top: Infinity, bottom: -Infinity, left: Infinity, right: -Infinity };
  const markers = { ...content };
  for (const col of [0, 1]) {
    for (const atom of array.branch?.([row, col]) ?? []) {
      const bounds = mf.getElementInfo(model.offsetOf(atom))?.bounds;
      if (!bounds || bounds.height <= 0) continue;
      const box = atom.type === 'first' ? markers : content;
      box.top = Math.min(box.top, bounds.top);
      box.bottom = Math.max(box.bottom, bounds.bottom);
      box.left = Math.min(box.left, bounds.left);
      box.right = Math.max(box.right, bounds.right);
    }
  }
  if (content.top <= content.bottom) return { ...content, empty: false };
  return markers.top <= markers.bottom ? { ...markers, empty: true } : null;
}

/** The line whose vertical extent holds y, or else the nearest one (above the first line: the first). null if not rendered */
function lineAtY(mf: MathfieldElement, model: ModelLike, array: AtomLike, rowCount: number, y: number): number | null {
  let best: number | null = null;
  let bestDistance = Infinity;
  for (let row = 0; row < rowCount; row++) {
    const box = lineBox(mf, model, array, row);
    if (!box) continue;
    const distance = y < box.top ? box.top - y : y > box.bottom ? y - box.bottom : 0;
    if (distance < bestDistance) {
      best = row;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Puts the caret at the end (or the start: the same place as Home) of the line at screen height y (C-03: a click beside the formula).
 * True if it moved; false if the value is not multi-line or not rendered.
 */
export function caretToLineAt(mf: MathfieldElement, y: number, edge: 'start' | 'end'): boolean {
  try {
    const found = alignedModel(mf);
    if (!found) return false;
    const { model, array, rowCount } = found;
    const row = lineAtY(mf, model, array, rowCount, y);
    if (row === null) return false;
    return edge === 'end' ? placeCaret(mf, model, [row, 1], 'end') : placeCaret(mf, model, lineStart(array, row), 'start');
  } catch {
    return false;
  }
}

/**
 * For a click at screen (x, y) inside a multi-line field: 'end' if x is right of the content of the line at y, 'start' if left of it,
 * 'end' for an empty line; null on the line's content (MathLive's own choice is kept there) or when the value is not multi-line.
 * Needed because MathLive takes the atom nearest to the point, which beside a short line can be on another line.
 */
export function besideLine(mf: MathfieldElement, x: number, y: number): 'start' | 'end' | null {
  try {
    const found = alignedModel(mf);
    if (!found) return null;
    const { model, array, rowCount } = found;
    const row = lineAtY(mf, model, array, rowCount, y);
    const box = row === null ? null : lineBox(mf, model, array, row);
    if (!box) return null;
    if (box.empty || x > box.right) return 'end';
    return x < box.left ? 'start' : null;
  } catch {
    return null;
  }
}

/**
 * If the caret is outside the array (the very start, offset 0, or the very end, lastOffset), moves it into a cell. True if it moved.
 * Typing outside the array attaches characters outside aligned (`\begin{aligned}…\end{aligned}+d`), and Backspace/Delete deletes the whole array.
 * Very end → end of the right cell of the last line; very start → start of the left cell of the first line (start of the right cell if the left cell is empty).
 * clickY: the screen y of the click that put the caret there. MathLive's getOffsetFromPoint gives the very end for a point right of the
 * array inside the field's content box (and the very start for one left of it), whatever its height; then the line at that height is
 * used instead (C-03): its end, or its start for the very start.
 */
export function clampCaret(mf: MathfieldElement, clickY?: number): boolean {
  try {
    const found = alignedModel(mf);
    if (!found) return false;
    const { model, array, rowCount } = found;
    const [start, end] = mf.selection.ranges[0];
    if (start !== end) return false;
    const atEnd = model.position >= model.lastOffset;
    if (!atEnd && model.position > 0) return false;
    const clicked = clickY === undefined ? null : lineAtY(mf, model, array, rowCount, clickY);
    if (atEnd) return placeCaret(mf, model, [clicked ?? rowCount - 1, 1], 'end');
    return placeCaret(mf, model, lineStart(array, clicked ?? 0), 'start');
  } catch {
    return false;
  }
}

/**
 * Home / End in multi-line math (C-03). End: end of the right cell of the caret's line; Home: start of its content (left cell, or right
 * cell when the left one is empty). whole (Ctrl): end of the last line / start of the first line. extend (Shift): extends the selection to
 * that place only when its anchor is in the same cell; otherwise false (MathLive's default). True if handled.
 */
export function moveToLineEdge(mf: MathfieldElement, edge: 'home' | 'end', whole: boolean, extend: boolean): boolean {
  try {
    const found = alignedModel(mf);
    if (!found) return false;
    const { model, array, rowCount } = found;
    const caret = caretCell(model, array, rowCount);
    if (!caret) return false;
    const row = whole ? (edge === 'home' ? 0 : rowCount - 1) : caret[0];
    const cell: Cell = edge === 'home' ? lineStart(array, row) : [row, 1];
    const where = edge === 'home' ? 'start' : 'end';
    if (!extend) return placeCaret(mf, model, cell, where);
    const anchorCell = caretCell(model, array, rowCount, model.anchor);
    if (!anchorCell || anchorCell[0] !== cell[0] || anchorCell[1] !== cell[1]) return false;
    const target = cellOffset(model, cell, where);
    if (target === null) return false;
    const anchor = model.anchor;
    mf.selection = { ranges: [[anchor, target]], direction: target < anchor ? 'backward' : 'forward' };
    mf.executeCommand('scrollIntoView');
    return true;
  } catch {
    return false;
  }
}

/**
 * Whether ←/→ reaches outside the array: → at the end of the right cell of the last line, ← at the start of the first line.
 * (Left alone, MathLive moves the caret outside the array and clampCaret moves it back, so it can never exit. The caller exits the math)
 */
export function atAlignedEdge(mf: MathfieldElement, direction: 'forward' | 'backward'): boolean {
  try {
    const found = alignedModel(mf);
    if (!found) return false;
    const { model } = found;
    const [start, end] = mf.selection.ranges[0];
    if (start !== end) return false;
    // In atom order the array atom comes after its children: lastOffset - 1 is the last atom of the last cell, 1 is the start of the first cell
    return direction === 'forward' ? model.position >= model.lastOffset - 1 : model.position <= 1;
  } catch {
    return false;
  }
}

/**
 * At the very start of a cell (on the start marker 'first'), moves ↑/↓ to the same cell of the adjacent line. True if it moved.
 * MathLive finds the nearest atom on the adjacent line by the caret atom's screen x, but 'first' may have no screen element,
 * so the caret stays put. From an empty cell it goes to the end of the adjacent cell; from the start of a cell with content, to its start.
 * ↑ on the first line and ↓ on the last line return false (left to MathLive's move-out).
 */
export function moveToAdjacentRow(mf: MathfieldElement, direction: 'up' | 'down'): boolean {
  try {
    const found = alignedModel(mf);
    if (!found) return false;
    const { model, array, rowCount } = found;
    const [start, end] = mf.selection.ranges[0];
    if (start !== end) return false;
    const atom = model.at(model.position);
    if (atom?.type !== 'first' || atom.parent !== array || !isCell(atom.parentBranch)) return false;
    const [row, col] = atom.parentBranch;
    const target = direction === 'up' ? row - 1 : row + 1;
    if (target < 0 || target >= rowCount) return false;
    return placeCaret(mf, model, [target, col], cellHasContent(array, [row, col]) ? 'start' : 'end');
  } catch {
    return false;
  }
}

/**
 * Backspace with the caret at the start of a cell (C-04), with no selection:
 * - start of the right cell, left cell not empty: deletes the last element of the left cell, as an ordinary Backspace there would
 *   (the caret moves to the end of the left cell and MathLive's deleteBackward runs; its input event commits as usual) → 'deleted'.
 * - start of a line's content (the left cell, or the right cell when the left one is empty), not on the first line: the line is
 *   appended to the line above and removed, the merged line realigned (mergeRowUp), the caret at the joint → 'merged' (the value was
 *   set without an input event; the caller commits it as one undo step).
 * - the same on the first line: nothing → 'blocked'. Also 'blocked' when a merge fails half-way: the value is put back unchanged.
 * null when the caret is not at the start of a top-level cell or the structure is not as expected before anything changed (left to
 * the default behaviour).
 */
export function backspaceAtCellStart(mf: MathfieldElement): 'deleted' | 'merged' | 'blocked' | null {
  let original: string | null = null;
  let cell: Cell | null = null;
  try {
    const found = alignedModel(mf);
    if (!found) return null;
    const { model, array, rowCount } = found;
    const [start, end] = mf.selection.ranges[0];
    if (start !== end) return null;
    const atom = model.at(model.position);
    if (atom?.type !== 'first' || atom.parent !== array || !isCell(atom.parentBranch)) return null;
    const [row, col] = atom.parentBranch;
    if (col === 1 && cellHasContent(array, [row, 0])) {
      if (!placeCaret(mf, model, [row, 0], 'end')) return null;
      mf.executeCommand('deleteBackward');
      return 'deleted';
    }
    if (row === 0) return 'blocked';
    const rows = parseAligned(mf.value);
    const merge = rows && rows.length === rowCount ? mergeRowUp(rows, row) : null;
    if (!merge) return null;
    const { joint } = merge;
    cell = [row, col];
    original = mf.value;
    // How many atoms come before the joint in its cell: MathLive parses that cell's content before the joint on its own first
    const probe = merge.rows.map((r): [string, string] => [r[0], r[1]]);
    probe[joint.row][joint.col] = joint.before;
    mf.setValue(buildAligned(probe), { silenceNotifications: true });
    const probeModel = modelOf(mf);
    const probeAtoms = probeModel && topArray(probeModel)?.branch?.([joint.row, joint.col]);
    if (!probeAtoms) throw new Error('unexpected structure');
    mf.setValue(buildAligned(merge.rows), { silenceNotifications: true });
    const model2 = modelOf(mf);
    if (!model2 || !placeCaret(mf, model2, [joint.row, joint.col], probeAtoms.length - 1)) throw new Error('unexpected structure');
    return 'merged';
  } catch {
    if (original === null || !cell) return null;
    // A value changed half-way is put back, with the caret at the start of the cell where it was (setValue leaves it at the very end,
    // where MathLive's own Backspace would delete the formula's last element), and the key does nothing
    try {
      mf.setValue(original, { silenceNotifications: true });
      const model = modelOf(mf);
      if (model) placeCaret(mf, model, cell, 'start');
    } catch {
      // Nothing more can be done
    }
    return 'blocked';
  }
}

/**
 * ↑ / ↓ between the scripts of one atom in inline math (C-02), for when MathLive gives up (move-out): ↑ from a subscript (or a lower
 * limit) to the superscript (upper limit) of the same atom, ↓ the other way. Walks up from the caret, so a subscript inside a numerator
 * or a superscript still finds its atom. Only into a branch that exists and is not empty (MathLive's moveToOpposite would create a
 * missing one). The caret lands at the position whose screen x is nearest to x, as MathLive does between numerator and denominator,
 * without selecting the branch; a placeholder there is selected so that typing replaces it. True if it moved.
 */
export function moveToOppositeScript(mf: MathfieldElement, direction: 'up' | 'down', x: number): boolean {
  try {
    const model = modelOf(mf);
    if (!model) return false;
    const [start, end] = mf.selection.ranges[0];
    if (start !== end) return false;
    const from = direction === 'up' ? 'subscript' : 'superscript';
    const to = direction === 'up' ? 'superscript' : 'subscript';
    for (let atom = model.at(model.position); atom?.parent; atom = atom.parent) {
      if (atom.parentBranch !== from) continue;
      const branch = atom.parent.branch?.(to);
      if (branch && branch.length > 1 && branch[0].type === 'first') return placeNearX(mf, model, branch, x);
    }
    return false;
  } catch {
    return false;
  }
}

/** Screen x of the caret position after atoms[i] of a branch (atoms[0] is its start marker 'first': the left edge of the next atom) */
function positionX(mf: MathfieldElement, model: ModelLike, atoms: AtomLike[], i: number): number | null {
  const atom = atoms[i].type === 'first' ? atoms[i + 1] : atoms[i];
  const bounds = atom && mf.getElementInfo(model.offsetOf(atom))?.bounds;
  if (!bounds || bounds.width <= 0) return null;
  return atoms[i].type === 'first' ? bounds.left : bounds.right;
}

/** Puts the caret at the position in the branch nearest to x (selecting a placeholder there). True if it moved */
function placeNearX(mf: MathfieldElement, model: ModelLike, atoms: AtomLike[], x: number): boolean {
  let best = -1;
  let bestDistance = Infinity;
  for (let i = 0; i < atoms.length; i++) {
    const at = positionX(mf, model, atoms, i);
    if (at === null) continue;
    const distance = Math.abs(at - x);
    if (distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  }
  if (best < 0) return false;
  const offset = model.offsetOf(atoms[best]);
  if (offset < 0) return false;
  // As MathLive's setPositionHandlingPlaceholder: a placeholder before or after the caret is selected
  if (atoms[best].type === 'placeholder') mf.selection = { ranges: [[offset - 1, offset]] };
  else if (atoms[best + 1]?.type === 'placeholder') mf.selection = { ranges: [[offset, offset + 1]] };
  else mf.position = offset;
  mf.executeCommand('scrollIntoView');
  return true;
}

/** Index of the line with the caret, and the list of lines. null if the value is not aligned or the internal structure differs */
function locate(mf: MathfieldElement): { rows: Array<[string, string]>; cell: Cell } | null {
  const rows = parseAligned(mf.value);
  const model = modelOf(mf);
  if (!rows || !model) return null;
  const array = topArray(model);
  const cell = array ? caretCell(model, array, rows.length) : null;
  return cell && cell[0] < rows.length ? { rows, cell } : null;
}

/** Enter in block math. True if handled (false if the value is empty) */
export function addAlignedRow(mf: MathfieldElement): boolean {
  try {
    if (mf.getValue('latex-without-placeholders').trim() === '') return false;
    const value = mf.value;
    let rows: Array<[string, string]>;
    let at: number;
    if (parseAligned(value) === null) {
      rows = [alignRow(value), ['', '']];
      at = 1;
    } else {
      const found = locate(mf);
      if (!found) return false;
      rows = found.rows;
      const row = found.cell[0];
      // The line is not split even if the caret is mid-line: only the caret's line is realigned, and an empty line follows it
      rows[row] = realignRow(rows[row]);
      rows.splice(row + 1, 0, ['', '']);
      at = row + 1;
    }
    replaceValue(mf, buildAligned(rows), [at, 1], 'end');
    return true;
  } catch {
    return false;
  }
}

/** Backspace on an empty line. True if the line was deleted */
export function removeEmptyRow(mf: MathfieldElement): boolean {
  try {
    const [start, end] = mf.selection.ranges[0];
    if (start !== end) return false;
    const found = locate(mf);
    if (!found || found.rows.length < 2) return false;
    const { rows } = found;
    const row = found.cell[0];
    const [left, right] = rows[row];
    if (!isBlankCell(left) || !isBlankCell(right)) return false;
    rows.splice(row, 1);
    // To the end of the previous line; if it was the first line, to the start of the new first line
    if (row > 0) replaceValue(mf, buildAligned(rows), [row - 1, 1], 'end');
    else replaceValue(mf, buildAligned(rows), [0, 0], 'start');
    return true;
  } catch {
    return false;
  }
}

/** Cleanup on exit (realign every line, delete empty lines, drop aligned if one line is left). True if the value changed */
export function tidyField(mf: MathfieldElement): boolean {
  try {
    const value = mf.value;
    const rows = parseAligned(value);
    if (!rows) return false;
    const tidy = tidyAligned(value);
    // Not changed if the only difference is whitespace from MathLive serialization (`a & =b`)
    if (tidy === buildAligned(rows)) return false;
    mf.setValue(tidy, { silenceNotifications: true });
    return true;
  } catch {
    return false;
  }
}
