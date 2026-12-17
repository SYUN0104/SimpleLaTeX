import { describe, expect, it } from 'vitest';
import { CATALOG_GROUPS, shortcutCatalog } from '../src/editor/mathlive/shortcutCatalog';
import { CUSTOM_SHORTCUTS, REMOVED_SHORTCUTS } from '../src/editor/mathlive/shortcuts';

// docs/spec.md §5 I compatibility fixes only change the output of built-in entries and are not inline shortcuts the user
// types, so the catalog does not include them. (`//` was one of them until F-11 removed it: it is in REMOVED_SHORTCUTS now.)
const CORRECTION_KEYS = new Set(["''", '∂', '∆', '?=']);

const allTriggers = shortcutCatalog.flatMap((e) => e.triggers);
const triggerSet = new Set(allTriggers);

describe('shortcutCatalog vs CUSTOM_SHORTCUTS', () => {
  const customKeys = Object.keys(CUSTOM_SHORTCUTS).filter((k) => !CORRECTION_KEYS.has(k));

  it('has at least one custom key to check', () => {
    expect(customKeys.length).toBeGreaterThan(40);
  });

  it.each(customKeys)('has the custom shortcut "%s" as a trigger', (key) => {
    expect(triggerSet.has(key)).toBe(true);
  });
});

describe('shortcutCatalog vs REMOVED_SHORTCUTS', () => {
  it.each([...REMOVED_SHORTCUTS])('does not list the removed shortcut "%s"', (key) => {
    expect(triggerSet.has(key)).toBe(false);
  });
});

describe('shortcutCatalog consistency', () => {
  it('has no duplicate trigger', () => {
    const seen = new Set<string>();
    const dups: string[] = [];
    for (const t of allTriggers) {
      if (seen.has(t)) dups.push(t);
      seen.add(t);
    }
    expect(dups).toEqual([]);
  });

  it('puts every entry in a group listed in CATALOG_GROUPS', () => {
    const bad = shortcutCatalog.filter((e) => !CATALOG_GROUPS.includes(e.group)).map((e) => e.label);
    expect(bad).toEqual([]);
  });

  it('has at least one entry in every group', () => {
    for (const g of CATALOG_GROUPS) {
      expect(shortcutCatalog.some((e) => e.group === g), g).toBe(true);
    }
  });

  it('gives every entry a non-empty label and at least one non-empty trigger', () => {
    for (const e of shortcutCatalog) {
      expect(e.label.trim(), 'label').not.toBe('');
      expect(e.triggers.length, e.label).toBeGreaterThan(0);
      for (const t of e.triggers) expect(t, e.label).not.toBe('');
    }
  });

  it('lists the seven groups of PLAN 5 A-G in order', () => {
    expect([...CATALOG_GROUPS]).toEqual(['구조', '함수', '그리스 문자', '미적분·벡터해석', '물리 표기', '관계·연산 기호', '단위']);
  });
});

// Whether each category holds the representative inputs of docs/spec.md §5 A–G (the §5 tables)
const REPRESENTATIVES: Record<string, string[]> = {
  구조: ['/', '^', '_', 'sqrt', 'cbrt', 'nthroot', '(', '[', '{', 'abs', 'norm', 'pmat', 'bmat'],
  함수: [
    'sin', 'cos', 'tan', 'cot', 'sec', 'csc',
    'arcsin', 'arccos', 'arctan', 'arcsec', 'arccsc', 'arccot',
    'sinh', 'cosh', 'tanh', 'coth', 'sech', 'csch',
    'arsinh', 'arcosh', 'artanh', 'arccosh', 'arctanh', 'arcsech', 'arccsch', 'arcsinh', 'arcoth', 'arccoth',
    'exp', 'ln', 'lg', 'log', 'lim', 'liminf', 'limsup', 'max', 'min', 'argmax', 'argmin',
    'sup', 'inf', 'det', 'tr', 'rank', 'dim', 'ker', 'gcd', 'lcm', 'mod', 'Re', 'Im', 'arg', 'erf', 'erfc', 'sgn',
  ],
  '그리스 문자': [
    'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta', 'iota', 'kappa', 'lambda', 'mu', 'nu',
    'xi', 'pi', 'rho', 'sigma', 'tau', 'upsilon', 'phi', 'chi', 'psi', 'omega',
    'Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma', 'Phi', 'Psi', 'Omega',
    'varepsilon', 'vartheta', 'varphi',
  ],
  '미적분·벡터해석': [
    'sum', 'prod', 'int', 'defint', 'oint', 'iint', 'iiint', 'dv', 'pdv', 'partial', 'del',
    'nabla', 'grad', 'div', 'curl', 'lap', 'infty', 'oo',
  ],
  '물리 표기': [
    'vec', 'bf', 'hat', 'dot', 'ddot', 'bar', 'tilde', 'cross', 'ket', 'bra', 'braket', 'avg', 'dag', 'hbar', 'ell', 'rm',
  ],
  '관계·연산 기호': [
    '*', 'times', '+-', '-+', '<=', '>=', '!=', '->', '=>', '<=>', '~~', '-=', 'prop', ':.', 'in', 'forall', 'exists',
    'NN', 'ZZ', 'QQ', 'RR', 'CC', 'approx', 'sim', 'propto', '>>', '<<', 'perp', 'para', 'ang', 'therefore',
  ],
  단위: ['mm', 'cm', 'km', 'kg', 'rad'],
};

describe('shortcutCatalog covers PLAN 5 A-G', () => {
  for (const [group, keys] of Object.entries(REPRESENTATIVES)) {
    it(`lists every ${group} input under that group`, () => {
      const inGroup = new Set(shortcutCatalog.filter((e) => e.group === group).flatMap((e) => e.triggers));
      const missing = keys.filter((k) => !inGroup.has(k));
      expect(missing).toEqual([]);
    });
  }
});

// F-13 (fix loop): a Greek row shows the glyph MathLive 0.111.4 renders for its command
// (node_modules/mathlive/mathlive.mjs symbol table: \phi 981, \varphi 966, \epsilon 1013, \varepsilon 949).
describe('F-13 Greek labels match the rendered glyph', () => {
  const labelOf = (trigger: string): string | undefined =>
    shortcutCatalog.find((e) => e.group === '그리스 문자' && e.triggers.includes(trigger))?.label;

  for (const [trigger, glyph, name] of [
    ['phi', '\u03d5', 'U+03D5 GREEK PHI SYMBOL'],
    ['varphi', '\u03c6', 'U+03C6 GREEK SMALL LETTER PHI'],
    ['epsilon', '\u03f5', 'U+03F5 GREEK LUNATE EPSILON SYMBOL'],
    ['varepsilon', '\u03b5', 'U+03B5 GREEK SMALL LETTER EPSILON'],
  ] as const) {
    it(`labels the "${trigger}" row ${glyph} (${name})`, () => {
      expect(labelOf(trigger)).toBe(glyph);
    });
  }

  it('labels every Greek row with exactly one character (the symbol, no extra words)', () => {
    const bad = shortcutCatalog
      .filter((e) => e.group === '그리스 문자' && [...e.label].length !== 1)
      .map((e) => `${e.triggers.join(' ')}: ${e.label}`);
    expect(bad).toEqual([]);
  });

  it('gives no two Greek rows the same label', () => {
    const labels = shortcutCatalog.filter((e) => e.group === '그리스 문자').map((e) => e.label);
    expect(labels.filter((l, i) => labels.indexOf(l) !== i)).toEqual([]);
  });
});
