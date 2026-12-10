import { describe, expect, it } from 'vitest';
import { hashString, labelColor, labelHue } from './label-color';

describe('hashString', () => {
  it.each([
    ['', 0x811c9dc5],
    ['a', 0xe40c292c],
    ['foobar', 0xbf9cf968],
  ])('matches the FNV-1a 32-bit reference value for "%s"', (input, expected) => {
    expect(hashString(input)).toBe(expected);
  });

  it('returns an unsigned 32-bit integer', () => {
    const hash = hashString('Autumn Leaves — Cannonball Adderley, Somethin’ Else (1958)');
    expect(Number.isInteger(hash)).toBe(true);
    expect(hash).toBeGreaterThanOrEqual(0);
    expect(hash).toBeLessThan(2 ** 32);
  });
});

describe('labelHue', () => {
  it('gives the same hue for the same title', () => {
    expect(labelHue('Autumn Leaves')).toBe(labelHue('Autumn Leaves'));
  });

  it('gives different hues for different titles', () => {
    expect(labelHue('Autumn Leaves')).not.toBe(labelHue('The Listening Room'));
  });

  it.each(['', 'a', 'The Listening Room', 'Waltz for Debby', 'Ça plane pour moi'])(
    'stays within 0–359 degrees for "%s"',
    (seed) => {
      const hue = labelHue(seed);
      expect(Number.isInteger(hue)).toBe(true);
      expect(hue).toBeGreaterThanOrEqual(0);
      expect(hue).toBeLessThan(360);
    },
  );
});

describe('labelColor', () => {
  it.each([
    ['The Listening Room', 'oklch(0.68 0.1 348)'],
    ['Autumn Leaves (exemple)', 'oklch(0.68 0.1 260)'],
  ])('gives "%s" the color %s', (seed, expected) => {
    expect(labelColor(seed)).toBe(expected);
  });
});
