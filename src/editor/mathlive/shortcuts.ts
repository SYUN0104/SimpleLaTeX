// MathLive 인라인 단축어 표 (PLAN.md 5장). DOM·MathLive를 import 하지 않는 순수 데이터 모듈.
export type ShortcutValue = string | { value: string; after?: string };

/** "앞이 글자가 아닐 때만" 문맥 조건. MathLive after 값 목록에서 letter 를 뺀 것 */
export const AFTER_NOT_LETTER =
  'nothing+digit+function+frac+surd+binop+relop+operator+punct+array+openfence+closefence+space+text';

/** 5장의 추가·변경 항목 (#? 는 입력 후 커서가 들어가는 빈칸) */
export const CUSTOM_SHORTCUTS: Readonly<Record<string, ShortcutValue>> = {
  // A. 구조
  abs: '\\left|#?\\right|',
  norm: '\\left\\|#?\\right\\|',
  pmat: '\\begin{pmatrix}#?&#?\\\\#?&#?\\end{pmatrix}',
  bmat: '\\begin{bmatrix}#?&#?\\\\#?&#?\\end{bmatrix}',

  // B. 함수 (표준에 없는 이름은 \operatorname)
  arccot: '\\operatorname{arccot}',
  csch: '\\operatorname{csch}',
  arcsinh: '\\operatorname{arcsinh}',
  arcoth: '\\operatorname{arcoth}',
  arccoth: '\\operatorname{arccoth}',
  log: '\\log', // 기본값은 \log_{#?}
  sup: '\\sup', // 기본값은 \supset
  inf: '\\inf',
  tr: { value: '\\operatorname{tr}', after: AFTER_NOT_LETTER }, // trace 충돌 방지
  rank: '\\operatorname{rank}',
  dim: '\\dim',
  ker: '\\ker',
  sgn: '\\operatorname{sgn}',

  // D. 미적분·벡터해석
  int: { value: '\\int', after: AFTER_NOT_LETTER }, // 기본값은 \int_{#?}^{#?}. mint 충돌 방지
  oint: '\\oint',
  iint: '\\iint',
  iiint: '\\iiint',
  dv: '\\frac{\\mathrm{d}#?}{\\mathrm{d}#?}',
  pdv: '\\frac{\\partial#?}{\\partial#?}',
  partial: '\\partial',
  div: '\\nabla\\cdot',
  curl: '\\nabla\\times',
  lap: '\\nabla^{2}',

  // E. 물리 표기
  vec: '\\vec{#?}',
  bf: '\\mathbf{#?}',
  hat: '\\hat{#?}',
  dot: '\\dot{#?}',
  ddot: '\\ddot{#?}',
  bar: '\\bar{#?}',
  tilde: '\\tilde{#?}',
  cross: '\\times',
  ket: '\\left|#?\\right\\rangle',
  bra: '\\left\\langle#?\\right|',
  braket: '\\left\\langle#?\\middle|#?\\right\\rangle',
  avg: '\\left\\langle#?\\right\\rangle',
  dag: '^{\\dagger}',
  hbar: '\\hbar',
  ell: '\\ell',
  rm: '\\mathrm{#?}',

  // F. 관계·연산 기호
  '-+': '\\mp',
  approx: '\\approx',
  sim: '\\sim',
  propto: '\\propto',
  '>>': '\\gg',
  '<<': '\\ll',
  perp: '\\perp',
  para: '\\parallel',
  ang: '\\angle',
  therefore: '\\therefore',
  // 기본값은 앞이 글자여도 \in 이 되어 pin 등과 충돌
  in: { value: '\\in', after: AFTER_NOT_LETTER },

  // G. 단위: 내장 mm·cm·km·kg 처럼 숫자 바로 뒤에서만 (사용자 요청, Phase 1)
  rad: { value: '\\mathrm{rad}', after: 'nothing+digit+operator' },

  // I. KaTeX에 없는 명령을 내는 내장 항목을 표준 명령으로 (Phase 1 실측)
  "''": '^{\\prime\\prime}', // 기본값 ^{\doubleprime}
  '∂': '\\partial', // 기본값 \differentialD
  '∆': '\\Delta', // 기본값 \differentialD
  '?=': '\\overset{?}{=}', // 기본값 \questeq
  '//': '/', // 기본값 \slash
};

/** 5장 H: 끄는 기본 단축어 */
export const REMOVED_SHORTCUTS: readonly string[] = [
  'ch', 'sh', 'th', 'tg', 'ctg', 'cth', 'cotg', 'cosec', 'arctg',
  'ii', 'jj', 'ee',
  'vv', 'nn', 'uu', 'AA', 'EE', 'xx',
  'dx', 'dy', 'dt',
  'lb', 'mi', 'ft', 'inch',
  // KaTeX에 없는 명령을 내고 쓸 일도 드물어 끈다 (Phase 1 실측)
  '>->>', // \twoheadrightarrowtail
  '::', // \Colon
];

/** 기본표에서 REMOVED 를 빼고 CUSTOM 을 덮어쓴 새 객체. 입력은 바꾸지 않는다 */
export function buildShortcuts(
  defaults: Readonly<Record<string, ShortcutValue>>,
): Record<string, ShortcutValue> {
  const result: Record<string, ShortcutValue> = { ...defaults };
  for (const key of REMOVED_SHORTCUTS) delete result[key];
  return Object.assign(result, CUSTOM_SHORTCUTS);
}
