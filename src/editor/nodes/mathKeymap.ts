import { Extension } from '@tiptap/core';
import type { ResolvedPos } from '@tiptap/pm/model';
import { isHistoryTransaction } from '@tiptap/pm/history';
import { Plugin, PluginKey, Selection, TextSelection, type EditorState } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import { markMathInsert, mathViewAt, removeStrayEmptyMath } from './mathNodeView';

type Where = 'start' | 'end';

function enterMath(view: EditorView, pos: number, where: Where, insertGroup: string | null = null): boolean {
  const mv = mathViewAt(view, pos);
  if (!mv) return false;
  if (insertGroup) mv.insertGroup = insertGroup;
  mv.focus(where);
  return true;
}

/** 선택 끝의 문장 위치. 선택 끝이 문단 밖이면(전체 선택 등) 가장 가까운 문단 안 위치 */
function textPosAtSelectionEnd(state: EditorState): ResolvedPos | null {
  const $to = state.selection.$to;
  if ($to.parent.inlineContent) return $to;
  const $near = Selection.near($to, -1).$head;
  return $near.parent.inlineContent ? $near : null;
}

/** Ctrl+M: 커서 위치(선택이 있으면 선택 끝)에 빈 인라인 수식을 넣고 바로 들어간다 */
export function insertInlineMath(view: EditorView): boolean {
  const { state } = view;
  const $to = textPosAtSelectionEnd(state);
  if (!$to) return false;
  const type = state.schema.nodes.mathInline;
  if (!$to.parent.canReplaceWith($to.index(), $to.index(), type)) return false;
  const pos = $to.pos;
  const tr = state.tr.insert(pos, type.create({ latex: '' })).scrollIntoView();
  const group = markMathInsert(tr);
  view.dispatch(tr);
  enterMath(view, pos, 'start', group);
  return true;
}

/**
 * Ctrl+Shift+M: 빈 문단이면 그 문단을 블록 수식으로 바꾼다. 문단 끝이면 뒤에, 맨 앞이면 앞에,
 * 중간이면 문단을 나눠 그 사이에 넣는다. 블록 수식 뒤에는 항상 문단이 하나 있게 한다.
 */
export function insertBlockMath(view: EditorView): boolean {
  const { state } = view;
  const $pos = textPosAtSelectionEnd(state);
  if (!$pos || $pos.depth === 0) return false;
  const para = $pos.parent;
  const block = state.schema.nodes.mathBlock.create({ latex: '' });
  const tr = state.tr;
  let blockPos: number;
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
    blockPos = $pos.pos + 1; // 나뉜 두 문단 사이
    tr.insert(blockPos, block);
  }
  const after = blockPos + block.nodeSize;
  if (!tr.doc.resolve(after).nodeAfter?.isTextblock) tr.insert(after, state.schema.nodes.paragraph.create());
  // 문장 커서는 블록 뒤 문단에 둔다 (수식에서 나올 때 다시 정해진다)
  tr.setSelection(TextSelection.create(tr.doc, after + 1)).scrollIntoView();
  const group = markMathInsert(tr);
  view.dispatch(tr);
  enterMath(view, blockPos, 'start', group);
  return true;
}

/** 실행 취소·다시 실행이 편집 중이 아닌 빈 수식을 되살리면 지운다 (removeStrayEmptyMath 참고) */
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
        // 상태 갱신이 끝나고, 수식 안의 실행 취소가 포커스를 정리한 뒤에 본다
        queueMicrotask(() => {
          if (!view.isDestroyed) removeStrayEmptyMath(view);
        });
      },
    }),
  });
}

/** 문장에서 방향키·Backspace·Delete 로 수식에 닿으면 수식 안으로 들어간다 */
const enterMathPlugin = new Plugin({
  key: new PluginKey('enterMath'),
  props: {
    handleKeyDown(view, e) {
      if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return false;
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
