import { describe, expect, it } from 'vitest';
import { Schema, type Node as PMNode } from 'prosemirror-model';
import { TextSelection } from 'prosemirror-state';
import { titleFromDoc, parseNote, formatUpdated, safeFileName } from '../src/state/notes';
import { parseSession } from '../src/state/session';
import { nextZoom } from '../src/state/zoom';
import { cursorInfo, charCount } from '../src/editor/cursorInfo';
import type { JSONNode } from '../src/editor/serialize/toLatex';

// ---------- fixtures ----------

const text = (t: string): JSONNode => ({ type: 'text', text: t });
const inline = (latex: string): JSONNode => ({ type: 'mathInline', attrs: { latex } });
const block = (latex: string): JSONNode => ({ type: 'mathBlock', attrs: { latex } });
const para = (...content: JSONNode[]): JSONNode =>
  content.length ? { type: 'paragraph', content } : { type: 'paragraph' };
const doc = (...content: JSONNode[]): JSONNode => ({ type: 'doc', content });

// ---------- titleFromDoc ----------

describe('titleFromDoc', () => {
  it('uses the first paragraph text as is', () => {
    expect(titleFromDoc(doc(para(text('속도 문제 풀이'))))).toBe('속도 문제 풀이');
  });

  it('puts inline math in as normalized latex', () => {
    expect(titleFromDoc(doc(para(text('답 '), inline('3\\operatorname{\\mathrm{mm}}'))))).toBe('답 3\\mathrm{mm}');
  });

  it('uses the block math latex when the first non-empty block is a math block', () => {
    expect(titleFromDoc(doc(block('x=\\frac{1}{2}')))).toBe('x=\\frac{1}{2}');
  });

  it('skips leading empty paragraphs', () => {
    expect(titleFromDoc(doc(para(), para(), para(text('셋째 줄'))))).toBe('셋째 줄');
  });

  it('skips whitespace-only paragraphs', () => {
    expect(titleFromDoc(doc(para(text('   ')), para(text('본문'))))).toBe('본문');
  });

  it('returns 제목 없음 for an empty document', () => {
    expect(titleFromDoc(doc(para()))).toBe('제목 없음');
  });

  it('returns 제목 없음 for a document with no content', () => {
    expect(titleFromDoc({ type: 'doc' })).toBe('제목 없음');
  });

  it('collapses runs of whitespace into one space and trims the ends', () => {
    expect(titleFromDoc(doc(para(text('  a   b \t c  '))))).toBe('a b c');
  });

  it('keeps a title of exactly 40 characters', () => {
    const t = 'a'.repeat(40);
    expect(titleFromDoc(doc(para(text(t))))).toBe(t);
  });

  it('cuts a title longer than 40 characters to 40', () => {
    expect(titleFromDoc(doc(para(text('a'.repeat(41)))))).toBe('a'.repeat(40));
  });

  it('counts code points, not UTF-16 units, when cutting', () => {
    const t = '😀'.repeat(41);
    const out = titleFromDoc(doc(para(text(t))));
    expect([...out]).toHaveLength(40);
    expect(out).toBe('😀'.repeat(40));
  });

  it('trims again after cutting so the title never ends with a space', () => {
    const t = 'a'.repeat(39) + ' bbb';
    expect(titleFromDoc(doc(para(text(t))))).toBe('a'.repeat(39));
  });
});

// ---------- safeFileName ----------

describe('safeFileName', () => {
  it('keeps an ordinary title unchanged', () => {
    expect(safeFileName('속도 문제')).toBe('속도 문제');
  });

  it.each(['\\', '/', ':', '*', '?', '"', '<', '>', '|'])('replaces %s with an underscore', (ch) => {
    expect(safeFileName(`a${ch}b`)).toBe('a_b');
  });

  it('replaces control characters with an underscore', () => {
    expect(safeFileName(`a${String.fromCharCode(0)}b${String.fromCharCode(31)}c`)).toBe('a_b_c');
  });

  it('falls back to 제목 없음 for an empty string', () => {
    expect(safeFileName('')).toBe('제목 없음');
  });
});

