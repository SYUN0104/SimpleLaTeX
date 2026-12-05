// MathLive 전용 LaTeX 를 표준(KaTeX·MathJax 가 아는) 형태로 바꾼다 (PLAN.md 5장 I).
// DOM·MathLive 를 import 하지 않는 순수 함수 모듈.
import { formatAlignedForExport, tidyAligned } from './aligned';

/** 이름만 바꾸면 되는 명령 (이름 경계는 스캐너가 보장: 뒤따르는 영문자까지 한 이름으로 읽는다) */
const SIMPLE_COMMANDS: Readonly<Record<string, string>> = {
  differentialD: '\\mathrm{d}',
  capitalDifferentialD: '\\mathrm{D}',
  exponentialE: '\\mathrm{e}',
  imaginaryI: '\\mathrm{i}',
  questeq: '\\overset{?}{=}',
  mleft: '\\left',
  mright: '\\right',
};

const isLetter = (c: string | undefined): boolean => c !== undefined && /[A-Za-z]/.test(c);
const isSpace = (c: string | undefined): boolean => c !== undefined && /\s/.test(c);

function skipSpaces(s: string, i: number): number {
  while (i < s.length && isSpace(s[i])) i++;
  return i;
}

/** s[i] 가 '{' 일 때 짝이 맞는 '}' 뒤 위치를 돌려준다. 짝이 없으면 -1. `\{` 같은 이스케이프는 건너뛴다 */
function groupEnd(s: string, i: number): number {
  if (s[i] !== '{') return -1;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') j++;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return j + 1;
  }
  return -1;
}

/** out 이 위첨자(`^x`, `^\alpha`, `^{…}`)로 끝나는가 */
function endsWithSuperscript(out: string): boolean {
  const t = out.trimEnd();
  if (t.endsWith('}')) {
    let depth = 0;
    for (let j = t.length - 1; j >= 0; j--) {
      if (t[j] === '}' && t[j - 1] !== '\\') depth++;
      else if (t[j] === '{' && t[j - 1] !== '\\' && --depth === 0) return t[j - 1] === '^';
    }
    return false;
  }
  return /\^(\\[A-Za-z]+|[^\s{}\\^_])$/.test(t);
}

/** out 이 `^` 로, 또는 `^{` 로 막 열린 상태인가 (위첨자 안쪽 첫 자리) */
function inSuperscriptHead(out: string): 'bare' | 'braced' | null {
  const t = out.trimEnd();
  if (t.endsWith('^')) return 'bare';
  if (t.endsWith('^{')) return 'braced';
  return null;
}

