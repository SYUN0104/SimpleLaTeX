import { describe, expect, it } from 'vitest';
import { BACKUP_VERSION, backupFileName, mergeBackup, parseBackup, serializeBackup } from '../src/state/backup';
import { isNoteId, type Note } from '../src/state/notes';

// ---------- fixtures ----------

const mkNote = (id: string, updatedAt: number, title = `노트 ${id}`): Note => ({
  id,
  title,
  titleEdited: false,
  doc: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: title }] }] },
  updatedAt,
});

const existingOf = (...notes: Note[]): Map<string, Note> => new Map(notes.map((n) => [n.id, n]));

// ---------- backupFileName ----------

describe('backupFileName', () => {
  it('uses the local date as simplelatex-backup-YYYY-MM-DD.json', () => {
    expect(backupFileName(new Date(2026, 11, 4, 13, 5))).toBe('simplelatex-backup-2026-12-04.json');
  });

  it('pads month and day to two digits', () => {
    expect(backupFileName(new Date(2026, 0, 2, 9, 0))).toBe('simplelatex-backup-2026-01-02.json');
  });

  it('uses the local date just before midnight, not UTC', () => {
    expect(backupFileName(new Date(2026, 5, 30, 23, 59, 59))).toBe('simplelatex-backup-2026-06-30.json');
  });

  it('uses the local date just after midnight', () => {
    expect(backupFileName(new Date(2026, 5, 1, 0, 0, 1))).toBe('simplelatex-backup-2026-06-01.json');
  });
});

// ---------- serializeBackup / parseBackup ----------

describe('serializeBackup', () => {
  it('writes app, version, exportedAt, notes and broken', () => {
    const notes = [mkNote('a', 100)];
    const json = JSON.parse(serializeBackup(notes, { b: '{broken' }, 12345));
    expect(json).toEqual({ app: 'simplelatex', version: 1, exportedAt: 12345, notes, broken: { b: '{broken' } });
  });

  it('exposes BACKUP_VERSION = 1', () => {
    expect(BACKUP_VERSION).toBe(1);
  });
});

describe('parseBackup round trip', () => {
  it('returns the same notes and broken map that were serialized', () => {
    const notes = [mkNote('a', 100), mkNote('b', 200, '한글 제목')];
    const result = parseBackup(serializeBackup(notes, { x: '{oops' }, 1));
    expect(result).not.toBeNull();
    expect(result!.notes).toEqual(notes);
    expect(result!.broken).toEqual({ x: '{oops' });
    expect(result!.skipped).toBe(0);
  });

  it('keeps math nodes inside the note doc', () => {
    const note: Note = {
      ...mkNote('m', 5),
      doc: { type: 'doc', content: [{ type: 'mathBlock', attrs: { latex: '\\frac{a}{b}' } }] },
    };
    expect(parseBackup(serializeBackup([note], {}, 1))!.notes).toEqual([note]);
  });

  it('accepts an empty notes array', () => {
    const result = parseBackup(serializeBackup([], {}, 1));
    expect(result).toEqual({ notes: [], broken: {}, skipped: 0 });
  });
});

describe('parseBackup failures return null', () => {
  const base = { app: 'simplelatex', version: 1, exportedAt: 1, notes: [], broken: {} };

  it('for broken JSON', () => {
    expect(parseBackup('{not json')).toBeNull();
  });

  it('for an empty string', () => {
    expect(parseBackup('')).toBeNull();
  });

  it('for JSON that is not an object', () => {
    expect(parseBackup('[]')).toBeNull();
    expect(parseBackup('42')).toBeNull();
    expect(parseBackup('null')).toBeNull();
  });

  it('when app is not simplelatex', () => {
    expect(parseBackup(JSON.stringify({ ...base, app: 'other' }))).toBeNull();
  });

  it('when app is missing', () => {
    const { app: _app, ...rest } = base;
    void _app;
    expect(parseBackup(JSON.stringify(rest))).toBeNull();
  });

  it('when version differs', () => {
    expect(parseBackup(JSON.stringify({ ...base, version: 2 }))).toBeNull();
  });

  it('when version is missing', () => {
    const { version: _v, ...rest } = base;
    void _v;
    expect(parseBackup(JSON.stringify(rest))).toBeNull();
  });

  it('when notes is not an array', () => {
    expect(parseBackup(JSON.stringify({ ...base, notes: {} }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, notes: 'x' }))).toBeNull();
  });

  it('when notes is missing', () => {
    const { notes: _n, ...rest } = base;
    void _n;
    expect(parseBackup(JSON.stringify(rest))).toBeNull();
  });
});

