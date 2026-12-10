import { describe, expect, it } from 'vitest';
import { DEFAULT_TUNING, tabSetup, trackFacts } from './facts';

describe('trackFacts', () => {
  it('lists every fact in display order, formatted', () => {
    expect(
      trackFacts({ key: 'Sol mineur', bpm: 120, timeSignature: '4/4', tuning: DEFAULT_TUNING, capo: 2 }),
    ).toEqual([
      { label: 'Tonalité', value: 'Sol mineur' },
      { label: 'Tempo', value: '120 BPM' },
      { label: 'Mesure', value: '4/4' },
      { label: 'Accordage', value: 'Standard' },
      { label: 'Capo', value: 'Case 2' },
    ]);
  });

  it('omits missing facts', () => {
    expect(trackFacts({ key: 'Fa majeur', tuning: DEFAULT_TUNING })).toEqual([
      { label: 'Tonalité', value: 'Fa majeur' },
      { label: 'Accordage', value: 'Standard' },
    ]);
  });

  it.each([
    ['nothing else', { tuning: DEFAULT_TUNING }],
    ['an empty key', { key: '', tuning: DEFAULT_TUNING }],
  ])('is empty when the track only has the default tuning and %s', (_case, setup) => {
    expect(trackFacts(setup)).toEqual([]);
  });

  it.each([
    [{ bpm: 90 }, { label: 'Tempo', value: '90 BPM' }],
    [{ timeSignature: '3/4' }, { label: 'Mesure', value: '3/4' }],
  ])('shows %o next to the default tuning', (fact, expected) => {
    expect(trackFacts({ ...fact, tuning: DEFAULT_TUNING })).toEqual([
      expected,
      { label: 'Accordage', value: 'Standard' },
    ]);
  });

  it('shows a non-standard tuning on its own', () => {
    expect(trackFacts({ tuning: 'Drop D' })).toEqual([{ label: 'Accordage', value: 'Drop D' }]);
  });

  it('shows a capo on its own', () => {
    expect(trackFacts({ tuning: DEFAULT_TUNING, capo: 3 })).toEqual([
      { label: 'Accordage', value: 'Standard' },
      { label: 'Capo', value: 'Case 3' },
    ]);
  });
});

describe('tabSetup', () => {
  it('is undefined with the default tuning and no capo', () => {
    expect(tabSetup({ tuning: DEFAULT_TUNING })).toBeUndefined();
  });

  it.each([
    [{ tuning: 'Drop D' }, 'Accordage : Drop D'],
    [{ tuning: DEFAULT_TUNING, capo: 2 }, 'Accordage : Standard · Capo : case 2'],
    [{ tuning: 'Open G', capo: 5 }, 'Accordage : Open G · Capo : case 5'],
  ])('recalls %o as "%s"', (setup, expected) => {
    expect(tabSetup(setup)).toBe(expected);
  });
});
