/**
 * Drum patterns written in a track's `drums.md`, inside a ```drums fenced block:
 *
 *   [Couplet]                           ← starts a pattern; label in one word
 *   BD | x... | .... | X... | .... |    ← an instrument code, then its 16 steps (one bar of 16th notes)
 *   CH | x.x. | x.x. | x.x. | x.x. |      `x` hit, `X` accent, `.` rest; `|` and spaces only help reading
 *
 * Any mistake throws a `DrumSyntaxError` carrying the line number in the file, so the build
 * fails with an actionable message. `serializeDrumPatterns` writes the same format back: the
 * sequencer page uses it to export the file, one pattern at a time.
 */
import { ContentSyntaxError, fencedBlock, LABEL, LABEL_LINE } from './content-syntax';

/** One bar of 16th notes in 4/4. */
export const STEP_COUNT = 16;
export const STEPS_PER_BEAT = 4;

/** The tempo of a pattern when the track has none, and the range the sequencer accepts. */
export const DEFAULT_BPM = 100;
export const MIN_BPM = 30;
export const MAX_BPM = 320;

/** The swing a pattern can take, in percent: 0 plays the grid straight. */
export const MAX_SWING = 100;

/** The label of a new pattern in the sequencer; one opened from a track keeps its own. */
const DEFAULT_LABEL = 'A';

/** The usual voices of a drum machine, in the order the sequencer lists them. */
export const INSTRUMENTS = [
  { code: 'BD', name: 'Grosse caisse' },
  { code: 'SD', name: 'Caisse claire' },
  { code: 'RS', name: 'Rimshot' },
  { code: 'CP', name: 'Clap' },
  { code: 'CH', name: 'Charley fermé' },
  { code: 'OH', name: 'Charley ouvert' },
  { code: 'LT', name: 'Tom basse' },
  { code: 'MT', name: 'Tom médium' },
  { code: 'HT', name: 'Tom aigu' },
  { code: 'CR', name: 'Crash' },
  { code: 'RD', name: 'Ride' },
  { code: 'CB', name: 'Cowbell' },
] as const;

export type InstrumentCode = (typeof INSTRUMENTS)[number]['code'];

export type Step = 'rest' | 'hit' | 'accent';

export interface DrumRow {
  instrument: InstrumentCode;
  /** Exactly `STEP_COUNT` steps. */
  steps: Step[];
}

export interface DrumPattern {
  label: string;
  /** Instruments in the order written. */
  rows: DrumRow[];
}

export class DrumSyntaxError extends ContentSyntaxError {
  override name = 'DrumSyntaxError';
}

const SYMBOL_OF: Record<Step, string> = { rest: '.', hit: 'x', accent: 'X' };
const STEP_OF: Record<string, Step> = { '.': 'rest', x: 'hit', X: 'accent' };

const ROW = /^([A-Za-z]+)\s*(\|.*)$/;

export function isInstrumentCode(code: string): code is InstrumentCode {
  return INSTRUMENTS.some((instrument) => instrument.code === code);
}

export function instrumentName(code: InstrumentCode): string {
  return INSTRUMENTS.find((instrument) => instrument.code === code)!.name;
}

export function parseDrumPatterns(source: string): DrumPattern[] {
  const patterns: DrumPattern[] = [];

  for (const { text: line, number: lineNumber } of fencedBlock(source, 'drums', DrumSyntaxError)) {
    if (line === '') continue;

    const labelMatch = LABEL_LINE.exec(line);
    if (labelMatch) {
      const label = labelMatch[1].trim();
      if (!LABEL.test(label)) {
        throw new DrumSyntaxError(`pattern label [${label}] must be a single word, e.g. [Couplet] or [Fill-2]`, lineNumber);
      }
      if (patterns.some((pattern) => pattern.label === label)) {
        throw new DrumSyntaxError(`pattern [${label}] is defined twice`, lineNumber);
      }
      patterns.push({ label, rows: [] });
      continue;
    }

    const rowMatch = ROW.exec(line);
    if (rowMatch) {
      const pattern = patterns.at(-1);
      if (!pattern) throw new DrumSyntaxError('instruments must follow a [Pattern] label', lineNumber);
      const row = parseRow(rowMatch[1], rowMatch[2], lineNumber);
      if (pattern.rows.some(({ instrument }) => instrument === row.instrument)) {
        throw new DrumSyntaxError(`${row.instrument} is written twice in pattern [${pattern.label}]`, lineNumber);
      }
      pattern.rows.push(row);
      continue;
    }

    throw new DrumSyntaxError(`unrecognized line "${line}"`, lineNumber);
  }

  if (patterns.length === 0) throw new DrumSyntaxError('the block has no pattern');
  for (const pattern of patterns) {
    if (pattern.rows.length === 0) throw new DrumSyntaxError(`pattern [${pattern.label}] has no instrument`);
  }

  return patterns;
}

