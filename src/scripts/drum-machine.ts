/*
 * A small drum machine in the browser: plays a drum pattern in a loop, with the voices of
 * drum-voices.ts. Shared by the drum patterns of a track page and by the sequencer.
 *
 * Steps are scheduled slightly ahead on the audio clock, so timing holds when the main thread
 * is busy; the step callback lights the grid when the step actually sounds.
 */
import { DEFAULT_BPM, STEPS_PER_BEAT, swingDelay, type DrumPattern, type InstrumentCode, type Step } from '../lib/drums';
import { DrumVoices, LEVEL, masterChain } from './drum-voices';

/** How a pattern is played: its tempo, its swing in percent, and the steps the tempo counts as a beat. */
export interface Timing {
  bpm: number;
  /** How late the off-beat sixteenths sound, in percent (see `swingDelay`): 0 by default. */
  swing?: number;
  /** 4 by default, sixteenths; 3 on the triplet grid of a 12/8. */
  stepsPerBeat?: number;
}

/**
 * How far ahead steps are scheduled, in seconds. The lead absorbs a main thread stalled for some
 * 200 ms; an edit made while the loop plays is heard that much later at most.
 */
const LOOKAHEAD = 0.25;
/** How often the scheduler wakes up, in ms. */
const TICK = 25;

/** Called with the step that sounds, then with `undefined` once the machine stops. */
export type StepListener = (step: number | undefined) => void;

/** The audio context, where its voices go, and the voices. */
interface AudioGraph {
  context: AudioContext;
  output: AudioNode;
  voices: DrumVoices;
}

export class DrumMachine {
  #audio: AudioGraph | undefined;
  /** Where the voices of the current loop go: faded out on stop, so nothing rings on after it. */
  #bus: GainNode | undefined;

  #pattern: DrumPattern | undefined;
  #timing: Required<Timing> = { bpm: DEFAULT_BPM, swing: 0, stepsPerBeat: STEPS_PER_BEAT };
  #listener: StepListener | undefined;
  #timer: ReturnType<typeof setInterval> | undefined;
  /** Bumped at every start and stop, so the step callbacks of an earlier run are dropped. */
  #run = 0;
  #step = 0;
  #nextTime = 0;

  get playing(): boolean {
    return this.#timer !== undefined;
  }

  /**
   * Loops `pattern` from its first step, all its bars, as `timing` says. Must be called from a
   * user gesture the first time.
   */
  play(pattern: DrumPattern, timing: Timing, listener?: StepListener): void {
    this.stop();
    const { context, output } = this.#start();
    this.#pattern = pattern;
    this.#timing = withDefaults(timing);
    this.#listener = listener;
    this.#step = 0;
    this.#nextTime = context.currentTime + 0.05;
    this.#bus = new GainNode(context);
    this.#bus.connect(output);
    const run = ++this.#run;
    this.#timer = setInterval(() => this.#schedule(run), TICK);
    this.#schedule(run);
  }

  stop(): void {
    if (this.#timer === undefined) return;
    clearInterval(this.#timer);
    this.#timer = undefined;
    this.#run++;
    // Steps already scheduled ahead, and the tails of cymbals, fade out at once.
    const bus = this.#bus;
    this.#bus = undefined;
    if (bus && this.#audio) {
      bus.gain.setTargetAtTime(0, this.#audio.context.currentTime, 0.015);
      setTimeout(() => bus.disconnect(), 300);
    }
    this.#audio?.voices.reset();
    const listener = this.#listener;
    this.#listener = undefined;
    listener?.(undefined);
  }

  /** Changes what plays without restarting the loop: edits in the sequencer are heard at once. */
  update(pattern: DrumPattern, timing: Partial<Timing>): void {
    this.#pattern = pattern;
    // What `timing` leaves out stays as it plays: a new tempo keeps the swing and the grid.
    this.#timing = { ...this.#timing, ...definedOnly(timing) };
  }

  /** Plays one sound now, to audition it. */
  trigger(instrument: InstrumentCode, step: Exclude<Step, 'rest'> = 'hit'): void {
    const { context, output, voices } = this.#start();
    voices.play(instrument, context.currentTime, LEVEL[step], this.#bus ?? output);
  }

  /** The audio, built the first time. */
  #start(): AudioGraph {
    this.#audio ??= (() => {
      const context = new AudioContext();
      return { context, output: masterChain(context), voices: new DrumVoices(context) };
    })();
    // Browsers start an audio context suspended until a user gesture.
    void this.#audio.context.resume();
    return this.#audio;
  }

  #schedule(run: number): void {
    const audio = this.#audio;
    const pattern = this.#pattern;
    if (!audio || !pattern) return;
    const { context, voices } = audio;
    const bus = this.#bus ?? audio.output;

    const { bpm, swing, stepsPerBeat } = this.#timing;
    const stepLength = 60 / bpm / stepsPerBeat;
    // All the bars of the pattern loop: one of 16 steps in the sequencer, two of 12 in a slow shuffle…
    const length = Math.max(1, ...pattern.rows.map((row) => row.steps.length));
    // Back from a throttled background tab: start again from now rather than catch up in a burst.
    if (this.#nextTime < context.currentTime - stepLength) this.#nextTime = context.currentTime + 0.05;

    while (this.#nextTime < context.currentTime + LOOKAHEAD) {
      // A pattern swapped for a shorter one while playing goes on from its start.
      const step = this.#step % length;
      // The grid moves on straight; only the step's own sound is pushed back by the swing.
      const time = this.#nextTime + swingDelay(step, stepLength, swing);
      // A step already gone by, the scheduler having woken up late, is dropped: played now, it
      // would come out cut short, with a click. A step missed is heard less than a step mangled.
      if (time >= context.currentTime) {
        for (const row of pattern.rows) {
          const value = row.steps[step];
          if (value !== 'rest') voices.play(row.instrument, time, LEVEL[value], bus);
        }
      }
      setTimeout(
        () => {
          if (run === this.#run) this.#listener?.(step);
        },
        Math.max(0, (time - context.currentTime) * 1000),
      );
      this.#nextTime += stepLength;
      this.#step = (step + 1) % length;
    }
  }
}

function withDefaults({ bpm, swing = 0, stepsPerBeat = STEPS_PER_BEAT }: Timing): Required<Timing> {
  return { bpm, swing, stepsPerBeat };
}

/** The fields of `timing` that are set, so that spreading it never blanks one with `undefined`. */
function definedOnly(timing: Partial<Timing>): Partial<Timing> {
  return Object.fromEntries(Object.entries(timing).filter(([, value]) => value !== undefined));
}
