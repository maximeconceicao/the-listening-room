import { describe, expect, it } from 'vitest';
import {
  BAR_WIDTH,
  clearSymbol,
  deleteColumn,
  emptyTab,
  extendTo,
  insertColumn,
  isBarline,
  isNoteSymbol,
  LINE_WIDTH,
  parseTab,
  serializeTab,
  STANDARD_STRINGS,
  TabSyntaxError,
  tabWidth,
  writeSymbol,
  type Tab,
} from './tab';

const lines = (...rows: string[]) => rows.join('\n');

/** A six-string tab whose every row is `body`, except the ones given by index. */
const tab = (body: string, overrides: Record<number, string> = {}): Tab => ({
  names: [...STANDARD_STRINGS],
  rows: STANDARD_STRINGS.map((_, index) => overrides[index] ?? body),
});

describe('parseTab', () => {
  it('reads a system of strings', () => {
    expect(
      parseTab(
        lines('e|---3---|', 'B|-------|', 'G|-------|', 'D|-------|', 'A|-------|', 'E|-0-----|'),
      ),
    ).toEqual(tab('-------|', { 0: '---3---|', 5: '-0-----|' }));
  });

  it('puts systems end to end, as Guitar Pro breaks them', () => {
    const system = (first: string) =>
      lines(`e|${first}|`, 'B|---|', 'G|---|', 'D|---|', 'A|---|', 'E|---|');
    expect(parseTab(`${system('-1-')}\n\n${system('-2-')}\n`).rows[0]).toBe('-1-|-2-|');
  });

  it('accepts other tunings and string counts, and spaces around the lines', () => {
    const bass = parseTab(lines('  G |--|', '  D |--|', '  A |--|', '  D#|--|  '));
    expect(bass.names).toEqual(['G', 'D', 'A', 'D#']);
    expect(bass.rows).toEqual(['--|', '--|', '--|', '--|']);
  });

  it('reads Windows line breaks and blank lines around the tab', () => {
    const text = ['', 'e|-1-|', 'B|---|', 'G|---|', 'D|---|', ''].join('\r\n');
    expect(parseTab(text).rows).toEqual(['-1-|', '---|', '---|', '---|']);
  });

  it('accepts from 4 to 8 strings', () => {
    const strings = (count: number) => Array.from({ length: count }, () => 'E|-|').join('\n');
    expect(parseTab(strings(4)).names).toHaveLength(4);
    expect(parseTab(strings(8)).names).toHaveLength(8);
  });

  it('refuses a line that is not a string, with its number', () => {
    const text = lines('Intro', 'e|---|');
    expect(() => parseTab(text)).toThrow(TabSyntaxError);
    expect(() => parseTab(text)).toThrow(/^line 1: "Intro" is not a string/);
  });

  it('refuses strings of different lengths', () => {
    expect(() => parseTab(lines('e|---|', 'B|--|', 'G|---|', 'D|---|'))).toThrow(/line 1: .* not all as long/);
  });

  it('refuses a system whose strings differ from the first one', () => {
    const text = lines('e|-|', 'B|-|', 'G|-|', 'D|-|', '', 'e|-|', 'B|-|', 'G|-|', 'C|-|');
    expect(() => parseTab(text)).toThrow(/line 6: strings e B G C, expected e B G D/);
  });

  it('refuses too few or too many strings, and an empty text', () => {
    expect(() => parseTab(lines('e|-|', 'B|-|'))).toThrow(/2 strings/);
    expect(() => parseTab(Array.from({ length: 9 }, () => 'e|-|').join('\n'))).toThrow(/9 strings/);
    expect(() => parseTab('\n\n')).toThrow(/no string/);
    expect(() => parseTab(lines('e|', 'B|', 'G|', 'D|'))).toThrow(/empty/);
  });
});

describe('serializeTab', () => {
  it('writes each string after its name, names padded so the strings line up', () => {
    const written = serializeTab({ names: ['G', 'D', 'A', 'D#'], rows: ['-1-|', '---|', '---|', '-2-|'] });
    expect(written).toBe(lines('G |-1-|', 'D |---|', 'A |---|', 'D#|-2-|', ''));
  });

  it('breaks lines at the last barline that keeps them within the width', () => {
    const bar = '-'.repeat(BAR_WIDTH) + '|';
    const written = serializeTab(tab(bar.repeat(6)));
    const systems = written.trimEnd().split('\n\n');
    expect(systems).toHaveLength(2);
    expect(systems[0].split('\n')[0]).toBe(`e|${bar.repeat(4)}`);
    expect(systems[1].split('\n')[0]).toBe(`e|${bar.repeat(2)}`);
    for (const line of written.split('\n')) expect(line.length).toBeLessThanOrEqual(LINE_WIDTH + 2);
  });

  it('keeps a bar longer than the width whole, and what follows the last barline', () => {
    const long = '-'.repeat(LINE_WIDTH + 10) + '|';
    const written = serializeTab(tab(`${long}--3`));
    expect(written.trimEnd().split('\n\n').map((system) => system.split('\n')[0])).toEqual([`e|${long}`, 'e|--3']);
  });

  it('keeps the notes of an export broken elsewhere, only its line breaks move', () => {
    const bar = (fret: string) => `--${fret}${'-'.repeat(BAR_WIDTH - 3)}|`;
    const system = (frets: string[]) =>
      STANDARD_STRINGS.map((name, index) => `${name}|${frets.map((fret) => (index === 0 ? bar(fret) : bar('-'))).join('')}`).join('\n');
    // Guitar Pro breaks after 2 bars, then 3: the editor writes 4, then 1.
    const exported = `${system(['1', '2'])}\n\n${system(['3', '4', '5'])}\n`;
    const written = serializeTab(parseTab(exported));
    expect(written).not.toBe(exported);
    expect(written.trimEnd().split('\n\n')).toHaveLength(2);
    expect(parseTab(written)).toEqual(parseTab(exported));
  });

  it('gives back strings named with different widths', () => {
    const bass: Tab = { names: ['G', 'D', 'A', 'D#'], rows: ['-1-|', '---|', '---|', '-2-|'] };
    expect(parseTab(serializeTab(bass))).toEqual(bass);
  });

  it('gives back the same tab once read again', () => {
    const original = tab('-'.repeat(30) + '|' + '-5h7-'.repeat(20) + '|--', { 2: '-'.repeat(30) + '|' + '-----'.repeat(20) + '|-3' });
    expect(parseTab(serializeTab(original))).toEqual(original);
  });
});

