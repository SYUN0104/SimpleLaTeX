// 노트·탭·자동 저장·배율·테마·상태 표시줄을 묶는 앱 상태 (PLAN 3.5–3.8). React 는 useWorkspace() 로 읽는다.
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
import { commitFocusedMath, completeFocusedLatex, focusedMathPos, leaveFocusedMath } from '../editor/nodes/mathNodeView';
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
  /** 제목을 고치는 중인 탭 */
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

/** 알고 있는 노트 전부 (저장된 것 + 아직 저장하지 않은 새 노트) */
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
/** 마지막 저장이 실패한 노트. 다른 저장이 성공하거나 즉시 저장할 때, 탭을 닫기 전에 다시 시도한다 */
const failedIds = new Set<string>();
/** 세션을 마지막으로 쓰지 못했으면 true (다음 변경 때 다시 쓴다) */
let sessionFailed = false;
/** 편집기가 스키마로 읽지 못해 빈 문서로 연 노트. 저장소의 원본을 덮어쓰기 전에 백업한다 */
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

/** 저장 상태: 예약된 저장이 있으면 저장 중, 실패가 남아 있으면(노트·세션) 저장 실패 */
function saveState(): SaveState {
  if (pending) return 'saving';
  return failedIds.size > 0 || sessionFailed ? 'failed' : 'saved';
}

