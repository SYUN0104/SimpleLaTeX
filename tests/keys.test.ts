import { describe, expect, it } from 'vitest';
import { shortcutLetter } from '../src/editor/keys';

const ev = (key: string, code: string) => ({ key, code }) as KeyboardEvent;

describe('shortcutLetter', () => {
  it('영문 글자는 e.key 를 쓴다', () => {
    expect(shortcutLetter(ev('z', 'KeyZ'))).toBe('z');
    expect(shortcutLetter(ev('Z', 'KeyZ'))).toBe('z');
    expect(shortcutLetter(ev('z', 'KeyY'))).toBe('z'); // QWERTZ
  });

  it('한글 입력 상태(자모, Process)는 물리 키로 본다', () => {
    expect(shortcutLetter(ev('ㅋ', 'KeyZ'))).toBe('z');
    expect(shortcutLetter(ev('ㅡ', 'KeyM'))).toBe('m');
    expect(shortcutLetter(ev('Process', 'KeyS'))).toBe('s');
  });

  it('ASCII 기호는 물리 키로 바꾸지 않는다 (AZERTY 의 KeyM 자리 ,)', () => {
    expect(shortcutLetter(ev(',', 'KeyM'))).toBe('');
    expect(shortcutLetter(ev('Enter', 'Enter'))).toBe('');
  });
});
