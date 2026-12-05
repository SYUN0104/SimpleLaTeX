# SimpleLaTeX

[English](README.md) | 한국어

문제 풀이용 간편 LaTeX 입력기. 메모장처럼 문장을 쓰다가 `Ctrl+M` 으로 수식에 들어가면 `sqrt`, `/`, `alpha` 같은 단축어가 바로 수식으로 바뀌고, 복사하면 `$...$` 가 섞인 LaTeX 텍스트로 나온다. Obsidian, Notion 처럼 LaTeX 를 렌더하는 곳에 그대로 붙여 넣을 수 있다.

> **프로토타입 (v0.1.0)** — 계획한 기능은 모두 동작하지만 실사용 피드백 전 단계다. 브라우저에서 도는 로컬 웹앱이며 서버로 아무것도 보내지 않는다.

## 기능

- **문장 + 수식 편집**: 인라인 수식(`Ctrl+M`), 블록 수식(`Ctrl+Shift+M`). 수식 편집기는 [MathLive](https://mathlive.io/), 문서 편집기는 [Tiptap](https://tiptap.dev/).
- **수식 단축어**: 분수 `/`, 첨자 `^` `_`, `sqrt`, 그리스 문자(`alpha`, `theta` …), 미적분(`int`, `sum`, `lim` …), 벡터·물리 표기(`vec`, `hat`, `dot` …), 단위(`3mm`, `5kg` …). 전체 목록은 앱의 단축키 일람(`Ctrl+/`)에서 검색할 수 있다.
- **여러 줄 정렬**: 블록 수식에서 `Enter` 로 줄을 더하면 첫 관계 연산자(`=` 등) 기준으로 맞춰지고 `aligned` 환경으로 나간다.
- **LaTeX 로 복사·내보내기**: 선택 영역 `Ctrl+C`, 노트 전체 `Ctrl+Shift+C`, `.md` 파일로 내보내기 `Ctrl+S`. 다른 곳에서 렌더되지 않을 명령은 표준 명령으로 바꾸거나 상태 표시줄에 경고한다.
- **노트 탭**: 여러 노트를 탭으로 열고, 브라우저 저장소(localStorage)에 자동 저장한다. 새로고침해도 탭·내용·배율이 그대로다.
- **설정**: 테마(시스템 따름 / 어둡게 / 밝게), 모든 노트를 JSON 파일로 내보내기·가져오기(백업).

## 시작하기

필요한 것: [Node.js](https://nodejs.org/) 22.12 이상(개발은 24에서 확인), npm, Chrome(확인은 Chrome 에서만 했다).

```bash
git clone https://github.com/SYUN0104/SimpleLaTeX.git
cd SimpleLaTeX
npm install
npm run dev
```

브라우저에서 <http://localhost:5173> 을 연다.

배포용으로 빌드해 쓰려면:

```bash
npm run build     # dist/ 에 정적 파일 생성
npm run preview   # 빌드 결과를 http://localhost:4173 에서 확인
```

`dist/` 는 정적 파일뿐이라 아무 정적 웹 서버에 올려도 된다.

## 사용법

| 분류 | 동작 | 키 |
|---|---|---|
| 모드 | 인라인 수식 넣기 / 나가기 | `Ctrl+M` |
| | 블록 수식 넣기 | `Ctrl+Shift+M` |
| | 수식에서 나가기 | `Esc` |
| | 블록 수식에서 줄 추가 | `Enter` |
| 파일 | 새 노트 | `Alt+N` |
| | 노트 열기 | `Ctrl+O` |
| | 이름 바꾸기 | `F2` |
| | `.md` 파일로 내보내기 | `Ctrl+S` |
| 편집 | 실행 취소 / 다시 실행 | `Ctrl+Z` / `Ctrl+Y` |
| | 선택 영역을 LaTeX 로 복사 | `Ctrl+C` |
| | 전체를 LaTeX 로 복사 | `Ctrl+Shift+C` |
| 보기 | 단축키 일람 | `Ctrl+/` |
| | 확대 / 축소 / 원래 크기 | `Ctrl+휠`, `Ctrl` + `+` / `-` / `0` |

- `Ctrl+N`, `Ctrl+T`, `Ctrl+W` 는 브라우저가 먼저 가져가므로 새 노트는 `Alt+N`, 탭 닫기는 마우스로 한다.
- 수식 안에서는 영문 입력 상태여야 단축어가 동작한다. 한글 입력 상태로 치면 상태 표시줄에 안내가 뜬다.

예: 문장 `원의 방정식은 ` 을 치고 `Ctrl+M` → 수식에 `x^2+y^2=r^2` → `Esc` → `Ctrl+Shift+C` 로 복사하면 `원의 방정식은 $x^2+y^2=r^2$`.

### 저장과 백업

노트는 이 브라우저의 localStorage 에만 저장된다. 브라우저 데이터를 지우면 노트도 사라지므로, 톱니바퀴 → **모든 노트 내보내기** 로 가끔 백업 파일(`simplelatex-backup-YYYY-MM-DD.json`)을 받아 두자. 다른 브라우저·PC 에서는 **가져오기** 로 옮길 수 있다. 같은 노트가 있으면 더 최근에 고친 쪽을 남긴다.

## 개발

| 명령 | 내용 |
|---|---|
| `npm run dev` | 개발 서버 (http://localhost:5173) |
| `npm run typecheck` | 타입 검사 |
| `npm test` | 단위 테스트 (Vitest) |
| `npm run test:e2e` | 브라우저 테스트 (Playwright, 시스템에 설치된 Chrome 사용. 전체 약 15분) |
| `npm run build` | 타입 검사 + 빌드 |

확정 Spec(화면, 기능, 단축키·단축어 전체, 구조)은 [`docs/spec.md`](docs/spec.md), 화면 목업은 [`docs/mockup.html`](docs/mockup.html), 자동화로 확인할 수 없는 항목의 수동 점검표는 [`docs/manual-checklist.md`](docs/manual-checklist.md) 에 있다. 코딩 에이전트용 안내는 [`AGENTS.md`](AGENTS.md).

수식 단축어 표는 `src/editor/mathlive/shortcuts.ts`, 단축키 일람에 보이는 목록은 `src/editor/mathlive/shortcutCatalog.ts` 에 있다. 둘이 어긋나면 테스트가 실패한다.

```
src/
  shell/      탭 줄, 메뉴, 상태 표시줄, 단축키 일람, 설정 팝업 (React)
  commands/   모든 동작·단축키 정의, 전역 키 처리, 복사·내보내기
  editor/     Tiptap 편집기, 수식 노드(MathLive), 단축어, LaTeX 변환
  state/      노트·세션 저장, 자동 저장, 백업
  styles/     테마 색·크기, 화면 배치
tests/        Vitest 단위 테스트, e2e/ Playwright 테스트
docs/         Spec, 화면 목업, 수동 점검표
```

기술 스택: TypeScript, React, Vite, Tiptap 3, MathLive 0.111.4(0.x 라 버전 고정), KaTeX(렌더 가능 여부 검사), Tabler Icons.

## 알려진 제한

- 여러 줄 수식에서 `End` 는 지금 줄이 아니라 마지막 줄 끝으로 가고, 칸 맨 앞 `Backspace` 로 윗줄과 합쳐지지 않는다.
- 상태 표시줄을 숨기면 저장 실패 알림이 보이지 않는다.
- 앱을 브라우저 탭 두 개에 열면 한쪽의 저장을 다른 쪽이 덮을 수 있다.
- 모바일·터치 입력은 고려하지 않았다.

## 라이선스

[MIT](LICENSE)
