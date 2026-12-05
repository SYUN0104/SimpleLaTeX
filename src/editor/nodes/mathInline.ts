import { Node } from '@tiptap/core';
import { MathNodeView } from './mathNodeView';

export const MathInline = Node.create({
  name: 'mathInline',
  group: 'inline',
  inline: true,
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
    return [{ tag: 'span.math-inline[data-latex]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', { ...HTMLAttributes, class: 'math-inline' }];
  },

  addNodeView() {
    return ({ node, view, getPos }) => new MathNodeView(node, view, getPos, 'inline');
  },
});
