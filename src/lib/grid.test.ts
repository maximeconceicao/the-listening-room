import { describe, expect, it } from 'vitest';
import { formatChord, formatDegree, GridSyntaxError, parseChordGrid } from './grid';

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
        { label: 'A', bars: [{ chords: ['Dm7'] }, { chords: ['G7'] }, { chords: ['Cmaj7'] }, { chords: ['%'] }] },
        { label: 'B', bars: [{ chords: ['Em7b5', 'A7'] }, { chords: ['N.C.'] }] },
      ],
    });
  });

  it('defaults the form to definition order', () => {
    const grid = parseChordGrid(chords('[Intro]', '| C |', '[Theme]', '| F |'));
    expect(grid.form).toEqual(['Intro', 'Theme']);
  });

  it('accumulates bars written over several lines and ignores blank lines', () => {
    const grid = parseChordGrid(chords('[A]', '| C | F |', '', '| G | C |'));
    expect(grid.sections[0].bars).toEqual([{ chords: ['C'] }, { chords: ['F'] }, { chords: ['G'] }, { chords: ['C'] }]);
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
    ['degrees before any bars', chords('[A]', '> I |', '| C |'), /line 3: a ">" line must come right under a line of bars/],
    ['degrees after a blank line', chords('[A]', '| C |', '', '> I |'), /line 5: a ">" line must come right under/],
    ['degrees written twice', chords('[A]', '| C |', '> I |', '> I |'), /line 5: a ">" line must come right under/],
    ['degrees not closed', chords('[A]', '| C | F |', '> I | IV'), /line 4: a line of degrees must end with "\|"/],
    ['too few bars of degrees', chords('[A]', '| C | F |', '> I |'), /line 4: 1 bar\(s\) of degrees for 2 bar\(s\) of chords/],
    ['too many bars of degrees', chords('[A]', '| C |', '> I | IV |'), /line 4: 2 bar\(s\) of degrees for 1 bar\(s\)/],
    ['a degree missing in a bar', chords('[A]', '| C | Dm7 G7 |', '> I | ii7 |'), /line 4: bar 2: 1 degree\(s\) for 2 chord\(s\)/],
    ['an empty bar of degrees', chords('[A]', '| C | F |', '> I ||'), /line 4: bar 2: 0 degree\(s\) for 1 chord\(s\)/],
  ])('rejects %s', (_case, source, message) => {
    expect(() => parseChordGrid(source)).toThrow(GridSyntaxError);
    expect(() => parseChordGrid(source)).toThrow(message);
  });

  it('allows % at the start of a line when the section already has bars', () => {
    const grid = parseChordGrid(chords('[A]', '| C | F |', '| % | G |'));
    expect(grid.sections[0].bars[2]).toEqual({ chords: ['%'] });
  });

  it('attaches degrees to the line of bars right above, one per chord', () => {
    const grid = parseChordGrid(chords('[A]', '| Dm7 G7 | Cmaj7 | % |', '> ii7 V7 | Imaj7 | % |', '| Am7 |'));
    expect(grid.sections[0].bars).toEqual([
      { chords: ['Dm7', 'G7'], degrees: ['ii7', 'V7'] },
      { chords: ['Cmaj7'], degrees: ['Imaj7'] },
      { chords: ['%'], degrees: ['%'] },
      { chords: ['Am7'] },
    ]);
  });

  it('accepts a line of degrees that also writes the opening "|"', () => {
    const grid = parseChordGrid(chords('[A]', '| C | F |', '> | I | IV |'));
    expect(grid.sections[0].bars.map((bar) => bar.degrees)).toEqual([['I'], ['IV']]);
  });
});

describe('formatDegree', () => {
  it.each([
    ['ii7', 'ii7'],
    ['bVII7', '♭VII7'],
    ['bIIImaj7', '♭IIImaj7'],
    ['#iv', '♯iv'],
    ['iiø7', 'iiø7'],
    ['iim7b5', 'iim7♭5'],
    ['V7/bVI', 'V7/♭VI'],
    ['V7#11', 'V7♯11'],
    ['V7b9#5', 'V7♭9♯5'],
    ['bbVII', '♭♭VII'],
    ['N.C.', 'N.C.'],
  ])('formats %s as %s', (input, expected) => {
    expect(formatDegree(input)).toBe(expected);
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
