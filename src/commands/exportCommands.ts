import type { Editor } from '@tiptap/core';
import { commitFocusedMath } from '../editor/nodes/mathNodeView';
import { collectMathItems, docToLatex, type JSONNode } from '../editor/serialize/toLatex';
import { warnInvalidMath } from '../editor/serialize/validate';
import { showNotice } from '../editor/status';

/**
 * Commits the focused math to the document and returns the document JSON.
 * If the focus is in a math field whose content was all deleted, the document still holds the value from before the deletion,
 * so only that math node is set to empty in an undispatched copy, and the copy is serialized.
 */
function currentDocJson(editor: Editor): JSONNode {
  const emptyPos = commitFocusedMath();
  if (emptyPos === null) return editor.getJSON() as JSONNode;
  const node = editor.state.doc.nodeAt(emptyPos);
  if (!node) return editor.getJSON() as JSONNode;
  const tr = editor.state.tr.setNodeMarkup(emptyPos, undefined, { ...node.attrs, latex: '' });
  return tr.doc.toJSON() as JSONNode;
}

/** Ctrl+Shift+C: copies the whole document to the clipboard as LaTeX */
export function copyAllAsLatex(editor: Editor): Promise<void> {
  // Synchronous. writeText is called right away without await so the user activation is still alive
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
 * Ctrl+S: downloads the whole document as a .md file (one line break at the end).
 * The file name is decided after the math is committed (committing can change the auto title).
 */
export function exportMarkdown(editor: Editor, fileName: () => string): void {
  const doc = currentDocJson(editor);
  const text = docToLatex(doc) + '\n';
  warnInvalidMath(collectMathItems(doc.content ?? []));
  downloadFile(fileName(), text, 'text/markdown;charset=utf-8');
}

/** Downloads text as a file (Ctrl+S, backup export) */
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
