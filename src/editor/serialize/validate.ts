import katex from 'katex';
import { showNotice } from '../status';
import type { MathItem } from './toLatex';

/**
 * Number of formulas KaTeX cannot parse. Takes normalized latex.
 * (Checks with KaTeX instead of MathLive validateLatex, to also catch commands MathLive knows but KaTeX and MathJax do not.
 * The render output is not used; renderToString is used because no public API only parses.)
 */
export function countInvalidMath(items: MathItem[]): number {
  let count = 0;
  for (const { latex, display } of items) {
    try {
      // Block math is checked in display mode (`\tag`, `\begin{align*}` and the like work only in display mode)
      katex.renderToString(latex, { throwOnError: true, strict: 'ignore', displayMode: display });
    } catch {
      count++;
    }
  }
  return count;
}

/** Warns in the status bar if any formula contains unknown commands. True if it warned */
export function warnInvalidMath(items: MathItem[]): boolean {
  const n = countInvalidMath(items);
  if (n > 0) showNotice(`수식 ${n}개에 알 수 없는 명령이 있습니다`);
  return n > 0;
}