describe('emptyTab', () => {
  it('has two empty bars on the strings of standard tuning', () => {
    const empty = emptyTab();
    expect(empty.names).toEqual(STANDARD_STRINGS);
    expect(tabWidth(empty)).toBe(2 * (BAR_WIDTH + 1));
    expect(isBarline(empty, BAR_WIDTH)).toBe(true);
    expect(empty.rows[0].replace(/\|/g, '')).toMatch(/^-+$/);
  });
});

describe('editing', () => {
  const base = tab('----|----|');

  it('writes on one string and leaves the others as they were', () => {
    const next = writeSymbol(base, 2, 1, '7');
    expect(next.rows[2]).toBe('-7--|----|');
    expect(next.rows.filter((row) => row === '----|----|')).toHaveLength(5);
    expect(base.rows[2]).toBe('----|----|');
  });

  it('grows the bar when writing on a barline, on every string', () => {
    const next = writeSymbol(base, 0, 4, '5');
    expect(next.rows[0]).toBe('----5|----|');
    expect(next.rows[1]).toBe('-----|----|');
    expect(isBarline(next, 5)).toBe(true);
  });

  it('adds empty bars when writing past the end', () => {
    const next = writeSymbol(base, 0, 12, '3');
    expect(tabWidth(next)).toBe(10 + BAR_WIDTH + 1);
    expect(next.rows[0].slice(10, 14)).toBe('--3-');
    expect(next.rows[1].endsWith('|')).toBe(true);
  });

  it('clears a symbol, but never a barline', () => {
    const written = writeSymbol(base, 3, 2, '9');
    expect(clearSymbol(written, 3, 2)).toEqual(base);
    expect(clearSymbol(base, 3, 4)).toBe(base);
    expect(clearSymbol(base, 3, 40)).toBe(base);
  });

  it('gives back the same tab when nothing changes, so it is no edit to undo', () => {
    expect(clearSymbol(base, 3, 2)).toBe(base);
    const written = writeSymbol(base, 1, 1, '5');
    expect(writeSymbol(written, 1, 1, '5')).toBe(written);
  });

  it('inserts and deletes at the end of the tab', () => {
    expect(insertColumn(base, 10).rows[0]).toBe('----|----|-');
    expect(deleteColumn(base, 9).rows[0]).toBe('----|----');
    expect(deleteColumn(base, 10)).toBe(base);
  });

  it('adds empty bars after an unfinished one', () => {
    expect(extendTo(tab('--3'), 3).rows[0]).toBe(`--3${'-'.repeat(BAR_WIDTH)}|`);
  });

  it('inserts and deletes a column on every string', () => {
    const inserted = insertColumn(writeSymbol(base, 0, 1, '1'), 1);
    expect(inserted.rows[0]).toBe('--1--|----|');
    expect(inserted.rows[5]).toBe('-----|----|');
    expect(deleteColumn(inserted, 1).rows[0]).toBe('-1--|----|');
  });

  it('inserts a barline on every string', () => {
    const next = insertColumn(base, 2, '|');
    expect(isBarline(next, 2)).toBe(true);
    expect(next.rows[0]).toBe('--|--|----|');
  });

  it('keeps the last column', () => {
    const narrow = tab('|');
    expect(deleteColumn(narrow, 0)).toBe(narrow);
  });

  it('extends to a column only when needed', () => {
    expect(extendTo(base, 9)).toBe(base);
    expect(tabWidth(extendTo(base, 10))).toBe(10 + BAR_WIDTH + 1);
  });
});

describe('isNoteSymbol', () => {
  it('accepts frets and techniques only', () => {
    for (const symbol of ['0', '9', 'h', 'p', 'b', 'r', 'x', '/', '\\', '~', '(', ')']) {
      expect(isNoteSymbol(symbol)).toBe(true);
    }
    for (const symbol of ['-', '|', 'a', ' ', '12']) expect(isNoteSymbol(symbol)).toBe(false);
  });
});
