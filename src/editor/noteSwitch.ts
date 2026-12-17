// Opens many notes in one editor. Each note's EditorState is kept in a Map and swapped in with view.updateState,
// so the undo history is per note (setContent is not used because it adds to the history; .omc/plans/phase-4.md, "API check").
import type { Editor } from '@tiptap/core';
import type { Node as PMNode } from '@tiptap/pm/model';
import { EditorState, TextSelection } from '@tiptap/pm/state';
import type { JSONNode } from './serialize/toLatex';
import { focusEditorView, whileReplacingDoc } from './nodes/mathNodeView';
import { showNotice } from './status';

let editor: Editor | null = null;
/** The note currently open in the editor */
let currentId: string | null = null;
/** State of notes opened so far (including the undo history). Lost when the app closes */
const states = new Map<string, EditorState>();
const scrollTops = new Map<string, number>();

export function attachEditor(ed: Editor): void {
  editor = ed;
  currentId = null;
  states.clear();
  scrollTops.clear();
}

export function detachEditor(): void {
  editor = null;
  currentId = null;
  states.clear();
  scrollTops.clear();
}

export const getEditor = (): Editor | null => (editor && !editor.isDestroyed ? editor : null);

/** Current document JSON of a note: from the editor if it is open there, from the kept state if it was opened before. null otherwise */
export function liveDoc(id: string): JSONNode | null {
  const ed = getEditor();
  if (!ed) return null;
  if (id === currentId) return ed.getJSON() as JSONNode;
  const st = states.get(id);
  return st ? (st.doc.toJSON() as JSONNode) : null;
}

/** Discards the state of a closed or deleted note (reopening starts a new history from the stored document) */
export function forgetNote(id: string): void {
  states.delete(id);
  scrollTops.delete(id);
}

/**
 * The note content changed from outside (backup import): discards the kept state, and if the note is open in the editor, reopens it from json
 * (with an empty undo history). The caller cleans up any math being edited before calling. Returns the same as showNote.
 */
export function replaceNote(id: string, json: JSONNode): boolean {
  forgetNote(id);
  if (id !== currentId) return true;
  currentId = null; // Builds a new state instead of keeping the current one
  return showNote(id, json);
}

/** Text position at the start of the document. Placed inside the first paragraph so it does not become a node selection even if the document starts with math */
function startSelection(doc: PMNode): TextSelection {
  let pos = 1;
  for (let i = 0, off = 0; i < doc.childCount; off += doc.child(i).nodeSize, i++) {
    if (doc.child(i).isTextblock) {
      pos = off + 1;
      break;
    }
  }
  return TextSelection.create(doc, pos);
}

/** JSON → document. If it does not fit the schema, opens an empty document and sets readable=false */
function docFromJSON(ed: Editor, json: JSONNode): { doc: PMNode; readable: boolean } {
  const { schema } = ed;
  let doc: PMNode;
  let readable = true;
  try {
    doc = schema.nodeFromJSON(json);
    doc.check();
    // The schema does not check attribute value types. If a math latex is not a string, the note counts as unreadable
    doc.descendants((n) => {
      if ((n.type.name === 'mathInline' || n.type.name === 'mathBlock') && typeof n.attrs.latex !== 'string') {
        throw new TypeError('math latex is not a string');
      }
      return !n.isAtom;
    });
  } catch {
    showNotice('노트를 읽지 못해 빈 노트로 열었습니다 (원본은 보관)', 4000);
    doc = schema.nodeFromJSON({ type: 'doc', content: [{ type: 'paragraph' }] });
    readable = false;
  }
  // There is always a paragraph after block math (docs/spec.md §3.2). A stored or imported document that ends with block math
  // (including one with only block math) gets an empty paragraph at the end, so the caret, Ctrl+A then Ctrl+M, etc. have a text position
  // after it (F-12). It is part of the loaded document, not a transaction, so undo cannot remove it
  const endsWithText = doc.lastChild?.isTextblock ?? false;
  return { doc: endsWithText ? doc : doc.copy(doc.content.addToEnd(schema.nodes.paragraph.create())), readable };
}

/**
 * Opens the document of note id in the editor. A note opened before reuses its state (selection, undo history) as is;
 * a first open builds a new state from json (starting with an empty history). The current note's state is kept.
 * The caller cleans up any math being edited and runs autosave before calling.
 * false if json could not be read with the schema and an empty document was opened (the caller backs up the original before overwriting it).
 *
 * Known issues (not fixed):
 * - The new state's plugins array is a different array even with the same plugins, so PM destroys and recreates the plugin views.
 *   Current plugin views hold no per-note state, so this is harmless.
 * - Closing a tab while an empty math node has focus makes the pre-switch cleanup (leaveFocusedMath) delete that empty math and exit.
 *   That deletion stays only in the closed note's discarded state.
 */
export function showNote(id: string, json: JSONNode): boolean {
  const ed = getEditor();
  if (!ed) return true;
  let readable = true;
  const { view } = ed;
  const host = view.dom.parentElement;
  if (currentId !== null) {
    states.set(currentId, view.state);
    if (host) scrollTops.set(currentId, host.scrollTop);
  }
  let state = states.get(id);
  if (!state) {
    const read = docFromJSON(ed, json);
    readable = read.readable;
    const { doc } = read;
    state = EditorState.create({ schema: ed.schema, doc, plugins: view.state.plugins, selection: startSelection(doc) });
  }
  // Keeps the previous note's math NodeViews from being reused for other nodes of this note
  const next = state;
  whileReplacingDoc(() => view.updateState(next));
  currentId = id;
  if (host) host.scrollTop = scrollTops.get(id) ?? 0;
  focusEditorView(view);
  return readable;
}
