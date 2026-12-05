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
 * 문장과 수식을 함께 편집하는 영역. Tiptap 인스턴스는 React 밖에서 직접 만들고, 노트를 바꿀 때도 하나를 계속 쓴다
 * (노트별 state 를 바꿔 끼운다, noteSwitch.ts). fontSize 는 배율을 곱한 편집 영역 글자 크기(px).
 */
export function Editor({ fontSize }: { fontSize: number }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const editor = new TiptapEditor({
      element: hostRef.current,
      extensions: [Document, Paragraph, Text, UndoRedo, MathInline, MathBlock, MathKeymap, LatexClipboard],
      content: { type: 'doc', content: [{ type: 'paragraph' }] },
    });
    // 선택된 노트를 열고 편집기에 포커스를 준다
    const detach = attachEditor(editor);
    // 테스트가 문서·노트 상태를 읽을 수 있게 개발 모드에서만 노출한다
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
