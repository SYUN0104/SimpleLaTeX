import type { MathfieldElement } from 'mathlive';
import { alignRow, buildAligned, isBlankCell, parseAligned, realignRow, tidyAligned } from '../serialize/aligned';

/**
 * 블록 수식의 여러 줄 정렬 (PLAN.md 3.3). 값 전체가 최상위 `aligned` 하나인 수식을 직접 편집한다.
 *
 * MathLive 의 `addRowAfter` 는 새 줄의 칸에 실제 빈칸(\placeholder) 원자를 넣어 빈 왼쪽 칸에 □ 가 보인다.
 * 그래서 새 값을 문자열(줄마다 `L&R` 두 칸, 빈 칸은 비워 둠)로 만들어 setValue 하고, 캐럿을 원하는 칸에 둔다.
 * setValue 로 파싱된 빈 칸에는 빈칸 원자가 없어(시작 표시 'first' 만) 아무것도 보이지 않는다.
 *
 * 캐럿이 몇째 줄·칸에 있는지, 칸의 offset 이 얼마인지는 공개 API 에 없어 MathLive 내부 모델을 읽는다
 * (`_mathfield.model` 의 `at`·`offsetOf`·`lastOffset`, 원자의 `parent`·`parentBranch`, 배열 원자의
 * `environmentName`·`branch([줄, 칸])`. 0.111.4 고정 전제). 내부 접근은 이 파일에만 두고, 구조가 예상과
 * 다르면 false 를 돌려 기본 동작에 맡긴다.
 *
 * 값을 바꾸는 함수는 input 이벤트 없이(silenceNotifications) 바꾼다. 호출한 쪽이 바로 문서에 반영한다.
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

/** 값 전체인 최상위 aligned 배열 원자 (값이 aligned 하나면 루트의 마지막 원자) */
function topArray(model: ModelLike): AtomLike | null {
  const atom = model.at(model.lastOffset);
  return atom?.type === 'array' && atom.environmentName === 'aligned' && atom.parent?.type === 'root'
    ? atom
    : null;
}

/**
 * 캐럿이 있는 최상위 aligned 의 [줄, 칸]. 행렬·cases 등 안쪽이면 바깥으로 거슬러 올라간다.
 * 배열 뒤(맨 끝)면 마지막 줄 오른쪽 칸, 배열 앞(맨 앞)이면 첫 줄 왼쪽 칸. 모르면 null.
 */
function caretCell(model: ModelLike, array: AtomLike, rowCount: number): Cell | null {
  const position = model.position;
  if (position >= model.lastOffset) return [rowCount - 1, 1];
  if (position <= 0) return [0, 0];
  let atom = model.at(position);
  while (atom && atom.parent !== array) atom = atom.parent;
  return atom && isCell(atom.parentBranch) ? atom.parentBranch : null;
}

/** 칸의 처음/끝 offset */
function cellOffset(model: ModelLike, cell: Cell, where: 'start' | 'end'): number | null {
  const array = topArray(model);
  const atoms = array?.branch?.(cell);
  if (!atoms || atoms.length === 0) return null;
  const offset = model.offsetOf(atoms[where === 'start' ? 0 : atoms.length - 1]);
  return offset >= 0 ? offset : null;
}

/**
 * 캐럿을 그 칸의 처음/끝에 둔다. 옮겼으면 true.
 * 바로 그린다: setValue 뒤 다음 프레임까지 그리기가 미뤄지면 그 사이의 ↑/↓ 가 캐럿의 화면 위치를 못 구해 움직이지 않는다.
 */
function placeCaret(mf: MathfieldElement, model: ModelLike, cell: Cell, where: 'start' | 'end'): boolean {
  const offset = cellOffset(model, cell, where);
  if (offset === null) return false;
  mf.position = offset;
  mf.executeCommand('scrollIntoView');
  return true;
}

/** 값을 바꾸고 캐럿을 그 칸의 처음/끝에 둔다 */
function replaceValue(mf: MathfieldElement, latex: string, cell: Cell, where: 'start' | 'end'): void {
  mf.setValue(latex, { silenceNotifications: true });
  const model = modelOf(mf);
  if (model) placeCaret(mf, model, cell, where);
}

/** 값이 최상위 aligned 하나일 때의 모델·배열 원자 (아니면 null) */
function alignedModel(mf: MathfieldElement): { model: ModelLike; array: AtomLike; rowCount: number } | null {
  const model = modelOf(mf);
  const array = model && topArray(model);
  const rowCount = array?.rowCount;
  if (!model || !array || typeof rowCount !== 'number' || rowCount < 1) return null;
  // 배열 앞에 다른 원자가 없어야 한다 (`y\begin{aligned}…` 가 아님): 첫 칸의 시작이 offset 1
  if (cellOffset(model, [0, 0], 'start') !== 1) return null;
  return { model, array, rowCount };
}

