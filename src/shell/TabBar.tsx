import { useEffect, useRef } from 'react';
import { IconNotes, IconPlus, IconX } from '@tabler/icons-react';
import { commands, commandTitle, runCommand } from '../commands/commands';
import {
  activate,
  closeTab,
  finishRename,
  focusEditor,
  startRename,
  useWorkspace,
  type TabInfo,
} from '../state/workspace';

/**
 * Pressing the tab bar does not take the focus away from the editor (math included). Committing and cleaning up the math being
 * edited before the note changes is done by the switch. If the rename box is open, it is closed (committed) first.
 */
function keepFocus(e: React.MouseEvent): void {
  if ((e.target as Element).closest('input')) return; // A click inside the input box is left alone
  e.preventDefault();
  const active = document.activeElement;
  if (active instanceof HTMLInputElement) active.blur();
}

/** Rename box in place of the tab title. Enter or focus moving away → commit, Esc → cancel. Afterwards the focus goes to the editor */
function RenameInput({ tab }: { tab: TabInfo }) {
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    input.focus();
    // Select all. The caret is put at the start so the beginning of a long title is visible
    input.setSelectionRange(0, input.value.length, 'backward');
  }, []);

  const finish = (value: string | null, refocus: boolean): void => {
    if (done.current) return;
    done.current = true;
    if (refocus) focusEditor();
    finishRename(tab.id, value);
  };

  return (
    <input
      ref={ref}
      className="tab-rename"
      defaultValue={tab.title}
      spellCheck={false}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          finish(e.currentTarget.value, true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finish(null, true);
        }
      }}
      // Leaving by pressing somewhere else commits. If the focus has nowhere to go, it goes to the editor.
      // Focus lost to a window switch does not commit (on return the focus comes back to the input box)
      onBlur={(e) => {
        if (document.hasFocus()) finish(e.currentTarget.value, e.relatedTarget === null);
      }}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    />
  );
}

/** Tab bar: app icon, tabs of open notes, "New note". Tabs switch only by click (browser constraints, docs/spec.md §4). */
export function TabBar() {
  const { tabs, activeId, renamingId } = useWorkspace();
  const activeRef = useRef<HTMLDivElement>(null);

  // If the selected tab is outside an overflowing tab bar, scroll it into view
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeId, tabs.length]);

  return (
    // Pressing anywhere on the tab bar (empty spots included) does not take the focus away from the editor or math
    <div className="tabs" onMouseDown={keepFocus}>
      <div className="app-icon">
        <IconNotes size={15} />
      </div>
      {tabs.map((tab) => {
        const on = tab.id === activeId;
        return (
          <div
            key={tab.id}
            ref={on ? activeRef : undefined}
            className={on ? 'tab on' : 'tab'}
            data-note-id={tab.id}
            title={tab.title}
            onClick={() => {
              // So that a drag started in the rename box and ending over the tab does not commit the rename
              if (renamingId !== tab.id) activate(tab.id);
            }}
            onDoubleClick={(e) => {
              if (!(e.target as Element).closest('.tab-close')) startRename(tab.id);
            }}
          >
            {renamingId === tab.id ? <RenameInput tab={tab} /> : <span className="tab-title">{tab.title}</span>}
            <span
              className="tab-close"
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.id);
              }}
            >
              <IconX size={12} />
            </span>
          </div>
        );
      })}
      <div
        className="tab-new"
        title={commandTitle(commands['note.new'])}
        onClick={() => runCommand('note.new')}
      >
        <IconPlus size={14} />
      </div>
    </div>
  );
}
