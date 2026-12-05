import type { MathfieldElement } from 'mathlive';

/**
 * `vec` `hat` `dot` `ddot` `bar` `tilde` 단축어는 \vec{□} 처럼 빈칸 안으로 들어가는데,
 * MathLive는 그 뒤로 치는 것을 계속 장식 안에 넣는다 (`vec a = ...` → `\vec{a=...}`).
 * 물리 풀이에서는 장식이 거의 한 글자(또는 \theta 같은 그리스 문자)에만 붙으므로,
 * 장식 안 끝에서 글자가 아닌 키(= + / ^ _ 숫자 등)를 누르면 먼저 장식 밖으로 나간 뒤 입력되게 한다.
 * 글자는 계속 안에 들어가야 `dot theta` → \dot{\theta} 같은 단축어가 동작한다.
 *
 * 캐럿이 장식 안에 있는지는 공개 API로 알 수 없어 MathLive 내부 모델을 읽는다
 * (0.111.4 고정 전제. 구조가 다르면 아무 일도 하지 않는다).
 */
type AtomLike = { type?: string; parent?: AtomLike; isLastSibling?: boolean; leftSibling?: AtomLike };
type ModelLike = { position: number; at(offset: number): AtomLike | undefined };

function modelOf(mf: MathfieldElement): ModelLike | null {
  const model = (mf as unknown as { _mathfield?: { model?: ModelLike } })._mathfield?.model;
  return model && typeof model.at === 'function' ? model : null;
}

/** 캐럿 바로 앞 원자 (선택이 없을 때만) */
function atomBeforeCaret(mf: MathfieldElement): AtomLike | null {
  const model = modelOf(mf);
  if (!model) return null;
  const [start, end] = mf.selection.ranges[0];
  if (start !== end) return null;
  return model.at(model.position) ?? null;
}

/**
 * 캐럿이 장식(accent) 본문의 맨 끝, 내용 뒤에 있는가.
 * 'first' 는 빈 본문의 시작 표시라 제외한다 (vec F 를 Backspace 로 지운 뒤 2 → \vec{2} 가 되어야 한다).
 */
function caretAtAccentEnd(mf: MathfieldElement): boolean {
  const atom = atomBeforeCaret(mf);
  return !!atom && atom.type !== 'first' && atom.parent?.type === 'accent' && atom.isLastSibling === true;
}

export function attachAccentAutoExit(mf: MathfieldElement): () => void {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length !== 1 || /[A-Za-z\s]/.test(e.key)) return; // 글자·공백은 장식 안에 둔다
    try {
      if (!caretAtAccentEnd(mf)) return;
      mf.executeCommand('moveAfterParent');
      // `/` 는 선택한 것을 분자로 쓴다 → 장식째 골라 두면 vec F / m 이 \frac{\vec{F}}{m} 이 된다
      if (e.key === '/') mf.executeCommand('extendSelectionBackward');
    } catch {
      // 내부 구조가 예상과 다르면 기본 동작 그대로
    }
  };

  /**
   * 글자로 치는 연산 단축어(`times` `cross` 등)는 글자라서 장식 안에서 변환된다 (vec F times → \vec{F\times}).
   * 변환 직후 장식 끝에 연산·관계 기호가 생기면 그 기호를 장식 밖으로 옮긴다.
   * input 은 늦게 오므로 그 사이 더 쳤으면(캐럿 앞이 그 기호가 아니면) 건드리지 않는다.
   */
  const onInput = (e: Event) => {
    if ((e as InputEvent).inputType !== 'insertText') return;
    try {
      const atom = atomBeforeCaret(mf);
      if (!atom || atom.parent?.type !== 'accent' || atom.isLastSibling !== true) return;
      if (atom.type !== 'mbin' && atom.type !== 'mrel') return;
      if (!atom.leftSibling || atom.leftSibling.type === 'first') return; // 장식에 다른 내용이 없으면 그대로
      const pos = mf.position;
      const op = mf.getValue(pos - 1, pos, 'latex');
      if (!op) return;
      mf.executeCommand('deleteBackward');
      mf.executeCommand('moveAfterParent');
      mf.executeCommand(['insert', op]);
    } catch {
      // 내부 구조가 예상과 다르면 그대로 둔다
    }
  };

  mf.addEventListener('keydown', onKeyDown, { capture: true });
  mf.addEventListener('input', onInput);
  return () => {
    mf.removeEventListener('keydown', onKeyDown, { capture: true });
    mf.removeEventListener('input', onInput);
  };
}
