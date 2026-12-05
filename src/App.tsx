import { useEffect } from 'react';
import { installKeymap } from './commands/keymap';
import { Editor } from './editor/Editor';
import { MenuBar } from './shell/MenuBar';
import { OpenNoteDialog } from './shell/OpenNoteDialog';
import { SettingsPopover } from './shell/SettingsPopover';
import { ShortcutPanel } from './shell/ShortcutPanel';
import { StatusBar } from './shell/StatusBar';
import { TabBar } from './shell/TabBar';
import { useWorkspace } from './state/workspace';
import { editorFontSize } from './state/zoom';

export function App() {
  const { openDialog, settingsOpen, shortcutPanelOpen, statusBarVisible, zoom } = useWorkspace();
  useEffect(() => installKeymap(), []);
  return (
    <div className="app">
      <TabBar />
      <MenuBar />
      {openDialog && <OpenNoteDialog />}
      {settingsOpen && <SettingsPopover />}
      <div className="main">
        <Editor fontSize={editorFontSize(zoom)} />
        {shortcutPanelOpen && <ShortcutPanel />}
      </div>
      {statusBarVisible && <StatusBar />}
    </div>
  );
}
