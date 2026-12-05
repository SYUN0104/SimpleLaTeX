// 여러 줄 블록 수식(최상위 `aligned` 하나)의 해석·정리·출력 (PLAN.md 3.3).
// DOM·MathLive 를 import 하지 않는 순수 함수 모듈.
//
// 편집기 안 표준형: `\begin{aligned}L1&R1\\L2&R2\end{aligned}` (줄마다 칸 2개, 공백 없음).
// MathLive 직렬화는 `a & =b\\  & =c` 처럼 공백을 넣으므로 칸은 앞뒤 공백을 잘라 읽는다.

/** 정렬 기준이 되는 관계 연산자 명령 (이름 경계는 스캐너가 보장: 뒤따르는 영문자까지 한 이름으로 읽는다) */
const RELATION_COMMANDS = new Set([
  'lt', 'gt', 'le', 'leq', 'ge', 'geq', 'leqslant', 'geqslant', 'ne', 'neq', 'approx', 'equiv', 'sim',
  'simeq', 'cong', 'propto', 'll', 'gg', 'coloneq', 'coloneqq', 'doteq', 'to', 'rightarrow', 'Rightarrow',
  'Leftrightarrow', 'iff', 'implies', 'longrightarrow', 'Longrightarrow', 'mapsto', 'questeq',
]);
const RELATION_CHARS = '=<>';
/** 뒤에 구분 기호 하나를 받는 명령 (그 기호는 관계 연산자로 보지 않는다) */
const DELIMITER_COMMANDS = /^(?:left|right|middle|mleft|mright|bigl?|bigr|bigm|Bigl?|Bigr|Bigm|biggl?|biggr|biggm|Biggl?|Biggr|Biggm)$/;

const isLetter = (c: string | undefined): boolean => c !== undefined && /[A-Za-z]/.test(c);

function skipSpaces(s: string, i: number): number {
  while (i < s.length && /\s/.test(s[i])) i++;
  return i;
}

/** 끝에 이어진 `\` 의 개수 */
const trailingBackslashes = (s: string): number => /\\*$/.exec(s)![0].length;

/** 끝이 제어어(`\alpha` 등)로 끝나는가 (뒤에 영문자를 붙이면 이름이 바뀐다) */
const endsWithControlWord = (s: string): boolean => /(?:^|[^\\])(?:\\\\)*\\[A-Za-z]+$/.test(s);

type Token = {
  start: number;
  end: number;
  /** 'cmd': `\이름` (name 은 이름), 'sym': 이름 없는 제어 기호(`\\`, `\&` …), 'char': 그 밖의 글자 하나 */
  kind: 'cmd' | 'sym' | 'char';
  text: string;
  name: string;
  /** 토큰이 놓인 깊이. 여는 것(`{`, `\left`, `\begin`)과 짝인 닫는 것은 같은 깊이다 */
  depth: number;
};

/**
 * latex 를 토큰으로 나누고 깊이를 단다. `{}` 묶음, `\left…\right`, `\begin…\end` 가 깊이를 하나씩 올린다.
 * `\left(` 처럼 구분 기호를 받는 명령은 그 기호까지 한 토큰으로 읽는다.
 */
function tokenize(s: string): { tokens: Token[]; minDepth: number; finalDepth: number } {
  const tokens: Token[] = [];
  let depth = 0;
  let minDepth = 0;
  let i = 0;
  const push = (start: number, end: number, kind: Token['kind'], name: string, at: number) => {
    tokens.push({ start, end, kind, text: s.slice(start, end), name, depth: at });
  };
  while (i < s.length) {
    const start = i;
    const c = s[i];
    if (c === '{') {
      push(start, i + 1, 'char', c, depth++);
      i++;
    } else if (c === '}') {
      depth--;
      minDepth = Math.min(minDepth, depth);
      push(start, i + 1, 'char', c, depth);
      i++;
    } else if (c !== '\\') {
      push(start, i + 1, 'char', c, depth);
      i++;
    } else if (!isLetter(s[i + 1])) {
      // 이름 없는 제어 기호. 문자열 끝의 홑 `\` 도 한 토큰
      i = Math.min(i + 2, s.length);
      push(start, i, 'sym', s.slice(start + 1, i), depth);
    } else {
      let j = i + 1;
      while (isLetter(s[j])) j++;
      const name = s.slice(i + 1, j);
      if (name === 'begin' || name === 'end') {
        // 환경 이름 `{…}` 까지 한 토큰
        const k = skipSpaces(s, j);
        const close = s[k] === '{' ? s.indexOf('}', k) : -1;
        if (close >= 0) j = close + 1;
        if (name === 'begin') {
          push(start, j, 'cmd', name, depth++);
        } else {
          depth--;
          minDepth = Math.min(minDepth, depth);
          push(start, j, 'cmd', name, depth);
        }
      } else if (DELIMITER_COMMANDS.test(name)) {
        // 뒤따르는 구분 기호(`(`, `.`, `\{`, `\langle` …)까지 한 토큰
        let k = skipSpaces(s, j);
        if (s[k] === '\\') {
          k++;
          if (isLetter(s[k])) while (isLetter(s[k])) k++;
          else k++;
        } else if (k < s.length) {
          k++;
        }
        j = Math.min(k, s.length);
        const opens = name === 'left' || name === 'mleft';
        const closes = name === 'right' || name === 'mright';
        if (closes) {
          depth--;
          minDepth = Math.min(minDepth, depth);
        }
        push(start, j, 'cmd', name, opens ? depth++ : depth);
      } else {
        push(start, j, 'cmd', name, depth);
      }
      i = j;
    }
  }
  return { tokens, minDepth, finalDepth: depth };
}

