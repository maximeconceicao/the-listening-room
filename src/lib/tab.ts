/**
 * ASCII guitar tabs, as exported from Guitar Pro into a track's `tabs/*.txt` and written by the
 * tab editor page (src/pages/tab-editor.astro):
 *
 *   e|-----------------|-------3---------|    ← one line per string: its name, then `|`
 *   B|-------5h7-------|-----------------|      a character per column; `|` on every string
 *   G|---7-------------|-----------------|      is a barline
 *   …
 *                                              ← a blank line, then the next system
 *   e|-----------------|
 *   …
 *
 * A tab is a grid of characters, not music: one row per string, every row as long, systems put
 * end to end. Reading then writing a tab keeps every character; only the line breaks between
 * systems may move. Every edit applies to all strings at once where alignment is at stake
 * (inserting or deleting a column, a barline), so the strings never drift apart.
 */
import { ContentSyntaxError } from './content-syntax';

export interface Tab {
  /** The strings' names, top line first, e.g. `e B G D A E`. */
  names: string[];
  /** One row per string, in the same order: its characters after the opening `|`. All as long. */
  rows: string[];
}

export class TabSyntaxError extends ContentSyntaxError {
  override name = 'TabSyntaxError';
}

/** Standard tuning, high string first, as Guitar Pro writes it. */
export const STANDARD_STRINGS = ['e', 'B', 'G', 'D', 'A', 'E'];
/** From a 4-string bass to an 8-string guitar. */
const MIN_STRINGS = 4;
const MAX_STRINGS = 8;

/** Columns of a new bar, barline excluded: a bar of 16th notes. */
export const BAR_WIDTH = 16;
/** A system breaks at the last barline before this many columns, past the strings' names. */
export const LINE_WIDTH = 80;

export const EMPTY = '-';
export const BARLINE = '|';

/** What a note is written with: frets and the usual techniques (hammer-on, pull-off, bend, slide…). */
const NOTE_SYMBOL = /^[0-9hpbrx/\\~()]$/;

/** `e|---3---|`: a string's name (a note, maybe sharp or flat), then its columns. */
const STRING_LINE = /^([A-Ga-g][#b]?)\s*\|(.*)$/;

export function isNoteSymbol(symbol: string): boolean {
  return NOTE_SYMBOL.test(symbol);
}

/** Reads an ASCII tab. Throws a `TabSyntaxError` on anything else than systems of strings. */
export function parseTab(text: string): Tab {
  const systems: { names: string[]; bodies: string[]; line: number }[] = [];
  let system: (typeof systems)[number] | undefined;

  text.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    if (line === '') {
      system = undefined;
      return;
    }
    const match = STRING_LINE.exec(line);
    if (!match) throw new TabSyntaxError(`"${line}" is not a string, such as "e|--3--|"`, index + 1);
    if (!system) {
      system = { names: [], bodies: [], line: index + 1 };
      systems.push(system);
    }
    system.names.push(match[1]);
    system.bodies.push(match[2]);
  });

  const first = systems[0];
  if (!first) throw new TabSyntaxError('the tab has no string');
  const names = first.names;
  if (names.length < MIN_STRINGS || names.length > MAX_STRINGS) {
    throw new TabSyntaxError(`${names.length} strings, expected ${MIN_STRINGS} to ${MAX_STRINGS}`, first.line);
  }

  for (const { names: systemNames, bodies, line } of systems) {
    if (systemNames.join(' ') !== names.join(' ')) {
      throw new TabSyntaxError(`strings ${systemNames.join(' ')}, expected ${names.join(' ')} as above`, line);
    }
    if (bodies.some((body) => body.length !== bodies[0].length)) {
      throw new TabSyntaxError('the strings of this system are not all as long', line);
    }
  }

  const rows = names.map((_, string) => systems.map(({ bodies }) => bodies[string]).join(''));
  if (rows[0].length === 0) throw new TabSyntaxError('the strings are empty', first.line);
  return { names, rows };
}

