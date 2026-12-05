import { useEffect, useRef } from 'react';
import { Editor as TiptapEditor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { UndoRedo } from '@tiptap/extensions';
import { MathInline } from './nodes/mathInline';
import { MathBlock } from './nodes/mathBlock';
import { MathKeymap } from './nodes/mathKeymap';
import { LatexClipboard } from './serialize/clipboard';
import { attachEditor, devNotes } from '../state/workspace';

/**
 * Editor area for text and math together. The Tiptap instance is created directly outside React, and the same one is kept when the note changes
 * (each note's state is swapped in, noteSwitch.ts). fontSize is the editor area font size (px) with the zoom applied.
 */
export function Editor({ fontSize }: { fontSize: number }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const editor = new TiptapEditor({
      element: hostRef.current,
      extensions: [Document, Paragraph, Text, UndoRedo, MathInline, MathBlock, MathKeymap, LatexClipboard],
      content: { type: 'doc', content: [{ type: 'paragraph' }] },
    });
    // Opens the selected note and focuses the editor
    const detach = attachEditor(editor);
    // Exposed only in dev mode so tests can read the document and note state
    const devWindow = window as unknown as { __simplelatex?: { editor: TiptapEditor; notes: typeof devNotes } };
    if (import.meta.env.DEV) devWindow.__simplelatex = { editor, notes: devNotes };
    return () => {
      if (devWindow.__simplelatex?.editor === editor) delete devWindow.__simplelatex;
      detach();
      editor.destroy();
    };
  }, []);

  return <div id="editor" className="editor" ref={hostRef} style={{ fontSize: `${fontSize}px` }} />;
}
