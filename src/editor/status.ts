import { useSyncExternalStore } from 'react';

export type EditorMode = 'text' | 'math';

export interface EditorStatus {
  readonly mode: EditorMode;
  readonly notice: string | null;
  /** 상태 표시줄 줄·열 (cursorInfo) */
  readonly line: number;
  readonly col: number;
  /** 문장 글자 수 (charCount) */
  readonly chars: number;
}

let status: EditorStatus = { mode: 'text', notice: null, line: 1, col: 1, chars: 0 };
let noticeTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(patch: Partial<EditorStatus>): void {
  const next = { ...status, ...patch };
  if ((Object.keys(next) as (keyof EditorStatus)[]).every((k) => next[k] === status[k])) return;
  status = next;
  for (const fn of listeners) fn();
}

export function getStatus(): EditorStatus {
  return status;
}

export function setMode(mode: EditorMode): void {
  set({ mode });
}

export function setCursor(line: number, col: number, chars: number): void {
  set({ line, col, chars });
}

/** 상태 표시줄 모드 칸에 안내를 잠깐 보여준다. 같은 안내가 다시 오면 시간을 새로 잰다. */
export function showNotice(msg: string, ms = 2000): void {
  clearTimeout(noticeTimer);
  set({ notice: msg });
  noticeTimer = setTimeout(() => set({ notice: null }), ms);
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useEditorStatus(): EditorStatus {
  return useSyncExternalStore(subscribe, getStatus);
}
