// App state that ties together notes, tabs, autosave, zoom, theme and the status bar (docs/spec.md §3.5–§3.8). React reads it through useWorkspace().
import { useSyncExternalStore } from 'react';
import type { Editor } from '@tiptap/core';
import type { Node as PMNode } from '@tiptap/pm/model';
import {
  attachEditor as attachToSwitch,
  detachEditor,
  forgetNote,
  getEditor,
  liveDoc,
  replaceNote,
  showNote,
} from '../editor/noteSwitch';
import {
  commitFocusedMath,
  completeFocusedLatex,
  focusedMathPos,
  focusEditorView,
  leaveFocusedMath,
} from '../editor/nodes/mathNodeView';
import { charCount, cursorInfo } from '../editor/cursorInfo';
import { setCursor, showNotice } from '../editor/status';
import type { JSONNode } from '../editor/serialize/toLatex';
import {
  backupStoredNote,
  emptyDoc,
  isDisposable,
  loadNoteBackups,
  loadStoredNotes,
  readStoredNote,
  removeNoteBackup,
  restoreNoteBackup,
  removeStoredNote,
  titleFromBlocks,
  titleFromDoc,
  UNTITLED,
  writeNote,
  type Note,
} from './notes';
import { mergeBackup, parseBackup, serializeBackup } from './backup';
import { defaultSession, readSession, serializeSession, type Theme } from './session';
import { SESSION_KEY, writeItem } from './storage';
import { nextZoom, type ZoomDir } from './zoom';

export type SaveState = 'saved' | 'saving' | 'failed';

export interface TabInfo {
  readonly id: string;
  readonly title: string;
}

export interface WorkspaceView {
  readonly tabs: readonly TabInfo[];
  readonly activeId: string;
  /** Tab whose title is being edited */
  readonly renamingId: string | null;
  readonly openDialog: boolean;
  readonly settingsOpen: boolean;
  readonly shortcutPanelOpen: boolean;
  readonly save: SaveState;
  readonly zoom: number;
  readonly theme: Theme;
  readonly statusBarVisible: boolean;
}

export interface NoteListItem {
  readonly id: string;
  readonly title: string;
  readonly updatedAt: number;
}

const SAVE_DELAY = 500;

/** Every known note (stored ones + new notes not saved yet) */
const notes = new Map<string, Note>();
let openIds: string[] = [];
let activeId = '';
let renamingId: string | null = null;
let openDialog = false;
let settingsOpen = false;
let save: SaveState = 'saved';
let zoom = defaultSession.zoom;
let theme: Theme = defaultSession.theme;
let shortcutPanelOpen = defaultSession.shortcutPanelOpen;
let statusBarVisible = defaultSession.statusBarVisible;
let loaded = false;
let lastSession = '';
/** Notes whose last save failed. Retried when another save succeeds, on an immediate save, and before their tab is closed */
const failedIds = new Set<string>();
/** true if the last session write failed (it is written again on every emit until a write succeeds) */
let sessionFailed = false;
/** Notes the editor could not read with the schema and opened as an empty document. The original in storage is backed up before it is overwritten */
const unreadable = new Set<string>();

let view: WorkspaceView = buildView();
const listeners = new Set<() => void>();

function buildView(): WorkspaceView {
  return {
    tabs: openIds.map((id) => ({ id, title: notes.get(id)?.title ?? UNTITLED })),
    activeId,
    renamingId,
    openDialog,
    settingsOpen,
    shortcutPanelOpen,
    save,
    zoom,
    theme,
    statusBarVisible,
  };
}

/** Save state: "Saving…" if a save is scheduled, "Save failed" if a failure remains (note or session) */
function saveState(): SaveState {
  if (pending) return 'saving';
  return failedIds.size > 0 || sessionFailed ? 'failed' : 'saved';
}

/** The state changed: saves the session and notifies the UI */
function emit(): void {
  const s = serializeSession({ openTabIds: openIds, activeTabId: activeId, zoom, theme, shortcutPanelOpen, statusBarVisible });
  // After a failed write the session is written again even when it is back to the last written value
  // (otherwise the failure would never be cleared: F-06)
  if (s !== lastSession || sessionFailed) {
    sessionFailed = !writeItem(SESSION_KEY, s);
    if (!sessionFailed) lastSession = s;
  }
  save = saveState();
  view = buildView();
  for (const fn of listeners) fn();
}

export const getWorkspace = (): WorkspaceView => view;

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useWorkspace(): WorkspaceView {
  return useSyncExternalStore(subscribe, getWorkspace);
}

function applyTheme(): void {
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
}

