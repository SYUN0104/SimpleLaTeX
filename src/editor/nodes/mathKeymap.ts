import { Extension } from '@tiptap/core';
import type { ResolvedPos } from '@tiptap/pm/model';
import { isHistoryTransaction } from '@tiptap/pm/history';
import { Plugin, PluginKey, Selection, TextSelection, type EditorState } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import { markMathInsert, mathViewAt, removeStrayEmptyMath, type MathInsert } from './mathNodeView';

type Where = 'start' | 'end';

function enterMath(view: EditorView, pos: number, where: Where, insert: MathInsert | null = null): boolean {
  const mv = mathViewAt(view, pos);
  if (!mv) return false;
  if (insert) mv.insert = insert;
  mv.focus(where);
  return true;
}

/** Text position at the selection end. If the selection end is outside a paragraph (select all, etc.), the nearest position inside a paragraph */
function textPosAtSelectionEnd(state: EditorState): ResolvedPos | null {
  const $to = state.selection.$to;
  if ($to.parent.inlineContent) return $to;
  const $near = Selection.near($to, -1).$head;
  return $near.parent.inlineContent ? $near : null;
}

/** Ctrl+M: inserts an empty inline math node at the cursor (at the selection end if there is a selection) and enters it at once */
export function insertInlineMath(view: EditorView): boolean {
  const { state } = view;
  const $to = textPosAtSelectionEnd(state);
  if (!$to) return false;
  const type = state.schema.nodes.mathInline;
  if (!$to.parent.canReplaceWith($to.index(), $to.index(), type)) return false;
  const pos = $to.pos;
  const tr = state.tr.insert(pos, type.create({ latex: '' })).scrollIntoView();
  const insert = markMathInsert(view, tr, pos);
  view.dispatch(tr);
  enterMath(view, pos, 'start', insert);
  return true;
}

/**
 * Ctrl+Shift+M: in an empty paragraph, turns that paragraph into block math. At the end of a paragraph it inserts after it, at the start before it,
 * and in the middle it splits the paragraph and inserts between the halves. A paragraph always follows a block math node.
 */
export function insertBlockMath(view: EditorView): boolean {
  const { state } = view;
  const $pos = textPosAtSelectionEnd(state);
  if (!$pos || $pos.depth === 0) return false;
  const para = $pos.parent;
  const block = state.schema.nodes.mathBlock.create({ latex: '' });
  const tr = state.tr;
  let blockPos: number;
  let split = false;
  if (para.content.size === 0) {
    blockPos = $pos.before();
    tr.replaceWith(blockPos, $pos.after(), block);
  } else if ($pos.parentOffset === para.content.size) {
    blockPos = $pos.after();
    tr.insert(blockPos, block);
  } else if ($pos.parentOffset === 0) {
    blockPos = $pos.before();
    tr.insert(blockPos, block);
  } else {
    tr.split($pos.pos);
    split = true;
    blockPos = $pos.pos + 1; // Between the two split paragraphs
    tr.insert(blockPos, block);
  }
  const after = blockPos + block.nodeSize;
  if (!tr.doc.resolve(after).nodeAfter?.isTextblock) tr.insert(after, state.schema.nodes.paragraph.create());
  // The text cursor goes into the paragraph after the block (it is set again on exiting the math)
  tr.setSelection(TextSelection.create(tr.doc, after + 1)).scrollIntoView();
  const insert = markMathInsert(view, tr, $pos.pos, split);
  view.dispatch(tr);
  enterMath(view, blockPos, 'start', insert);
  return true;
}

/** If undo or redo restores an empty math node that is not being edited, deletes it (see removeStrayEmptyMath) */
function strayEmptyMathPlugin(): Plugin {
  let afterHistory = false;
  return new Plugin({
    key: new PluginKey('strayEmptyMath'),
    appendTransaction(trs) {
      if (trs.some(isHistoryTransaction)) afterHistory = true;
      return null;
    },
    view: () => ({
      update(view) {
        if (!afterHistory) return;
        afterHistory = false;
        // Checks after the state update finishes and after an undo inside math has settled the focus
        queueMicrotask(() => {
          if (!view.isDestroyed) removeStrayEmptyMath(view);
        });
      },
    }),
  });
}

/**
 * When arrow keys, Backspace or Delete in the text reach a math node, enters the math.
 * Shift+Backspace counts as Backspace (Tiptap's keymap deletes with it as with Backspace, so it must not delete a whole formula either, D-12);
 * Shift with the other keys is left alone (selection).
 */
const enterMathPlugin = new Plugin({
  key: new PluginKey('enterMath'),
  props: {
    handleKeyDown(view, e) {
      if ((e.shiftKey && e.key !== 'Backspace') || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return false;
      const sel = view.state.selection;
      if (!(sel instanceof TextSelection) || !sel.empty) return false;
      const $p = sel.$from;
      if ($p.depth === 0) return false;
      const atStart = $p.parentOffset === 0;
      const atEnd = $p.parentOffset === $p.parent.content.size;
      const doc = view.state.doc;
      const prevBlock = () => {
        const n = doc.resolve($p.before()).nodeBefore;
        return n?.type.name === 'mathBlock' ? $p.before() - n.nodeSize : null;
      };
      const nextBlock = () => {
        const n = doc.resolve($p.after()).nodeAfter;
        return n?.type.name === 'mathBlock' ? $p.after() : null;
      };
      const inlineBefore = () => ($p.nodeBefore?.type.name === 'mathInline' ? $p.pos - $p.nodeBefore.nodeSize : null);
      const inlineAfter = () => ($p.nodeAfter?.type.name === 'mathInline' ? $p.pos : null);
      const go = (pos: number | null, where: Where) => pos !== null && enterMath(view, pos, where);

      switch (e.key) {
        case 'ArrowRight':
        case 'Delete':
          return go(inlineAfter(), 'start') || (atEnd && go(nextBlock(), 'start'));
        case 'ArrowLeft':
        case 'Backspace':
          return go(inlineBefore(), 'end') || (atStart && go(prevBlock(), 'end'));
        case 'ArrowDown':
          return view.endOfTextblock('down') && go(nextBlock(), 'start');
        case 'ArrowUp':
          return view.endOfTextblock('up') && go(prevBlock(), 'end');
        default:
          return false;
      }
    },
  },
});

export const MathKeymap = Extension.create({
  name: 'mathKeymap',
  priority: 1000,

  addKeyboardShortcuts() {
    return {
      'Mod-m': () => insertInlineMath(this.editor.view),
      'Mod-Shift-m': () => insertBlockMath(this.editor.view),
    };
  },

  addProseMirrorPlugins() {
    return [enterMathPlugin, strayEmptyMathPlugin()];
  },
});
