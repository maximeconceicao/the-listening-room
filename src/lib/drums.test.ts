import { describe, expect, it } from 'vitest';
import {
  cycleStep,
  DrumSyntaxError,
  emptyPattern,
  instrumentName,
  INSTRUMENTS,
  isInstrumentCode,
  isPercussion,
  parseDrumPatterns,
  playsPercussion,
  visibleRows,
  serializeDrumPatterns,
  silentSteps,
  strongestStep,
  swingDelay,
  withAllInstruments,
  type DrumPattern,
  type Step,
} from './drums';

/** Wraps pattern lines in a ```drums fence, as found in drums.md. */
const drums = (...lines: string[]) => ['```drums', ...lines, '```'].join('\n');

/** Steps from their written form, e.g. `x... X...`. */
const steps = (written: string): Step[] =>
  [...written.replace(/\s/g, '')].map((symbol) => (symbol === 'x' ? 'hit' : symbol === 'X' ? 'accent' : 'rest'));

describe('parseDrumPatterns', () => {
  it('parses patterns and their instruments in the order written', () => {
    const patterns = parseDrumPatterns(
      drums(
        '[Couplet]',
        'SD | .... | x... | .... | x... |',
        'BD | X... | .... | x... | .... |',
        '[Fill]',
        'HT | x.x. | x.x. | .... | .... |',
      ),
    );

    expect(patterns).toEqual([
      {
        label: 'Couplet',
        rows: [
          { instrument: 'SD', steps: steps('.... x... .... x...') },
          { instrument: 'BD', steps: steps('X... .... x... ....') },
        ],
      },
      { label: 'Fill', rows: [{ instrument: 'HT', steps: steps('x.x. x.x. .... ....') }] },
    ]);
  });

  it('ignores how steps are grouped and spaced, and blank lines', () => {
    const patterns = parseDrumPatterns(drums('[A]', '', 'BD|x . . . x . . .|x...x...|', ''));
    expect(patterns[0].rows[0].steps).toEqual(steps('x... x... x... x...'));
  });

  it('reads Windows line endings', () => {
    const patterns = parseDrumPatterns(drums('[A]', 'BD | x... | .... | x... | .... |').replace(/\n/g, '\r\n'));
    expect(patterns[0].rows[0].steps).toEqual(steps('x... .... x... ....'));
  });

  it('ignores Markdown outside the block', () => {
    const patterns = parseDrumPatterns(['# Batterie', '', drums('[One-drop]', 'RS | .... | .... | x... | .... |'), 'Texte.'].join('\n'));
    expect(patterns[0].label).toBe('One-drop');
  });

  it.each([
    ['no drums block', 'just text', /no ```drums block/],
    ['unclosed block', '```drums\n[A]\nBD | x... | .... | .... | .... |', /not closed/],
    ['empty block', drums(), /no pattern/],
    ['instrument before any label', drums('BD | x... | .... | .... | .... |'), /line 2: instruments must follow a \[Pattern\] label/],
    ['multi-word label', drums('[Pont 2]', 'BD | x... | .... | .... | .... |'), /line 2: pattern label \[Pont 2\] must be a single word/],
    ['empty label', drums('[]', 'BD | x... | .... | .... | .... |'), /line 2: pattern label \[\] must be a single word/],
    ['duplicate label', drums('[A]', 'BD | x... | .... | .... | .... |', '[A]', 'SD | x... | .... | .... | .... |'), /line 4: pattern \[A\] is defined twice/],
    ['pattern without instruments', drums('[A]', '[B]', 'BD | x... | .... | .... | .... |'), /pattern \[A\] has no instrument/],
    ['unknown instrument', drums('[A]', 'KK | x... | .... | .... | .... |'), /line 3: unknown instrument "KK", expected one of BD, SD/],
    ['lowercase code', drums('[A]', 'bd | x... | .... | .... | .... |'), /line 3: unknown instrument "bd"/],
    ['duplicate instrument', drums('[A]', 'BD | x... | .... | .... | .... |', 'BD | .... | .... | .... | x... |'), /line 4: BD is written twice in pattern \[A\]/],
    ['steps not closed', drums('[A]', 'BD | x... | .... | .... | ....'), /line 3: the steps of BD must end with "\|"/],
    ['invalid step', drums('[A]', 'BD | x... | .o.. | .... | .... |'), /line 3: BD, step 6: "o" is not a step/],
    ['too few steps', drums('[A]', 'BD | x... | .... | .... | ... |'), /line 3: BD has 15 step\(s\), expected 16/],
    ['too many steps', drums('[A]', 'BD | x... | .... | .... | .... | x |'), /line 3: BD has 17 step\(s\), expected 16/],
    ['unknown line', drums('[A]', 'kick on one'), /line 3: unrecognized line/],
    [
      'instruments over different bars',
      drums('[A]', 'BD | x... | .... | .... | .... | x... | .... | .... | .... |', 'SD | .... | x... | .... | x... |'),
      /line 4: SD has 16 steps but BD has 32: every instrument of a pattern spans the same bars/,
    ],
  ])('rejects %s', (_case, source, message) => {
    expect(() => parseDrumPatterns(source)).toThrow(DrumSyntaxError);
    expect(() => parseDrumPatterns(source)).toThrow(message);
  });

  it('reads a pattern of several bars', () => {
    const [pattern] = parseDrumPatterns(drums('[A]', 'BD | x... | .... | .... | .... || x... | .... | x... | .... |'));
    expect(pattern.rows[0].steps).toHaveLength(32);
    expect(pattern.rows[0].steps[24]).toBe('hit');
  });

  it('reads bars of another length, such as the triplet grid of 12/8', () => {
    const [pattern] = parseDrumPatterns(drums('[Shuffle]', 'CH | x.x | x.x | x.x | x.x |'), 12);
    expect(pattern.rows[0].steps).toEqual(steps('x.x x.x x.x x.x'));
  });

  it('rejects steps that do not make whole bars of the given length', () => {
    expect(() => parseDrumPatterns(drums('[A]', 'CH | x.x | x.x | x.x | x.x | x |'), 12)).toThrow(
      /line 3: CH has 13 step\(s\), expected 12 or a multiple of 12 \(whole bars\)/,
    );
  });
});

describe('serializeDrumPatterns', () => {
  const patterns: DrumPattern[] = [
    {
      label: 'Couplet',
      rows: [
        { instrument: 'BD', steps: steps('X... .... x... ....') },
        { instrument: 'SD', steps: silentSteps() },
        { instrument: 'CH', steps: steps('x.x. x.x. x.x. x.x.') },
      ],
    },
    { label: 'Silence', rows: [{ instrument: 'SD', steps: silentSteps() }, { instrument: 'BD', steps: silentSteps() }] },
  ];

  it('writes a drums block, steps grouped by beat, without the silent instruments', () => {
    expect(serializeDrumPatterns(patterns)).toBe(
      [
        '```drums',
        '[Couplet]',
        'BD | X... | .... | x... | .... |',
        'CH | x.x. | x.x. | x.x. | x.x. |',
        '',
        '[Silence]',
        'SD | .... | .... | .... | .... |',
        '```',
        '',
      ].join('\n'),
    );
  });

  it('writes what the parser reads back', () => {
    const written = serializeDrumPatterns(patterns);
    expect(serializeDrumPatterns(parseDrumPatterns(written))).toBe(written);
    expect(parseDrumPatterns(written)[0].rows).toEqual([patterns[0].rows[0], patterns[0].rows[2]]);
  });

  it('keeps a silent pattern readable', () => {
    expect(parseDrumPatterns(serializeDrumPatterns(patterns))[1]).toEqual({
      label: 'Silence',
      rows: [{ instrument: 'SD', steps: silentSteps() }],
    });
  });
});

describe('instruments', () => {
  it('knows the codes of the sequencer, and only those', () => {
    expect(isInstrumentCode('OH')).toBe(true);
    expect(isInstrumentCode('oh')).toBe(false);
    expect(isInstrumentCode('KK')).toBe(false);
  });

  it('names an instrument in French', () => {
    expect(instrumentName('BD')).toBe('Grosse caisse');
    expect(instrumentName('CH')).toBe('Charley fermé');
    expect(instrumentName('TB')).toBe('Tambourin');
  });

  it('tells the hand percussions from the kit', () => {
    expect(['SH', 'TB', 'CL'].every((code) => isInstrumentCode(code) && isPercussion(code))).toBe(true);
    expect(isPercussion('CB')).toBe(false);
    expect(isPercussion('BD')).toBe(false);
  });

  it('lists the kit first, then the percussions', () => {
    const families = INSTRUMENTS.map(({ family }) => family);
    expect(families.indexOf('percussion')).toBe(families.lastIndexOf('kit') + 1);
  });

  it('tells whether a percussion plays in a pattern', () => {
    const pattern = emptyPattern();
    expect(playsPercussion(pattern)).toBe(false);
    pattern.rows.find((row) => row.instrument === 'BD')!.steps[0] = 'hit';
    expect(playsPercussion(pattern)).toBe(false);
    pattern.rows.find((row) => row.instrument === 'SH')!.steps[3] = 'accent';
    expect(playsPercussion(pattern)).toBe(true);
  });

  it('shows the kit rows of the sequencer, and the percussions only once unfolded', () => {
    const pattern = emptyPattern();
    const kit = INSTRUMENTS.flatMap(({ family }, index) => (family === 'kit' ? [index] : []));
    expect(visibleRows(pattern, false)).toEqual(kit);
    expect(visibleRows(pattern, true)).toEqual(INSTRUMENTS.map((_, index) => index));
  });

  it('reads the percussions in a drums block', () => {
    const [pattern] = parseDrumPatterns(drums('[Bossa]', 'SH | xxxx | xxxx | xxxx | xxxx |', 'CL | x..x | ..x. | ..x. | x... |'));
    expect(pattern.rows.map((row) => row.instrument)).toEqual(['SH', 'CL']);
  });
});

describe('withAllInstruments', () => {
  it('gives one row per instrument in sequencer order, keeping the written steps', () => {
    const full = withAllInstruments({ label: 'A', rows: [{ instrument: 'CH', steps: steps('x.x. x.x. x.x. x.x.') }] });

    expect(full.label).toBe('A');
    expect(full.rows.map((row) => row.instrument)).toEqual(INSTRUMENTS.map((instrument) => instrument.code));
    expect(full.rows.find((row) => row.instrument === 'CH')?.steps).toEqual(steps('x.x. x.x. x.x. x.x.'));
    expect(full.rows.find((row) => row.instrument === 'BD')?.steps).toEqual(silentSteps());
  });

  it('copies the steps, so editing the result leaves the source alone', () => {
    const source: DrumPattern = { label: 'A', rows: [{ instrument: 'BD', steps: silentSteps() }] };
    withAllInstruments(source).rows[0].steps[0] = 'hit';
    expect(source.rows[0].steps[0]).toBe('rest');
  });
});

describe('emptyPattern', () => {
  it('gives every instrument, all silent', () => {
    const empty = emptyPattern();
    expect(empty.rows.map((row) => row.instrument)).toEqual(INSTRUMENTS.map((instrument) => instrument.code));
    expect(empty.rows.every((row) => row.steps.every((step) => step === 'rest'))).toBe(true);
  });

  it('gives a new pattern each time, so editing one leaves the next alone', () => {
    emptyPattern().rows[0].steps[0] = 'hit';
    expect(emptyPattern().rows[0].steps[0]).toBe('rest');
  });
});

describe('cycleStep', () => {
  it('goes rest → hit → accent → rest', () => {
    expect(cycleStep('rest')).toBe('hit');
    expect(cycleStep('hit')).toBe('accent');
    expect(cycleStep('accent')).toBe('rest');
  });
});

describe('strongestStep', () => {
  const groove: DrumPattern = {
    label: 'A',
    rows: [
      { instrument: 'BD', steps: steps('x... .... x... ....') },
      { instrument: 'SD', steps: steps('.... X... .... X...') },
      { instrument: 'CH', steps: steps('x.x. x.x. x.x. x.x.') },
    ],
  };

  it('takes the accent of any instrument over the hits of the others', () => {
    expect(strongestStep(groove, 4)).toBe('accent');
  });

  it('gives a hit when some instrument hits and none accents', () => {
    expect(strongestStep(groove, 0)).toBe('hit');
    expect(strongestStep(groove, 2)).toBe('hit');
  });

  it('gives a rest when every instrument rests', () => {
    expect(strongestStep(groove, 1)).toBe('rest');
    expect(strongestStep({ label: 'A', rows: [] }, 0)).toBe('rest');
  });
});

describe('swingDelay', () => {
  // At 120 BPM a sixteenth lasts 0.125 s.
  const step = 0.125;

  it('leaves the grid straight without swing', () => {
    for (let index = 0; index < 16; index++) expect(swingDelay(index, step, 0)).toBe(0);
  });

  it('never moves the steps on and between the beats', () => {
    for (const index of [0, 2, 4, 6, 14]) expect(swingDelay(index, step, 45)).toBe(0);
  });

  it('puts the off-beat sixteenths on the triplet at 50', () => {
    // A third of a step late: the pair of sixteenths becomes a long and a short note, 2 to 1.
    expect(swingDelay(1, step, 50)).toBeCloseTo(step / 3);
    expect(swingDelay(15, step, 50)).toBeCloseTo(step / 3);
  });

  it('pushes the off-beat sixteenths back in proportion to the swing', () => {
    expect(swingDelay(3, step, 30)).toBeCloseTo(0.025);
    expect(swingDelay(3, step, 100)).toBeCloseTo((step * 2) / 3);
  });
});
