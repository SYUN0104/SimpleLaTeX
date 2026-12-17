// MathLive inline shortcut table (docs/spec.md §5). A pure data module that does not import the DOM or MathLive.
export type ShortcutValue = string | { value: string; after?: string };

/** Context condition "only when not preceded by a letter". The MathLive after value list without letter */
export const AFTER_NOT_LETTER =
  'nothing+digit+function+frac+surd+binop+relop+operator+punct+array+openfence+closefence+space+text';

/** Added and changed entries of docs/spec.md §5 (#? is the placeholder the cursor moves into after input) */
export const CUSTOM_SHORTCUTS: Readonly<Record<string, ShortcutValue>> = {
  // A. Structure
  abs: '\\left|#?\\right|',
  norm: '\\left\\|#?\\right\\|',
  pmat: '\\begin{pmatrix}#?&#?\\\\#?&#?\\end{pmatrix}',
  bmat: '\\begin{bmatrix}#?&#?\\\\#?&#?\\end{bmatrix}',

  // B. Functions (names not in standard LaTeX use \operatorname)
  arccot: '\\operatorname{arccot}',
  csch: '\\operatorname{csch}',
  arcsinh: '\\operatorname{arcsinh}',
  arcoth: '\\operatorname{arcoth}',
  arccoth: '\\operatorname{arccoth}',
  log: '\\log', // The default is \log_{#?}
  // The default is \supset. The built-in liminf / limsup never fire as typed (lim converts first, then inf / sup in its
  // first box): shortcutRewrite.ts turns that \lim into MathLive's own \liminf_{#?} / \limsup_{#?}
  sup: '\\sup',
  inf: '\\inf',
  tr: { value: '\\operatorname{tr}', after: AFTER_NOT_LETTER }, // Avoids a clash with trace
  rank: '\\operatorname{rank}',
  dim: '\\dim',
  ker: '\\ker',
  sgn: '\\operatorname{sgn}',

  // D. Calculus and vector analysis
  int: { value: '\\int', after: AFTER_NOT_LETTER }, // The default is \int_{#?}^{#?}. Avoids a clash with mint
  oint: '\\oint',
  iint: '\\iint',
  iiint: '\\iiint',
  dv: '\\frac{\\mathrm{d}#?}{\\mathrm{d}#?}',
  pdv: '\\frac{\\partial#?}{\\partial#?}',
  partial: '\\partial',
  div: '\\nabla\\cdot',
  curl: '\\nabla\\times',
  lap: '\\nabla^{2}',

  // E. Physics notation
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
  // Never fires as typed (bra converts first, then ket inside it): shortcutRewrite.ts turns that bra into this value
  braket: '\\left\\langle#?\\middle|#?\\right\\rangle',
  avg: '\\left\\langle#?\\right\\rangle',
  dag: '^{\\dagger}',
  hbar: '\\hbar',
  ell: '\\ell',
  rm: '\\mathrm{#?}',

  // F. Relations and operators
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
  // The default becomes \in even after a letter, clashing with pin and the like
  in: { value: '\\in', after: AFTER_NOT_LETTER },

  // G. Units: only right after a number (a digit atom right before the first letter). The built-in mm, cm, km, kg use
  // 'nothing+digit+operator', which also converts at the start of a field or a bracket and after \sin, \int and the like
  // (`mm` alone became a unit), so they are overridden with the same value and the context 'digit' alone.
  // `3 rm k g` still converts: the upright placeholder is removed before k, so the digit 3 is the atom right before it.
  mm: { value: '\\operatorname{mm}', after: 'digit' },
  cm: { value: '\\operatorname{cm}', after: 'digit' },
  km: { value: '\\operatorname{km}', after: 'digit' },
  kg: { value: '\\operatorname{kg}', after: 'digit' },
  rad: { value: '\\mathrm{rad}', after: 'digit' }, // User request, Phase 1

  // I. Built-in entries that output commands KaTeX lacks are mapped to standard commands (measured in Phase 1)
  "''": '^{\\prime\\prime}', // Default ^{\doubleprime}
  '∂': '\\partial', // Default \differentialD
  '∆': '\\Delta', // Default \differentialD
  '?=': '\\overset{?}{=}', // Default \questeq
};

/** docs/spec.md §5 H: disabled built-in shortcuts */
export const REMOVED_SHORTCUTS: readonly string[] = [
  'ch', 'sh', 'th', 'tg', 'ctg', 'cth', 'cotg', 'cosec', 'arctg',
  'ii', 'jj', 'ee',
  'vv', 'nn', 'uu', 'AA', 'EE', 'xx',
  'dx', 'dy', 'dt',
  'lb', 'mi', 'ft', 'inch',
  // Disabled because they output commands KaTeX lacks and are rarely needed (measured in Phase 1)
  '>->>', // \twoheadrightarrowtail
  '::', // \Colon
  // Can never fire: MathLive's `/` key binding makes a fraction at the first `/` (a//b → two fractions). Removed so that the
  // built-in '//': '\slash' (KaTeX lacks \slash) is not in the table either (fix loop F-11)
  '//',
];

/** A new object: the default table minus REMOVED, with CUSTOM written over it. The input is not changed */
export function buildShortcuts(
  defaults: Readonly<Record<string, ShortcutValue>>,
): Record<string, ShortcutValue> {
  const result: Record<string, ShortcutValue> = { ...defaults };
  for (const key of REMOVED_SHORTCUTS) delete result[key];
  return Object.assign(result, CUSTOM_SHORTCUTS);
}
