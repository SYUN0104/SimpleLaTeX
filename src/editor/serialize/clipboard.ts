import { Extension } from '@tiptap/core';
import { Fragment, Slice, type Node as PMNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { collectMathItems, fragmentToLatex, type JSONNode } from './toLatex';
import { warnInvalidMath } from './validate';

/** Internal format that keeps math as math when cutting and pasting inside the app (a Slice.toJSON string) */
export const INTERNAL_MIME = 'application/x-simplelatex+json';

function contentJson(content: Fragment): JSONNode[] {
  return (content.toJSON() ?? []) as JSONNode[];
}

/**
 * Copy, cut and paste on the text side.
 * text/plain gets Markdown+LaTeX, the internal MIME gets the slice JSON. text/html is not written
 * (Obsidian and others read the HTML first, and the math disappears).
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
              // Checks that every descendant node fits the schema and that each math latex is a string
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
