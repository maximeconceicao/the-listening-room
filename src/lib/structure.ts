/**
 * The structure of a track, written in its `structure.md`, inside a ```structure fenced block:
 *
 *   0:00  Intro                       ← where the section starts in the video, then what it is
 *   0:15  Refrain   en mineur         ← the rest of the line is a free note
 *   3:40  Fin                         ← the end of the last section
 *
 * One section per line, each ending where the next starts. Any mistake throws a
 * `StructureSyntaxError` carrying the line number in the file, so the build fails with an
 * actionable message.
 */
import { ContentSyntaxError, fencedBlock } from './content-syntax';
import { TIMECODE_PATTERN, toSeconds } from './timecode';

/** What a section can be, as written in the file and shown on the page. */
export const SECTION_KINDS = [
  'Intro',
  'Couplet',
  'Pré-refrain',
  'Refrain',
  'Pont',
  'Thème',
  'Solo',
  'Interlude',
  'Break',
  'Outro',
] as const;

export type SectionKind = (typeof SECTION_KINDS)[number];

/** The word of the last line, giving the end of the last section. */
const END = 'Fin';

export interface SongSection {
  kind: SectionKind;
  /** In seconds from the start of the video. */
  start: number;
  /** In seconds: where the next section starts, or the `Fin` line. */
  end: number;
  note?: string;
}

export class StructureSyntaxError extends ContentSyntaxError {
  override name = 'StructureSyntaxError';
}

/** `<timecode> <kind>`, then an optional note. */
const LINE = /^(\S+)\s+(\S+)(?:\s+(.+))?$/;

export function parseStructure(source: string): SongSection[] {
  /** The sections read so far; each one's end is the start of the next. */
  const sections: Omit<SongSection, 'end'>[] = [];
  let end: number | undefined;

  for (const { text: line, number: lineNumber } of fencedBlock(source, 'structure', StructureSyntaxError)) {
    if (line === '') continue;
    if (end !== undefined) throw new StructureSyntaxError(`"${END}" must be the last line`, lineNumber);

    const match = LINE.exec(line);
    if (!match) {
      throw new StructureSyntaxError(`expected a timecode then a section, e.g. "0:15 Refrain", got "${line}"`, lineNumber);
    }
    const [, timecode, word, note] = match;

    if (!TIMECODE_PATTERN.test(timecode)) {
      throw new StructureSyntaxError(`"${timecode}" is not a timecode (m:ss or h:mm:ss)`, lineNumber);
    }
    const start = toSeconds(timecode);
    const previous = sections.at(-1);
    if (previous && start <= previous.start) {
      throw new StructureSyntaxError(`${timecode} must come after the start of the previous section`, lineNumber);
    }

    if (sameWord(word, END)) {
      if (note) throw new StructureSyntaxError(`"${END}" takes no note`, lineNumber);
      if (!previous) throw new StructureSyntaxError(`the block has no section before "${END}"`, lineNumber);
      end = start;
      continue;
    }

    const kind = SECTION_KINDS.find((candidate) => sameWord(word, candidate));
    if (!kind) {
      throw new StructureSyntaxError(`unknown section "${word}", expected one of ${SECTION_KINDS.join(', ')} or ${END}`, lineNumber);
    }
    sections.push({ kind, start, ...(note && { note }) });
  }

  if (end === undefined) {
    throw new StructureSyntaxError(`the block must end with a "${END}" line, e.g. "3:40 ${END}", giving the end of the last section`);
  }

  const last = end;
  return sections.map((section, index) => ({ ...section, end: sections[index + 1]?.start ?? last }));
}

/** Section words are matched regardless of case: `refrain` is `Refrain`. */
function sameWord(written: string, expected: string): boolean {
  return written.toLocaleLowerCase('fr') === expected.toLocaleLowerCase('fr');
}
