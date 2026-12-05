// localStorage wrapper. Exceptions (quota exceeded, storage blocked, etc.) are not thrown but returned as result values.

export const NOTE_PREFIX = 'simplelatex:note:';
export const SESSION_KEY = 'simplelatex:session';

export const noteKey = (id: string): string => NOTE_PREFIX + id;

/** Reads a value. null if it is missing or cannot be read */
export function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Writes a value. true on success */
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
    // Even if it cannot be removed, it is cleaned up again on the next run
  }
}

/** List of keys that start with prefix */
export function keysWithPrefix(prefix: string): string[] {
  const keys: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(prefix)) keys.push(k);
    }
  } catch {
    // If storage cannot be used, the list is empty
  }
  return keys;
}