/** 칸에 내용이 있는가 (시작 표시 'first' 말고 원자가 있음) */
function cellHasContent(array: AtomLike, cell: Cell): boolean {
  return (array.branch?.(cell)?.length ?? 0) > 1;
}

/**
 * 캐럿이 배열 밖(맨 앞 offset 0, 맨 끝 lastOffset)이면 칸 안으로 옮긴다. 옮겼으면 true.
 * 배열 밖에서 치면 글자가 aligned 밖에 붙고(`\begin{aligned}…\end{aligned}+d`), Backspace/Delete 는 배열을 통째로 지운다.
 * 맨 끝 → 마지막 줄 오른쪽 칸 끝, 맨 앞 → 첫 줄 왼쪽 칸 처음(왼쪽 칸이 비었으면 오른쪽 칸 처음).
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
 * ←/→ 로 배열 밖에 닿는가: 마지막 줄 오른쪽 칸 끝에서 →, 첫 줄 처음에서 ←.
 * (그대로 두면 MathLive 가 캐럿을 배열 밖으로 옮기고 clampCaret 이 되돌려 나갈 수 없다. 호출한 쪽이 수식 밖으로 나간다)
 */
export function atAlignedEdge(mf: MathfieldElement, direction: 'forward' | 'backward'): boolean {
  try {
    const found = alignedModel(mf);
    if (!found) return false;
    const { model } = found;
    const [start, end] = mf.selection.ranges[0];
    if (start !== end) return false;
    // 원자 순서에서 배열 원자는 자식 뒤에 온다: lastOffset - 1 이 마지막 칸의 마지막 원자, 1 이 첫 칸의 시작
    return direction === 'forward' ? model.position >= model.lastOffset - 1 : model.position <= 1;
  } catch {
    return false;
  }
}

/**
 * 칸 맨 앞(시작 표시 'first' 위)에서 ↑/↓ 를 옆 줄의 같은 칸으로 옮긴다. 옮겼으면 true.
 * MathLive 는 캐럿 원자의 화면 x 로 옆 줄의 가장 가까운 원자를 찾는데, 'first' 는 화면 요소가 없을 수 있어
 * 캐럿이 그대로 남는다. 빈 칸에서는 옆 줄 칸의 끝, 내용이 있는 칸의 맨 앞에서는 옆 줄 칸의 처음으로.
 * 첫 줄 ↑·마지막 줄 ↓ 는 false (MathLive 의 move-out 에 맡긴다).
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

/** 캐럿이 있는 줄 번호와 줄 목록. 값이 aligned 가 아니거나 내부 구조가 다르면 null */
function locate(mf: MathfieldElement): { rows: Array<[string, string]>; cell: Cell } | null {
  const rows = parseAligned(mf.value);
  const model = modelOf(mf);
  if (!rows || !model) return null;
  const array = topArray(model);
  const cell = array ? caretCell(model, array, rows.length) : null;
  return cell && cell[0] < rows.length ? { rows, cell } : null;
}

/** 블록 수식 Enter. 처리했으면 true (값이 비어 있으면 false) */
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
      // 캐럿이 줄 중간이어도 줄을 나누지 않는다: 캐럿이 있던 줄만 다시 맞추고 그 뒤에 빈 줄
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

/** 빈 줄 Backspace. 줄을 지웠으면 true */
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
    // 이전 줄 끝으로. 첫 줄이었으면 새 첫 줄의 처음으로
    if (row > 0) replaceValue(mf, buildAligned(rows), [row - 1, 1], 'end');
    else replaceValue(mf, buildAligned(rows), [0, 0], 'start');
    return true;
  } catch {
    return false;
  }
}

/** 나갈 때 정리 (모든 줄 다시 맞춤, 빈 줄 삭제, 한 줄이면 aligned 해제). 값이 바뀌었으면 true */
export function tidyField(mf: MathfieldElement): boolean {
  try {
    const value = mf.value;
    const rows = parseAligned(value);
    if (!rows) return false;
    const tidy = tidyAligned(value);
    // MathLive 직렬화의 공백 차이(`a & =b`)만 있으면 바꾸지 않는다
    if (tidy === buildAligned(rows)) return false;
    mf.setValue(tidy, { silenceNotifications: true });
    return true;
  } catch {
    return false;
  }
}