describe('parseBackup skips broken notes', () => {
  const wrap = (notes: unknown[], extra: Record<string, unknown> = {}): string =>
    JSON.stringify({ app: 'simplelatex', version: 1, exportedAt: 1, notes, broken: {}, ...extra });

  it('counts notes that fail the note check and keeps the good ones', () => {
    const good = mkNote('ok', 10);
    const result = parseBackup(
      wrap([
        good,
        { ...mkNote('bad1', 1), updatedAt: 'yesterday' },
        { id: '', title: 'x', titleEdited: false, doc: { type: 'doc' }, updatedAt: 1 },
        'not an object',
        null,
        { ...mkNote('bad2', 1), doc: { type: 'paragraph' } },
      ]),
    );
    expect(result!.notes).toEqual([good]);
    expect(result!.skipped).toBe(5);
  });

  // F-10 / D-05 guard: an empty untitled note is a well-formed note. Whatever the import does with it, it is not an
  // unreadable entry, so it must not raise the skipped count that the import notice reports.
  it('does not count a well-formed empty untitled note as skipped', () => {
    const empty = { ...mkNote('empty', 1, '제목 없음'), doc: { type: 'doc', content: [{ type: 'paragraph' }] } };
    expect(parseBackup(wrap([empty, mkNote('ok', 2)]))!.skipped).toBe(0);
  });

  it('skips a note whose math node has no latex string', () => {
    const bad = { ...mkNote('bad', 1), doc: { type: 'doc', content: [{ type: 'mathInline', attrs: {} }] } };
    const result = parseBackup(wrap([bad]));
    expect(result!.notes).toEqual([]);
    expect(result!.skipped).toBe(1);
  });
});

describe('parseBackup broken map cleanup', () => {
  const wrap = (broken: unknown): string =>
    JSON.stringify({ app: 'simplelatex', version: 1, exportedAt: 1, notes: [], broken });

  it('uses an empty object when broken is missing', () => {
    const raw = JSON.stringify({ app: 'simplelatex', version: 1, exportedAt: 1, notes: [] });
    expect(parseBackup(raw)!.broken).toEqual({});
  });

  it('uses an empty object when broken is not an object', () => {
    expect(parseBackup(wrap('text'))!.broken).toEqual({});
    expect(parseBackup(wrap([1, 2]))!.broken).toEqual({});
    expect(parseBackup(wrap(null))!.broken).toEqual({});
    expect(parseBackup(wrap(7))!.broken).toEqual({});
  });

  it('drops entries whose value is not a string', () => {
    expect(parseBackup(wrap({ a: '{x', b: 1, c: null, d: { z: 1 }, e: 'ok' }))!.broken).toEqual({ a: '{x', e: 'ok' });
  });
});

// ---------- mergeBackup ----------