function createNote(): Note {
  const note: Note = { id: crypto.randomUUID(), title: UNTITLED, titleEdited: false, doc: emptyDoc(), updatedAt: Date.now() };
  notes.set(note.id, note);
  return note;
}

/** Reads notes and the session from storage (only once; main.tsx calls it before the first screen is drawn) */
export function ensureLoaded(): void {
  if (loaded) return;
  loaded = true;
  const { notes: stored, broken, brokenIds } = loadStoredNotes();
  for (const n of stored) notes.set(n.id, n);
  // Notes that could not be read are marked so their originals are backed up before being overwritten under the same id (backup import)
  for (const id of brokenIds) unreadable.add(id);
  const session = readSession() ?? defaultSession;
  zoom = session.zoom;
  theme = session.theme;
  shortcutPanelOpen = session.shortcutPanelOpen;
  statusBarVisible = session.statusBarVisible;
  // Note ids that are not in storage are skipped
  openIds = session.openTabIds.filter((id) => notes.has(id));
  // Empty notes that are not open are cleaned up
  for (const n of stored) {
    if (isDisposable(n) && !openIds.includes(n.id)) {
      removeStoredNote(n.id);
      notes.delete(n.id);
    }
  }
  if (openIds.length === 0) openIds = [createNote().id];
  activeId = session.activeTabId !== null && openIds.includes(session.activeTabId) ? session.activeTabId : openIds[0];
  applyTheme();
  if (broken > 0) showNotice(`읽을 수 없는 노트 ${broken}개를 건너뛰었습니다`, 4000);
  emit();
}

// ---------- Autosave ----------

/** The scheduled save. The note id is captured when it is scheduled, so a late save is not written to another note */
let pending: { id: string; timer: ReturnType<typeof setTimeout> } | null = null;

function scheduleSave(id: string): void {
  if (pending && pending.id !== id) flushSave();
  const wasPending = pending !== null;
  if (pending) clearTimeout(pending.timer);
  pending = { id, timer: setTimeout(flushSave, SAVE_DELAY) };
  if (!wasPending) emit();
}

/** Saves right away if a save is scheduled. Even without one, notes with a remaining failure are retried */
export function flushSave(): void {
  if (!pending) {
    if (failedIds.size > 0) {
      retryFailed();
      emit();
    }
    return;
  }
  const { id, timer } = pending;
  clearTimeout(timer);
  pending = null;
  persist(id);
}

/** Discards the scheduled save (for a deleted note) */
function cancelSave(id: string): void {
  if (pending?.id !== id) return;
  clearTimeout(pending.timer);
  pending = null;
  emit();
}

/**
 * Writes the note to storage and updates the failure list.
 * For a note that could not be read, the original is backed up first; if that backup fails, nothing is overwritten
 */
function write(note: Note): boolean {
  let ok = !unreadable.has(note.id) || backupStoredNote(note.id);
  if (ok) {
    unreadable.delete(note.id);
    ok = writeNote(note);
  }
  if (ok) failedIds.delete(note.id);
  else failedIds.add(note.id);
  return ok;
}

/** Rewrites the notes whose save failed (the modified time stays the same) */
function retryFailed(): void {
  for (const id of [...failedIds]) {
    const note = notes.get(id);
    if (!note) {
      failedIds.delete(id);
      continue;
    }
    const doc = liveDoc(id);
    if (doc) note.doc = doc;
    // A note that is empty and not to be kept in storage is not rewritten, and its old content left in storage is deleted
    // (so deleted content does not come back on reload).
    // The original of a note that could not be read is kept, because it may not be backed up yet
    if (isDisposable(note)) {
      if (!unreadable.has(id)) removeStoredNote(id);
      failedIds.delete(id);
    } else write(note);
  }
}

/** Writes the note to storage. The document for that id is read from the editor (or its kept state). On success, failed notes are retried too */
function persist(id: string): void {
  const note = notes.get(id);
  if (!note) return;
  const doc = liveDoc(id);
  if (doc) note.doc = doc;
  if (!note.titleEdited) note.title = titleFromDoc(note.doc);
  // The modified time only moves forward. A note imported from the backup of a PC with a fast clock also becomes newer than that file once edited here
  note.updatedAt = Math.max(Date.now(), note.updatedAt + 1);
  if (write(note)) retryFailed();
  emit();
}

/** When the window is closed or hidden: commits math input that is not committed yet and saves right away */
function flushNow(): void {
  commitFocusedMath();
  flushSave();
}

// ---------- Editor connection ----------

