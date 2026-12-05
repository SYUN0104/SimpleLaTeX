import { useLayoutEffect, useRef, useState } from 'react';
import { IconX } from '@tabler/icons-react';
import { commands, menus, runCommand, type CommandId } from '../commands/commands';
import { refocusMath } from '../editor/nodes/mathNodeView';
import { CATALOG_GROUPS, shortcutCatalog } from '../editor/mathlive/shortcutCatalog';
import { focusEditor } from '../state/workspace';

interface Row {
  readonly group: string;
  readonly label: string;
  readonly keys: readonly string[];
}

/** 모드 행의 이름. 키는 commands.ts 의 shortcut 을 읽는다 (4장) */
const MODE_COMMANDS: readonly (readonly [CommandId, string])[] = [
  ['edit.inlineMath', '인라인 수식'],
  ['edit.blockMath', '블록 수식'],
];

/** 4장에만 있고 메뉴에는 없는 키 */
const EXTRA_ROWS: readonly Row[] = [
  { group: '파일·편집', label: '선택 영역을 LaTeX로 복사', keys: ['Ctrl+C'] },
  { group: '보기', label: '확대·축소', keys: ['Ctrl+휠'] },
];

/** 메뉴 항목 중 단축키가 있는 명령 → 행 */
function menuRows(group: string, menuLabels: readonly string[], skip: ReadonlySet<CommandId>): Row[] {
  const rows: Row[] = [];
  for (const m of menus) {
    if (!menuLabels.includes(m.label)) continue;
    for (const item of m.items) {
      if (item === 'sep' || skip.has(item)) continue;
      const c = commands[item];
      if (c.shortcut) rows.push({ group, label: c.label, keys: [c.shortcut] });
    }
  }
  return rows;
}

function buildRows(): Row[] {
  const modeIds = new Set(MODE_COMMANDS.map(([id]) => id));
  const mode: Row[] = [
    ...MODE_COMMANDS.map(([id, label]) => ({ group: '모드', label, keys: [commands[id].shortcut!] })),
    { group: '모드', label: '수식에서 나가기', keys: ['Esc'] },
    { group: '모드', label: '블록 수식에서 줄 추가', keys: ['Enter'] },
  ];
  const fileEdit = [...menuRows('파일·편집', ['파일', '편집'], modeIds), EXTRA_ROWS[0]];
  const view = [...menuRows('보기', ['보기'], new Set()), EXTRA_ROWS[1]];
  const math = shortcutCatalog.map((e) => ({ group: e.group, label: e.label, keys: e.triggers }));
  return [...mode, ...fileEdit, ...view, ...math];
}

const rows = buildRows();
const groupOrder = ['모드', '파일·편집', '보기', ...CATALOG_GROUPS];

/** 검색: 이름 또는 키 글자에 대소문자 무시 부분 일치 */
function matches(r: Row, q: string): boolean {
  return q === '' || r.label.toLowerCase().includes(q) || r.keys.some((k) => k.toLowerCase().includes(q));
}

/**
 * 단축키 일람 (PLAN 2.4): 편집 영역 오른쪽 패널. 포커스를 가져가지 않는다 (검색 칸만 예외).
 * 목록은 commands.ts 와 shortcutCatalog.ts 에서 만든다. 검색어는 저장하지 않는다.
 */
export function ShortcutPanel() {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  /** 검색 칸에 포커스를 넘겨준 편집 중 수식. 돌아갈 때 그 수식으로 간다 (없거나 지워졌으면 편집기 문장) */
  const returnTo = useRef<HTMLElement | null>(null);

  const returnFocus = (): void => {
    const back = returnTo.current;
    returnTo.current = null;
    // 지워진 수식이면 편집기 문장으로 (refocusMath 는 바로 포커스를 옮겨 그 직후 친 글자도 수식에 들어간다)
    if (!back || !refocusMath(back)) focusEditor();
  };

  // 검색 칸에 포커스가 있는 채로 패널이 닫히면(Ctrl+/) 편집기로 돌려준다 (레이아웃 정리는 DOM 을 떼기 전에 돈다)
  useLayoutEffect(
    () => () => {
      if (document.activeElement === inputRef.current) queueMicrotask(returnFocus);
    },
    [], // returnFocus 는 ref 만 읽는다
  );

  const q = query.trim().toLowerCase();
  const visible = rows.filter((r) => matches(r, q));

  return (
    <div
      className="keys"
      onMouseDown={(e) => {
        if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
      }}
    >
      {/* 제목·검색 칸은 목록을 내려도 위에 남는다 */}
      <div className="keys-top">
        <div className="keys-head">
          <span>단축키 일람</span>
          <div className="icon keys-close" title="닫기" onClick={() => runCommand('view.shortcuts')}>
            <IconX size={13} />
          </div>
        </div>
        <input
          ref={inputRef}
          type="text"
          placeholder="sqrt"
          aria-label="단축키 검색"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={(e) => {
            const from = e.relatedTarget;
            returnTo.current = from instanceof HTMLElement && from.closest('#editor') ? from : null;
          }}
          onKeyDown={(e) => {
            // Esc: 검색어가 있으면 지우고, 비어 있으면 편집기로 돌아간다
            if (e.key !== 'Escape' || e.nativeEvent.isComposing) return;
            e.preventDefault();
            if (query !== '') setQuery('');
            else returnFocus();
          }}
        />
      </div>
      {groupOrder.map((g) => {
        const groupRows = visible.filter((r) => r.group === g);
        if (groupRows.length === 0) return null; // 행이 없는 분류는 제목도 숨긴다
        return (
          <section key={g}>
            <h3>{g}</h3>
            {groupRows.map((r) => (
              <div key={rows.indexOf(r)} className="keys-row" data-group={g}>
                <span>{r.label}</span>
                <span className="keys-kbds">
                  {r.keys.map((k) => (
                    <kbd key={k}>{k}</kbd>
                  ))}
                </span>
              </div>
            ))}
          </section>
        );
      })}
      {visible.length === 0 && <div className="keys-empty">찾는 단축키가 없습니다</div>}
    </div>
  );
}
