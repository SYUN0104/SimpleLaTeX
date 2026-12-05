// Backup file of all notes: create, read, merge (docs/spec.md §2.6, .omc/plans/phase-5.md "Backup interface").
// Pure functions only (storage reads/writes and the UI are in workspace.ts and SettingsPopover.tsx).
import { isNoteId, noteFromValue, type Note } from './notes';

export const BACKUP_VERSION = 1;
const APP = 'simplelatex';

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** Backup file name with the local date: `simplelatex-backup-YYYY-MM-DD.json` */
export function backupFileName(now: Date): string {
  return `simplelatex-backup-${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}.json`;
}

/** Backup file content. broken holds the original strings of `simplelatex:note:<id>:broken` */
export function serializeBackup(
  notes: readonly Note[],
  broken: Readonly<Record<string, string>>,
  now: number,
): string {
  return JSON.stringify({ app: APP, version: BACKUP_VERSION, exportedAt: now, notes, broken });
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Backup file → notes and the original backups. null if it is not JSON, the app or version differs, or notes is not an array.
 * Malformed notes are skipped and counted in skipped. broken keeps only string values whose keys have a valid id format.
 * Also null if an exception occurs during the check, for example with a too deeply nested document.
 */
export function parseBackup(raw: string): { notes: Note[]; broken: Record<string, string>; skipped: number } | null {
  try {
    return parseBackupValue(JSON.parse(raw));
  } catch {
    return null;
  }
}

function parseBackupValue(v: unknown): { notes: Note[]; broken: Record<string, string>; skipped: number } | null {
  if (!isRecord(v) || v.app !== APP || v.version !== BACKUP_VERSION || !Array.isArray(v.notes)) return null;
  const notes: Note[] = [];
  let skipped = 0;
  for (const item of v.notes) {
    const note = noteFromValue(item);
    if (note) notes.push(note);
    else skipped++;
  }
  const broken: Record<string, string> = {};
  if (isRecord(v.broken)) {
    for (const [id, text] of Object.entries(v.broken)) if (isNoteId(id) && typeof text === 'string') broken[id] = text;
  }
  return { notes, broken, skipped };
}

/**
 * Notes to save on import: ids not in existing, or ones whose updatedAt in incoming is larger (on a tie the existing one is kept).
 * If incoming holds several notes with the same id, only the one with the largest updatedAt.
 */
export function mergeBackup(existing: ReadonlyMap<string, Note>, incoming: readonly Note[]): Note[] {
  const newest = new Map<string, Note>();
  for (const n of incoming) {
    const prev = newest.get(n.id);
    if (!prev || n.updatedAt > prev.updatedAt) newest.set(n.id, n);
  }
  return [...newest.values()].filter((n) => {
    const cur = existing.get(n.id);
    return !cur || n.updatedAt > cur.updatedAt;
  });
}
