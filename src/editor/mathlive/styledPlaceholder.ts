import type { MathfieldElement, Style } from 'mathlive';

/**
 * MathLive는 \mathbf, \mathrm 을 묶음이 아니라 글자마다 붙는 스타일로 다룬다.
 * 그래서 단축어 `bf` → \mathbf{□} 의 빈칸에 글자를 치면 빈칸이 새 글자로 바뀌며 스타일이 사라진다
 * (`bf` `F` → `F`). onInsertStyle 훅이 돌려주는 스타일은 반영되지 않아(0.111.4 실측),
 * 캐럿이 스타일 있는 빈칸을 고른 순간 그 자리와 스타일을 기억했다가,
 * 그 자리에 글자가 들어오면 applyStyle 로 입힌다.
 *
 * MathLive의 selection-change·input 이벤트는 늦게 오고(빠르게 치면 다음 글자가 이미 들어가 있음),
 * 단축어 변환 자체도 input 을 낸다. 그래서 캐럿 위치가 아니라
 * "기억한 자리에 스타일 없는 글자 하나가 있는가"로 판단한다.
 */
const STYLED_PLACEHOLDERS: ReadonlyArray<[RegExp, Style]> = [
  [/^\\(?:mathbf|bm|boldsymbol)\{\\placeholder\{\}\}$/, { variantStyle: 'bold' }],
  [/^\\mathrm\{\\placeholder\{\}\}$/, { variant: 'normal', variantStyle: 'up' }],
];
const PLAIN_CHAR = /^[A-Za-z0-9]$/;

function styleOf(latex: string): Style | null {
  for (const [re, style] of STYLED_PLACEHOLDERS) if (re.test(latex)) return style;
  return null;
}

/**
 * NodeView 의 문서 반영(input 리스너)보다 먼저 붙여야 스타일이 입혀진 값이 문서에 들어간다.
 * reset: 필드 값을 프로그램으로 바꿀 때(실행 취소 등) 반드시 부른다. silenceNotifications 로 바꾸면 input 이 나지 않아
 * 기억한 빈칸이 지워지지 않고, 빈칸 수가 줄어든 것을 "채워졌다"로 오인해 엉뚱한 글자에 스타일을 입힌다.
 */
export function attachStyledPlaceholderFix(mf: MathfieldElement): { detach: () => void; reset: () => void } {
  /**
   * placeholders: 기억할 때 값에 있던 빈칸 수. 빈칸이 실제로 글자로 바뀌었는지(수가 줄었는지) 확인하는 데 쓴다.
   * null 이면 rm 이어 치기 (빈칸 없이 바로 다음 자리 글자에 입힌다).
   */
  let pending: { style: Style; at: number; placeholders: number | null } | null = null;
  const countPlaceholders = () => mf.value.split('\\placeholder').length - 1;

  const onSelectionChange = () => {
    const [start, end] = mf.selection.ranges[0];
    const style = start === end ? null : styleOf(mf.getValue(start, end, 'latex'));
    if (style) {
      pending = { style, at: Math.min(start, end), placeholders: countPlaceholders() };
      return;
    }
    if (!pending) return;
    // 캐럿이 빈칸을 채우지 않고 떠났거나(빈칸 수 그대로), 이어 치던 자리 앞으로 돌아가면 잊는다
    const leftPlaceholder = pending.placeholders !== null && countPlaceholders() >= pending.placeholders;
    if (leftPlaceholder || Math.max(start, end) < pending.at) pending = null;
  };

  const onInput = (e: Event) => {
    if (!pending) return;
    const type = (e as InputEvent).inputType ?? '';
    if (type.startsWith('delete') || type.startsWith('history')) {
      pending = null;
      return;
    }
    const p = pending;
    if (p.placeholders !== null && countPlaceholders() >= p.placeholders) return; // 빈칸이 아직 그대로
    if (p.at + 1 > mf.lastOffset) return;
    if (!PLAIN_CHAR.test(mf.getValue(p.at, p.at + 1, 'latex'))) return; // 아직 빈칸이거나 다른 것
    mf.applyStyle(p.style, { range: [p.at, p.at + 1] });
    // 곧은 글씨(rm)는 단위·첨자처럼 여러 글자로 쓰므로 바로 이어 치는 글자에도 계속 입힌다
    pending = p.style.variantStyle === 'up' ? { style: p.style, at: p.at + 1, placeholders: null } : null;
    onInput(e); // 빠르게 쳐서 다음 글자가 이미 들어와 있으면 이어서 처리
  };

  const onBlur = () => {
    pending = null;
  };

  mf.addEventListener('selection-change', onSelectionChange);
  mf.addEventListener('input', onInput);
  mf.addEventListener('blur', onBlur);
  return {
    detach: () => {
      mf.removeEventListener('selection-change', onSelectionChange);
      mf.removeEventListener('input', onInput);
      mf.removeEventListener('blur', onBlur);
    },
    reset: () => {
      pending = null;
    },
  };
}
