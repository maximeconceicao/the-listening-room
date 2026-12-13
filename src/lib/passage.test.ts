import { describe, expect, it } from 'vitest';
import { formatSpeed, isJump, isOutside, nextSpeed, progress, resumeFrom, tickAction } from './passage';

const bounded = { start: 90, end: 112 };
const open = { start: 190 };

describe('tickAction', () => {
  it.each([
    [90, 'continue'],
    [100, 'continue'],
    [89.5, 'continue'],
  ] as const)('at %d in a bounded passage: %s', (time, expected) => {
    expect(tickAction(time, bounded, false, false)).toBe(expected);
  });

  it('stops at the end without loop', () => {
    expect(tickAction(112, bounded, false, false)).toBe('stop');
    expect(tickAction(112.4, bounded, false, false)).toBe('stop');
  });

  it('loops at the end with loop', () => {
    expect(tickAction(112.4, bounded, true, false)).toBe('loop');
  });

  it('stops or loops far past the end when the video got there by playing (late check)', () => {
    expect(tickAction(130, bounded, false, false)).toBe('stop');
    expect(tickAction(130, bounded, true, false)).toBe('loop');
  });

  it('lets go when the video jumped out of the passage', () => {
    expect(tickAction(88.5, bounded, false, true)).toBe('leave');
    expect(tickAction(113.5, bounded, true, true)).toBe('leave');
    expect(tickAction(150, open, false, true)).toBe('leave');
  });

  it('keeps the passage when the video jumped within it', () => {
    expect(tickAction(95, bounded, false, true)).toBe('continue');
  });

  it('waits on a position before the passage that did not jump (a seek still landing)', () => {
    expect(tickAction(0, bounded, false, false)).toBe('continue');
  });

  it('never stops a passage without an end', () => {
    expect(tickAction(3000, open, false, false)).toBe('continue');
    expect(tickAction(3000, open, true, false)).toBe('continue');
  });
});

describe('isOutside', () => {
  it.each([
    [89.5, false],
    [88.5, true],
    [112.5, false],
    [113.5, true],
  ])('at %d: %s', (time, expected) => {
    expect(isOutside(time, bounded)).toBe(expected);
  });

  it('has no upper bound without an end', () => {
    expect(isOutside(5000, open)).toBe(false);
    expect(isOutside(150, open)).toBe(true);
  });
});

describe('isJump', () => {
  it('is not a jump when the video played on', () => {
    expect(isJump(100, 100.1, 0.1, 1)).toBe(false);
    expect(isJump(100, 100, 0.1, 1)).toBe(false);
  });

  it('is not a jump after a late check, however far the video played', () => {
    expect(isJump(100, 160, 60, 1)).toBe(false);
    expect(isJump(100, 130, 60, 0.5)).toBe(false);
  });

  it('is a jump backwards', () => {
    expect(isJump(100, 20, 0.1, 1)).toBe(true);
  });

  it('is a jump further ahead than playing allows', () => {
    expect(isJump(100, 150, 0.1, 1)).toBe(true);
    expect(isJump(100, 103, 2, 0.5)).toBe(true);
  });
});

describe('resumeFrom', () => {
  it('resumes in place inside the passage', () => {
    expect(resumeFrom(100, bounded)).toBeUndefined();
    expect(resumeFrom(250, open)).toBeUndefined();
  });

  it('starts over once the passage has run to its end', () => {
    expect(resumeFrom(111.9, bounded)).toBe(90);
    expect(resumeFrom(112.3, bounded)).toBe(90);
  });

  it('starts over when the video sits before the passage', () => {
    expect(resumeFrom(80, bounded)).toBe(90);
    expect(resumeFrom(80, open)).toBe(190);
  });
});

describe('progress', () => {
  it.each([
    [90, 0],
    [101, 0.5],
    [112, 1],
    [80, 0],
    [130, 1],
  ])('at %d: %d', (time, expected) => {
    expect(progress(time, bounded)).toBe(expected);
  });

  it('is undefined without an end', () => {
    expect(progress(200, open)).toBeUndefined();
  });
});

describe('nextSpeed', () => {
  it.each([
    [1, 0.75],
    [0.75, 0.5],
    [0.5, 1],
    [1.5, 1],
  ])('after %d: %d', (rate, expected) => {
    expect(nextSpeed(rate)).toBe(expected);
  });
});

describe('formatSpeed', () => {
  it.each([
    [1, '1×'],
    [0.75, '0,75×'],
    [0.5, '0,5×'],
  ])('formats %d as %s', (rate, expected) => {
    expect(formatSpeed(rate)).toBe(expected);
  });
});
