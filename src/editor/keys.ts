/**
 * Ctrl·Cmd 단축키의 글자 (소문자). 영문 한 글자로 오면 e.key 를 쓴다(자판 배열마다 위치가 다름).
 * 한글 입력 상태면 e.key 가 'Process'(조합 중)나 자모('ㄴ')로 올 수 있어, 그때만 물리 키(e.code)로 본다.
 * ASCII 기호(AZERTY 의 KeyM 자리 ',' 등)는 물리 키로 바꾸지 않는다 (prosemirror-keymap 과 같은 기준).
 * 글자 키가 아니면 ''.
 */
export function shortcutLetter(e: KeyboardEvent): string {
  if (/^[a-z]$/i.test(e.key)) return e.key.toLowerCase();
  const nonAscii = e.key === 'Process' || (e.key.length === 1 && e.key.charCodeAt(0) > 127);
  if (!nonAscii) return '';
  const m = /^Key([A-Z])$/.exec(e.code);
  return m ? m[1].toLowerCase() : '';
}
