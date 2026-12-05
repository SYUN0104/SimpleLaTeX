// 전역 단축키 (PLAN 4장): window capture keydown 하나와 Ctrl+휠.
// capture 라 수식(MathLive)·편집기의 keydown 보다 먼저 돈다. 처리한 키는 preventDefault (브라우저 확대·열기·저장 막기).
// Ctrl+M / Ctrl+Shift+M / Ctrl+Z / Ctrl+Y 는 여기서 처리하지 않는다 (편집기·수식이 처리).
// 이름 바꾸기 입력칸·노트 열기 팝업·설정 팝업·단축키 검색 칸은 Esc/Enter/방향키를 직접 받는다 (여기서 다루지 않는 키).
// 입력칸에서 F2 는 입력칸 기본 동작, 단축키 검색 칸에서는 inSearch 명령만 실행한다.
import { shortcutLetter } from '../editor/keys';
import { runCommand, type CommandId } from './commands';

/** 키를 누르고 있어도 한 번만 실행하는 명령 (파일이 여러 개 내려받아지지 않게 등) */
const once: ReadonlySet<CommandId> = new Set(['note.new', 'note.open', 'note.rename', 'note.export', 'edit.copyLatex', 'view.shortcuts']);

/**
 * 단축키 일람 검색 칸에서도 동작하는 명령. 나머지 키(F2, Ctrl+S, Ctrl+Shift+C 등)는 입력칸 기본 동작으로 둔다
 * (Ctrl+S 만은 브라우저의 페이지 저장 창이 뜨지 않게 막는다)
 */
const inSearch: ReadonlySet<CommandId> = new Set([
  'view.shortcuts',
  'note.open',
  'note.new',
  'view.zoomIn',
  'view.zoomOut',
  'view.zoomReset',
]);

const isZoomIn = (e: KeyboardEvent): boolean =>
  e.key === '+' || e.key === '=' || e.code === 'NumpadAdd' || e.code === 'Equal';
const isZoomOut = (e: KeyboardEvent): boolean =>
  e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract' || e.code === 'Minus';
const isZoomReset = (e: KeyboardEvent): boolean => e.key === '0' || e.code === 'Digit0' || e.code === 'Numpad0';

/** 키 → 명령. 처리하지 않는 키면 null */
export function commandForKey(e: KeyboardEvent, inInput: boolean): CommandId | null {
  const mod = e.ctrlKey || e.metaKey;
  if (e.altKey && !mod && !e.shiftKey && shortcutLetter(e) === 'n') return 'note.new';
  if (!mod && !e.altKey && !e.shiftKey && e.key === 'F2') return inInput ? null : 'note.rename';
  if (!mod || e.altKey) return null;
  const letter = shortcutLetter(e);
  if (!e.shiftKey && letter === 'o') return 'note.open';
  if (!e.shiftKey && letter === 's') return 'note.export';
  if (e.shiftKey && letter === 'c') return 'edit.copyLatex';
  if (!e.shiftKey && (e.key === '/' || e.code === 'Slash')) return 'view.shortcuts';
  if (isZoomIn(e)) return 'view.zoomIn';
  if (isZoomOut(e)) return 'view.zoomOut';
  if (isZoomReset(e)) return 'view.zoomReset';
  return null;
}

/** Ctrl+휠 한 칸으로 보는 세로 이동량. 터치패드의 잘게 나뉜 이동은 모아서 센다 */
const WHEEL_STEP = 50;

/** 전역 단축키와 Ctrl+휠 확대·축소를 건다. 해제 함수를 돌려준다 */
export function installKeymap(): () => void {
  const onKeyDown = (e: KeyboardEvent): void => {
    const target = e.target as Element | null;
    const inInput = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
    const id = commandForKey(e, inInput);
    if (!id) return;
    if (inInput && target?.closest('.keys') && !inSearch.has(id)) {
      // 브라우저 기능(페이지 저장, 요소 검사)도 띄우지 않는다
      if (id === 'note.export' || id === 'edit.copyLatex') e.preventDefault();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat && once.has(id)) return;
    runCommand(id);
  };

  let wheelSum = 0;
  let wheelTimer: ReturnType<typeof setTimeout> | undefined;
  const onWheel = (e: WheelEvent): void => {
    if (!e.ctrlKey) return;
    e.preventDefault(); // 브라우저 페이지 확대 대신 편집 영역 배율
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => (wheelSum = 0), 300);
    wheelSum += e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? e.deltaY : e.deltaY * WHEEL_STEP;
    if (Math.abs(wheelSum) < WHEEL_STEP) return;
    runCommand(wheelSum < 0 ? 'view.zoomIn' : 'view.zoomOut');
    wheelSum = 0;
  };

  window.addEventListener('keydown', onKeyDown, { capture: true });
  window.addEventListener('wheel', onWheel, { passive: false });
  return () => {
    window.removeEventListener('keydown', onKeyDown, { capture: true });
    window.removeEventListener('wheel', onWheel);
    clearTimeout(wheelTimer);
  };
}
