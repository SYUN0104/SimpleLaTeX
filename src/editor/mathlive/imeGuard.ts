import type { MathfieldElement } from 'mathlive';

const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힯]/;

/**
 * Blocks Korean input inside math.
 * MathLive sends a cancelable beforeinput to the host before changing its content. It is canceled if data contains Hangul.
 * The notice is also shown when an IME composition starts. Returns a detach function.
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
