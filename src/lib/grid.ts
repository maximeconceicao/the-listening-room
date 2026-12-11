/**
 * Parser for the chord grid written in a track's `chords.md`, inside a ```grid fenced block:
 *
 *   form: Intro A A B A        ← optional play order; defaults to definition order
 *   [A]                        ← starts a section
 *   | Dm7 G7 | Cmaj7 | % |     ← bars; several chords per bar, `%` repeats, `N.C.` = no chord
 *   > ii7 V7 | Imaj7 | % |     ← optional degrees of the line above, one per chord, written by hand
 *
 * Any mistake throws a `GridSyntaxError` carrying the line number in the file,
 * so the build fails with an actionable message.
 */

export interface Bar {
  /** Chord symbols, as written (`%` and `N.C.` included). */
  chords: string[];
  /** Hand-written degrees, one per chord, when the line has a `>` line under it. */
  degrees?: string[];
}

export interface GridSection {
  label: string;
  bars: Bar[];
}

export interface ChordGrid {
  /** Section labels in play order. */
  form: string[];
  /** Each section once, in definition order. */
  sections: GridSection[];
}

export const REPEAT_BAR = '%';
export const NO_CHORD = 'N.C.';

export class GridSyntaxError extends Error {
  readonly line: number | undefined;

  constructor(message: string, line?: number) {
    super(line ? `line ${line}: ${message}` : message);
    this.name = 'GridSyntaxError';
    this.line = line;
  }
}

const FENCE_OPEN = /^```grid\s*$/;
const FENCE_CLOSE = /^```\s*$/;
const SECTION = /^\[([^\]]*)\]$/;
/** Labels are single words, since `form:` lists them separated by spaces. */
const SECTION_LABEL = /^\S+$/;
const FORM = /^form:(.*)$/;
const DEGREES = /^>(.*)$/;

export function parseChordGrid(source: string): ChordGrid {
  const lines = source.split(/\r?\n/);
  const start = lines.findIndex((line) => FENCE_OPEN.test(line.trim()));
  if (start === -1) {
    throw new GridSyntaxError('no ```grid block found');
  }

  let form: string[] | undefined;
  const sections: GridSection[] = [];
  let closed = false;
  /** Bars of the line right above, when it is a line of chords not yet annotated. */
  let annotatable: Bar[] | undefined;

  for (let index = start + 1; index < lines.length; index++) {
    const lineNumber = index + 1;
    const line = lines[index].trim();

    if (FENCE_CLOSE.test(line)) {
      closed = true;
      break;
    }
    const lineAbove = annotatable;
    annotatable = undefined;
    if (line === '') continue;

    const formMatch = FORM.exec(line);
    if (formMatch) {
      if (form) throw new GridSyntaxError('"form:" is declared twice', lineNumber);
      form = formMatch[1].trim().split(/\s+/).filter(Boolean);
      if (form.length === 0) throw new GridSyntaxError('"form:" is empty', lineNumber);
      continue;
    }

    const sectionMatch = SECTION.exec(line);
    if (sectionMatch) {
      const label = sectionMatch[1].trim();
      if (!SECTION_LABEL.test(label)) {
        throw new GridSyntaxError(`section label [${label}] must be a single word, e.g. [Pont2] or [Solo-piano]`, lineNumber);
      }
      if (sections.some((section) => section.label === label)) {
        throw new GridSyntaxError(`section [${label}] is defined twice`, lineNumber);
      }
      sections.push({ label, bars: [] });
      continue;
    }

    if (line.startsWith('|')) {
      const section = sections.at(-1);
      if (!section) throw new GridSyntaxError('bars must follow a [Section] label', lineNumber);
      const bars = parseBars(line, section, lineNumber);
      section.bars.push(...bars);
      annotatable = bars;
      continue;
    }

    const degreesMatch = DEGREES.exec(line);
    if (degreesMatch) {
      if (!lineAbove) throw new GridSyntaxError('a ">" line must come right under a line of bars', lineNumber);
      addDegrees(lineAbove, degreesMatch[1].trim(), lineNumber);
      continue;
    }

    throw new GridSyntaxError(`unrecognized line "${line}"`, lineNumber);
  }

  if (!closed) throw new GridSyntaxError('the ```grid block is not closed');
  if (sections.length === 0) throw new GridSyntaxError('the grid has no section');

  for (const section of sections) {
    if (section.bars.length === 0) throw new GridSyntaxError(`section [${section.label}] has no bars`);
  }

  const labels = sections.map((section) => section.label);
  if (form) {
    for (const label of form) {
      if (!labels.includes(label)) throw new GridSyntaxError(`"form:" uses undefined section [${label}]`);
    }
    for (const label of labels) {
      if (!form.includes(label)) throw new GridSyntaxError(`section [${label}] is not used in "form:"`);
    }
  }

  return { form: form ?? labels, sections };
}

