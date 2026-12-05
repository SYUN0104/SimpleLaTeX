// 문서(Tiptap/ProseMirror JSON) → 복사·내보내기용 LaTeX 문자열 (PLAN.md 3.4).
// DOM·MathLive·Tiptap 를 import 하지 않는 순수 함수 모듈.
import { normalizeLatex } from './normalize';

/** Tiptap/ProseMirror JSON (editor.getJSON(), Fragment.toJSON() 항목) */
export type JSONNode = {
  type: string;
  text?: string;
  attrs?: { latex?: string } & Record<string, unknown>;
  content?: JSONNode[];
};

/** 출력에 들어간 수식 하나 (경고 판정용). display 는 블록 수식 */
export type MathItem = { latex: string; display: boolean };

/** 정규화한 수식 latex. 비면 null (출력하지 않는다) */
function mathOf(node: JSONNode): string | null {
  const latex = normalizeLatex(node.attrs?.latex ?? '');
  return latex === '' ? null : latex;
}

/** 인라인 노드 배열 → 한 줄 */
function inlinesToLine(nodes: JSONNode[], math: MathItem[]): string {
  // 연속한 텍스트는 합치고, 빈 수식은 버려 조각 목록을 만든다
  const pieces: { math: boolean; s: string }[] = [];
  for (const node of nodes) {
    if (node.type === 'text') {
      const last = pieces[pieces.length - 1];
      if (last && !last.math) last.s += node.text ?? '';
      else pieces.push({ math: false, s: node.text ?? '' });
    } else if (node.type === 'mathInline') {
      const latex = mathOf(node);
      if (latex !== null) {
        math.push({ latex, display: false });
        pieces.push({ math: true, s: latex });
      }
    }
  }
  let line = '';
  pieces.forEach((p, idx) => {
    if (p.math) {
      // `$a$$b$` 는 `$$` 로 읽히므로 수식 사이에 공백을 둔다
      if (pieces[idx - 1]?.math) line += ' ';
      line += `$${p.s}$`;
      return;
    }
    // `$` 는 `\$` 로. 그 `$` 를 가리게 될 `\` (`$` 앞, 또는 뒤따르는 수식의 여는 `$` 앞)는 `\\` 로
    const before$ = pieces[idx + 1]?.math === true;
    // (연속한 `\` 는 짝수로 유지해야 하므로 통째로 두 배로 한다)
    const escaped = p.s.replace(/(\\+)(?=\$)/g, '$1$1').replace(/\$/g, '\\$');
    line += before$ ? escaped.replace(/(\\+)$/, '$1$1') : escaped;
  });
  return line;
}

/** 블록·인라인이 섞일 수 있는 노드 배열 → 블록 문자열 목록. 연속한 인라인은 한 문단으로 본다 */
function render(nodes: JSONNode[], math: MathItem[]): string[] {
  const blocks: string[] = [];
  let inlines: JSONNode[] = [];
  const flush = (): void => {
    const line = inlinesToLine(inlines, math);
    inlines = [];
    if (line.trim() !== '') blocks.push(line);
  };
  for (const node of nodes) {
    if (node.type === 'text' || node.type === 'mathInline') {
      inlines.push(node);
    } else if (node.type === 'paragraph') {
      flush();
      const line = inlinesToLine(node.content ?? [], math);
      if (line.trim() !== '') blocks.push(line);
    } else if (node.type === 'mathBlock') {
      flush();
      const latex = mathOf(node);
      if (latex !== null) {
        math.push({ latex, display: true });
        blocks.push(`$$${latex}$$`);
      }
    }
    // 모르는 노드는 무시
  }
  flush();
  return blocks;
}

/** 문서 전체 (type 'doc') */
export function docToLatex(doc: JSONNode): string {
  return render(doc.content ?? [], []).join('\n\n');
}

/** 선택 영역의 내용 (Slice.content.toJSON()). 최상위가 블록 노드 배열이거나, 인라인 노드 배열일 수 있다 */
export function fragmentToLatex(nodes: JSONNode[]): string {
  return render(nodes, []).join('\n\n');
}

/** 출력에 들어간 수식(정규화 후)과 블록 여부. 경고 판정용 */
export function collectMathItems(nodes: JSONNode[]): MathItem[] {
  const math: MathItem[] = [];
  render(nodes, math);
  return math;
}

/** 출력에 들어간 수식 latex(정규화 후) 목록 */
export function collectMath(nodes: JSONNode[]): string[] {
  return collectMathItems(nodes).map((m) => m.latex);
}