// ---------- formatUpdated ----------

describe('formatUpdated', () => {
  const now = new Date(2026, 11, 3, 15, 30).getTime(); // 2026-12-03 15:30 (local)

  it('shows 오늘 HH:MM for a time on the same day', () => {
    expect(formatUpdated(new Date(2026, 11, 3, 14, 5).getTime(), now)).toBe('오늘 14:05');
  });

  it('pads the hour and the minute to two digits', () => {
    expect(formatUpdated(new Date(2026, 11, 3, 9, 7).getTime(), now)).toBe('오늘 09:07');
  });

  it('shows M월 D일 for an earlier day', () => {
    expect(formatUpdated(new Date(2026, 11, 2, 23, 59).getTime(), now)).toBe('12월 2일');
  });

  it('does not pad month or day', () => {
    expect(formatUpdated(new Date(2026, 0, 5, 10, 0).getTime(), now)).toBe('1월 5일');
  });

  it('treats just after midnight today as 오늘', () => {
    expect(formatUpdated(new Date(2026, 11, 3, 0, 0).getTime(), now)).toBe('오늘 00:00');
  });
});

// D-04 (V-0108): a date outside the current year shows the year, so a 2023 note cannot be read as this year's.
// Fixed local timestamps (new Date(y, m, d, ...)), so the results do not depend on the time zone of the machine.
describe('formatUpdated: another year shows YYYY년 M월 D일 (D-04)', () => {
  const now = new Date(2026, 11, 3, 15, 30).getTime(); // 2026-12-03 15:30 (local)

  it('shows 2023년 11월 14일 for a note from an earlier year', () => {
    expect(formatUpdated(new Date(2023, 10, 14, 10, 0).getTime(), now)).toBe('2023년 11월 14일');
  });

  it('shows the year for the same month and day of the previous year (not 오늘)', () => {
    expect(formatUpdated(new Date(2025, 11, 3, 15, 0).getTime(), now)).toBe('2025년 12월 3일');
  });

  it('shows the year for a note from a later year (a stored time in the future)', () => {
    expect(formatUpdated(new Date(2027, 0, 5, 9, 0).getTime(), now)).toBe('2027년 1월 5일');
  });

  it('does not pad month or day after the year', () => {
    expect(formatUpdated(new Date(2024, 1, 3, 12, 0).getTime(), now)).toBe('2024년 2월 3일');
  });

  it('shows the year for the last day of the previous year seen on January 1', () => {
    const newYear = new Date(2026, 0, 1, 0, 30).getTime();
    expect(formatUpdated(new Date(2025, 11, 31, 23, 59).getTime(), newYear)).toBe('2025년 12월 31일');
  });

  it('keeps M월 D일 (no year) for the first day of the current year seen on its last day', () => {
    const lastDay = new Date(2026, 11, 31, 23, 59).getTime();
    expect(formatUpdated(new Date(2026, 0, 1, 0, 0).getTime(), lastDay)).toBe('1월 1일');
  });

  it('keeps M월 D일 for an earlier day of the current year', () => {
    expect(formatUpdated(new Date(2026, 10, 14, 10, 0).getTime(), now)).toBe('11월 14일');
  });

  it('keeps 오늘 HH:MM for today', () => {
    expect(formatUpdated(new Date(2026, 11, 3, 8, 4).getTime(), now)).toBe('오늘 08:04');
  });
});

// ---------- nextZoom ----------

describe('nextZoom', () => {
  it('zooms in by 10 percentage points', () => {
    expect(nextZoom(100, 'in')).toBe(110);
  });

  it('zooms out by 10 percentage points', () => {
    expect(nextZoom(100, 'out')).toBe(90);
  });

  it('resets to 100 from any level', () => {
    expect(nextZoom(230, 'reset')).toBe(100);
    expect(nextZoom(50, 'reset')).toBe(100);
  });

  it('stops at 300 when zooming in', () => {
    expect(nextZoom(300, 'in')).toBe(300);
    expect(nextZoom(290, 'in')).toBe(300);
  });

  it('stops at 50 when zooming out', () => {
    expect(nextZoom(50, 'out')).toBe(50);
    expect(nextZoom(60, 'out')).toBe(50);
  });

  it('can walk from 100 to 300 in 20 steps and from 100 to 50 in 5 steps', () => {
    let z = 100;
    for (let i = 0; i < 20; i++) z = nextZoom(z, 'in');
    expect(z).toBe(300);
    z = 100;
    for (let i = 0; i < 5; i++) z = nextZoom(z, 'out');
    expect(z).toBe(50);
  });
});

