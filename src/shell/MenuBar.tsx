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

/** Keeps the editor's focus and selection when pressed (also kept while math is being edited) */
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

/** Menu bar: 3 menus + center and right icons. Items and icons call the run of commands.ts. */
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
      e.stopPropagation(); // Only closes the menu; if math is being edited, it does not exit the math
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
    // Pressing an empty spot of the menu bar does not take the focus away from the editor or math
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
