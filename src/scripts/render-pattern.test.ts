import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyPattern, STEP_COUNT, type DrumPattern, type InstrumentCode, type Step } from '../lib/drums';
import { LONGEST_DECAY } from './drum-voices';
import { audio, sources, stubWebAudio } from './fake-web-audio';
import { barsToRender, renderLoop } from './render-pattern';

beforeEach(stubWebAudio);
afterEach(() => {
  vi.unstubAllGlobals();
});

/** A small sample rate keeps the rendered arrays small; a bar at 120 BPM is 2 s, 2000 samples. */
const RATE = 1000;

function patternWith(instrument: InstrumentCode, steps: Step[]): DrumPattern {
  const pattern = emptyPattern();
  pattern.rows.find((row) => row.instrument === instrument)!.steps = steps;
  return pattern;
}

/** When the sounds start, each once. */
const starts = () => [...new Set(sources(audio.created).map((source) => source.startAt))].sort((a, b) => a - b);

describe('renderLoop', () => {
  it('keeps the last bar rendered, one bar long', async () => {
    const samples = await renderLoop(patternWith('BD', Array(STEP_COUNT).fill('hit')), 120, RATE);

    // Two bars rendered at 120 BPM, and the 6 ms the compressor holds the sound back: the fake
    // renders the index of each sample.
    expect(samples).toHaveLength(2000);
    expect(samples[0]).toBe(2006);
    expect(samples.at(-1)).toBe(4005);
  });

  it('plays every step of every bar rendered, on time', async () => {
    await renderLoop(patternWith('BD', Array(STEP_COUNT).fill('hit')), 120, RATE);

    const times = starts();
    expect(times).toHaveLength(2 * STEP_COUNT);
    times.forEach((time, index) => expect(time).toBeCloseTo(index * 0.125));
  });

  it('renders enough bars before the last for the longest sound to ring into it', async () => {
    const steps: Step[] = Array(STEP_COUNT).fill('rest');
    steps[0] = 'accent';
    // At 320 BPM a bar lasts 0.75 s: a crash rings through two bars after its own.
    await renderLoop(patternWith('CR', steps), 320, RATE);

    expect(starts()).toEqual([0, 0.75, 1.5]);
  });
});

describe('barsToRender', () => {
  it('adds a bar to those the longest sound lasts', () => {
    expect(barsToRender(2)).toBe(2);
    expect(barsToRender(LONGEST_DECAY)).toBe(2);
    expect(barsToRender(0.75)).toBe(3);
    expect(barsToRender(0.5)).toBe(4);
  });
});
