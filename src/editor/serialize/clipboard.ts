import { Extension } from '@tiptap/core';
import { Fragment, Slice, type Node as PMNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import { collectMathItems, fragmentToLatex, type JSONNode } from './toLatex';
import { warnInvalidMath } from './validate';

/** Internal format that keeps math as math when cutting and pasting inside the app (a Slice.toJSON string) */
export const INTERNAL_MIME = 'application/x-simplelatex+json';

function contentJson(content: Fragment): JSONNode[] {
  return (content.toJSON() ?? []) as JSONNode[];
}

/**
 * C-05: a dragged selection carries only the text Ctrl+C gives (text/plain), no text/html.
 * ProseMirror's own dragstart handler (prosemirror-view `handlers.dragstart`) writes text/html (the serialized slice, where math is an
 * empty span: Obsidian and others read the HTML first and the math disappears) and text/plain, and stores the dragged slice in
 * `view.dragging`. It cannot be told to skip the HTML, so this runs after it and rewrites the data: a bubble listener on view.dom runs
 * after ProseMirror's, which `initInput` registers in the EditorView constructor before any plugin view exists.
 * Only a drag ProseMirror started for this very event is touched (`view.dragging` replaced during it); an event it ignored (inside a math
 * node view, whose stopEvent returns true) keeps the browser's data. A drop inside the editor reads `view.dragging`, not the
 * dataTransfer, so it still moves the content with its math.
 */
function attachPlainDrag(view: EditorView): () => void {
  let before: EditorView['dragging'] = null;
  const capture = (): void => {
    before = view.dragging;
  };
  const after = (event: DragEvent): void => {
    const dragging = view.dragging;
    const data = event.dataTransfer;
    if (!dragging || dragging === before || !data) return;
    try {
      data.clearData('text/html');
      // The same text as the copy handler below (no unknown-command notice: a drag is often a move inside the editor)
      data.setData('text/plain', fragmentToLatex(contentJson(dragging.slice.content)));
    } catch {
      // A browser that refuses the change keeps ProseMirror's data (its text/plain already comes from clipboardTextSerializer)
    }
  };
  view.dom.addEventListener('dragstart', capture, true);
  view.dom.addEventListener('dragstart', after);
  return () => {
    view.dom.removeEventListener('dragstart', capture, true);
    view.dom.removeEventListener('dragstart', after);
  };
}

/**
 * Copy, cut, paste and drag on the text side.
 * On copy and cut, text/plain gets Markdown+LaTeX and the internal MIME gets the slice JSON; a drag carries the same text/plain only.
 * text/html is never written (Obsidian and others read the HTML first, and the math disappears).
 */
export const LatexClipboard = Extension.create({
  name: 'latexClipboard',

  addProseMirrorPlugins() {
    const key = new PluginKey('latexClipboard');
    const copyOrCut = (cut: boolean) => (view: EditorView, event: Event): boolean => {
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
        view: (view) => ({ destroy: attachPlainDrag(view) }),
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
