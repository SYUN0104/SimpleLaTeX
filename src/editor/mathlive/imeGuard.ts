import type { MathfieldElement } from 'mathlive';

const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힯]/;

/**
 * 수식 안 한글 입력을 막는다.
 * MathLive는 내용을 바꾸기 전에 호스트에 취소 가능한 beforeinput 을 보낸다. data 에 한글이 있으면 취소한다.
 * IME 조합이 시작될 때도 안내한다. 반환값은 해제 함수.
 */
export function attachImeGuard(mf: MathfieldElement, onBlocked: () => void): () => void {
  const onBeforeInput = (e: Event) => {
    const data = (e as InputEvent).data ?? '';
    if (!HANGUL.test(data)) return;
    e.preventDefault();
    onBlocked();
  };
  const onCompositionStart = () => onBlocked();
  mf.addEventListener('beforeinput', onBeforeInput, { capture: true });
  mf.addEventListener('compositionstart', onCompositionStart, { capture: true });
  return () => {
    mf.removeEventListener('beforeinput', onBeforeInput, { capture: true });
    mf.removeEventListener('compositionstart', onCompositionStart, { capture: true });
  };
}