function parseBars(line: string, section: GridSection, lineNumber: number): Bar[] {
  if (!line.endsWith('|')) throw new GridSyntaxError('a line of bars must end with "|"', lineNumber);

  const bars = splitCells(line.slice(1, -1));

  bars.forEach((bar, index) => {
    if (bar.length === 0) throw new GridSyntaxError('empty bar', lineNumber);
    if (bar.includes(REPEAT_BAR)) {
      if (bar.length > 1) throw new GridSyntaxError(`"${REPEAT_BAR}" must be alone in its bar`, lineNumber);
      if (section.bars.length === 0 && index === 0) {
        throw new GridSyntaxError(`"${REPEAT_BAR}" cannot open section [${section.label}]`, lineNumber);
      }
    }
  });

  return bars.map((chords) => ({ chords }));
}

/** Sets the degrees of a line of bars from the `>` line written under it, given without its `>`. */
function addDegrees(bars: Bar[], line: string, lineNumber: number): void {
  if (!line.endsWith('|')) throw new GridSyntaxError('a line of degrees must end with "|"', lineNumber);

  // The `>` stands for the opening `|`, but writing both (`> | I | IV |`) is accepted too.
  const opening = line.startsWith('|') ? 1 : 0;
  const degrees = splitCells(line.slice(opening, -1));
  if (degrees.length !== bars.length) {
    throw new GridSyntaxError(`${degrees.length} bar(s) of degrees for ${bars.length} bar(s) of chords above`, lineNumber);
  }

  bars.forEach((bar, index) => {
    const barDegrees = degrees[index];
    if (barDegrees.length !== bar.chords.length) {
      throw new GridSyntaxError(
        `bar ${index + 1}: ${barDegrees.length} degree(s) for ${bar.chords.length} chord(s), write one degree per chord`,
        lineNumber,
      );
    }
    bar.degrees = barDegrees;
  });
}

/** Splits `C F | G | …` into the symbols of each bar; an empty cell gives an empty bar. */
function splitCells(content: string): string[][] {
  return content.split('|').map((cell) => cell.trim().split(/\s+/).filter(Boolean));
}

/** Typesets accidentals in a chord symbol: `Bbmaj7` → `B♭maj7`, `Am7b5` → `Am7♭5`, `F#7#11` → `F♯7♯11`. */
export function formatChord(chord: string): string {
  return chord
    .replace(/([A-G])b/g, '$1♭')
    .replace(/([A-G])#/g, '$1♯')
    .replace(/b(?=\d)/g, '♭')
    .replace(/#(?=\d)/g, '♯');
}

/** Typesets accidentals in a degree: `bVII7` → `♭VII7`, `#iv` → `♯iv`, `iim7b5` → `iim7♭5`, `bbVII` → `♭♭VII`. */
export function formatDegree(degree: string): string {
  return degree.replace(/[b#]+(?=[IViv\d])/g, (accidentals) =>
    accidentals.replace(/b/g, '♭').replace(/#/g, '♯'),
  );
}
