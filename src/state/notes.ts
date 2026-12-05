// 노트 데이터: 제목 생성, 저장 형식 읽기·쓰기, 파일 이름, 수정 시각 표기 (PLAN 3.5, 3.6).
// 순수 함수와 localStorage 읽기·쓰기만 둔다 (DOM·Tiptap·MathLive 를 import 하지 않는다).
import type { JSONNode } from '../editor/serialize/toLatex';
import { normalizeLatex } from '../editor/serialize/normalize';
import { keysWithPrefix, NOTE_PREFIX, noteKey, readItem, removeItem, writeItem } from './storage';

export interface Note {
  readonly id: string;
  title: string;
  titleEdited: boolean;
  doc: JSONNode;
  updatedAt: number;
}

export const UNTITLED = '제목 없음';
export const NOTE_VERSION = 1;
const TITLE_MAX = 40;

export const emptyDoc = (): JSONNode => ({ type: 'doc', content: [{ type: 'paragraph' }] });

const mathText = (node: JSONNode): string => normalizeLatex(node.attrs?.latex ?? '');

/** 블록 하나의 제목용 글자: 문장은 그대로, 수식은 정규화한 latex */
function blockText(block: JSONNode): string {
  if (block.type === 'mathBlock') return mathText(block);
  return (block.content ?? [])
    .map((n) => (n.type === 'text' ? (n.text ?? '') : n.type === 'mathInline' ? mathText(n) : ''))
    .join('');
}

/**
 * 자동 제목: 첫 번째 비지 않은 문단(블록 수식이면 그 수식)에서 만든다.
 * 공백을 하나로 줄여 앞뒤를 자르고 40자(코드 포인트)까지. 자른 끝의 공백도 지운다. 비면 `제목 없음`.
 */
export function titleFromDoc(doc: JSONNode): string {
  return titleFromBlocks(doc.content ?? []);
}

/** titleFromDoc 와 같고 최상위 블록 목록을 받는다 (필요한 블록까지만 읽는다) */
export function titleFromBlocks(blocks: Iterable<JSONNode>): string {
  for (const block of blocks) {
    const line = blockText(block).replace(/\s+/g, ' ').trim();
    if (line !== '') return [...line].slice(0, TITLE_MAX).join('').trimEnd();
  }
  return UNTITLED;
}

/** 문장도 수식도 없는 문서 */
export function isEmptyDoc(doc: JSONNode): boolean {
  const has = (n: JSONNode): boolean =>
    (n.type === 'text' && (n.text ?? '') !== '') ||
    ((n.type === 'mathInline' || n.type === 'mathBlock') && (n.attrs?.latex ?? '') !== '') ||
    (n.content ?? []).some(has);
  return !has(doc);
}

/** 내용이 없고 제목을 직접 바꾸지 않은 노트는 저장소에 남기지 않는다 */
export const isDisposable = (note: Note): boolean => !note.titleEdited && isEmptyDoc(note.doc);