/** 상태가 바뀌었다: 세션을 저장하고 화면에 알린다 */
function emit(): void {
  const s = serializeSession({ openTabIds: openIds, activeTabId: activeId, zoom, theme, shortcutPanelOpen, statusBarVisible });
  if (s !== lastSession) {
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

/** 저장소에서 노트와 세션을 읽는다 (한 번만. 첫 화면을 그리기 전에 main.tsx 가 부른다) */
export function ensureLoaded(): void {
  if (loaded) return;
  loaded = true;
  const { notes: stored, broken, brokenIds } = loadStoredNotes();
  for (const n of stored) notes.set(n.id, n);
  // 읽지 못한 노트는 같은 id 로 덮어쓰기 전에(백업 가져오기) 원본을 백업하게 표시해 둔다
  for (const id of brokenIds) unreadable.add(id);
  const session = readSession() ?? defaultSession;
  zoom = session.zoom;
  theme = session.theme;
  shortcutPanelOpen = session.shortcutPanelOpen;
  statusBarVisible = session.statusBarVisible;
  // 저장소에 없는 노트 id 는 건너뛴다
  openIds = session.openTabIds.filter((id) => notes.has(id));
  // 열려 있지 않은 빈 노트는 정리한다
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

// ---------- 자동 저장 ----------

/** 예약된 저장. 예약할 때 노트 id 를 잡아 두어 늦은 저장이 다른 노트에 쓰이지 않게 한다 */
let pending: { id: string; timer: ReturnType<typeof setTimeout> } | null = null;

function scheduleSave(id: string): void {
  if (pending && pending.id !== id) flushSave();
  const wasPending = pending !== null;
  if (pending) clearTimeout(pending.timer);
  pending = { id, timer: setTimeout(flushSave, SAVE_DELAY) };
  if (!wasPending) emit();
}

/** 예약된 저장이 있으면 바로 저장한다. 없어도 실패가 남은 노트는 다시 시도한다 */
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

/** 예약된 저장을 버린다 (지운 노트) */
function cancelSave(id: string): void {
  if (pending?.id !== id) return;
  clearTimeout(pending.timer);
  pending = null;
  emit();
}

/** 노트를 저장소에 쓰고 실패 목록을 고친다. 읽지 못했던 노트면 원본을 먼저 백업하고, 백업을 못 하면 덮어쓰지 않는다 */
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

/** 저장에 실패했던 노트를 다시 쓴다 (수정 시각은 그대로) */
function retryFailed(): void {
  for (const id of [...failedIds]) {
    const note = notes.get(id);
    if (!note) {
      failedIds.delete(id);
      continue;
    }
    const doc = liveDoc(id);
    if (doc) note.doc = doc;
    // 비어서 저장소에 남기지 않을 노트는 다시 쓰지 않고, 저장소에 남은 옛 내용도 지운다 (새로고침 때 지운 내용이 되살아나지 않게).
    // 읽지 못한 노트의 원본은 백업 전일 수 있어 남긴다
    if (isDisposable(note)) {
      if (!unreadable.has(id)) removeStoredNote(id);
      failedIds.delete(id);
    } else write(note);
  }
}

/** 노트를 저장소에 쓴다. 문서는 편집기(또는 보관한 state)에서 그 id 의 것을 읽는다. 성공하면 실패했던 노트도 다시 시도 */
function persist(id: string): void {
  const note = notes.get(id);
  if (!note) return;
  const doc = liveDoc(id);
  if (doc) note.doc = doc;
  if (!note.titleEdited) note.title = titleFromDoc(note.doc);
  // 수정 시각은 앞으로만 간다. 시계가 빠른 PC의 백업을 가져온 노트도 여기서 고치면 그 파일보다 최근이 된다
  note.updatedAt = Math.max(Date.now(), note.updatedAt + 1);
  if (write(note)) retryFailed();
  emit();
}

/** 창을 닫거나 숨길 때: 반영 안 된 수식 입력을 반영하고 바로 저장 */
function flushNow(): void {
  commitFocusedMath();
  flushSave();
}

// ---------- 편집기 연결 ----------

/** 편집기 문서의 자동 제목 (앞에서부터 필요한 블록만 JSON 으로 바꾼다) */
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

/** 상태 표시줄 줄·열·글자 수. 수식 편집 중이면 그 수식의 위치 */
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

/** Editor.tsx 가 편집기를 만든 뒤 부른다. 선택된 노트를 열고, 해제 함수를 돌려준다 */
export function attachEditor(ed: Editor): () => void {
  ensureLoaded();
  attachToSwitch(ed);
  const host = ed.view.dom.parentElement;
  const onFocusChange = (): void => queueMicrotask(refreshCursor);
  const onVisibility = (): void => {
    if (document.visibilityState === 'hidden') flushNow();
  };
  // 창을 닫을 때는 `\` 로 치던 LaTeX 명령도 확정해서 저장한다 (숨길 때는 돌아와 이어 칠 수 있게 그대로 둔다)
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

/** 편집기에 포커스를 준다. 이미 편집기(수식 포함) 안에 있으면 그대로 둔다 */
export function focusEditor(): void {
  const ed = getEditor();
  if (!ed || ed.view.dom.contains(document.activeElement)) return;
  ed.view.focus();
}

// ---------- 노트와 탭 ----------

/**
 * 선택된 노트에서 나갈 준비: 편집 중인 수식은 반영·정리하고 나오고(빈 수식은 지움), 대기 중인 저장을 바로 하고,
 * 내용이 없고 제목을 바꾸지 않은 노트는 저장소에서 지운다.
 */
function leaveActive(): void {
  leaveFocusedMath();
  flushSave();
  const note = notes.get(activeId);
  if (note && isDisposable(note)) removeStoredNote(note.id);
}

/** leaveActive 뒤에 부른다: id 를 선택하고 편집기에 연다 */
function enter(id: string): void {
  activeId = id;
  openInEditor(id);
  emit();
}

/** 탭을 선택한다 */
export function activate(id: string): void {
  if (!openIds.includes(id)) return;
  if (id === activeId) {
    focusEditor();
    return;
  }
  leaveActive();
  enter(id);
}

/** 현재 탭 바로 오른쪽에 탭을 넣는다 */
function insertTab(id: string): void {
  openIds.splice(openIds.indexOf(activeId) + 1, 0, id);
}

/** 새 노트: 현재 탭 오른쪽에 `제목 없음` 탭을 열고 선택 */
export function newNote(): void {
  leaveActive();
  const note = createNote();
  insertTab(note.id);
  enter(note.id);
}

/**
 * 탭에서 빠진 노트: state 를 버리고, 빈 노트면 메모리에서도 지운다.
 * 저장에 실패한 노트면 state 를 버리기 전에 다시 쓴다 (그래도 실패하면 내용은 메모리의 note.doc 에 남고 계속 다시 시도).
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

/** 탭을 빼고, 선택된 탭이었으면 오른쪽(없으면 왼쪽) 탭을, 하나도 없으면 새 빈 노트를 연다 */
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
  // 전환이 끝난 뒤에 버린다 (전환할 때 보관한 닫힌 노트의 state 까지)
  dropClosed(id);
  emit();
}

/** 탭 ✕: 탭만 닫는다 (노트는 남음) */
export function closeTab(id: string): void {
  if (id === activeId) leaveActive();
  removeTab(id);
}

/** 노트 열기 목록: 저장된 노트를 최근 수정 순으로 (빈 노트 제외) */
export function listNotes(): NoteListItem[] {
  return [...notes.values()]
    .filter((n) => !isDisposable(n))
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map(({ id, title, updatedAt }) => ({ id, title, updatedAt }));
}

export function setOpenDialog(open: boolean): void {
  if (open === openDialog) return;
  // 목록에 지금 노트의 최신 제목·시각이 나오게 먼저 저장한다 (편집 중인 수식 값까지)
  if (open) {
    flushNow();
    settingsOpen = false;
  }
  openDialog = open;
  emit();
}

/** 노트 열기 목록에서 고른 노트: 열려 있으면 그 탭으로, 아니면 현재 탭 오른쪽에 연다 */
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

/** 파일 → 노트 삭제: 확인 뒤 저장소에서 지우고 탭을 닫는다 */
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

// ---------- 이름 바꾸기 ----------

export function startRename(id: string = activeId): void {
  if (id !== activeId || renamingId === id) return;
  renamingId = id;
  emit();
}

/**
 * 이름 바꾸기 끝. value 가 null 이거나 (공백 정리 뒤) 지금 제목과 같으면 취소, 빈 문자열이면 자동 제목으로 돌아간다.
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

// ---------- 보기 ----------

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

// ---------- 백업 (PLAN 2.6) ----------

/**
 * 모든 노트 내보내기 파일 내용: 편집 중인 수식·예약된 저장을 먼저 반영하고, 저장소의 노트 전부(빈 노트 제외)와
 * 원본 백업(`:broken`)을 담는다. 저장에 실패해 저장소에 옛 내용이 남은 노트는 메모리의 지금 내용을 담는다.
 */
export function backupText(now: number): string {
  completeFocusedLatex(); // `\` 로 치던 명령도 확정해 담는다
  flushNow();
  const stored = loadStoredNotes();
  const byId = new Map(stored.notes.map((n) => [n.id, n]));
  for (const id of failedIds) {
    const note = notes.get(id);
    if (note) byId.set(id, note);
  }
  const list = [...byId.values()].filter((n) => !isDisposable(n)).sort((a, b) => b.updatedAt - a.updatedAt);
  // 원본 백업이 아직 없는 읽지 못한 노트는 저장소의 원본을 그대로 담는다
  const broken = loadNoteBackups();
  for (const id of stored.brokenIds) {
    const raw = readStoredNote(id);
    if (!Object.hasOwn(broken, id) && raw !== null) broken[id] = raw;
  }
  return serializeBackup(list, broken, now);
}

/**
 * 백업 가져오기: 없는 노트는 추가, 같은 노트가 있으면 더 최근에 고친 쪽을 남긴다(확인 창을 거친다). 탭은 새로 열지 않는다.
 * 열려 있는 노트가 바뀌면 보관한 편집 상태(실행 취소 기록 포함)를 버리고, 지금 탭이면 새 내용으로 다시 연다.
 * 원본 백업(`broken`)은 같은 키가 없을 때만 되살린다.
 */
export function importBackup(raw: string): void {
  // 편집 중인 수식·예약된 저장을 먼저 반영해 비교할 수정 시각을 최신으로 맞춘다
  flushNow();
  const backup = parseBackup(raw);
  if (!backup) {
    showNotice('백업 파일을 읽지 못했습니다', 4000);
    focusEditor();
    return;
  }
  const incoming = mergeBackup(notes, backup.notes);
  if (incoming.length === 0) {
    restoreBackups(backup.broken); // 노트는 그대로여도 이 PC에 없는 원본 백업은 남긴다 (덮어쓰지 않으므로 확인 없이)
    showNotice('가져올 새 노트가 없습니다');
    focusEditor();
    return;
  }
  if (!window.confirm(`노트 ${incoming.length}개를 가져올까요? 같은 노트가 있으면 더 최근에 고친 쪽을 남깁니다.`)) {
    focusEditor();
    return;
  }
  const ids = new Set(incoming.map((n) => n.id));
  // 바뀔 노트의 이름 바꾸기는 취소한다 (남은 입력칸 값이 가져온 제목을 덮지 않게)
  if (renamingId !== null && ids.has(renamingId)) renamingId = null;
  const replaceActive = ids.has(activeId);
  if (replaceActive) {
    // 덮어쓸 노트의 수식에서 먼저 나오고(반영·정리), 그 때문에 예약된 저장은 버린다 (옛 내용이 새 내용을 다시 덮지 않게)
    leaveFocusedMath();
    cancelSave(activeId);
  }
  flushSave(); // 다른 노트의 예약된 저장은 그대로 한다
  let failed = 0;
  for (const n of incoming) {
    const note: Note = { ...n };
    notes.set(note.id, note);
    if (!write(note)) failed++; // 실패하면 failedIds 에 남아 다음 저장 때 다시 시도한다
    if (openIds.includes(note.id) && !replaceNote(note.id, note.doc)) unreadable.add(note.id);
  }
  restoreBackups(backup.broken);
  if (replaceActive) refreshCursor();
  emit();
  showNotice(
    failed === 0
      ? `노트 ${incoming.length}개를 가져왔습니다`
      : `노트 ${incoming.length}개를 가져왔지만 ${failed}개는 저장하지 못했습니다`,
    failed === 0 ? undefined : 4000,
  );
  focusEditor();
}

/**
 * 백업 파일의 원본 백업(`broken`)을 같은 키가 없을 때만 되살린다. 노트가 없는 id 도 남긴다
 * (원본만 남은 노트를 새 프로필로 옮길 때 잃지 않게. 다음 내보내기에도 담긴다)
 */
function restoreBackups(broken: Readonly<Record<string, string>>): void {
  for (const [id, text] of Object.entries(broken)) {
    // 이 PC의 읽지 못한 노트 원본이 하나뿐인 백업 칸을 먼저 차지한다 (파일의 원본이 그 자리를 빼앗지 않게)
    if (unreadable.has(id)) backupStoredNote(id);
    restoreNoteBackup(id, text);
  }
}

/** 개발 모드에서 테스트가 노트 상태를 읽는 용도 (읽기 전용) */
export const devNotes = {
  list: (): NoteListItem[] => listNotes(),
  activeId: (): string => activeId,
  openIds: (): string[] => [...openIds],
};
