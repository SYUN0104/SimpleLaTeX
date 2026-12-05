import { useEffect, useRef, useState, type ComponentType } from 'react';
import { IconCopy, IconKeyboard, IconMathFunction, IconSettings, IconSquareRoot2 } from '@tabler/icons-react';
import { centerIcons, commands, commandTitle, menus, rightIcons, runCommand, type CommandId } from '../commands/commands';

const icons: Partial<Record<CommandId, ComponentType<{ size?: number }>>> = {
  'edit.inlineMath': IconMathFunction,
  'edit.blockMath': IconSquareRoot2,
  'edit.copyLatex': IconCopy,
  'view.shortcuts': IconKeyboard,
  'app.settings': IconSettings,
};

/** 눌러도 편집기의 포커스·선택이 빠지지 않게 한다 (수식 편집 중에도 유지) */
const keepFocus = (e: React.MouseEvent): void => e.preventDefault();

function IconButton({ id, onRun }: { id: CommandId; onRun: (id: CommandId) => void }) {
  const Icon = icons[id]!;
  return (
    <div
      className="icon"
      data-command={id}
      title={commandTitle(commands[id])}
      onMouseDown={keepFocus}
      onClick={() => onRun(id)}
    >
      <Icon size={15} />
    </div>
  );
}

/** 메뉴 줄: 메뉴 3개 + 가운데·오른쪽 아이콘. 항목·아이콘은 commands.ts 의 run 을 부른다. */
export function MenuBar() {
  const [open, setOpen] = useState<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open === null) return;
    const onDown = (e: MouseEvent): void => {
      if (!barRef.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      e.stopPropagation(); // 메뉴만 닫고, 수식 편집 중이면 수식에서 나가지 않게 한다
      setOpen(null);
    };
    window.addEventListener('mousedown', onDown, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('mousedown', onDown, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  const run = (id: CommandId): void => {
    setOpen(null);
    runCommand(id);
  };

  return (
    // 메뉴 줄 빈 곳을 눌러도 편집기·수식의 포커스가 빠지지 않게 한다
    <div className="bar" ref={barRef} onMouseDown={keepFocus}>
      {menus.map((m, i) => (
        <div
          key={m.label}
          className={open === i ? 'menu open' : 'menu'}
          onMouseDown={keepFocus}
          onClick={() => setOpen(open === i ? null : i)}
        >
          {m.label}
          {open === i && (
            <div className="dd" role="menu">
              {m.items.map((item, j) =>
                item === 'sep' ? (
                  <div key={j} className="dd-sep" />
                ) : (
                  <div
                    key={item}
                    className="dd-item"
                    data-command={item}
                    role="menuitem"
                    onClick={(e) => {
                      e.stopPropagation();
                      run(item);
                    }}
                  >
                    <span>{commands[item].label}</span>
                    <span>{commands[item].shortcut ?? ''}</span>
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      ))}
      <div className="bar-center">
        {centerIcons.map((id) => (
          <IconButton key={id} id={id} onRun={run} />
        ))}
      </div>
      <div className="bar-right">
        {rightIcons.map((id) => (
          <IconButton key={id} id={id} onRun={run} />
        ))}
      </div>
    </div>
  );
}
