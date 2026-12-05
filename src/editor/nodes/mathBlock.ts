import { Node } from '@tiptap/core';
import { MathNodeView } from './mathNodeView';

export const MathBlock = Node.create({
  name: 'mathBlock',
  group: 'block',
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      latex: {
        default: '',
        parseHTML: (el) => el.getAttribute('data-latex') ?? '',
        renderHTML: (attrs) => ({ 'data-latex': attrs.latex }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div.math-block[data-latex]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', { ...HTMLAttributes, class: 'math-block' }];
  },

  addNodeView() {
    return ({ node, view, getPos }) => new MathNodeView(node, view, getPos, 'block');
  },
});
