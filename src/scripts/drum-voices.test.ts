import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INSTRUMENTS } from '../lib/drums';
import {
  BONGO_DECAY,
  CLAVE_DECAY,
  CONGA_DECAY,
  DrumVoices,
  GUIRO_DECAY,
  LONGEST_DECAY,
  LOW_BONGO_DECAY,
  LOW_CONGA_DECAY,
  SHAKER_DECAY,
  TAMBOURINE_RING,
  TIMBALE_RING,
} from './drum-voices';
import { audio, sources, stubWebAudio } from './fake-web-audio';

beforeEach(stubWebAudio);
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('DrumVoices', () => {
  // The export of a loop renders enough bars for LONGEST_DECAY: a sound ringing longer would be
  // cut at the loop point.
  it.each(INSTRUMENTS.map(({ code }) => code))('rings a %s no longer than LONGEST_DECAY', (code) => {
    const context = new AudioContext();
    const voices = new DrumVoices(context);
    const destination = new GainNode(context);
    audio.created = [];

    voices.play(code, 0, 1, destination);

    expect(Math.max(...sources(audio.created).map((source) => source.stopAt))).toBeLessThanOrEqual(LONGEST_DECAY);
  });

  // Each percussion keeps the short length it was tuned to: they often repeat on consecutive
  // steps, and a longer tail would smear them into a hiss (the skins ring on by design).
  it.each([
    ['SH', SHAKER_DECAY],
    ['TB', TAMBOURINE_RING],
    ['CL', CLAVE_DECAY],
    ['HC', CONGA_DECAY],
    ['LC', LOW_CONGA_DECAY],
    ['HB', BONGO_DECAY],
    ['LB', LOW_BONGO_DECAY],
    ['TI', TIMBALE_RING],
    ['GU', GUIRO_DECAY],
  ] as const)('keeps a %s short, %s s at most', (code, decay) => {
    const context = new AudioContext();
    const voices = new DrumVoices(context);
    audio.created = [];

    voices.play(code, 1, 1, new GainNode(context));

    const playing = sources(audio.created);
    expect(playing.length).toBeGreaterThan(0);
    expect(Math.min(...playing.map((source) => source.startAt))).toBe(1);
    expect(Math.max(...playing.map((source) => source.stopAt))).toBeCloseTo(1 + decay);
  });

  it('tunes each low skin below its high one, and the bongos above the congas', () => {
    const pitch = (code: 'HC' | 'LC' | 'HB' | 'LB') => {
      const context = new AudioContext();
      audio.created = [];
      new DrumVoices(context).play(code, 0, 1, new GainNode(context));
      return Math.max(...sources(audio.created).flatMap((source) => (source.hz === undefined ? [] : [source.hz])));
    };
    expect(pitch('LC')).toBeLessThan(pitch('HC'));
    expect(pitch('LB')).toBeLessThan(pitch('HB'));
    expect(pitch('HB')).toBeGreaterThan(pitch('HC'));
  });
});
