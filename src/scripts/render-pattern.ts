/*
 * Renders one bar of a drum pattern to audio, for the sequencer to export it as a WAV file. The
 * bar loops seamlessly: played again and again, it sounds as the pattern looping in the page.
 *
 * Its first steps carry the tails of the sounds that ring past the end of the bar (a crash on the
 * last step rings on for more than a second), and the compressor has the state those tails leave
 * it in. So several bars are rendered in a row, offline, and only the last is kept: it has heard
 * all the bars before it, as a bar of the loop in the page has.
 */
import { STEP_COUNT, STEPS_PER_BEAT, type DrumPattern } from '../lib/drums';
import { DrumVoices, LEVEL, LONGEST_DECAY, masterChain } from './drum-voices';

/** The sample rate of the file: the CD's, which every player opens. */
export const SAMPLE_RATE = 44100;

/**
 * How late the compressor of the master chain lets the sound out, in seconds: it looks 6 ms ahead
 * (265 samples measured in Chrome). The bar kept starts that much later, so that its first step
 * sounds on its first sample and the loop sits on the grid of a DAW.
 */
const COMPRESSOR_LATENCY = 0.006;

/** One bar of `pattern` at `bpm`, as mono samples between -1 and 1, ready to loop. */
export async function renderLoop(pattern: DrumPattern, bpm: number, sampleRate = SAMPLE_RATE): Promise<Float32Array> {
  const stepLength = 60 / bpm / STEPS_PER_BEAT;
  // A bar is a whole number of samples, so that the one kept starts on a sample.
  const barSamples = Math.round(STEP_COUNT * stepLength * sampleRate);
  const barLength = barSamples / sampleRate;
  const bars = barsToRender(barLength);
  const latency = Math.round(COMPRESSOR_LATENCY * sampleRate);

  const context = new OfflineAudioContext({ numberOfChannels: 1, length: bars * barSamples + latency, sampleRate });
  const output = masterChain(context);
  const voices = new DrumVoices(context);
  for (let bar = 0; bar < bars; bar++) {
    for (let step = 0; step < STEP_COUNT; step++) {
      const time = bar * barLength + step * stepLength;
      for (const row of pattern.rows) {
        const value = row.steps[step];
        if (value !== 'rest') voices.play(row.instrument, time, LEVEL[value], output);
      }
    }
  }

  const rendered = await context.startRendering();
  const start = (bars - 1) * barSamples + latency;
  return rendered.getChannelData(0).slice(start, start + barSamples);
}

/** How many bars to render for the last to hear every tail ringing into it: a bar more than they last. */
export function barsToRender(barLength: number): number {
  return Math.ceil(LONGEST_DECAY / barLength) + 1;
}
