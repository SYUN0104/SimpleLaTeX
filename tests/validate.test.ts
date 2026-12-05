import { describe, expect, it, vi } from 'vitest';

// status.ts uses React hooks, so only the notice (showNotice) is mocked
vi.mock('../src/editor/status', () => ({ showNotice: vi.fn() }));

import { countInvalidMath, warnInvalidMath } from '../src/editor/serialize/validate';
import { showNotice } from '../src/editor/status';

const inline = (latex: string) => ({ latex, display: false });
const block = (latex: string) => ({ latex, display: true });

describe('countInvalidMath (KaTeX 파싱으로 판정)', () => {
  it('정상 수식은 0', () => {
    expect(countInvalidMath([inline('x+y'), inline('3\\mathrm{mm}'), inline('30^{\\circ}'), block('x=\\frac{1}{}')])).toBe(0);
  });

  it('오타 명령과 MathLive 만 아는 명령을 센다', () => {
    expect(countInvalidMath([inline('\\thta'), inline('x+\\imaginaryJ'), inline('\\nicefrac{1}{2}'), inline('x')])).toBe(3);
  });

  it('블록 수식은 디스플레이 모드로 본다 (\\tag 는 블록에서만 정상)', () => {
    expect(countInvalidMath([block('x\\tag{1}')])).toBe(0);
    expect(countInvalidMath([inline('x\\tag{1}')])).toBe(1);
  });
});

describe('warnInvalidMath', () => {
  it('무효가 있으면 개수를 알리고 true', () => {
    expect(warnInvalidMath([inline('\\thta'), inline('x')])).toBe(true);
    expect(showNotice).toHaveBeenCalledWith('수식 1개에 알 수 없는 명령이 있습니다');
  });

  it('모두 정상이면 알리지 않고 false', () => {
    vi.mocked(showNotice).mockClear();
    expect(warnInvalidMath([inline('x')])).toBe(false);
    expect(showNotice).not.toHaveBeenCalled();
  });
});
