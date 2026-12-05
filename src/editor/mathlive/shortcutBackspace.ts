import type { MathfieldElement } from 'mathlive';

/**
 * 단축어로 바뀐 기호 바로 뒤에서 Backspace (PLAN.md 3.2, Phase 1 사용자 결정 "A안").
 *
 * MathLive 기본 동작: 기호(\operatorname{km}, \alpha, \sin …)를 통째로 지우면서, 단축어 판단용 입력 기록
 * (inlineShortcutBuffer)에서는 마지막 글자 하나만 뺀다. 화면과 기록이 어긋나 다음 글자를 치면
 * 보이지 않던 글자와 합쳐져 기호가 되살아난다 (3km ⌫ g → 3 kg 인데 ⌫ 직후 화면은 "3").
 * (MathLive 에도 단축어 직후 Backspace 를 실행 취소로 바꾸는 경로가 있지만, 단축어 처리 끝의 snapshot() 이
 * undoManager.lastOp 를 '' 로 덮어써 0.111.4 에서는 동작하지 않는다.)
 *
 * 여기서는 Desmos처럼 "마지막 글자를 치기 직전 상태"로 되돌린다: 3km ⌫ → 3k, alpha ⌫ → alph,
 * sinh ⌫ → sin(함수), -> ⌫ → -. 입력 기록의 마지막 항목이 바로 그 상태를 들고 있으므로 그대로 쓰고,
 * 기록에서도 마지막 항목만 빼서 화면과 맞춘다. 그래서 3km ⌫ g → 3 kg 단위가 된다.
 *
 * 적용 범위는 "단축어를 친 직후"뿐이다. 캐럿 이동·클릭 뒤에는 MathLive 가 기록을 비우므로 기본 동작(기호 통째 삭제).
 * 괄호 자동 닫기, 지수 표기 자동 변환(2e3 → 2×10³)처럼 단축어가 아닌 변환도 기본 동작에 맡긴다.
 *
 * 입력 기록·모델 상태는 공개 API에 없어 MathLive 내부(_mathfield)를 쓴다 (0.111.4 고정 전제).
 * 구조가 예상과 다르면 아무 일도 하지 않고 MathLive 기본 동작에 맡긴다.
 */
type BufferEntry = { state: unknown; keystrokes: string[] };
type MathfieldInternal = {
  inlineShortcutBuffer?: BufferEntry[];
  flushInlineShortcutBuffer?: () => void;
  undoManager?: { lastOp?: string };
  model?: { setState(state: unknown, options?: { silenceNotifications?: boolean }): void };
};

function internalOf(mf: MathfieldElement): MathfieldInternal | null {
  const mfi = (mf as unknown as { _mathfield?: MathfieldInternal })._mathfield;
  return mfi && Array.isArray(mfi.inlineShortcutBuffer) && typeof mfi.model?.setState === 'function' ? mfi : null;
}

