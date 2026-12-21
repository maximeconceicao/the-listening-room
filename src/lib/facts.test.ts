import { describe, expect, it } from 'vitest';
import { DEFAULT_TUNING, rhythmFacts, tabSetup, trackFacts } from './facts';

describe('rhythmFacts', () => {
  it('gives tempo and time signature, then the swing', () => {
    expect(rhythmFacts({ bpm: 85, timeSignature: '4/4', swing: 45 })).toEqual([
      { label: 'Tempo', value: '85 BPM' },
      { label: 'Mesure', value: '4/4' },
      { label: 'Swing', value: '45 %' },
    ]);
  });

  it('leaves the swing out of a straight rhythm', () => {
    expect(rhythmFacts({ bpm: 120, timeSignature: '4/4', swing: 0 }).map((fact) => fact.label)).toEqual(['Tempo', 'Mesure']);
  });
});

describe('trackFacts', () => {
  it('lists every fact in display order, formatted', () => {
    expect(
      trackFacts({
        key: 'Sol mineur',
        bpm: 120,
        timeSignature: '4/4',
        scales: ['Mineur harmonique', 'Dorien'],
        capo: 2,
      }),
    ).toEqual([
      { label: 'Tonalité', value: 'Sol mineur' },
      { label: 'Tempo', value: '120 BPM' },
      { label: 'Mesure', value: '4/4' },
      { label: 'Gammes', value: 'Mineur harmonique, Dorien' },
      { label: 'Capo', value: 'Case 2' },
    ]);
  });

  it('omits missing facts', () => {
    expect(trackFacts({ key: 'Fa majeur', scales: [] })).toEqual([{ label: 'Tonalité', value: 'Fa majeur' }]);
  });

  it('uses the singular label for a single scale', () => {
    expect(trackFacts({ scales: ['Dorien'] })).toEqual([{ label: 'Gamme', value: 'Dorien' }]);
  });

  it.each([
    ['nothing', {}],
    ['an empty key and no scale', { key: '', scales: [] }],
  ])('is empty when the track declares %s', (_case, setup) => {
    expect(trackFacts(setup)).toEqual([]);
  });

  it('shows a capo on its own', () => {
    expect(trackFacts({ capo: 3 })).toEqual([{ label: 'Capo', value: 'Case 3' }]);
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
