import type { Editor } from '@tiptap/core';
import { commitFocusedMath } from '../editor/nodes/mathNodeView';
import { collectMathItems, docToLatex, type JSONNode } from '../editor/serialize/toLatex';
import { warnInvalidMath } from '../editor/serialize/validate';
import { showNotice } from '../editor/status';

/**
 * 포커스된 수식을 문서에 반영하고 문서 JSON 을 돌려준다.
 * 내용을 다 지운 수식에 포커스가 있으면 문서에는 지우기 전 값이 남아 있으므로,
 * dispatch 하지 않은 사본에서 그 수식만 빈 값으로 바꿔 직렬화한다.
 */
function currentDocJson(editor: Editor): JSONNode {
  const emptyPos = commitFocusedMath();
  if (emptyPos === null) return editor.getJSON() as JSONNode;
  const node = editor.state.doc.nodeAt(emptyPos);
  if (!node) return editor.getJSON() as JSONNode;
  const tr = editor.state.tr.setNodeMarkup(emptyPos, undefined, { ...node.attrs, latex: '' });
  return tr.doc.toJSON() as JSONNode;
}

/** Ctrl+Shift+C: 문서 전체를 LaTeX 로 클립보드에 복사한다 */
export function copyAllAsLatex(editor: Editor): Promise<void> {
  // 동기. 사용자 활성화가 살아 있도록 writeText 는 await 없이 바로 부른다
  const doc = currentDocJson(editor);
  const text = docToLatex(doc);
  const invalid = warnInvalidMath(collectMathItems(doc.content ?? []));
  let write: Promise<void>;
  try {
    write = navigator.clipboard.writeText(text);
  } catch (e) {
    write = Promise.reject(e);
  }
  return write.then(
    () => {
      if (!invalid) showNotice('전체를 LaTeX로 복사했습니다');
    },
    () => showNotice('복사하지 못했습니다'),
  );
}

/**
 * Ctrl+S: 문서 전체를 .md 파일로 내려받는다 (끝에 줄바꿈 하나).
 * 파일 이름은 수식을 반영한 뒤에 정한다 (반영으로 자동 제목이 바뀔 수 있다).
 */
export function exportMarkdown(editor: Editor, fileName: () => string): void {
  const doc = currentDocJson(editor);
  const text = docToLatex(doc) + '\n';
  warnInvalidMath(collectMathItems(doc.content ?? []));
  downloadFile(fileName(), text, 'text/markdown;charset=utf-8');
}

/** 글자를 파일로 내려받는다 (Ctrl+S, 백업 내보내기) */
export function downloadFile(fileName: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
