import { describe, expect, it } from 'vitest';
import { barLength, DEFAULT_GRID, drumGrid, gridIssues, isSequencerGrid, stepPositions } from './drum-grid';

describe('gridIssues', () => {
  it('finds nothing in a meter that fits', () => {
    expect(gridIssues({ timeSignature: '12/8', stepsPerBeat: 3, swing: 0 })).toEqual([]);
    expect(gridIssues({ timeSignature: '4/4', stepsPerBeat: 4, swing: 45 })).toEqual([]);
  });

  it('reports a grid that does not fall into whole steps, on the time signature', () => {
    expect(gridIssues({ timeSignature: '12/8', stepsPerBeat: 4, swing: 0 })).toEqual([
      { field: 'timeSignature', message: expect.stringMatching(/multiple of 3/) },
    ]);
  });

  it('reports swing on beats of an odd number of steps', () => {
    expect(gridIssues({ timeSignature: '12/8', stepsPerBeat: 3, swing: 20 })).toEqual([
      { field: 'swing', message: 'swing needs an even number of steps per beat' },
    ]);
  });

  it('reports swing on a bar of an odd number of steps, whose next bar would swing its downbeats', () => {
    expect(gridIssues({ timeSignature: '7/8', stepsPerBeat: 2, swing: 20 })).toEqual([
      { field: 'swing', message: 'swing needs an even number of steps per bar' },
    ]);
  });
});

describe('stepPositions', () => {
  it('counts each step by its beat, then its place in the beat', () => {
    expect(stepPositions(drumGrid('3/4'))).toEqual(['1', '1.2', '1.3', '1.4', '2', '2.2', '2.3', '2.4', '3', '3.2', '3.3', '3.4']);
    expect(stepPositions(drumGrid('7/8', 4, '2+2+3')).slice(8)).toEqual(['3', '3.2', '3.3', '3.4', '3.5', '3.6']);
  });
});

describe('drumGrid', () => {
  it('gives four beats of four sixteenths in 4/4', () => {
    expect(drumGrid('4/4')).toEqual({ stepsPerBeat: 4, groups: [4, 4, 4, 4] });
    expect(drumGrid('4/4')).toEqual(DEFAULT_GRID);
  });

  it('counts the beats of a simple meter in quarters', () => {
    expect(drumGrid('3/4').groups).toEqual([4, 4, 4]);
    expect(drumGrid('2/4').groups).toEqual([4, 4]);
  });

  it('gives the triplet grid of a compound meter, three eighths a beat', () => {
    expect(drumGrid('12/8', 3)).toEqual({ stepsPerBeat: 3, groups: [3, 3, 3, 3] });
    expect(drumGrid('6/8', 3).groups).toEqual([3, 3]);
    expect(drumGrid('12/8', 6).groups).toEqual([6, 6, 6, 6]);
  });

  it('ends an odd meter on a shorter beat, unless grouped', () => {
    expect(drumGrid('7/8').groups).toEqual([4, 4, 4, 2]);
    expect(drumGrid('7/8', 4, '2+2+3').groups).toEqual([4, 4, 6]);
  });

  it('refuses a compound meter whose beat does not split in three', () => {
    expect(() => drumGrid('12/8', 4)).toThrow(/multiple of 3, not 4/);
  });

  it('refuses steps that do not divide the notes of the meter', () => {
    expect(() => drumGrid('7/8', 1)).toThrow(/do not divide the notes of 7\/8/);
  });

  it('refuses a grouping that does not fill the bar', () => {
    expect(() => drumGrid('7/8', 4, '2+2+2')).toThrow(/counts 6 notes, the bar has 7/);
    expect(() => drumGrid('7/8', 4, '7')).toThrow(/should read like "2\+2\+3"/);
  });

  it('refuses something else than a time signature', () => {
    expect(() => drumGrid('4-4')).toThrow(/not a time signature/);
    expect(() => drumGrid('4/3')).toThrow(/not a time signature/);
  });
});

describe('barLength', () => {
  it('adds up the steps of the beats', () => {
    expect(barLength(drumGrid('7/8', 4, '2+2+3'))).toBe(14);
    expect(barLength(drumGrid('12/8', 3))).toBe(12);
  });
});

describe('isSequencerGrid', () => {
  it('accepts one bar of 4/4 in sixteenths only', () => {
    expect(isSequencerGrid(DEFAULT_GRID, 16)).toBe(true);
    expect(isSequencerGrid(DEFAULT_GRID, 32)).toBe(false);
    expect(isSequencerGrid(drumGrid('3/4'), 12)).toBe(false);
    expect(isSequencerGrid(drumGrid('12/8', 3), 12)).toBe(false);
    // Sixteen steps too, but two half-note beats: not the sequencer's four quarters.
    expect(isSequencerGrid(drumGrid('2/2'), 16)).toBe(false);
  });
});
