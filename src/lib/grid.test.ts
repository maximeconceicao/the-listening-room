import { describe, expect, it } from 'vitest';
import { formatChord, GridSyntaxError, parseChordGrid } from './grid';

/** Wraps grid lines in a ```grid fence, as found in chords.md. */
const chords = (...lines: string[]) => ['```grid', ...lines, '```'].join('\n');

describe('parseChordGrid', () => {
  it('parses form, sections and bars', () => {
    const grid = parseChordGrid(
      chords('form: A A B', '[A]', '| Dm7 | G7 | Cmaj7 | % |', '[B]', '| Em7b5 A7 | N.C. |'),
    );

    expect(grid).toEqual({
      form: ['A', 'A', 'B'],
      sections: [
        { label: 'A', bars: [['Dm7'], ['G7'], ['Cmaj7'], ['%']] },
        { label: 'B', bars: [['Em7b5', 'A7'], ['N.C.']] },
      ],
    });
  });

  it('defaults the form to definition order', () => {
    const grid = parseChordGrid(chords('[Intro]', '| C |', '[Theme]', '| F |'));
    expect(grid.form).toEqual(['Intro', 'Theme']);
  });

  it('accumulates bars written over several lines and ignores blank lines', () => {
    const grid = parseChordGrid(chords('[A]', '| C | F |', '', '| G | C |'));
    expect(grid.sections[0].bars).toEqual([['C'], ['F'], ['G'], ['C']]);
  });

  it('ignores Markdown outside the grid block', () => {
    const grid = parseChordGrid(['# Grille', '', chords('[Solo-piano]', '| C |'), '', 'Texte libre.'].join('\n'));
    expect(grid.sections[0].label).toBe('Solo-piano');
  });

  it.each([
    ['no grid block', 'just text', /no ```grid block/],
    ['unclosed block', '```grid\n[A]\n| C |', /not closed/],
    ['empty grid', chords(), /no section/],
    ['bars before any section', chords('| C |'), /line 2: bars must follow a \[Section\]/],
    ['unknown line', chords('[A]', 'C F G'), /line 3: unrecognized line/],
    ['bar line not closed', chords('[A]', '| C | F'), /line 3: .*must end with "\|"/],
    ['empty bar', chords('[A]', '| C || F |'), /line 3: empty bar/],
    ['% mixed with chords', chords('[A]', '| C | % F |'), /line 3: "%" must be alone/],
    ['% opening a section', chords('[A]', '| % | C |'), /line 3: "%" cannot open section \[A\]/],
    ['multi-word section label', chords('[Solo piano]', '| C |'), /line 2: section label \[Solo piano\] must be a single word/],
    ['empty section label', chords('[ ]', '| C |'), /line 2: section label \[\] must be a single word/],
    ['duplicate section',chords('[A]', '| C |', '[A]', '| F |'), /line 4: section \[A\] is defined twice/],
    ['duplicate form', chords('form: A', 'form: A', '[A]', '| C |'), /line 3: "form:" is declared twice/],
    ['empty form', chords('form:', '[A]', '| C |'), /line 2: "form:" is empty/],
    ['section without bars', chords('[A]', '[B]', '| C |'), /section \[A\] has no bars/],
    ['form uses undefined section', chords('form: A B', '[A]', '| C |'), /undefined section \[B\]/],
    ['section unused by form', chords('form: A', '[A]', '| C |', '[B]', '| F |'), /\[B\] is not used/],
  ])('rejects %s', (_case, source, message) => {
    expect(() => parseChordGrid(source)).toThrow(GridSyntaxError);
    expect(() => parseChordGrid(source)).toThrow(message);
  });

  it('allows % at the start of a line when the section already has bars', () => {
    const grid = parseChordGrid(chords('[A]', '| C | F |', '| % | G |'));
    expect(grid.sections[0].bars[2]).toEqual(['%']);
  });
});

describe('formatChord', () => {
  it.each([
    ['Cmaj7', 'Cmaj7'],
    ['Bbmaj7', 'B♭maj7'],
    ['Am7b5', 'Am7♭5'],
    ['F#7#11', 'F♯7♯11'],
    ['Bb7b9', 'B♭7♭9'],
    ['Gm6/Bb', 'Gm6/B♭'],
    ['N.C.', 'N.C.'],
  ])('formats %s as %s', (input, expected) => {
    expect(formatChord(input)).toBe(expected);
  });
});
