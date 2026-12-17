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

/** Names of the "Modes" rows. Keys are read from the shortcut field in commands.ts (docs/spec.md §4) */
const MODE_COMMANDS: readonly (readonly [CommandId, string])[] = [
  ['edit.inlineMath', '인라인 수식'],
  ['edit.blockMath', '블록 수식'],
];

/** Keys that are only in docs/spec.md §4 and not in the menus */
const EXTRA_ROWS: readonly Row[] = [
  { group: '파일·편집', label: '선택 영역을 LaTeX로 복사', keys: ['Ctrl+C'] },
  { group: '보기', label: '확대·축소', keys: ['Ctrl+휠'] },
];

/** Menu items whose command has a keyboard shortcut → rows */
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

/** Search: case-insensitive substring match on the name or the key text */
function matches(r: Row, q: string): boolean {
  return q === '' || r.label.toLowerCase().includes(q) || r.keys.some((k) => k.toLowerCase().includes(q));
}

/**
 * Shortcut panel (docs/spec.md §2.4): a panel to the right of the editor area. It does not take the focus (except for the search box).
 * The list is built from commands.ts and shortcutCatalog.ts. The search query is not saved.
 */
export function ShortcutPanel() {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  /** The math being edited that handed the focus to the search box. Focus returns to that math (to the editor's text if there is none or it was deleted) */
  const returnTo = useRef<HTMLElement | null>(null);
  /** The search box lost the focus to a window switch. Back in the window, Chrome focuses the same box again with no relatedTarget */
  const leftWindow = useRef(false);

  const returnFocus = (): void => {
    const back = returnTo.current;
    returnTo.current = null;
    // If the math was deleted, go to the editor's text (refocusMath moves the focus at once, so a character typed right after also goes into the math)
    if (!back || !refocusMath(back)) focusEditor();
  };

  // If the panel closes (Ctrl+/) while the search box has the focus, the focus goes back to the editor (layout effect cleanup runs before the DOM is removed)
  useLayoutEffect(
    () => () => {
      if (document.activeElement === inputRef.current) queueMicrotask(returnFocus);
    },
    [], // returnFocus reads only refs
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
      {/* The title and search box stay at the top when the list is scrolled down */}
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
            const windowBack = leftWindow.current && from === null;
            leftWindow.current = false;
            // Back from a window switch: keep the math that handed over the focus (Esc and the blur below still return to it)
            if (windowBack) return;
            returnTo.current = from instanceof HTMLElement && from.closest('#editor') ? from : null;
          }}
          // Focus taken away with nowhere to go (a press on the tab bar blurs the box) returns to the editor or the math, so the next key
          // is not lost on the page body. Focus lost to a window switch is left alone (on return it comes back to the search box)
          onBlur={(e) => {
            const to = e.relatedTarget;
            if (to === null && !document.hasFocus()) {
              leftWindow.current = true;
              return;
            }
            leftWindow.current = false;
            if (to === null) returnFocus();
            else returnTo.current = null; // The focus went to a real element: nothing to return to any more
          }}
          onKeyDown={(e) => {
            // Esc: clears the query if there is one; if it is empty, returns to the editor
            if (e.key !== 'Escape' || e.nativeEvent.isComposing) return;
            e.preventDefault();
            if (query !== '') setQuery('');
            else returnFocus();
          }}
        />
      </div>
      {groupOrder.map((g) => {
        const groupRows = visible.filter((r) => r.group === g);
        if (groupRows.length === 0) return null; // A group with no rows also hides its heading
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
