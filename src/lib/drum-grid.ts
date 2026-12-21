/**
 * The grid a drum pattern is written on: how many steps make a beat, the beat the tempo counts,
 * and how the steps of one bar group into beats, the groups the sheet draws. It comes from the
 * time signature, the steps per beat, and for an odd meter its grouping:
 *
 *   4/4, 4 steps a beat           → 16 steps a bar: 4 + 4 + 4 + 4
 *   12/8, 3 steps a beat          → 12 steps a bar, the triplet grid of a shuffle: 3 + 3 + 3 + 3
 *   3/4, 4 steps a beat           → 12 steps a bar: 4 + 4 + 4
 *   7/8, 4 steps a beat, 2+2+3    → 14 steps a bar: 4 + 4 + 6
 *
 * In a compound meter (6/8, 9/8, 12/8) the beat is the dotted quarter, three eighths; otherwise
 * it is the quarter, and an eighth is half a beat. The tempo always counts `stepsPerBeat` steps,
 * whatever the groups the sheet draws: in a 7/8 grouped 2+2+3 it counts quarters (4 steps) over
 * groups of 4, 4 and 6; in 2/2 it counts quarters over half-note groups of 8.
 */
import { STEPS_PER_BEAT } from './drums';

export interface DrumGrid {
  /** How many steps the tempo counts as one beat. */
  stepsPerBeat: number;
  /** The steps of each beat of one bar, in order: they add up to the bar. */
  groups: number[];
}

/** The grid of a track's patterns and of the sequencer: one bar of 4/4 in sixteenths. */
export const DEFAULT_GRID: DrumGrid = { stepsPerBeat: STEPS_PER_BEAT, groups: [4, 4, 4, 4] };

/** How many steps make one bar of the grid. */
export function barLength(grid: DrumGrid): number {
  return grid.groups.reduce((total, steps) => total + steps, 0);
}

/** Whether a pattern of `steps` steps is the one bar of 4/4 the sequencer edits. */
export function isSequencerGrid(grid: DrumGrid, steps: number): boolean {
  return (
    grid.stepsPerBeat === DEFAULT_GRID.stepsPerBeat &&
    grid.groups.join('+') === DEFAULT_GRID.groups.join('+') &&
    steps === barLength(DEFAULT_GRID)
  );
}

/**
 * Where each step of a bar falls, as a reader counts it: the beat, then the step inside it when it
 * is not the first: `1`, `1.2`, `1.3`… For the spoken summary of a drum sheet.
 */
export function stepPositions(grid: DrumGrid): string[] {
  return grid.groups.flatMap((size, beat) =>
    Array.from({ length: size }, (_, offset) => (offset === 0 ? `${beat + 1}` : `${beat + 1}.${offset + 1}`)),
  );
}

const SIGNATURE = /^(\d+)\/(\d+)$/;
const GROUPING = /^\d+(?:\+\d+)+$/;

/**
 * The grid of `timeSignature` at `stepsPerBeat`, its beats grouped by `grouping` when given
 * (`2+2+3`, counted in the signature's note: eighths in 7/8). Throws an error naming what does
 * not fit, for the content schema to report.
 */
export function drumGrid(timeSignature: string, stepsPerBeat: number = STEPS_PER_BEAT, grouping?: string): DrumGrid {
  const match = SIGNATURE.exec(timeSignature);
  if (!match) throw new Error(`"${timeSignature}" is not a time signature such as "4/4"`);
  const count = Number(match[1]);
  const unit = Number(match[2]);
  if (count === 0 || ![1, 2, 4, 8, 16].includes(unit)) throw new Error(`"${timeSignature}" is not a time signature such as "4/4"`);

  const compound = unit === 8 && count > 3 && count % 3 === 0;
  // Steps in one note of the signature: an eighth in 12/8 is a third of the dotted-quarter beat.
  const stepsPerNote = compound ? stepsPerBeat / 3 : (stepsPerBeat * 4) / unit;
  if (!Number.isInteger(stepsPerNote) || stepsPerNote < 1) {
    throw new Error(
      compound
        ? `in ${timeSignature} the beat is three eighths: its steps per beat must be a multiple of 3, not ${stepsPerBeat}`
        : `${stepsPerBeat} steps a beat do not divide the notes of ${timeSignature} into whole steps`,
    );
  }

  return { stepsPerBeat, groups: noteGroups(count, unit, compound, grouping).map((notes) => notes * stepsPerNote) };
}

export interface GridIssue {
  field: 'timeSignature' | 'swing';
  message: string;
}

/**
 * What does not fit in a rhythm's meter, for the content schema to report: a grid that does not
 * fall into whole steps, or swing on beats of an odd number of steps, which have no off-beat
 * sixteenth to push back.
 */
export function gridIssues(meter: { timeSignature: string; stepsPerBeat: number; grouping?: string; swing: number }): GridIssue[] {
  const issues: GridIssue[] = [];
  let grid: DrumGrid | undefined;
  try {
    grid = drumGrid(meter.timeSignature, meter.stepsPerBeat, meter.grouping);
  } catch (error) {
    issues.push({ field: 'timeSignature', message: error instanceof Error ? error.message : String(error) });
  }
  if (meter.swing > 0 && meter.stepsPerBeat % 2 !== 0) {
    issues.push({ field: 'swing', message: 'swing needs an even number of steps per beat' });
  } else if (meter.swing > 0 && grid && barLength(grid) % 2 !== 0) {
    // Swing delays the odd steps: in a bar of an odd length, the next bar would swing its downbeats.
    issues.push({ field: 'swing', message: 'swing needs an even number of steps per bar' });
  }
  return issues;
}

/** The notes of the signature in each beat of a bar. */
function noteGroups(count: number, unit: number, compound: boolean, grouping: string | undefined): number[] {
  if (grouping !== undefined) {
    if (!GROUPING.test(grouping)) throw new Error(`grouping "${grouping}" should read like "2+2+3"`);
    const groups = grouping.split('+').map(Number);
    const total = groups.reduce((sum, notes) => sum + notes, 0);
    if (groups.includes(0) || total !== count) {
      throw new Error(`grouping "${grouping}" counts ${total} notes, the bar has ${count}`);
    }
    return groups;
  }

  // A beat holds three eighths in a compound meter, a quarter's worth of notes otherwise; an odd
  // meter (7/8) ends on a shorter beat unless a grouping says otherwise.
  const notesPerBeat = compound ? 3 : Math.max(1, unit / 4);
  const groups: number[] = [];
  for (let notes = count; notes > 0; notes -= notesPerBeat) groups.push(Math.min(notesPerBeat, notes));
  return groups;
}
