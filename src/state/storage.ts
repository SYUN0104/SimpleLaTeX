// localStorage 래퍼. 예외(용량 초과, 저장소 막힘 등)는 던지지 않고 결과값으로 돌려준다.

export const NOTE_PREFIX = 'simplelatex:note:';
export const SESSION_KEY = 'simplelatex:session';

export const noteKey = (id: string): string => NOTE_PREFIX + id;

/** 값을 읽는다. 없거나 읽을 수 없으면 null */
export function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** 값을 쓴다. 성공하면 true */
export function writeItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // 지우지 못해도 다음 실행에 다시 정리된다
  }
}

/** prefix 로 시작하는 키 목록 */
export function keysWithPrefix(prefix: string): string[] {
  const keys: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(prefix)) keys.push(k);
    }
  } catch {
    // 저장소를 쓸 수 없으면 빈 목록
  }
  return keys;
}
