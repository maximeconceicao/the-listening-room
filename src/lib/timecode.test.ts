import { describe, expect, it } from 'vitest';
import { toSeconds } from './timecode';

describe('toSeconds', () => {
  it.each([
    ['0:00', 0],
    ['0:12', 12],
    ['1:05', 65],
    ['12:30', 750],
    ['1:02:03', 3723],
  ])('converts %s to %i seconds', (input, expected) => {
    expect(toSeconds(input)).toBe(expected);
  });

  it.each(['', '65', '1:5', '1:60', 'a:bc', '1:02:3', '1:2:03'])('rejects "%s"', (input) => {
    expect(() => toSeconds(input)).toThrow(/Invalid timecode/);
  });
});
