import 'mathlive/fonts.css';
import { MathfieldElement } from 'mathlive';
import { buildShortcuts } from './shortcuts';
import { normalizeLatex } from '../serialize/normalize';
import { warnInvalidMath } from '../serialize/validate';

export type MathDisplay = 'inline' | 'block';

/** 앱 시작 시 한 번 부른다. 폰트는 위의 fonts.css 를 Vite가 번들하고, 소리는 끈다. */
export function initMathLive(): void {
  MathfieldElement.fontsDirectory = null;
  MathfieldElement.soundsDirectory = null;
  MathfieldElement.keypressSound = null;
  MathfieldElement.plonkSound = null;
}

function applyOptions(mf: MathfieldElement, display: MathDisplay): void {
  mf.mathVirtualKeyboardPolicy = 'manual';
  mf.defaultMode = display === 'inline' ? 'inline-math' : 'math';
  mf.menuItems = [];
  mf.popoverPolicy = 'off';
  mf.environmentPopoverPolicy = 'off';
  mf.inlineShortcuts = buildShortcuts(mf.inlineShortcuts);
  // 기본 훅은 새 글자에 바로 앞 글자의 스타일을 물려준다 (\mathrm{d} 뒤 x 가 곧은 글씨가 됨).
  // 끄고, 굵게·곧게는 styledPlaceholder.ts 가 bf·rm 빈칸에만 입힌다.
  // (null 은 옵션 병합에서 함수가 아닌 값으로 바뀌어 "hook is not a function" 오류가 난다)
  mf.onInsertStyle = () => ({});
  // 수식 안 복사(Ctrl+C·잘라내기)의 text/plain. 문장 쪽 복사와 같은 모양으로 맞춘다
  mf.onExport = (_mf, latex) => {
    const body = normalizeLatex(latex);
    if (body === '') return '';
    warnInvalidMath([{ latex: body, display: display === 'block' }]);
    return display === 'inline' ? `$${body}$` : `$$${body}$$`;
  };
}

/**
 * 옵션은 마운트 뒤에만 쓸 수 있다 (전이면 "Mathfield not mounted").
 * 마운트 전이면 mount 이벤트를 기다린다.
 * DOM에서 떼었다 다시 붙으면 MathLive가 내부 필드를 새로 만들므로, 호출한 쪽이 mount 때마다 다시 부른다.
 */
export function configureMathfield(mf: MathfieldElement, display: MathDisplay): Promise<void> {
  try {
    applyOptions(mf, display);
    return Promise.resolve();
  } catch {
    // 아직 마운트 전
  }
  return new Promise((resolve) => {
    mf.addEventListener(
      'mount',
      () => {
        applyOptions(mf, display);
        resolve();
      },
      { once: true },
    );
  });
}

/**
 * mf.focus() 는 실제 포커스를 60ms 늦게 옮겨 그 사이 키 입력이 문장으로 샌다.
 * 내부 keyboard-sink 에 직접 포커스를 주면 즉시 옮겨진다 (내부 구조라 MathLive 버전 고정 전제).
 * where 를 주지 않으면 캐럿은 전에 있던 자리에 둔다.
 */
export function focusMathfield(mf: MathfieldElement, where?: 'start' | 'end'): void {
  const sink = mf.shadowRoot?.querySelector<HTMLElement>('[part=keyboard-sink]');
  if (sink) sink.focus({ preventScroll: true });
  else mf.focus();
  if (where) mf.executeCommand(where === 'start' ? 'moveToMathfieldStart' : 'moveToMathfieldEnd');
}
