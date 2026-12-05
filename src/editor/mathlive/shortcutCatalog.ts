// 단축키 일람 패널의 수식 입력 목록 (PLAN.md 5장 A–G). DOM·MathLive 를 import 하지 않는 순수 데이터.
// 5장 H(끈 것)와 I(보정 항목)는 사용자가 치는 단축어가 아니므로 담지 않는다.

export interface CatalogEntry {
  /** 소분류 (패널의 분류 제목) */
  readonly group: string;
  /** 짧은 한글 이름. 이름이 의미 없는 것(그리스 문자)은 기호 */
  readonly label: string;
  /** 치는 입력. 여러 개면 한 행에 함께 보인다 */
  readonly triggers: readonly string[];
}

export const CATALOG_GROUPS: readonly string[] = [
  '구조',
  '함수',
  '그리스 문자',
  '미적분·벡터해석',
  '물리 표기',
  '관계·연산 기호',
  '단위',
];

const e = (group: string, label: string, ...triggers: string[]): CatalogEntry => ({ group, label, triggers });

const S = '구조';
const F = '함수';
const G = '그리스 문자';
const C = '미적분·벡터해석';
const P = '물리 표기';
const R = '관계·연산 기호';
const U = '단위';

export const shortcutCatalog: readonly CatalogEntry[] = [
  // A. 구조
  e(S, '분수', '/'),
  e(S, '위·아래 첨자', '^', '_'),
  e(S, '제곱근', 'sqrt'),
  e(S, '세제곱근', 'cbrt'),
  e(S, 'n제곱근', 'nthroot'),
  e(S, '크기 맞춤 괄호', '(', '[', '{'),
  e(S, '절댓값', 'abs'),
  e(S, '노름', 'norm'),
  e(S, '둥근괄호 행렬', 'pmat'),
  e(S, '대괄호 행렬', 'bmat'),

  // B. 함수
  e(F, '삼각', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc'),
  e(F, '역삼각', 'arcsin', 'arccos', 'arctan', 'arcsec', 'arccsc', 'arccot'),
  e(F, '쌍곡선', 'sinh', 'cosh', 'tanh', 'coth', 'sech', 'csch'),
  e(F, '역쌍곡선', 'arsinh', 'arcosh', 'artanh', 'arcsech', 'arccsch', 'arcsinh', 'arccosh', 'arctanh', 'arcoth', 'arccoth'),
  e(F, '지수·로그', 'exp', 'ln', 'lg', 'log'),
  e(F, '극한', 'lim', 'liminf', 'limsup'),
  e(F, '최대·최소', 'max', 'min', 'argmax', 'argmin'),
  e(F, '상한·하한', 'sup', 'inf'),
  e(F, '행렬식', 'det'),
  e(F, '선형대수', 'tr', 'rank', 'dim', 'ker'),
  e(F, '정수', 'gcd', 'lcm', 'mod'),
  e(F, '복소수', 'Re', 'Im', 'arg'),
  e(F, '오차 함수', 'erf', 'erfc'),
  e(F, '부호 함수', 'sgn'),

  // C. 그리스 문자
  e(G, 'α', 'alpha'),
  e(G, 'β', 'beta'),
  e(G, 'γ', 'gamma'),
  e(G, 'δ', 'delta'),
  e(G, 'ε', 'epsilon'),
  e(G, 'ζ', 'zeta'),
  e(G, 'η', 'eta'),
  e(G, 'θ', 'theta'),
  e(G, 'ι', 'iota'),
  e(G, 'κ', 'kappa'),
  e(G, 'λ', 'lambda'),
  e(G, 'μ', 'mu'),
  e(G, 'ν', 'nu'),
  e(G, 'ξ', 'xi'),
  e(G, 'π', 'pi'),
  e(G, 'ρ', 'rho'),
  e(G, 'σ', 'sigma'),
  e(G, 'τ', 'tau'),
  e(G, 'υ', 'upsilon'),
  e(G, 'φ', 'phi'),
  e(G, 'χ', 'chi'),
  e(G, 'ψ', 'psi'),
  e(G, 'ω', 'omega'),
  e(G, 'Γ', 'Gamma'),
  e(G, 'Δ', 'Delta'),
  e(G, 'Θ', 'Theta'),
  e(G, 'Λ', 'Lambda'),
  e(G, 'Ξ', 'Xi'),
  e(G, 'Π', 'Pi'),
  e(G, 'Σ', 'Sigma'),
  e(G, 'Φ', 'Phi'),
  e(G, 'Ψ', 'Psi'),
  e(G, 'Ω', 'Omega'),
  e(G, 'ε 변형', 'varepsilon'),
  e(G, 'ϑ', 'vartheta'),
  e(G, 'ϕ', 'varphi'),

  // D. 미적분·벡터해석
  e(C, '합', 'sum'),
  e(C, '곱', 'prod'),
  e(C, '부정적분', 'int'),
  e(C, '정적분', 'defint'),
  e(C, '선·면·부피 적분', 'oint', 'iint', 'iiint'),
  e(C, '미분', 'dv'),
  e(C, '편미분', 'pdv'),
  e(C, '편미분 기호', 'partial', 'del'),
  e(C, '나블라', 'nabla', 'grad'),
  e(C, '발산', 'div'),
  e(C, '회전', 'curl'),
  e(C, '라플라시안', 'lap'),
  e(C, '무한대', 'infty', 'oo'),

  // E. 물리 표기
  e(P, '벡터', 'vec'),
  e(P, '굵은 벡터', 'bf'),
  e(P, '단위벡터', 'hat'),
  e(P, '시간 미분', 'dot'),
  e(P, '2계 시간 미분', 'ddot'),
  e(P, '윗줄', 'bar'),
  e(P, '물결', 'tilde'),
  e(P, '벡터곱', 'cross'),
  e(P, '켓', 'ket'),
  e(P, '브라', 'bra'),
  e(P, '브라켓', 'braket'),
  e(P, '평균', 'avg'),
  e(P, '수반', 'dag'),
  e(P, 'ℏ', 'hbar'),
  e(P, 'ℓ', 'ell'),
  e(P, '곧은 글씨', 'rm'),

  // F. 관계·연산 기호
  e(R, '곱셈 점·×', '*', 'times'),
  e(R, '±', '+-'),
  e(R, '∓', '-+'),
  e(R, '≤ ≥ ≠', '<=', '>=', '!='),
  e(R, '→ ⇒ ⇔', '->', '=>', '<=>'),
  e(R, '≈ ≡', '~~', '-='),
  e(R, '≈', 'approx'),
  e(R, '∼', 'sim'),
  e(R, '∝', 'prop', 'propto'),
  e(R, '≫ ≪', '>>', '<<'),
  e(R, '⊥ ∥ ∠', 'perp', 'para', 'ang'),
  e(R, '∴', ':.', 'therefore'),
  e(R, '∈ ∀ ∃', 'in', 'forall', 'exists'),
  e(R, '수 집합', 'NN', 'ZZ', 'QQ', 'RR', 'CC'),

  // G. 단위 (숫자 바로 뒤에서)
  e(U, '숫자 바로 뒤', 'mm', 'cm', 'km', 'kg', 'rad'),
];
