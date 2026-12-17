// Note data: title generation, reading and writing the stored format, file names, modified-time display (docs/spec.md §3.5 and §3.6).
// Only pure functions and localStorage reads/writes (does not import the DOM, Tiptap or MathLive).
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

/** Title text of one block: text as is, math as normalized latex */
function blockText(block: JSONNode): string {
  if (block.type === 'mathBlock') return mathText(block);
  return (block.content ?? [])
    .map((n) => (n.type === 'text' ? (n.text ?? '') : n.type === 'mathInline' ? mathText(n) : ''))
    .join('');
}

/**
 * Auto title: built from the first non-empty paragraph (or the formula, if it is block math).
 * Whitespace runs collapse to one space, both ends are trimmed, and up to 40 characters (code points) are kept.
 * Whitespace left at the cut end is removed too. If empty, "Untitled".
 */
export function titleFromDoc(doc: JSONNode): string {
  return titleFromBlocks(doc.content ?? []);
}

/** Same as titleFromDoc but takes the list of top-level blocks (reads only as many blocks as needed) */
export function titleFromBlocks(blocks: Iterable<JSONNode>): string {
  for (const block of blocks) {
    const line = blockText(block).replace(/\s+/g, ' ').trim();
    if (line !== '') return [...line].slice(0, TITLE_MAX).join('').trimEnd();
  }
  return UNTITLED;
}

/** A document with neither text nor math */
export function isEmptyDoc(doc: JSONNode): boolean {
  const has = (n: JSONNode): boolean =>
    (n.type === 'text' && (n.text ?? '') !== '') ||
    ((n.type === 'mathInline' || n.type === 'mathBlock') && (n.attrs?.latex ?? '') !== '') ||
    (n.content ?? []).some(has);
  return !has(doc);
}

/** A note with no content and a title that was not changed by hand is not kept in storage */
export const isDisposable = (note: Note): boolean => !note.titleEdited && isEmptyDoc(note.doc);

/** Characters not allowed in file names (`\ / : * ? " < > |`, control characters) become `_`. If empty, "Untitled" (no extension is added) */
export function safeFileName(title: string): string {
  const name = title.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_').trim();
  return name === '' ? UNTITLED : name;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

/**
 * Modified-time display (local time): "Today 14:05" if today, "Dec 2" (month M, day D) earlier or later in the current year,
 * and "2023, Nov 14" (year YYYY, month M, day D) in another year, so an old note cannot be read as this year's
 */
export function formatUpdated(ts: number, now: number): string {
  const d = new Date(ts);
  const n = new Date(now);
  const sameYear = d.getFullYear() === n.getFullYear();
  const sameDay = sameYear && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
  if (sameDay) return `오늘 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  const monthDay = `${d.getMonth() + 1}월 ${d.getDate()}일`;
  return sameYear ? monthDay : `${d.getFullYear()}년 ${monthDay}`;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Stored note string → Note. null for broken JSON or a different format or version */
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

/** Largest time (ms) a Date can represent */
const MAX_TIME = 8.64e15;

/**
 * Note id format: 1–64 characters of ASCII letters, digits, `_` and `-` (generated ids are UUIDs). The id is appended to the storage key as is,
 * so characters like `:` are rejected (so an id like `abc:broken` in a backup file cannot overwrite another note's original-backup key).
 */
export const isNoteId = (v: unknown): v is string =>
  typeof v === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(v) && v !== '__proto__';

/** JSON value → Note (the field check of parseNote; does not look at the version, for notes in backup files). null if the format differs */
export function noteFromValue(v: unknown): Note | null {
  if (!isRecord(v)) return null;
  const { id, title, titleEdited, doc, updatedAt } = v;
  if (!isNoteId(id) || typeof title !== 'string' || typeof titleEdited !== 'boolean') return null;
  // The modified time is a non-negative integer ms that a Date can represent (so an absurd value does not stick to the top of the list or break the date)
  if (typeof updatedAt !== 'number' || !Number.isSafeInteger(updatedAt) || updatedAt < 0 || updatedAt > MAX_TIME) return null;
  if (!isJSONNode(doc) || doc.type !== 'doc') return null;
  return { id, title, titleEdited, doc, updatedAt };
}

/**
 * Recursively checks for the shape of a Tiptap JSON node: type is a string, content (if present) is an array of nodes, text (if present) is a string,
 * attrs (if present) is an object, and math nodes (mathInline, mathBlock) require an attrs.latex string.
 * (Schema conformance is checked separately when the editor opens the note)
 */
function isJSONNode(v: unknown): v is JSONNode {
  if (!isRecord(v) || typeof v.type !== 'string') return false;
  if (v.text !== undefined && typeof v.text !== 'string') return false;
  if (v.attrs !== undefined && !isRecord(v.attrs)) return false;
  // Math nodes must have a latex string (titles and copy treat it as a string)
  const isMathNode = v.type === 'mathInline' || v.type === 'mathBlock';
  if (isMathNode && !(isRecord(v.attrs) && typeof v.attrs.latex === 'string')) return false;
  return v.content === undefined || (Array.isArray(v.content) && v.content.every(isJSONNode));
}

export function serializeNote(note: Note): string {
  const { id, title, titleEdited, doc, updatedAt } = note;
  return JSON.stringify({ version: NOTE_VERSION, id, title, titleEdited, doc, updatedAt });
}

/**
 * Reads all notes in storage. Notes that cannot be read are skipped (not deleted) and counted.
 * brokenIds are those among them whose id can be told from the key
 * (their originals are backed up before being overwritten under the same id, and are included in backup export)
 */
export function loadStoredNotes(): { notes: Note[]; broken: number; brokenIds: string[] } {
  const notes: Note[] = [];
  const brokenIds: string[] = [];
  let broken = 0;
  for (const key of keysWithPrefix(NOTE_PREFIX)) {
    if (key.endsWith(BACKUP_SUFFIX)) continue; // Backups are not notes
    let note: Note | null = null;
    try {
      note = parseNote(readItem(key));
    } catch {
      // Even if reading one note throws, only that note is skipped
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

/** Original string of a note in storage (null if missing) */
export function readStoredNote(id: string): string | null {
  return readItem(noteKey(id));
}

/** Key that keeps the original of a note the editor could not read, before it is overwritten */
const BACKUP_SUFFIX = ':broken';
export const backupKey = (id: string): string => noteKey(id) + BACKUP_SUFFIX;

/**
 * Copies the original of a note in storage to the backup key (an existing backup is left as is).
 * true if there is no original, a backup already exists, or the copy succeeds; false if the backup cannot be written.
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

/** All original backups in storage: { note id: original string } (backup export) */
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

/** Backup import: restores only when there is no original backup under the same key. true if restored */
export function restoreNoteBackup(id: string, raw: string): boolean {
  if (!isNoteId(id) || readItem(backupKey(id)) !== null) return false;
  return writeItem(backupKey(id), raw);
}

/** When a note is deleted, its original backup is deleted too */
export function removeNoteBackup(id: string): void {
  removeItem(backupKey(id));
}
