import type { Editor } from '@tiptap/core';
import { commitFocusedMath, completeFocusedLatex } from '../editor/nodes/mathNodeView';
import { collectMathItems, docToLatex, type JSONNode } from '../editor/serialize/toLatex';
import { warnInvalidMath } from '../editor/serialize/validate';
import { showNotice } from '../editor/status';
import { safeFileName, titleFromDoc } from '../state/notes';
import { activeTitleEdited } from '../state/workspace';

/** The document to export, and whether it is a copy that differs from the editor's document */
interface ExportDoc {
  readonly doc: JSONNode;
  readonly copy: boolean;
}

/**
 * Commits the focused math to the document and returns the document JSON.
 * A LaTeX command still being typed after `\` is completed first, in the field itself, as on reload and note switch (so what is exported is
 * what is on screen; the math keeps the focus and the next letter goes after the command).
 * If the focus is in a math field whose content was all deleted, the document still holds the value from before the deletion,
 * so only that math node is set to empty in an undispatched copy, and the copy is serialized.
 */
function currentDoc(editor: Editor): ExportDoc {
  completeFocusedLatex();
  const emptyPos = commitFocusedMath();
  const node = emptyPos === null ? null : editor.state.doc.nodeAt(emptyPos);
  if (emptyPos === null || !node) return { doc: editor.getJSON() as JSONNode, copy: false };
  const tr = editor.state.tr.setNodeMarkup(emptyPos, undefined, { ...node.attrs, latex: '' });
  return { doc: tr.doc.toJSON() as JSONNode, copy: true };
}

/**
 * Title for the exported file. The note's auto title follows the editor's document, which still holds the emptied math's last value; when
 * the export is that copy, the auto title is taken from the copy (F-09). A title set by hand is always kept, even when it happens to equal
 * the auto title of the document.
 */
function exportTitle(noteTitle: string, exported: ExportDoc): string {
  if (!exported.copy || activeTitleEdited()) return noteTitle;
  return titleFromDoc(exported.doc);
}

/**
 * Ctrl+Shift+C and the copy icon: copies the whole document to the clipboard as LaTeX.
 * When the LaTeX text of the whole note is empty (C-06), the clipboard is left alone and no notice is shown. The check is on the exported
 * text, after the focused math is committed and a command being typed is completed, so it sees what is on screen.
 */
export function copyAllAsLatex(editor: Editor): Promise<void> {
  // Synchronous. writeText is called right away without await so the user activation is still alive
  const { doc } = currentDoc(editor);
  const text = docToLatex(doc);
  if (text === '') return Promise.resolve();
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
 * Ctrl+S: downloads the whole document as a .md file (one line break at the end), named after the note title.
 * The title is read after the math is committed (committing can change the auto title).
 */
export function exportMarkdown(editor: Editor, noteTitle: () => string): void {
  const exported = currentDoc(editor);
  const text = docToLatex(exported.doc) + '\n';
  warnInvalidMath(collectMathItems(exported.doc.content ?? []));
  const fileName = `${safeFileName(exportTitle(noteTitle(), exported))}.md`;
  downloadFile(fileName, text, 'text/markdown;charset=utf-8');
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