export function attachShortcutBackspace(mf: MathfieldElement): { detach: () => void; reset: () => void } {
  // 단축어로 바뀐 키 입력의 기록 항목. 단축어 변환은 keydown 안에서 동기로 끝나고 마지막에 이름 없는 snapshot() 을
  // 남겨 lastOp 가 '' 가 된다. 괄호 자동 닫기는 keydown 안에서 'insert-fence' 를 남기고, 지수 표기 변환은 1초 뒤
  // 따로 일어나며 기록 항목을 새로 만들지 않는다. 그래서 keydown 처리 직후, 그 키가 새 항목을 만들었고
  // lastOp 가 '' 이면 그 항목에 표시한다. MathLive 는 shadow DOM 안 keyboard-sink 의 capture 리스너에서 키를
  // 동기로 처리하고 전파를 막지 않으므로, 호스트의 일반(bubble) keydown 리스너가 처리 직후에 돈다.
  // 보통 글자는 keydown 뒤 sink 의 input 에서 들어가므로, 그 시점의 lastOp 는 직전 작업의 값이다. 그래서 단축어 바로
  // 다음 글자(3kmx 의 x)도 표시되는데, 아래 "캐럿 앞이 마지막으로 친 글자 그대로인지" 판정이 이를 걸러 준다
  // (빼면 안 되는 안전장치). keypress 로 onKeystroke 가 다시 불리는 드문 경로의 단축어는 표시되지 않는다(기본 동작).
  // (Backspace 순간의 lastOp 나 늦게 오는 input 이벤트로 판정하면, 그 사이의 기본 Backspace('deleteBackward'),
  // 창 전환(focus/blur → ''), 빠른 연타에 따라 결과가 달라진다.)
  const shortcutEntries = new WeakSet<BufferEntry>();
  let entryBeforeKey: BufferEntry | undefined;
  const lastEntry = (mfi: MathfieldInternal | null) => mfi?.inlineShortcutBuffer?.at(-1);
  const onKeyDownAfter = () => {
    try {
      const mfi = internalOf(mf);
      const entry = lastEntry(mfi);
      if (entry && entry !== entryBeforeKey && mfi!.undoManager?.lastOp === '') shortcutEntries.add(entry);
    } catch {
      // 내부 구조가 다르면 표시하지 않는다 (→ 기본 동작)
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    try {
      entryBeforeKey = lastEntry(internalOf(mf));
    } catch {
      entryBeforeKey = undefined;
    }
    if (e.key !== 'Backspace' || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (mf.mode !== 'math') return;
    try {
      const mfi = internalOf(mf);
      if (!mfi) return;
      const [start, end] = mf.selection.ranges[0];
      if (start !== end || start === 0) return;
      const buffer = mfi.inlineShortcutBuffer!;
      const last = buffer[buffer.length - 1];
      if (!last?.state || last.keystrokes.length < 2 || !shortcutEntries.has(last)) return;
      // 캐럿 앞이 마지막으로 친 글자 그대로면 단축어로 바뀐 것이 아니다 → 기본 동작 (위의 표시 오차도 여기서 걸러진다)
      const lastKey = last.keystrokes[last.keystrokes.length - 1];
      if (mf.getValue(start - 1, start, 'latex') === lastKey) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      // input 이벤트가 나야 문서에 반영된다. (beforeinput 을 취소하는 리스너가 있으면 복원이 안 되는데,
      // 지금 beforeinput 을 받는 imeGuard 는 data 가 빈 이 이벤트를 취소하지 않는다.)
      mfi.model!.setState(last.state, { silenceNotifications: false });
      mfi.inlineShortcutBuffer = buffer.slice(0, -1);
      // setState 는 다시 그리지 않는다. 공개 setter 로 같은 선택을 다시 넣어 "다시 그릴 것"으로 표시하고
      // (캐럿 이동·입력 기록 비우기·이벤트 없음), scrollIntoView 명령이 그 자리에서 그리고 캐럿을 화면에 보인다.
      // (setter 만으로는 다음 애니메이션 프레임까지 그리기가 미뤄진다.)
      mf.selection = mf.selection;
      mf.executeCommand('scrollIntoView');
    } catch {
      // 내부 구조가 예상과 다르면 기본 동작 (setState 전에 실패했으면 키가 막히지 않았다)
    }
  };
  mf.addEventListener('keydown', onKeyDown, { capture: true });
  mf.addEventListener('keydown', onKeyDownAfter);
  return {
    detach: () => {
      mf.removeEventListener('keydown', onKeyDown, { capture: true });
      mf.removeEventListener('keydown', onKeyDownAfter);
    },
    // 필드 값을 밖에서 바꿀 때(실행 취소 등) 부른다. setValue 는 입력 기록을 비우지 않아,
    // 옛 기록으로 지운 내용이 되살아나거나 엉뚱한 단축어가 걸린다.
    reset: () => {
      try {
        internalOf(mf)?.flushInlineShortcutBuffer?.();
      } catch {
        // 내부 구조가 다르면 둔다
      }
    },
  };
}
