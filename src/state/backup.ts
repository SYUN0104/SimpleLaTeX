// 모든 노트 백업 파일: 만들기·읽기·합치기 (PLAN 2.6, .omc/plans/phase-5.md "백업 인터페이스").
// 순수 함수만 둔다 (저장소 읽기·쓰기와 화면은 workspace.ts·SettingsPopover.tsx).
import { isNoteId, noteFromValue, type Note } from './notes';

export const BACKUP_VERSION = 1;
const APP = 'simplelatex';

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** 백업 파일 이름: 로컬 날짜로 `simplelatex-backup-YYYY-MM-DD.json` */
export function backupFileName(now: Date): string {
  return `simplelatex-backup-${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}.json`;
}

/** 백업 파일 내용. broken 은 `simplelatex:note:<id>:broken` 원본 문자열 */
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
 * 백업 파일 → 노트와 원본 백업. JSON 이 아니거나 앱·버전이 다르거나 notes 가 배열이 아니면 null.
 * 형식이 틀린 노트는 건너뛰고 skipped 로 센다. broken 은 id 형식이 맞는 키의 문자열 값만 남긴다.
 * 너무 깊게 중첩된 문서처럼 검사 중 예외가 나도 null.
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
 * 가져올 때 저장해야 할 노트: existing 에 없는 id, 또는 incoming 의 updatedAt 이 더 큰 것 (같으면 기존을 남긴다).
 * incoming 안에 같은 id 가 여럿이면 updatedAt 이 가장 큰 것 하나.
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
