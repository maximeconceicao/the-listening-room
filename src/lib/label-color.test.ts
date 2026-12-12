import { describe, expect, it } from 'vitest';
import { hashString, labelColor, labelHue, labelLightness, stickerTilt } from './label-color';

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
    ['The Listening Room', 'oklch(0.8 0.14 348)'],
    ['Autumn Leaves (exemple)', 'oklch(0.8 0.14 260)'],
    ['Montagne', 'oklch(0.89 0.14 90)'],
  ])('gives "%s" the color %s', (seed, expected) => {
    expect(labelColor(seed)).toBe(expected);
  });
});

describe('labelLightness', () => {
  it('lifts yellow the most, so it reads as lemon rather than mustard', () => {
    expect(labelLightness(95)).toBe(0.89);
  });

  it('fades the lift out toward orange and green', () => {
    expect(labelLightness(60)).toBeGreaterThan(0.8);
    expect(labelLightness(60)).toBeLessThan(0.89);
  });

  it.each([0, 20, 40, 150, 260, 348])('keeps the even lightness at hue %i', (hue) => {
    expect(labelLightness(hue)).toBe(0.8);
  });
});

describe('stickerTilt', () => {
  it('gives the same tilt for the same title', () => {
    expect(stickerTilt('Montagne')).toBe(stickerTilt('Montagne'));
  });

  it.each(['', 'a', 'The Listening Room', 'Waltz for Debby', 'Montagne', 'Ça plane pour moi'])(
    'stays within -3 to 3 whole degrees for "%s"',
    (seed) => {
      const tilt = stickerTilt(seed);
      expect(Number.isInteger(tilt)).toBe(true);
      expect(tilt).toBeGreaterThanOrEqual(-3);
      expect(tilt).toBeLessThanOrEqual(3);
    },
  );

  it('does not tilt every title the same way', () => {
    const titles = ['Montagne', 'Autumn Leaves', 'Waltz for Debby', 'So What', 'Blue in Green', 'Naima'];
    expect(new Set(titles.map(stickerTilt)).size).toBeGreaterThan(1);
  });
});