/** 파일 이름에 못 쓰는 글자(`\ / : * ? " < > |`, 제어 문자)를 `_` 로. 비면 `제목 없음` (확장자는 붙이지 않는다) */
export function safeFileName(title: string): string {
  const name = title.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_').trim();
  return name === '' ? UNTITLED : name;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** 수정 시각 표기: 오늘이면 `오늘 14:05`, 아니면 `12월 2일` (현지 시각) */
export function formatUpdated(ts: number, now: number): string {
  const d = new Date(ts);
  const n = new Date(now);
  const sameDay = d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
  if (sameDay) return `오늘 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** 저장된 노트 문자열 → Note. 깨진 JSON 이나 형식·버전이 다르면 null */
export function parseNote(raw: string | null): Note | null {
  if (raw === null || raw === '') return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(v) || v.version !== NOTE_VERSION) return null;
  return noteFromValue(v);
}

/** Date 가 나타낼 수 있는 가장 큰 시각(ms) */
const MAX_TIME = 8.64e15;

/**
 * 노트 id 형식: 영문·숫자·`_`·`-` 1~64자 (만드는 id 는 UUID). 저장 키에 그대로 붙으므로 `:` 같은 글자를 막는다
 * (백업 파일의 `abc:broken` 같은 id 가 다른 노트의 원본 백업 키를 덮지 않게).
 */
export const isNoteId = (v: unknown): v is string =>
  typeof v === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(v) && v !== '__proto__';

/** JSON 값 → Note (parseNote 의 항목 검사. 버전은 보지 않는다, 백업 파일의 노트). 형식이 다르면 null */
export function noteFromValue(v: unknown): Note | null {
  if (!isRecord(v)) return null;
  const { id, title, titleEdited, doc, updatedAt } = v;
  if (!isNoteId(id) || typeof title !== 'string' || typeof titleEdited !== 'boolean') return null;
  // 수정 시각은 Date 가 나타낼 수 있는 0 이상의 정수 ms (터무니없는 값이 목록 맨 위에 고정되거나 날짜가 깨지지 않게)
  if (typeof updatedAt !== 'number' || !Number.isSafeInteger(updatedAt) || updatedAt < 0 || updatedAt > MAX_TIME) return null;
  if (!isJSONNode(doc) || doc.type !== 'doc') return null;
  return { id, title, titleEdited, doc, updatedAt };
}

/**
 * Tiptap JSON 노드 모양인지 재귀로 본다: type 문자열, content 는 있으면 노드 배열, text 는 있으면 문자열,
 * attrs 는 있으면 객체, 수식 노드(mathInline·mathBlock)는 attrs.latex 문자열 필수. (스키마에 맞는지는 편집기가 열 때 따로 본다)
 */
function isJSONNode(v: unknown): v is JSONNode {
  if (!isRecord(v) || typeof v.type !== 'string') return false;
  if (v.text !== undefined && typeof v.text !== 'string') return false;
  if (v.attrs !== undefined && !isRecord(v.attrs)) return false;
  // 수식 노드는 latex 문자열이 있어야 한다 (제목·복사가 문자열로 다룬다)
  const isMathNode = v.type === 'mathInline' || v.type === 'mathBlock';
  if (isMathNode && !(isRecord(v.attrs) && typeof v.attrs.latex === 'string')) return false;
  return v.content === undefined || (Array.isArray(v.content) && v.content.every(isJSONNode));
}

export function serializeNote(note: Note): string {
  const { id, title, titleEdited, doc, updatedAt } = note;
  return JSON.stringify({ version: NOTE_VERSION, id, title, titleEdited, doc, updatedAt });
}

/**
 * 저장소의 노트를 모두 읽는다. 읽지 못한 노트는 건너뛰고(지우지 않음) 개수를 센다.
 * brokenIds 는 그중 키에서 id 를 알 수 있는 것 (같은 id 로 덮어쓰기 전에 원본을 백업하고, 백업 내보내기에 원본을 담는다)
 */
export function loadStoredNotes(): { notes: Note[]; broken: number; brokenIds: string[] } {
  const notes: Note[] = [];
  const brokenIds: string[] = [];
  let broken = 0;
  for (const key of keysWithPrefix(NOTE_PREFIX)) {
    if (key.endsWith(BACKUP_SUFFIX)) continue; // 백업은 노트가 아니다
    let note: Note | null = null;
    try {
      note = parseNote(readItem(key));
    } catch {
      // 노트 하나를 읽다 예외가 나도 그 노트만 건너뛴다
    }
    if (note && noteKey(note.id) === key) {
      notes.push(note);
      continue;
    }
    broken++;
    const id = key.slice(NOTE_PREFIX.length);
    if (isNoteId(id)) brokenIds.push(id);
  }
  return { notes, broken, brokenIds };
}

/** 저장소의 노트 원본 문자열 (없으면 null) */
export function readStoredNote(id: string): string | null {
  return readItem(noteKey(id));
}

/** 편집기가 읽지 못한 노트를 덮어쓰기 전에 원본을 남겨 두는 키 */
const BACKUP_SUFFIX = ':broken';
export const backupKey = (id: string): string => noteKey(id) + BACKUP_SUFFIX;

/**
 * 저장소에 있는 노트 원본을 백업 키에 복사한다 (백업이 이미 있으면 그대로 둔다).
 * 원본이 없거나 백업이 있거나 복사에 성공하면 true, 백업을 쓰지 못하면 false.
 */
export function backupStoredNote(id: string): boolean {
  const raw = readItem(noteKey(id));
  if (raw === null || readItem(backupKey(id)) !== null) return true;
  return writeItem(backupKey(id), raw);
}

export function writeNote(note: Note): boolean {
  return writeItem(noteKey(note.id), serializeNote(note));
}

export function removeStoredNote(id: string): void {
  removeItem(noteKey(id));
}

/** 저장소의 원본 백업 전부: { 노트 id: 원본 문자열 } (백업 내보내기) */
export function loadNoteBackups(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of keysWithPrefix(NOTE_PREFIX)) {
    if (!key.endsWith(BACKUP_SUFFIX)) continue;
    const raw = readItem(key);
    const id = key.slice(NOTE_PREFIX.length, -BACKUP_SUFFIX.length);
    if (raw !== null && isNoteId(id)) out[id] = raw;
  }
  return out;
}

/** 백업 가져오기: 같은 키의 원본 백업이 없을 때만 되살린다. 되살렸으면 true */
export function restoreNoteBackup(id: string, raw: string): boolean {
  if (!isNoteId(id) || readItem(backupKey(id)) !== null) return false;
  return writeItem(backupKey(id), raw);
}

/** 노트 삭제 때 그 노트의 원본 백업도 지운다 */
export function removeNoteBackup(id: string): void {
  removeItem(backupKey(id));
}
