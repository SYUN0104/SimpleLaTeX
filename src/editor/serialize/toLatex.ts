// Document (Tiptap/ProseMirror JSON) → LaTeX string for copy and export (docs/spec.md §3.4).
// A pure function module that does not import the DOM, MathLive or Tiptap.
import { normalizeLatex } from './normalize';

/** Tiptap/ProseMirror JSON (editor.getJSON(), Fragment.toJSON() items) */
export type JSONNode = {
  type: string;
  text?: string;
  attrs?: { latex?: string } & Record<string, unknown>;
  content?: JSONNode[];
};

/** One formula included in the output (for the warning check). display means block math */
export type MathItem = { latex: string; display: boolean };

/** Normalized math latex. null if empty (not output) */
function mathOf(node: JSONNode): string | null {
  const latex = normalizeLatex(node.attrs?.latex ?? '');
  return latex === '' ? null : latex;
}

/** Array of inline nodes → one line */
function inlinesToLine(nodes: JSONNode[], math: MathItem[]): string {
  // Builds a list of pieces, merging consecutive text and dropping empty math
  const pieces: { math: boolean; s: string }[] = [];
  for (const node of nodes) {
    if (node.type === 'text') {
      const last = pieces[pieces.length - 1];
      if (last && !last.math) last.s += node.text ?? '';
      else pieces.push({ math: false, s: node.text ?? '' });
    } else if (node.type === 'mathInline') {
      const latex = mathOf(node);
      if (latex !== null) {
        math.push({ latex, display: false });
        pieces.push({ math: true, s: latex });
      }
    }
  }
  let line = '';
  pieces.forEach((p, idx) => {
    if (p.math) {
      // `$a$$b$` would be read as `$$`, so a space goes between formulas
      if (pieces[idx - 1]?.math) line += ' ';
      line += `$${p.s}$`;
      return;
    }
    // `$` becomes `\$`. A `\` that would hide such a `$` (before a `$`, or before the opening `$` of the following math) becomes `\\`
    const before$ = pieces[idx + 1]?.math === true;
    // (A run of `\` must stay even, so the whole run is doubled)
    const escaped = p.s.replace(/(\\+)(?=\$)/g, '$1$1').replace(/\$/g, '\\$');
    line += before$ ? escaped.replace(/(\\+)$/, '$1$1') : escaped;
  });
  return line;
}

/** Array of nodes that may mix blocks and inlines → list of block strings. Consecutive inlines count as one paragraph */
function render(nodes: JSONNode[], math: MathItem[]): string[] {
  const blocks: string[] = [];
  let inlines: JSONNode[] = [];
  const flush = (): void => {
    const line = inlinesToLine(inlines, math);
    inlines = [];
    if (line.trim() !== '') blocks.push(line);
  };
  for (const node of nodes) {
    if (node.type === 'text' || node.type === 'mathInline') {
      inlines.push(node);
    } else if (node.type === 'paragraph') {
      flush();
      const line = inlinesToLine(node.content ?? [], math);
      if (line.trim() !== '') blocks.push(line);
    } else if (node.type === 'mathBlock') {
      flush();
      const latex = mathOf(node);
      if (latex !== null) {
        math.push({ latex, display: true });
        blocks.push(`$$${latex}$$`);
      }
    }
    // Unknown nodes are ignored
  }
  flush();
  return blocks;
}

/** The whole document (type 'doc') */
export function docToLatex(doc: JSONNode): string {
  return render(doc.content ?? [], []).join('\n\n');
}

/** Content of the selection (Slice.content.toJSON()). The top level may be an array of block nodes or of inline nodes */
export function fragmentToLatex(nodes: JSONNode[]): string {
  return render(nodes, []).join('\n\n');
}

/** Formulas included in the output (after normalization) and whether each is block math. For the warning check */
export function collectMathItems(nodes: JSONNode[]): MathItem[] {
  const math: MathItem[] = [];
  render(nodes, math);
  return math;
}

/** List of math latex included in the output (after normalization) */
export function collectMath(nodes: JSONNode[]): string[] {
  return collectMathItems(nodes).map((m) => m.latex);
}