/** Writes a tab, broken into systems at barlines so that lines stay within `LINE_WIDTH`. */
export function serializeTab(tab: Tab): string {
  const width = tabWidth(tab);
  const nameWidth = Math.max(...tab.names.map((name) => name.length));

  /** [start, end) of each system. */
  const systems: [number, number][] = [];
  let start = 0;
  let lastBreak = 0;
  for (let column = 0; column < width; column++) {
    if (!isBarline(tab, column)) continue;
    const end = column + 1;
    if (end - start > LINE_WIDTH && lastBreak > start) {
      systems.push([start, lastBreak]);
      start = lastBreak;
    }
    lastBreak = end;
  }
  if (width - start > LINE_WIDTH && lastBreak > start && lastBreak < width) {
    systems.push([start, lastBreak]);
    start = lastBreak;
  }
  systems.push([start, width]);

  const blocks = systems.map(([from, to]) =>
    tab.names.map((name, string) => `${name.padEnd(nameWidth)}${BARLINE}${tab.rows[string].slice(from, to)}`).join('\n'),
  );
  return `${blocks.join('\n\n')}\n`;
}

/** A new tab: two empty bars on the given strings. */
export function emptyTab(names: string[] = STANDARD_STRINGS): Tab {
  const bar = EMPTY.repeat(BAR_WIDTH) + BARLINE;
  return { names: [...names], rows: names.map(() => bar.repeat(2)) };
}

export function tabWidth(tab: Tab): number {
  return tab.rows[0].length;
}

/** Whether every string has a `|` at this column. */
export function isBarline(tab: Tab, column: number): boolean {
  return tab.rows.every((row) => row[column] === BARLINE);
}

/** The tab, with empty bars added at its end until it has this column. */
export function extendTo(tab: Tab, column: number): Tab {
  const missing = column + 1 - tabWidth(tab);
  if (missing <= 0) return tab;
  const bar = EMPTY.repeat(BAR_WIDTH) + BARLINE;
  const bars = bar.repeat(Math.ceil(missing / bar.length));
  return { ...tab, rows: tab.rows.map((row) => row + bars) };
}

/**
 * Writes a symbol on a string, the tab grown to reach the column if needed. On a barline, a
 * column is inserted first: the bar grows, the barline stays whole. The same tab when the
 * symbol is already there, so that nothing counts as an edit.
 */
export function writeSymbol(tab: Tab, string: number, column: number, symbol: string): Tab {
  if (tab.rows[string][column] === symbol && !isBarline(tab, column)) return tab;
  let next = extendTo(tab, column);
  if (isBarline(next, column)) next = insertColumn(next, column);
  return { ...next, rows: next.rows.map((row, index) => (index === string ? replaceAt(row, column, symbol) : row)) };
}

/** Empties a string at this column. A barline is left whole; an empty column, the same tab. */
export function clearSymbol(tab: Tab, string: number, column: number): Tab {
  if (column >= tabWidth(tab) || isBarline(tab, column) || tab.rows[string][column] === EMPTY) return tab;
  return { ...tab, rows: tab.rows.map((row, index) => (index === string ? replaceAt(row, column, EMPTY) : row)) };
}

/** Inserts a column on every string, before this one: empty, or a barline. */
export function insertColumn(tab: Tab, column: number, symbol: typeof EMPTY | typeof BARLINE = EMPTY): Tab {
  return { ...tab, rows: tab.rows.map((row) => row.slice(0, column) + symbol + row.slice(column)) };
}

/** Removes this column from every string. The last column stays. */
export function deleteColumn(tab: Tab, column: number): Tab {
  if (tabWidth(tab) <= 1 || column >= tabWidth(tab)) return tab;
  return { ...tab, rows: tab.rows.map((row) => row.slice(0, column) + row.slice(column + 1)) };
}

function replaceAt(row: string, column: number, symbol: string): string {
  return row.slice(0, column) + symbol + row.slice(column + 1);
}
