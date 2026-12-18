import { describe, expect, it } from 'vitest';
import { parseStructure, StructureSyntaxError } from './structure';

/** Wraps lines in a ```structure fence, as found in structure.md. */
const structure = (...lines: string[]) => ['```structure', ...lines, '```'].join('\n');

/** The message thrown when parsing `source`. */
function errorOf(source: string): string {
  try {
    parseStructure(source);
  } catch (error) {
    expect(error).toBeInstanceOf(StructureSyntaxError);
    return (error as Error).message;
  }
  throw new Error('expected parseStructure to throw');
}

describe('parseStructure', () => {
  it('parses sections in order, each ending where the next starts, the last at "Fin"', () => {
    const sections = parseStructure(structure('0:00  Intro', '0:15  Refrain   en mineur, sourdine', '1:02:03  Outro', '1:02:30  Fin'));

    expect(sections).toEqual([
      { kind: 'Intro', start: 0, end: 15 },
      { kind: 'Refrain', start: 15, end: 3723, note: 'en mineur, sourdine' },
      { kind: 'Outro', start: 3723, end: 3750 },
    ]);
  });

  it('reads section words regardless of case, and writes them as listed', () => {
    const sections = parseStructure(structure('0:00 pré-refrain', '0:10 THÈME', '0:20 fin'));
    expect(sections.map(({ kind }) => kind)).toEqual(['Pré-refrain', 'Thème']);
  });

  it('ignores blank lines, Markdown outside the block and Windows line endings', () => {
    const source = ['# Structure', '', structure('', '0:00 Intro', '', '0:08 Fin', ''), 'Texte.'].join('\r\n');
    expect(parseStructure(source)).toEqual([{ kind: 'Intro', start: 0, end: 8 }]);
  });

  it('rejects a file without a structure block', () => {
    expect(errorOf('0:00 Intro')).toBe('no ```structure block found');
  });

  it('rejects a line without a section', () => {
    expect(errorOf(structure('0:00'))).toBe('line 2: expected a timecode then a section, e.g. "0:15 Refrain", got "0:00"');
  });

  it('rejects a line that does not start with a timecode', () => {
    expect(errorOf(structure('Intro 0:00'))).toBe('line 2: "Intro" is not a timecode (m:ss or h:mm:ss)');
  });

  it('rejects an unknown section', () => {
    expect(errorOf(structure('0:00 Chorus', '0:10 Fin'))).toBe(
      'line 2: unknown section "Chorus", expected one of Intro, Couplet, Pré-refrain, Refrain, Pont, Thème, Solo, Interlude, Break, Outro or Fin',
    );
  });

  it('rejects a section that does not start after the previous one', () => {
    expect(errorOf(structure('0:10 Intro', '0:10 Couplet', '0:20 Fin'))).toBe(
      'line 3: 0:10 must come after the start of the previous section',
    );
  });

  it('rejects a "Fin" that does not come after the last section', () => {
    expect(errorOf(structure('0:10 Intro', '0:05 Fin'))).toBe('line 3: 0:05 must come after the start of the previous section');
  });

  it('rejects a block without "Fin"', () => {
    expect(errorOf(structure('0:00 Intro'))).toBe(
      'the block must end with a "Fin" line, e.g. "3:40 Fin", giving the end of the last section',
    );
  });

  it('rejects a line after "Fin"', () => {
    expect(errorOf(structure('0:00 Intro', '0:10 Fin', '0:20 Outro'))).toBe('line 4: "Fin" must be the last line');
  });

  it('rejects a note on "Fin"', () => {
    expect(errorOf(structure('0:00 Intro', '0:10 Fin fondu'))).toBe('line 3: "Fin" takes no note');
  });

  it('rejects a block without any section', () => {
    expect(errorOf(structure('0:10 Fin'))).toBe('line 2: the block has no section before "Fin"');
    expect(errorOf(structure())).toBe('the block must end with a "Fin" line, e.g. "3:40 Fin", giving the end of the last section');
  });
});
