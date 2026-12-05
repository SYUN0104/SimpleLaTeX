import type { MathfieldElement } from 'mathlive';
import { alignRow, buildAligned, isBlankCell, parseAligned, realignRow, tidyAligned } from '../serialize/aligned';

/**
 * Multi-line alignment of block math (docs/spec.md §3.3). Edits math whose whole value is one top-level `aligned` directly.
 *
 * MathLive's `addRowAfter` puts real placeholder (\placeholder) atoms into the cells of the new line, so a □ shows in the empty left cell.
 * So the new value is built as a string (two cells `L&R` per line, empty cells left empty), set with setValue, and the caret is placed in the wanted cell.
 * Empty cells parsed by setValue have no placeholder atom (only the start marker 'first'), so nothing shows.
 *
 * The public API does not say which line and cell the caret is in or what a cell's offset is, so this reads MathLive's internal model
 * (`at`, `offsetOf`, `lastOffset` of `_mathfield.model`, an atom's `parent` and `parentBranch`, an array atom's
 * `environmentName` and `branch([line, cell])`; assumes the pinned 0.111.4). Internal access stays in this file only; if the structure
 * is not as expected, functions return false and leave it to the default behavior.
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
  branch?(cell: Cell): AtomLike[] | undefined;
};
type ModelLike = {
  position: number;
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
 * [line, cell] of the top-level aligned that holds the caret. If the caret is inside a matrix, cases, etc., walks up to the outer array.
 * After the array (the very end): the right cell of the last line; before the array (the very start): the left cell of the first line. null if unknown.
 */
function caretCell(model: ModelLike, array: AtomLike, rowCount: number): Cell | null {
  const position = model.position;
  if (position >= model.lastOffset) return [rowCount - 1, 1];
  if (position <= 0) return [0, 0];
  let atom = model.at(position);
  while (atom && atom.parent !== array) atom = atom.parent;
  return atom && isCell(atom.parentBranch) ? atom.parentBranch : null;
}

/** Start/end offset of a cell */
function cellOffset(model: ModelLike, cell: Cell, where: 'start' | 'end'): number | null {
  const array = topArray(model);
  const atoms = array?.branch?.(cell);
  if (!atoms || atoms.length === 0) return null;
  const offset = model.offsetOf(atoms[where === 'start' ? 0 : atoms.length - 1]);
  return offset >= 0 ? offset : null;
}

/**
 * Places the caret at the start/end of the cell. True if it moved.
 * Renders right away: if rendering is deferred to the next frame after setValue, ↑/↓ in between cannot get the caret's screen position and do not move.
 */
function placeCaret(mf: MathfieldElement, model: ModelLike, cell: Cell, where: 'start' | 'end'): boolean {
  const offset = cellOffset(model, cell, where);
  if (offset === null) return false;
  mf.position = offset;
  mf.executeCommand('scrollIntoView');
  return true;
}

/** Replaces the value and places the caret at the start/end of the cell */
function replaceValue(mf: MathfieldElement, latex: string, cell: Cell, where: 'start' | 'end'): void {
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

/**
 * If the caret is outside the array (the very start, offset 0, or the very end, lastOffset), moves it into a cell. True if it moved.
 * Typing outside the array attaches characters outside aligned (`\begin{aligned}…\end{aligned}+d`), and Backspace/Delete deletes the whole array.
 * Very end → end of the right cell of the last line; very start → start of the left cell of the first line (start of the right cell if the left cell is empty).
 */
export function clampCaret(mf: MathfieldElement): boolean {
  try {
    const found = alignedModel(mf);
    if (!found) return false;
    const { model, array, rowCount } = found;
    const [start, end] = mf.selection.ranges[0];
    if (start !== end) return false;
    if (model.position >= model.lastOffset) return placeCaret(mf, model, [rowCount - 1, 1], 'end');
    if (model.position <= 0) return placeCaret(mf, model, [0, cellHasContent(array, [0, 0]) ? 0 : 1], 'start');
    return false;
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
