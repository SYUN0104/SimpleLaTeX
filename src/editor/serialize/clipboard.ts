import { Extension } from '@tiptap/core';
import { Fragment, Slice, type Node as PMNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { collectMathItems, fragmentToLatex, type JSONNode } from './toLatex';
import { warnInvalidMath } from './validate';

/** 앱 안 잘라내기·붙여넣기에서 수식을 수식으로 남기는 내부용 형식 (Slice.toJSON 문자열) */
export const INTERNAL_MIME = 'application/x-simplelatex+json';

function contentJson(content: Fragment): JSONNode[] {
  return (content.toJSON() ?? []) as JSONNode[];
}

/**
 * 문장 쪽 복사·잘라내기·붙여넣기.
 * text/plain 은 마크다운+LaTeX, 내부용 MIME 은 슬라이스 JSON. text/html 은 쓰지 않는다
 * (Obsidian 등이 HTML 을 먼저 읽어 수식이 사라진다).
 */
export const LatexClipboard = Extension.create({
  name: 'latexClipboard',

  addProseMirrorPlugins() {
    const key = new PluginKey('latexClipboard');
    const copyOrCut = (cut: boolean) => (view: import('@tiptap/pm/view').EditorView, event: Event): boolean => {
      const { clipboardData } = event as ClipboardEvent;
      const { selection } = view.state;
      if (!clipboardData || selection.empty) return false;
      const slice = selection.content();
      const nodes = contentJson(slice.content);
      event.preventDefault();
      clipboardData.clearData();
      clipboardData.setData('text/plain', fragmentToLatex(nodes));
      clipboardData.setData(INTERNAL_MIME, JSON.stringify(slice.toJSON()));
      warnInvalidMath(collectMathItems(nodes));
      if (cut && view.editable) {
        view.dispatch(view.state.tr.deleteSelection().scrollIntoView().setMeta('uiEvent', 'cut'));
      }
      return true;
    };

    return [
      new Plugin({
        key,
        props: {
          clipboardTextSerializer: (slice) => fragmentToLatex(contentJson(slice.content)),
          handleDOMEvents: {
            copy: copyOrCut(false),
            cut: copyOrCut(true),
          },
          handlePaste: (view, event) => {
            const json = event.clipboardData?.getData(INTERNAL_MIME);
            if (!json) return false;
            try {
              const parsed: unknown = JSON.parse(json);
              if (parsed === null || typeof parsed !== 'object') return false;
              const slice = Slice.fromJSON(view.state.schema, parsed);
              if (slice.size === 0) return false;
              // 모든 하위 노드가 스키마에 맞는지, 수식 latex 가 문자열인지 검사한다
              let valid = true;
              const check = (n: PMNode): void => {
                n.check();
                if ((n.type.name === 'mathInline' || n.type.name === 'mathBlock') && typeof n.attrs.latex !== 'string') {
                  valid = false;
                }
                n.forEach(check);
              };
              slice.content.forEach(check);
              if (!valid) return false;
              view.dispatch(
                view.state.tr.replaceSelection(slice).scrollIntoView().setMeta('paste', true).setMeta('uiEvent', 'paste'),
              );
              return true;
            } catch {
              return false;
            }
          },
        },
      }),
    ];
  },
});