// ---------- parseNote / parseSession ----------

describe('parseNote', () => {
  const good = {
    version: 1,
    id: 'abc',
    title: '제목',
    titleEdited: false,
    doc: doc(para(text('hi'))),
    updatedAt: 1700000000000,
  };

  it('parses a valid note', () => {
    const n = parseNote(JSON.stringify(good));
    expect(n).not.toBeNull();
    expect(n!.id).toBe('abc');
    expect(n!.title).toBe('제목');
    expect(n!.titleEdited).toBe(false);
    expect(n!.updatedAt).toBe(1700000000000);
    expect(n!.doc).toEqual(good.doc);
  });

  it('returns null for null input', () => {
    expect(parseNote(null)).toBeNull();
  });

  it('returns null for an empty string', () => {
    expect(parseNote('')).toBeNull();
  });

  it('returns null for broken JSON', () => {
    expect(parseNote('{broken')).toBeNull();
  });

  it.each([['a number', '42'], ['an array', '[]'], ['null', 'null'], ['a string', '"x"']])(
    'returns null when the JSON is %s',
    (_n, raw) => {
      expect(parseNote(raw)).toBeNull();
    },
  );

  it('returns null for an unknown version', () => {
    expect(parseNote(JSON.stringify({ ...good, version: 2 }))).toBeNull();
  });

  it('returns null when version is missing', () => {
    const { version: _v, ...rest } = good;
    expect(parseNote(JSON.stringify(rest))).toBeNull();
  });

  it('returns null when doc is missing', () => {
    const { doc: _d, ...rest } = good;
    expect(parseNote(JSON.stringify(rest))).toBeNull();
  });

  it('returns null when id is not a string', () => {
    expect(parseNote(JSON.stringify({ ...good, id: 5 }))).toBeNull();
  });

  it('returns null when updatedAt is not a number', () => {
    expect(parseNote(JSON.stringify({ ...good, updatedAt: 'yesterday' }))).toBeNull();
  });

  it('returns null when doc.content has a null element', () => {
    expect(parseNote(JSON.stringify({ ...good, doc: { type: 'doc', content: [null] } }))).toBeNull();
  });

  it('returns null when doc.content is not an array', () => {
    expect(parseNote(JSON.stringify({ ...good, doc: { type: 'doc', content: 'x' } }))).toBeNull();
  });

  it('returns null when a nested node has no string type', () => {
    const bad = { type: 'doc', content: [{ type: 'paragraph', content: [{ text: 'hi' }] }] };
    expect(parseNote(JSON.stringify({ ...good, doc: bad }))).toBeNull();
  });

  it('returns null when a text node has a non-string text', () => {
    const bad = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 5 }] }] };
    expect(parseNote(JSON.stringify({ ...good, doc: bad }))).toBeNull();
  });

  it('returns null when an inline math has a non-string latex', () => {
    const bad = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'mathInline', attrs: { latex: 5 } }] }] };
    expect(parseNote(JSON.stringify({ ...good, doc: bad }))).toBeNull();
  });

  it('returns null when a block math has no latex attribute', () => {
    const bad = { type: 'doc', content: [{ type: 'mathBlock', attrs: {} }] };
    expect(parseNote(JSON.stringify({ ...good, doc: bad }))).toBeNull();
  });

  it('returns null when a math node has no attrs at all', () => {
    const bad = { type: 'doc', content: [{ type: 'mathBlock' }] };
    expect(parseNote(JSON.stringify({ ...good, doc: bad }))).toBeNull();
  });

  it('accepts a doc with math nodes and empty paragraphs', () => {
    const d = doc(para(), para(text('a'), inline('x')), block('y'));
    expect(parseNote(JSON.stringify({ ...good, doc: d }))!.doc).toEqual(d);
  });
});

