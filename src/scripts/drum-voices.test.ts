import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INSTRUMENTS } from '../lib/drums';
import { DrumVoices, LONGEST_DECAY } from './drum-voices';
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
});
