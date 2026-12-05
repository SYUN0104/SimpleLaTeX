// 상태 표시줄의 줄·열·글자 수 (PLAN 2.5). ProseMirror 노드를 받는 순수 함수.
import type { Node as PMNode } from '@tiptap/pm/model';

export interface CursorInfo {
  readonly line: number;
  readonly col: number;
}

/** 블록 안 offset 앞까지의 칸 수 (글자는 코드 포인트, 인라인 수식은 한 칸) */
function columnsBefore(block: PMNode, offset: number): number {
  let cols = 0;
  let pos = 0;
  block.forEach((child) => {
    if (pos >= offset) return;
    const end = pos + child.nodeSize;
    if (child.isText) cols += [...child.text!.slice(0, Math.min(end, offset) - pos)].length;
    else cols += 1;
    pos = end;
  });
  return cols;
}

/**
 * 줄: 최상위 블록 번호(1부터, 블록 수식도 한 줄). 열: 그 블록 안 위치 + 1.
 * 선택 범위가 있으면 끝(to) 위치. 수식 편집 중이면 호출한 쪽이 그 수식의 위치를 from=to 로 넘긴다.
 */
export function cursorInfo(doc: PMNode, selection: { readonly from: number; readonly to: number }): CursorInfo {
  const to = Math.max(0, Math.min(selection.to, doc.content.size));
  const $to = doc.resolve(to);
  if ($to.depth === 0) {
    // 블록 사이: 범위의 끝이면 앞 블록, 캐럿(수식 위치)이면 뒤 블록
    const index = $to.index(0);
    const before = $to.nodeBefore;
    if (selection.from < to && before) {
      return { line: index, col: before.isTextblock ? columnsBefore(before, before.content.size) + 1 : 1 };
    }
    return { line: Math.min(index, Math.max(doc.childCount - 1, 0)) + 1, col: 1 };
  }
  return { line: $to.index(0) + 1, col: columnsBefore($to.node(1), $to.pos - $to.start(1)) + 1 };
}

/** 문장 글자 수: 수식 제외, 문단 사이 줄바꿈 제외, 공백 포함, 코드 포인트 기준 */
export function charCount(doc: PMNode): number {
  let n = 0;
  doc.descendants((node) => {
    if (node.isText) n += [...node.text!].length;
    return true;
  });
  return n;
}