describe('mergeBackup', () => {
  it('adds notes whose id is not in existing', () => {
    const incoming = [mkNote('new', 10)];
    expect(mergeBackup(existingOf(mkNote('old', 5)), incoming)).toEqual(incoming);
  });

  it('adds everything when existing is empty', () => {
    const incoming = [mkNote('a', 1), mkNote('b', 2)];
    const result = mergeBackup(new Map(), incoming);
    expect(result.map((n) => n.id).sort()).toEqual(['a', 'b']);
  });

  it('replaces an existing note when incoming updatedAt is greater', () => {
    const newer = mkNote('a', 200, '새 내용');
    expect(mergeBackup(existingOf(mkNote('a', 100, '옛 내용')), [newer])).toEqual([newer]);
  });

  it('keeps the existing note when incoming is older', () => {
    expect(mergeBackup(existingOf(mkNote('a', 200)), [mkNote('a', 100)])).toEqual([]);
  });

  it('keeps the existing note when the times are equal (not in the result)', () => {
    expect(mergeBackup(existingOf(mkNote('a', 100, '기존')), [mkNote('a', 100, '들어온')])).toEqual([]);
  });

  it('returns an empty list for an empty incoming list', () => {
    expect(mergeBackup(existingOf(mkNote('a', 1)), [])).toEqual([]);
  });

  it('mixes: adds new, replaces newer, skips older and equal', () => {
    const existing = existingOf(mkNote('same', 50), mkNote('older', 10), mkNote('newer', 90));
    const result = mergeBackup(existing, [
      mkNote('same', 50),
      mkNote('older', 20),
      mkNote('newer', 80),
      mkNote('fresh', 1),
    ]);
    expect(result.map((n) => n.id).sort()).toEqual(['fresh', 'older']);
  });

  it('keeps only the newest when incoming has the same id several times', () => {
    const result = mergeBackup(new Map(), [mkNote('a', 10, 'v10'), mkNote('a', 30, 'v30'), mkNote('a', 20, 'v20')]);
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('v30');
  });

  it('applies the existing comparison to the newest of duplicated incoming notes', () => {
    expect(mergeBackup(existingOf(mkNote('a', 40)), [mkNote('a', 10), mkNote('a', 30)])).toEqual([]);
    const result = mergeBackup(existingOf(mkNote('a', 25)), [mkNote('a', 10), mkNote('a', 30, 'v30')]);
    expect(result.map((n) => n.title)).toEqual(['v30']);
  });

  it('does not change the existing map', () => {
    const existing = existingOf(mkNote('a', 1));
    mergeBackup(existing, [mkNote('a', 9), mkNote('b', 1)]);
    expect([...existing.keys()]).toEqual(['a']);
    expect(existing.get('a')!.updatedAt).toBe(1);
  });
});

// ---------- Review feedback incorporated: id format, exceptions ----------

describe('note ids from a backup file', () => {
  const wrap = (notes: unknown[], broken: Record<string, unknown> = {}): string =>
    JSON.stringify({ app: 'simplelatex', version: 1, exportedAt: 1, notes, broken });

  it('accepts UUIDs and plain ids', () => {
    expect(isNoteId('0f8fad5b-d9cb-469f-a165-70867728950e')).toBe(true);
    expect(isNoteId('n1')).toBe(true);
    expect(isNoteId('a_b-C')).toBe(true);
  });

  it('rejects ids that could reach another storage key', () => {
    for (const id of ['', 'abc:broken', 'a b', 'a/b', '__proto__', 'x'.repeat(65), 1, null]) {
      expect(isNoteId(id)).toBe(false);
    }
  });

  it('skips notes whose id has a colon', () => {
    const result = parseBackup(wrap([mkNote('abc:broken', 5), mkNote('ok', 5)]));
    expect(result!.notes.map((n) => n.id)).toEqual(['ok']);
    expect(result!.skipped).toBe(1);
  });

  it('drops broken entries whose key is not a plain id', () => {
    expect(parseBackup(wrap([], { good: 'raw', 'a:b': 'raw2', '': 'raw3' }))!.broken).toEqual({ good: 'raw' });
  });
});

describe('note updatedAt range', () => {
  it('skips notes whose updatedAt is not a safe non-negative time', () => {
    const raw = JSON.stringify({
      app: 'simplelatex',
      version: 1,
      exportedAt: 1,
      notes: [mkNote('big', 1e300), mkNote('neg', -5), mkNote('frac', 1.5), mkNote('ok', 1_700_000_000_000)],
      broken: {},
    });
    const result = parseBackup(raw);
    expect(result!.notes.map((n) => n.id)).toEqual(['ok']);
    expect(result!.skipped).toBe(3);
  });
});

describe('parseBackup does not throw', () => {
  it('returns null for a document nested too deeply to check', () => {
    const depth = 200_000;
    const doc = '{"type":"doc","content":[' + '{"type":"p","content":['.repeat(depth) + ']}'.repeat(depth) + ']}';
    const raw = `{"app":"simplelatex","version":1,"exportedAt":1,"notes":[{"id":"deep","title":"t","titleEdited":false,"updatedAt":1,"doc":${doc}}],"broken":{}}`;
    expect(() => parseBackup(raw)).not.toThrow();
  });
});
