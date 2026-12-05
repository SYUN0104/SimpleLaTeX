import katex from 'katex';
import { showNotice } from '../status';
import type { MathItem } from './toLatex';

/**
 * KaTeX 가 파싱하지 못하는 수식의 개수. 정규화한 latex 를 받는다.
 * (MathLive 는 알지만 KaTeX·MathJax 는 모르는 명령도 잡기 위해 MathLive validateLatex 대신 KaTeX 로 본다.
 * 렌더 결과는 쓰지 않으며 공개 API 중 파싱만 하는 것이 없어 renderToString 을 쓴다.)
 */
export function countInvalidMath(items: MathItem[]): number {
  let count = 0;
  for (const { latex, display } of items) {
    try {
      // 블록 수식은 디스플레이 모드로 본다 (`\tag`, `\begin{align*}` 등은 디스플레이 모드에서만 된다)
      katex.renderToString(latex, { throwOnError: true, strict: 'ignore', displayMode: display });
    } catch {
      count++;
    }
  }
  return count;
}

/** 알 수 없는 명령이 든 수식이 있으면 상태 표시줄에 경고한다. 경고했으면 true */
export function warnInvalidMath(items: MathItem[]): boolean {
  const n = countInvalidMath(items);
  if (n > 0) showNotice(`수식 ${n}개에 알 수 없는 명령이 있습니다`);
  return n > 0;
}
