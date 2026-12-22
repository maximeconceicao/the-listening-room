import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INSTRUMENTS } from '../lib/drums';
import { CLAVE_DECAY, DrumVoices, LONGEST_DECAY, SHAKER_DECAY, TAMBOURINE_RING } from './drum-voices';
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

  // Percussions often play every sixteenth: each sound must end before the next one, even at a
  // fast tempo, or they smear into a hiss.
  it.each([
    ['SH', SHAKER_DECAY],
    ['TB', TAMBOURINE_RING],
    ['CL', CLAVE_DECAY],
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
});
