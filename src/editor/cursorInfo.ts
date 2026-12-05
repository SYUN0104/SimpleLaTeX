// Line, column and character count for the status bar (docs/spec.md §2.5). Pure functions over ProseMirror nodes.
import type { Node as PMNode } from '@tiptap/pm/model';

export interface CursorInfo {
  readonly line: number;
  readonly col: number;
}

/** Number of columns before offset inside a block (text counts code points, an inline math node counts as one) */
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
 * Line: index of the top-level block (from 1; a block math node is one line). Column: position inside that block + 1.
 * With a range selection, uses its end (to). While math is being edited, the caller passes that math node's position as from=to.
 */
export function cursorInfo(doc: PMNode, selection: { readonly from: number; readonly to: number }): CursorInfo {
  const to = Math.max(0, Math.min(selection.to, doc.content.size));
  const $to = doc.resolve(to);
  if ($to.depth === 0) {
    // Between blocks: the end of a range counts as the block before, a caret (math position) as the block after
    const index = $to.index(0);
    const before = $to.nodeBefore;
    if (selection.from < to && before) {
      return { line: index, col: before.isTextblock ? columnsBefore(before, before.content.size) + 1 : 1 };
    }
    return { line: Math.min(index, Math.max(doc.childCount - 1, 0)) + 1, col: 1 };
  }
  return { line: $to.index(0) + 1, col: columnsBefore($to.node(1), $to.pos - $to.start(1)) + 1 };
}

/** Character count of the text: excludes math and line breaks between paragraphs, includes spaces, counts code points */
export function charCount(doc: PMNode): number {
  let n = 0;
  doc.descendants((node) => {
    if (node.isText) n += [...node.text!].length;
    return true;
  });
  return n;
}