/** `\\` 뒤의 선택적 줄 간격 `[2pt]` */
const ROW_GAP = /^\s*\[\s*-?[\d.]+\s*[A-Za-z]{2}\s*\]/;

/** 최상위(깊이 0)의 구분자로 나눈다. '\\' 는 줄 구분(`\\`), '&' 는 칸 구분 */
function splitTop(s: string, sep: '\\' | '&'): string[] {
  const parts: string[] = [];
  let from = 0;
  let skipTo = -1;
  for (const t of tokenize(s).tokens) {
    if (t.start < skipTo || t.depth !== 0) continue;
    const isSep = sep === '&' ? t.kind === 'char' && t.text === '&' : t.kind === 'sym' && t.text === '\\\\';
    if (!isSep) continue;
    parts.push(s.slice(from, t.start));
    from = t.end;
    if (sep === '\\') {
      const gap = ROW_GAP.exec(s.slice(from));
      if (gap) {
        from += gap[0].length;
        skipTo = from;
      }
    }
  }
  parts.push(s.slice(from));
  return parts;
}

/** 칸의 앞뒤 공백을 지운다. 끝의 제어 공백 `\ ` 은 `\` 만 남지 않게 공백 하나를 둔다 */
function trimCell(s: string): string {
  const t = s.trimStart();
  const e = t.trimEnd();
  return e.length < t.length && trailingBackslashes(e) % 2 === 1 ? `${e} ` : e;
}

/** 두 칸의 내용을 잇는다. 제어어와 영문자가 맞붙어 이름이 바뀌면 공백 하나를 끼운다 */
function joinCells(left: string, right: string): string {
  if (left === '') return right;
  if (right === '') return left;
  return endsWithControlWord(left) && isLetter(right[0]) ? `${left} ${right}` : left + right;
}

/** 값 전체가 최상위 aligned 하나면 줄 → [왼쪽, 오른쪽] 목록, 아니면 null. 칸이 1개인 줄은 ['', 내용], 3개 이상이면 나머지를 오른쪽에 이어 붙인다 */
export function parseAligned(latex: string): Array<[string, string]> | null {
  const begin = /^\s*\\begin\s*\{aligned\}/.exec(latex);
  if (!begin) return null;
  const end = /\\end\s*\{aligned\}\s*$/.exec(latex);
  if (!end || end.index < begin[0].length) return null;
  // `\\end{aligned}` 의 `\end` 는 줄 구분 `\\` 뒤의 글자다
  if (trailingBackslashes(latex.slice(0, end.index + 1)) % 2 === 0) return null;
  const body = latex.slice(begin[0].length, end.index);
  // 본문이 짝이 맞아야 처음의 \begin 과 끝의 \end 가 서로 짝이다
  const { minDepth, finalDepth } = tokenize(body);
  if (minDepth < 0 || finalDepth !== 0) return null;
  return splitTop(body, '\\').map((row): [string, string] => {
    const cells = splitTop(row, '&').map(trimCell);
    if (cells.length === 1) return ['', cells[0]];
    return [cells[0], cells.slice(1).reduce(joinCells, '')];
  });
}

/** 최상위 토큰이 관계 연산자인가 (`\overset{…}{=}` 같은 것은 따로 본다) */
function isRelationToken(t: Token): boolean {
  return (t.kind === 'char' && RELATION_CHARS.includes(t.text)) || (t.kind === 'cmd' && RELATION_COMMANDS.has(t.name));
}