/** Auto title of the editor document (converts only the needed blocks to JSON, from the start) */
function editorTitle(doc: PMNode): string {
  function* blocks(): Generator<JSONNode> {
    for (let i = 0; i < doc.childCount; i++) yield doc.child(i).toJSON() as JSONNode;
  }
  return titleFromBlocks(blocks());
}

function onDocChanged(): void {
  const ed = getEditor();
  const note = notes.get(activeId);
  if (!ed || !note) return;
  if (!note.titleEdited) {
    const title = editorTitle(ed.state.doc);
    if (title !== note.title) {
      note.title = title;
      emit();
    }
  }
  scheduleSave(activeId);
}

let countedDoc: PMNode | null = null;
let counted = 0;

/** Line, column and character count in the status bar. While math is being edited, the position of that math */
function refreshCursor(): void {
  const ed = getEditor();
  if (!ed) return;
  const { doc, selection } = ed.state;
  const mathPos = focusedMathPos();
  const { line, col } = cursorInfo(doc, mathPos !== null ? { from: mathPos, to: mathPos } : selection);
  if (doc !== countedDoc) {
    countedDoc = doc;
    counted = charCount(doc);
  }
  setCursor(line, col, counted);
}

/** Editor.tsx calls this after creating the editor. Opens the selected note and returns a function that detaches the editor */
export function attachEditor(ed: Editor): () => void {
  ensureLoaded();
  attachToSwitch(ed);
  const host = ed.view.dom.parentElement;
  const onFocusChange = (): void => queueMicrotask(refreshCursor);
  const onVisibility = (): void => {
    if (document.visibilityState === 'hidden') flushNow();
  };
  // When the window closes, a LaTeX command being typed after `\` is also completed and saved (when hidden, it is left as is so typing can continue on return)
  const onPageHide = (): void => {
    completeFocusedLatex();
    flushNow();
  };
  ed.on('update', onDocChanged);
  ed.on('transaction', refreshCursor);
  host?.addEventListener('focusin', onFocusChange);
  host?.addEventListener('focusout', onFocusChange);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onPageHide);
  openInEditor(activeId);
  return () => {
    flushNow();
    ed.off('update', onDocChanged);
    ed.off('transaction', refreshCursor);
    host?.removeEventListener('focusin', onFocusChange);
    host?.removeEventListener('focusout', onFocusChange);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onPageHide);
    detachEditor();
  };
}

function openInEditor(id: string): void {
  const note = notes.get(id);
  if (!note) return;
  if (!showNote(id, note.doc)) unreadable.add(id);
  refreshCursor();
}

/**
 * Gives the focus to the editor (the shortcut search box, dialogs and menus hand it back through here). Leaves it alone if it is already inside
 * the editor (math included). A key pressed right after acts on the text at once (focusEditorView: Home / Ctrl+Home are not undone)
 */
export function focusEditor(): void {
  const ed = getEditor();
  if (!ed || ed.view.dom.contains(document.activeElement)) return;
  focusEditorView(ed.view);
}

// ---------- Notes and tabs ----------

/**
 * Prepares to leave the selected note: commits, cleans up and exits the math being edited (empty math is deleted), runs the pending save right away,
 * and deletes the note from storage if it has no content and its title was not changed.
 */
function leaveActive(): void {
  leaveFocusedMath();
  flushSave();
  const note = notes.get(activeId);
  if (note && isDisposable(note)) removeStoredNote(note.id);
}

/** Called after leaveActive: selects id and opens it in the editor */
function enter(id: string): void {
  activeId = id;
  openInEditor(id);
  emit();
}

/** Selects a tab */
export function activate(id: string): void {
  if (!openIds.includes(id)) return;
  if (id === activeId) {
    focusEditor();
    return;
  }
  leaveActive();
  enter(id);
}

/** Inserts a tab immediately to the right of the current tab */
function insertTab(id: string): void {
  openIds.splice(openIds.indexOf(activeId) + 1, 0, id);
}

/** New note: opens an "Untitled" tab to the right of the current tab and selects it */
export function newNote(): void {
  leaveActive();
  const note = createNote();
  insertTab(note.id);
  enter(note.id);
}

/**
 * A note removed from the tabs: its state is discarded, and an empty note is also deleted from memory.
 * If its save had failed, it is rewritten before the state is discarded (if that fails too, the content stays in note.doc in memory and retries continue).
 */
function dropClosed(id: string): void {
  if (failedIds.has(id)) retryFailed();
  forgetNote(id);
  if (renamingId === id) renamingId = null;
  const note = notes.get(id);
  if (note && isDisposable(note)) {
    removeStoredNote(id);
    notes.delete(id);
    failedIds.delete(id);
  }
}