/** `\unicode{"1F600}` / `\unicode"1F600` 의 코드 값 문자열을 문자로. 실패하면 null */
function parseUnicode(code: string): string | null {
  const m = /^(?:"([0-9A-Fa-f]+)|'([0-7]+)|(\d+))$/.exec(code.trim());
  if (!m) return null;
  const n = m[1] ? parseInt(m[1], 16) : m[2] ? parseInt(m[2], 8) : parseInt(m[3], 10);
  if (!Number.isFinite(n) || n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) return null;
  try {
    const ch = String.fromCodePoint(n);
    // LaTeX·Markdown 특수 문자를 만드는 값은 치환하지 않는다
    return '${}\\%#&^_~'.includes(ch) ? null : ch;
  } catch {
    return null;
  }
}

/** 끝이 제어어(`\sin` 등, 이름 없는 제어 기호 `\\` 는 제외)로 끝나는가 */
function endsWithControlWord(out: string): boolean {
  return /(?:^|[^\\])(?:\\\\)*\\[A-Za-z]+$/.test(out);
}

/** 지운·바꾼 자리에 piece 를 붙인다. 제어어와 영문자가 맞붙어 이름이 바뀌면 공백 하나를 끼운다 */
function splice(out: string, piece: string, next: string | undefined): string {
  if (piece !== '' && isLetter(piece[0]) && endsWithControlWord(out)) out += ' ';
  out += piece;
  if (isLetter(next) && endsWithControlWord(out)) out += ' ';
  return out;
}

/** 앞뒤 공백을 지운다. 끝의 제어 공백 `\ ` 는 공백 하나를 남긴다 (안 그러면 뒤의 `$` 가 이스케이프됨) */
function trimLatex(s: string): string {
  let t = s.trim();
  // 끝의 제어 공백 `\ ` 은 공백만 자르면 `\` 가 남아 닫는 `$` 를 가리고(`$a\$`), 남겨 두면 닫는 `$` 앞이 공백이라
  // Pandoc·Obsidian 이 수식으로 읽지 않는다(`$a\ $`). 보이지 않는 끝 공백이므로 `\` 까지 지운다.
  let cut = t.length < s.trimStart().length; // 끝 공백을 잘랐는지
  while (cut && /\\*$/.exec(t)![0].length % 2 === 1) {
    const next = t.slice(0, -1).trimEnd();
    cut = next.length < t.length - 1;
    t = next;
  }
  return t;
}

function scan(s: string): string {
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c !== '\\') {
      out += c;
      i++;
      continue;
    }
    // 이름 없는 제어 기호(`\\`, `\{`, `\$` 등)는 그대로 통과
    if (!isLetter(s[i + 1])) {
      out += s.slice(i, i + 2);
      i += 2;
      continue;
    }
    let j = i + 1;
    while (isLetter(s[j])) j++;
    const name = s.slice(i + 1, j);

    if (name === 'placeholder') {
      let k = skipSpaces(s, j);
      if (s[k] === '[') {
        const close = s.indexOf(']', k);
        if (close >= 0) k = skipSpaces(s, close + 1);
      }
      const end = groupEnd(s, k);
      if (end < 0) {
        // 인자 없는 `\placeholder` 는 자리만 지운다
        i = j;
        continue;
      }
      const body = trimLatex(scan(s.slice(k + 1, end - 1)));
      const head = out.trimEnd();
      const needsGroup = head.endsWith('^') || head.endsWith('_');
      out = splice(out, needsGroup ? `{${body}}` : body, s[end]);
      i = end;
      continue;
    }

    if (name === 'operatorname') {
      // \operatorname{\mathrm{X}} → \mathrm{X}
      const k = skipSpaces(s, j);
      const end = groupEnd(s, k);
      if (end >= 0) {
        const inner = s.slice(k + 1, end - 1).trim();
        if (/^\\mathrm(?![A-Za-z])/.test(inner)) {
          const m = skipSpaces(inner, '\\mathrm'.length);
          if (groupEnd(inner, m) === inner.length) {
            out += `\\mathrm{${scan(inner.slice(m + 1, -1))}}`;
            i = end;
            continue;
          }
        }
      }
      out += s.slice(i, j);
      i = j;
      continue;
    }

    if (name === 'error') {
      // \error{x} → x
      const k = skipSpaces(s, j);
      const end = groupEnd(s, k);
      if (end >= 0) {
        const body = scan(s.slice(k + 1, end - 1));
        out = splice(out, endsWithOpenScript(out) ? `{${body}}` : body, s[end]);
        i = end;
      } else {
        i = j;
      }
      continue;
    }

    if (name === 'unicode') {
      const k = skipSpaces(s, j);
      if (s[k] === '{') {
        const end = groupEnd(s, k);
        const ch = end >= 0 ? parseUnicode(s.slice(k + 1, end - 1)) : null;
        if (ch !== null) {
          out = splice(out, ch, s[end]);
          i = end;
          continue;
        }
      } else {
        const m = /^(?:"[0-9A-Fa-f]+|'[0-7]+|\d+)/.exec(s.slice(k));
        const ch = m ? parseUnicode(m[0]) : null;
        if (ch !== null && m) {
          i = k + m[0].length;
          out = splice(out, ch, s[i]);
          continue;
        }
      }
      out += s.slice(i, j);
      i = j;
      continue;
    }

    if (name === 'degree') {
      const head = inSuperscriptHead(out);
      if (head) out += '\\circ';
      else out += endsWithSuperscript(out) ? '{}^{\\circ}' : '^{\\circ}';
      i = j;
      continue;
    }

    if (name === 'doubleprime') {
      const head = inSuperscriptHead(out);
      if (head === 'braced') out += '\\prime\\prime';
      else if (head === 'bare') out += '{\\prime\\prime}';
      else out += endsWithSuperscript(out) ? '{}^{\\prime\\prime}' : '^{\\prime\\prime}';
      i = j;
      continue;
    }

    const simple = SIMPLE_COMMANDS[name];
    if (simple !== undefined) {
      out += simple;
      i = j;
      continue;
    }

    // 그 밖의 명령은 그대로 (사용자가 직접 친 명령)
    out += s.slice(i, j);
    i = j;
  }
  return out;
}

/** out 이 `^`/`_` 로 끝나 인자 자리를 기다리는 중인가 */
function endsWithOpenScript(out: string): boolean {
  const t = out.trimEnd();
  return t.endsWith('^') || t.endsWith('_');
}

/**
 * 끝의 줄바꿈 `\\` 를 지운다. 보이지 않는 끝 줄바꿈이고, 남겨 두면 `$a\\$` 처럼 닫는 `$` 를 가린다.
 * (aligned 안의 줄 구분은 `\end{aligned}` 앞에 있으므로 건드리지 않는다)
 */
function dropTrailingLineBreaks(s: string): string {
  let t = s;
  for (;;) {
    const n = /\\*$/.exec(t)![0].length;
    if (n < 2 || n % 2 === 1) return t;
    t = trimLatex(t.slice(0, -n));
  }
}

/** MathLive 가 낸 latex 를 복사·내보내기용 표준 LaTeX 로 바꾸고 앞뒤 공백을 지운다. 여러 줄은 3.3 정리 뒤 출력 형식으로 */
export function normalizeLatex(latex: string): string {
  // 끝 줄바꿈은 정리 전에 지운다(`…\end{aligned}\\` 도 aligned 로 읽히게). 한 줄로 풀린 값은 앞뒤 공백을 다시 정리한다
  const tidy = trimLatex(tidyAligned(dropTrailingLineBreaks(trimLatex(scan(latex)))));
  return dropTrailingLineBreaks(formatAlignedForExport(tidy));
}
