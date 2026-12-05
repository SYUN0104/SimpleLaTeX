import { describe, expect, it } from 'vitest';
import katex from 'katex';
import {
  AFTER_NOT_LETTER,
  CUSTOM_SHORTCUTS,
  REMOVED_SHORTCUTS,
  buildShortcuts,
  type ShortcutValue,
} from '../src/editor/mathlive/shortcuts';

const valueOf = (v: ShortcutValue): string => (typeof v === 'string' ? v : v.value);

// PLAN.md 5장 H (끄는 내장 단축어) — 손으로 옮겨 적은 기대값
const EXPECTED_REMOVED = [
  'ch', 'sh', 'th', 'tg', 'ctg', 'cth', 'cotg', 'cosec', 'arctg',
  'ii', 'jj', 'ee',
  'vv', 'nn', 'uu', 'AA', 'EE', 'xx',
  'dx', 'dy', 'dt',
  'lb', 'mi', 'ft', 'inch',
  '>->>', '::', // KaTeX에 없는 명령을 낸다 (Phase 1 실측으로 5장 H에 추가)
];

// PLAN.md 5장에서 구분이 "추가" 또는 "변경"인 입력 (A–F) + 지시서의 in
const EXPECTED_CUSTOM_KEYS = [
  // A
  'abs', 'norm', 'pmat', 'bmat',
  // B
  'arccot', 'csch', 'arcsinh', 'arcoth', 'arccoth', 'log', 'sup', 'inf',
  'tr', 'rank', 'dim', 'ker', 'sgn',
  // D
  'int', 'oint', 'iint', 'iiint', 'dv', 'pdv', 'partial', 'div', 'curl', 'lap',
  // E
  'vec', 'bf', 'hat', 'dot', 'ddot', 'bar', 'tilde', 'cross',
  'ket', 'bra', 'braket', 'avg', 'dag', 'hbar', 'ell', 'rm',
  // F
  '-+', 'approx', 'sim', 'propto', '>>', '<<', 'perp', 'para', 'ang', 'therefore',
  // 지시서: AFTER_NOT_LETTER 충돌 대응으로 덮어씀
  'in',
];

describe('CUSTOM_SHORTCUTS', () => {
  it('is not empty', () => {
    expect(Object.keys(CUSTOM_SHORTCUTS).length).toBeGreaterThan(0);
  });

  for (const [key, raw] of Object.entries(CUSTOM_SHORTCUTS)) {
    it(`renders "${key}" without a KaTeX error`, () => {
      const latex = valueOf(raw).replaceAll('#?', '{x}');
      expect(() => katex.renderToString(latex, { throwOnError: true })).not.toThrow();
    });
  }

  for (const key of EXPECTED_CUSTOM_KEYS) {
    it(`defines "${key}" (5장 추가/변경)`, () => {
      expect(Object.hasOwn(CUSTOM_SHORTCUTS, key)).toBe(true);
    });
  }

  it('wraps non-standard function names in \\operatorname (5장 I)', () => {
    for (const key of ['csch', 'arccot', 'arcsinh', 'arcoth', 'arccoth', 'sgn', 'rank', 'tr']) {
      expect(valueOf(CUSTOM_SHORTCUTS[key]!), key).toContain('\\operatorname');
    }
  });
});

describe('REMOVED_SHORTCUTS', () => {
  it('equals the 5장 H list', () => {
    expect([...REMOVED_SHORTCUTS].sort()).toEqual([...EXPECTED_REMOVED].sort());
  });

  it('does not intersect CUSTOM_SHORTCUTS keys', () => {
    const custom = new Set(Object.keys(CUSTOM_SHORTCUTS));
    expect(REMOVED_SHORTCUTS.filter((k) => custom.has(k))).toEqual([]);
  });
});

describe('AFTER_NOT_LETTER', () => {
  it('is a non-empty string', () => {
    expect(typeof AFTER_NOT_LETTER).toBe('string');
    expect(AFTER_NOT_LETTER.length).toBeGreaterThan(0);
  });

  it('does not contain the "letter" condition', () => {
    expect(AFTER_NOT_LETTER.split(/\s+/)).not.toContain('letter');
  });

  for (const key of ['tr', 'in', 'int']) {
    it(`is applied to "${key}"`, () => {
      const v = CUSTOM_SHORTCUTS[key];
      expect(typeof v).toBe('object');
      expect((v as { after?: string }).after).toBe(AFTER_NOT_LETTER);
    });
  }
});

describe('buildShortcuts', () => {
  const defaults = (): Record<string, ShortcutValue> => ({
    ch: '\\cosh',
    ii: '\\imaginaryI',
    dx: '\\differentialD x',
    sup: '\\supset',
    log: '\\log_{#?}',
    in: '\\in',
    alpha: '\\alpha',
    sin: '\\sin',
    '->': '\\to',
  });

  it('removes every REMOVED key present in defaults', () => {
    const out = buildShortcuts(defaults());
    for (const k of ['ch', 'ii', 'dx']) expect(Object.hasOwn(out, k)).toBe(false);
  });

  it('applies CUSTOM values over defaults', () => {
    const out = buildShortcuts(defaults());
    expect(out.sup).toEqual(CUSTOM_SHORTCUTS.sup);
    expect(out.log).toEqual(CUSTOM_SHORTCUTS.log);
    expect(out.in).toEqual(CUSTOM_SHORTCUTS.in);
  });

  it('includes CUSTOM keys that defaults lack', () => {
    const out = buildShortcuts(defaults());
    expect(out.vec).toEqual(CUSTOM_SHORTCUTS.vec);
  });

  it('keeps unrelated defaults untouched', () => {
    const out = buildShortcuts(defaults());
    expect(out.alpha).toBe('\\alpha');
    expect(out.sin).toBe('\\sin');
    expect(out['->']).toBe('\\to');
  });

  it('does not mutate its input', () => {
    const input = defaults();
    const snapshot = structuredClone(input);
    const out = buildShortcuts(input);
    expect(input).toEqual(snapshot);
    expect(out).not.toBe(input);
  });

  it('works on a frozen input', () => {
    expect(() => buildShortcuts(Object.freeze(defaults()))).not.toThrow();
  });
});