describe('parseSession', () => {
  it('returns null for null input', () => {
    expect(parseSession(null)).toBeNull();
  });

  it('returns null for broken JSON', () => {
    expect(parseSession('{broken')).toBeNull();
  });

  it('returns null for a non-object JSON value', () => {
    expect(parseSession('[1,2]')).toBeNull();
    expect(parseSession('7')).toBeNull();
  });

  it('returns null for an unknown version', () => {
    expect(parseSession(JSON.stringify({ version: 99 }))).toBeNull();
  });
});

// ---------- cursorInfo / charCount (ProseMirror nodes) ----------

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'inline*' },
    mathBlock: { group: 'block', atom: true, attrs: { latex: { default: '' } } },
    mathInline: { group: 'inline', inline: true, atom: true, attrs: { latex: { default: '' } } },
    text: { group: 'inline' },
  },
});

const pm = (j: JSONNode): PMNode => schema.nodeFromJSON(j);

/** Line and column at a caret (from===to) or a range selection */
function at(d: PMNode, from: number, to = from): { line: number; col: number } {
  const sel = TextSelection.create(d, from, to);
  return cursorInfo(d, sel) as { line: number; col: number };
}

describe('charCount', () => {
  it('counts sentence characters including spaces', () => {
    expect(charCount(pm(doc(para(text('a b c')))))).toBe(5);
  });

  it('does not count inline math', () => {
    expect(charCount(pm(doc(para(text('ab'), inline('x+y'), text('cd')))))).toBe(4);
  });

  it('does not count block math', () => {
    expect(charCount(pm(doc(para(text('ab')), block('x^2'))))).toBe(2);
  });

  it('does not count the line breaks between paragraphs', () => {
    expect(charCount(pm(doc(para(text('ab')), para(text('cd')), para(text('e')))))).toBe(5);
  });

  it('counts code points, so an emoji is one character', () => {
    expect(charCount(pm(doc(para(text('😀a')))))).toBe(2);
  });

  it('is zero for an empty document', () => {
    expect(charCount(pm(doc(para())))).toBe(0);
  });
});

describe('cursorInfo', () => {
  it('is line 1, column 1 at the start of an empty document', () => {
    expect(at(pm(doc(para())), 1)).toEqual({ line: 1, col: 1 });
  });

  it('is line 1, column 1 at the start of the first paragraph', () => {
    expect(at(pm(doc(para(text('abc')))), 1)).toEqual({ line: 1, col: 1 });
  });

  it('is column offset + 1 inside a paragraph', () => {
    expect(at(pm(doc(para(text('abc')))), 3)).toEqual({ line: 1, col: 3 });
  });

  it('is column length + 1 at the end of a paragraph', () => {
    expect(at(pm(doc(para(text('abc')))), 4)).toEqual({ line: 1, col: 4 });
  });

  it('counts the second paragraph as line 2 with the column restarting at 1', () => {
    // doc: <p>ab</p><p>cd</p>  -> start of the second paragraph = 5
    expect(at(pm(doc(para(text('ab')), para(text('cd')))), 5)).toEqual({ line: 2, col: 1 });
  });

  it('counts one inline math as one column', () => {
    // <p>a [m] b</p>: a=1..2, math 2..3, b 3..4. Right after the math (3) is column 3
    expect(at(pm(doc(para(text('a'), inline('x'), text('b')))), 3)).toEqual({ line: 1, col: 3 });
  });

  it('counts a block math as one line', () => {
    // <p>ab</p><block/><p>c</p>: the second paragraph is line 3
    const d = pm(doc(para(text('ab')), block('x'), para(text('c'))));
    // Positions: paragraph 1 = 0..4, block = 4..5, just inside the start of paragraph 2 = 6
    expect(at(d, 6)).toEqual({ line: 3, col: 1 });
  });

  it('uses the end of the range when there is a selection', () => {
    expect(at(pm(doc(para(text('abcdef')))), 2, 5)).toEqual({ line: 1, col: 5 });
  });
});