/** Removes a tab. If it was the selected tab, opens the tab to its right (or to its left if there is none), or a new empty note if no tab is left */
function removeTab(id: string): void {
  const idx = openIds.indexOf(id);
  if (idx < 0) return;
  const wasActive = id === activeId;
  const next = openIds[idx + 1] ?? openIds[idx - 1];
  openIds.splice(idx, 1);
  if (wasActive) {
    if (next !== undefined) {
      enter(next);
    } else {
      const note = createNote();
      openIds = [note.id];
      enter(note.id);
    }
  }
  // Discarded after the switch is done (including the closed note's state that the switch kept)
  dropClosed(id);
  emit();
}

/** Tab ✕: closes only the tab (the note stays) */
export function closeTab(id: string): void {
  if (id === activeId) leaveActive();
  removeTab(id);
}

/** List for the open-note dialog: saved notes, most recently edited first (empty notes excluded) */
export function listNotes(): NoteListItem[] {
  return [...notes.values()]
    .filter((n) => !isDisposable(n))
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map(({ id, title, updatedAt }) => ({ id, title, updatedAt }));
}

export function setOpenDialog(open: boolean): void {
  if (open === openDialog) return;
  // Save first so the list shows the current note's latest title and time (including the value of the math being edited)
  if (open) {
    flushNow();
    settingsOpen = false;
  }
  openDialog = open;
  emit();
}

/** Note picked in the open-note dialog: switches to its tab if it is open, otherwise opens it to the right of the current tab */
export function openNote(id: string): void {
  setOpenDialog(false);
  if (!notes.has(id)) return;
  if (openIds.includes(id)) {
    activate(id);
    return;
  }
  leaveActive();
  insertTab(id);
  enter(id);
}

/** "File → Delete note": after confirmation, deletes the note from storage and closes its tab */
export function deleteActiveNote(): void {
  const id = activeId;
  const note = notes.get(id);
  if (!note) return;
  if (!window.confirm(`"${note.title}" 노트를 영구 삭제할까요? 되돌릴 수 없습니다.`)) {
    focusEditor();
    return;
  }
  leaveFocusedMath();
  cancelSave(id);
  removeStoredNote(id);
  removeNoteBackup(id);
  notes.delete(id);
  failedIds.delete(id);
  unreadable.delete(id);
  removeTab(id);
}

export function activeTitle(): string {
  return notes.get(activeId)?.title ?? UNTITLED;
}

/** true if the selected note's title was set by hand (it no longer follows the document) */
export function activeTitleEdited(): boolean {
  return notes.get(activeId)?.titleEdited ?? false;
}

// ---------- Rename ----------

export function startRename(id: string = activeId): void {
  if (id !== activeId || renamingId === id) return;
  renamingId = id;
  emit();
}

/**
 * Ends a rename. Cancels if value is null or equals the current title (after whitespace cleanup); an empty string returns to the auto title.
 */
export function finishRename(id: string, value: string | null): void {
  if (renamingId !== id) return;
  renamingId = null;
  const note = notes.get(id);
  const title = value?.replace(/\s+/g, ' ').trim();
  if (title === undefined || !note || title === note.title) {
    emit();
    return;
  }
  if (title === '') {
    note.titleEdited = false;
    note.title = titleFromDoc(liveDoc(id) ?? note.doc);
  } else {
    note.titleEdited = true;
    note.title = title;
  }
  if (pending?.id === id) flushSave();
  else persist(id);
}

// ---------- View ----------

export function zoomBy(dir: ZoomDir): void {
  const next = nextZoom(zoom, dir);
  if (next === zoom) return;
  zoom = next;
  emit();
}

export function toggleStatusBar(): void {
  statusBarVisible = !statusBarVisible;
  emit();
}

export function setSettingsOpen(open: boolean): void {
  if (open === settingsOpen) return;
  settingsOpen = open;
  if (open) openDialog = false;
  emit();
}

export function toggleShortcutPanel(): void {
  shortcutPanelOpen = !shortcutPanelOpen;
  emit();
}

export function setTheme(next: Theme): void {
  theme = next;
  applyTheme();
  emit();
}

// ---------- Backup (docs/spec.md §2.6) ----------

/**
 * Content of the "Export all notes…" file: first commits the math being edited and the scheduled save, then includes every note in storage (empty notes excluded)
 * and the original backups (`:broken`). For a note whose save failed and left old content in storage, its current content in memory is included.
 */