/** s[i] 가 '{' 이면 그 묶음의 [안쪽 시작, 닫는 `}` 뒤]. 아니면 null */
function groupAt(s: string, i: number): [number, number] | null {
  if (s[i] !== '{') return null;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') j++;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return [i + 1, j + 1];
  }
  return null;
}

/** latex 가 관계 연산자 하나뿐인가 (`=`, `\le` …) */
function isSingleRelation(latex: string): boolean {
  const tokens = tokenize(latex.trim()).tokens;
  return tokens.length === 1 && isRelationToken(tokens[0]);
}

/** 첫 최상위 관계 연산자의 시작 위치. 없으면 -1 */
function firstRelation(row: string): number {
  const tokens = tokenize(row).tokens;
  for (let n = 0; n < tokens.length; n++) {
    const t = tokens[n];
    if (t.depth !== 0) continue;
    if (isRelationToken(t)) return t.start;
    if (t.kind !== 'cmd') continue;
    if (t.name === 'not') {
      // `\not=`, `\not\equiv` 는 `\not` 앞에서 나눈다
      const next = tokens.slice(n + 1).find((x) => !(x.kind === 'char' && /\s/.test(x.text)));
      if (next && next.depth === 0 && isRelationToken(next)) return t.start;
    } else if (t.name === 'overset' || t.name === 'stackrel') {
      // `\overset{…}{X}` 에서 X 가 관계 연산자
      const first = groupAt(row, skipSpaces(row, t.end));
      const second = first && groupAt(row, skipSpaces(row, first[1]));
      if (second && isSingleRelation(row.slice(second[0], second[1] - 1))) return t.start;
    }
  }
  return -1;
}

/** 한 줄 내용(두 칸을 이은 것) → 첫 최상위 관계 연산자 앞에서 나눈 [왼쪽, 오른쪽]. 없으면 ['', 내용] */
export function alignRow(row: string): [string, string] {
  const at = firstRelation(row);
  if (at < 0) return ['', trimCell(row)];
  return [trimCell(row.slice(0, at)), trimCell(row.slice(at))];
}

/** 줄 목록 → 편집기용 표준형 `\begin{aligned}L&R\\L&R\end{aligned}` */
export function buildAligned(rows: Array<[string, string]>): string {
  return `\\begin{aligned}${rows.map(([left, right]) => `${left}&${right}`).join('\\\\')}\\end{aligned}`;
}

/** 칸이 비었는지 (공백, `{}`, `\placeholder{}` 류, 빈 글꼴 묶음 `\mathbf{}`·`\mathbf{\placeholder{}}` 류만 있으면 빔) */
export function isBlankCell(cell: string): boolean {
  let t = cell;
  let prev: string;
  do {
    prev = t;
    t = t
      .replace(/\\placeholder(?![A-Za-z])\s*(?:\[[^\]]*\])?\s*(?:\{\s*\})?/g, '')
      .replace(/\\(?:mathbf|bm|boldsymbol|mathrm)\s*\{\s*\}/g, '')
      .replace(/\{\s*\}/g, '');
  } while (t !== prev);
  return t.trim() === '';
}

/** 한 줄을 다시 맞춘다 (빈칸 표시만 있는 칸은 빈 칸으로) */
export function realignRow([left, right]: [string, string]): [string, string] {
  return alignRow(joinCells(isBlankCell(left) ? '' : left, isBlankCell(right) ? '' : right));
}

/** 3.3 정리: 모든 줄 다시 맞춤, 빈 줄 삭제. aligned 가 아니면 그대로. 줄이 하나면 한 줄 형태, 없으면 '' */
export function tidyAligned(latex: string): string {
  const rows = parseAligned(latex);
  if (!rows) return latex;
  const kept = rows.filter(([l, r]) => !(isBlankCell(l) && isBlankCell(r))).map(realignRow);
  if (kept.length === 0) return '';
  if (kept.length === 1) return joinCells(...kept[0]);
  return buildAligned(kept);
}

/** 출력용 형식 `\begin{aligned} L1 &R1 \\ &R2 \end{aligned}`. aligned 가 아니면 그대로 */
export function formatAlignedForExport(latex: string): string {
  const rows = parseAligned(latex);
  if (!rows) return latex;
  const body = rows.map(([left, right]) => (left === '' ? `&${right}` : `${left} &${right}`)).join(' \\\\ ');
  return `\\begin{aligned} ${body} \\end{aligned}`;
}