/** Parses `BD`, `| x... | .... | … |` into a row. */
function parseRow(code: string, body: string, lineNumber: number): DrumRow {
  if (!isInstrumentCode(code)) {
    const codes = INSTRUMENTS.map((instrument) => instrument.code).join(', ');
    throw new DrumSyntaxError(`unknown instrument "${code}", expected one of ${codes}`, lineNumber);
  }
  if (!body.endsWith('|')) throw new DrumSyntaxError(`the steps of ${code} must end with "|"`, lineNumber);

  const symbols = [...body.replace(/[|\s]/g, '')];
  const steps = symbols.map((symbol, index) => {
    const step = STEP_OF[symbol];
    if (!step) {
      throw new DrumSyntaxError(
        `${code}, step ${index + 1}: "${symbol}" is not a step, write "x" (hit), "X" (accent) or "." (rest)`,
        lineNumber,
      );
    }
    return step;
  });
  if (steps.length !== STEP_COUNT) {
    throw new DrumSyntaxError(`${code} has ${steps.length} step(s), expected ${STEP_COUNT}`, lineNumber);
  }

  return { instrument: code, steps };
}

/**
 * Writes patterns as the content of a `drums.md`. Silent instruments are left out, except the
 * first one of a pattern that has no hit at all, so that the file still parses.
 */
export function serializeDrumPatterns(patterns: DrumPattern[]): string {
  const lines = ['```drums'];
  patterns.forEach((pattern, index) => {
    if (index > 0) lines.push('');
    lines.push(`[${pattern.label}]`);
    const playing = pattern.rows.filter((row) => row.steps.some((step) => step !== 'rest'));
    for (const row of playing.length > 0 ? playing : pattern.rows.slice(0, 1)) {
      lines.push(formatRow(row));
    }
  });
  lines.push('```', '');
  return lines.join('\n');
}

/** `BD | x... | .... | X... | .... |`: steps grouped by beat. */
function formatRow({ instrument, steps }: DrumRow): string {
  const beats: string[] = [];
  for (let start = 0; start < steps.length; start += STEPS_PER_BEAT) {
    beats.push(
      steps
        .slice(start, start + STEPS_PER_BEAT)
        .map((step) => SYMBOL_OF[step])
        .join(''),
    );
  }
  return `${instrument} | ${beats.join(' | ')} |`;
}

/** A row of rests. */
export function silentSteps(): Step[] {
  return Array.from({ length: STEP_COUNT }, () => 'rest');
}

/**
 * The pattern with one row per instrument, in the order of `INSTRUMENTS`: the shape the
 * sequencer edits. Written rows keep their steps; the others are silent.
 */
export function withAllInstruments(pattern: DrumPattern): DrumPattern {
  return {
    label: pattern.label,
    rows: INSTRUMENTS.map(({ code }) => ({
      instrument: code,
      steps: [...(pattern.rows.find((row) => row.instrument === code)?.steps ?? silentSteps())],
    })),
  };
}

/** A new pattern in the sequencer: every instrument, all silent. */
export function emptyPattern(): DrumPattern {
  return withAllInstruments({ label: DEFAULT_LABEL, rows: [] });
}

/**
 * How late `step` sounds, in seconds, with `swing` percent: the off-beat sixteenths (the second
 * and the fourth of each beat, the odd steps) are pushed back by up to two thirds of a step. At 50
 * they land on the last note of a triplet, the shuffle; at 0 the grid plays straight.
 */
export function swingDelay(step: number, stepLength: number, swing: number): number {
  return step % 2 === 1 ? stepLength * (swing / 100) * (2 / 3) : 0;
}

/** What a click does to a step of the sequencer: rest → hit → accent → rest. */
export function cycleStep(step: Step): Step {
  return step === 'rest' ? 'hit' : step === 'hit' ? 'accent' : 'rest';
}

/** The strongest stroke at `step`, all instruments together: an accent over a hit over a rest. */
export function strongestStep(pattern: DrumPattern, step: number): Step {
  const strokes = pattern.rows.map((row) => row.steps[step]);
  return strokes.includes('accent') ? 'accent' : strokes.includes('hit') ? 'hit' : 'rest';
}