export function backupText(now: number): string {
  completeFocusedLatex(); // A command being typed after `\` is also completed and included
  flushNow();
  const stored = loadStoredNotes();
  const byId = new Map(stored.notes.map((n) => [n.id, n]));
  for (const id of failedIds) {
    const note = notes.get(id);
    if (note) byId.set(id, note);
  }
  const list = [...byId.values()].filter((n) => !isDisposable(n)).sort((a, b) => b.updatedAt - a.updatedAt);
  // For an unreadable note with no original backup yet, the original in storage is included as is
  const broken = loadNoteBackups();
  for (const id of stored.brokenIds) {
    const raw = readStoredNote(id);
    if (!Object.hasOwn(broken, id) && raw !== null) broken[id] = raw;
  }
  return serializeBackup(list, broken, now);
}

/** Ending of the import notices when the backup file had entries that could not be read as notes (nothing when there were none) */
const skippedSuffix = (skipped: number): string => (skipped > 0 ? ` (읽을 수 없는 노트 ${skipped}개 건너뜀)` : '');

/**
 * Backup import: missing notes are added; where the same note exists, the more recently edited copy is kept (after a confirm dialog). No new tabs are opened.
 * Empty notes whose title was not changed are skipped and not counted (empty notes are not kept in storage, and the open-note list would not show them).
 * If an open note changes, its kept editing state (undo history included) is discarded, and if it is the current tab, it is reopened with the new content.
 * Original backups (`broken`) are restored only when the same key does not exist.
 * Every notice after the file was read ends with the number of entries that could not be read as notes, if any.
 */
export function importBackup(raw: string): void {
  // First commit the math being edited and the scheduled save, so the modified times to compare are up to date
  flushNow();
  const backup = parseBackup(raw);
  if (!backup) {
    showNotice('백업 파일을 읽지 못했습니다', 4000);
    focusEditor();
    return;
  }
  const skipped = skippedSuffix(backup.skipped);
  // Skipped before the merge, so an empty note neither replaces a stored note with the same id nor is counted
  const incoming = mergeBackup(notes, backup.notes.filter((n) => !isDisposable(n)));
  if (incoming.length === 0) {
    restoreBackups(backup.broken); // Even if the notes stay the same, original backups missing on this PC are kept (without confirmation, since nothing is overwritten)
    showNotice(`가져올 새 노트가 없습니다${skipped}`, skipped === '' ? undefined : 4000);
    focusEditor();
    return;
  }
  if (!window.confirm(`노트 ${incoming.length}개를 가져올까요? 같은 노트가 있으면 더 최근에 고친 쪽을 남깁니다.`)) {
    focusEditor();
    return;
  }
  const ids = new Set(incoming.map((n) => n.id));
  // A rename of a note that is about to be replaced is canceled (so the leftover input box value does not overwrite the imported title)
  if (renamingId !== null && ids.has(renamingId)) renamingId = null;
  const replaceActive = ids.has(activeId);
  if (replaceActive) {
    // First exit the math of the note to be overwritten (commit and clean up), then discard the save this schedules
    // (so the old content does not overwrite the new content again)
    leaveFocusedMath();
    cancelSave(activeId);
  }
  flushSave(); // A scheduled save of another note still runs
  let failed = 0;
  for (const n of incoming) {
    const note: Note = { ...n };
    notes.set(note.id, note);
    if (!write(note)) failed++; // On failure the note stays in failedIds and is retried on the next save
    if (openIds.includes(note.id) && !replaceNote(note.id, note.doc)) unreadable.add(note.id);
  }
  restoreBackups(backup.broken);
  if (replaceActive) refreshCursor();
  emit();
  showNotice(
    failed === 0
      ? `노트 ${incoming.length}개를 가져왔습니다${skipped}`
      : `노트 ${incoming.length}개를 가져왔지만 ${failed}개는 저장하지 못했습니다${skipped}`,
    failed === 0 && skipped === '' ? undefined : 4000,
  );
  focusEditor();
}

/**
 * Restores the backup file's original backups (`broken`) only when the same key does not exist. Ids without a note are kept too
 * (so a note that survives only as an original is not lost when moving to a new profile; it is also included in the next export)
 */
function restoreBackups(broken: Readonly<Record<string, string>>): void {
  for (const [id, text] of Object.entries(broken)) {
    // The original of an unreadable note on this PC takes the single backup slot first (so the original from the file cannot take its place)
    if (unreadable.has(id)) backupStoredNote(id);
    restoreNoteBackup(id, text);
  }
}

/** Lets tests read the note state in development mode (read-only) */
export const devNotes = {
  list: (): NoteListItem[] => listNotes(),
  activeId: (): string => activeId,
  openIds: (): string[] => [...openIds],
};
