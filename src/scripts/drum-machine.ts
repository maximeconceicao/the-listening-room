/*
 * A small drum machine in the browser: plays a drum pattern in a loop, every voice synthesized
 * with the Web Audio API (no samples to load). Shared by the drum patterns of a track page and
 * by the sequencer.
 *
 * Steps are scheduled slightly ahead on the audio clock, so timing holds when the main thread
 * is busy; the step callback lights the grid when the step actually sounds.
 *
 * Every sound builds its own small graph of nodes, disconnected as soon as it has rung out: left
 * connected, the nodes of a loop playing for long pile up and the browser ends up stuttering.
 */
import { DEFAULT_BPM, STEP_COUNT, STEPS_PER_BEAT, type DrumPattern, type InstrumentCode, type Step } from '../lib/drums';

/**
 * How far ahead steps are scheduled, in seconds. The lead absorbs a main thread stalled for some
 * 200 ms; an edit made while the loop plays is heard that much later at most.
 */
const LOOKAHEAD = 0.25;
/** How often the scheduler wakes up, in ms. */
const TICK = 25;

const LEVEL: Record<Exclude<Step, 'rest'>, number> = { hit: 0.55, accent: 1 };

/** The six detuned square waves of an analog cymbal, in Hz. */
const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];

/** Called with the step that sounds, then with `undefined` once the machine stops. */
export type StepListener = (step: number | undefined) => void;

/** The nodes of one sound, and the source that stops last: when it ends, the sound has rung out. */
interface Hit {
  nodes: AudioNode[];
  last: AudioScheduledSourceNode | undefined;
  end: number;
}

export class DrumMachine {
  #context: AudioContext | undefined;
  #output: AudioNode | undefined;
  #noise: AudioBuffer | undefined;
  /** Where the voices of the current loop go: faded out on stop, so nothing rings on after it. */
  #bus: GainNode | undefined;
  /** Gates of the open hi-hats, with their start time: a later hi-hat cuts them, as on a real kit. */
  #openHats: { gate: GainNode; start: number }[] = [];
  /** The sound `#voice` is building: every node created meanwhile joins it. */
  #hit: Hit | undefined;

  #pattern: DrumPattern | undefined;
  #bpm = DEFAULT_BPM;
  #listener: StepListener | undefined;
  #timer: ReturnType<typeof setInterval> | undefined;
  /** Bumped at every start and stop, so the step callbacks of an earlier run are dropped. */
  #run = 0;
  #step = 0;
  #nextTime = 0;

  get playing(): boolean {
    return this.#timer !== undefined;
  }

  /** Loops `pattern` from its first step. Must be called from a user gesture the first time. */
  play(pattern: DrumPattern, bpm: number, listener?: StepListener): void {
    this.stop();
    const context = this.#audio();
    this.#pattern = pattern;
    this.#bpm = bpm;
    this.#listener = listener;
    this.#step = 0;
    this.#nextTime = context.currentTime + 0.05;
    this.#bus = new GainNode(context);
    this.#bus.connect(this.#output!);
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
    if (bus && this.#context) {
      bus.gain.setTargetAtTime(0, this.#context.currentTime, 0.015);
      setTimeout(() => bus.disconnect(), 300);
    }
    this.#openHats = [];
    const listener = this.#listener;
    this.#listener = undefined;
    listener?.(undefined);
  }

  /** Changes what plays without restarting the loop: edits in the sequencer are heard at once. */
  update(pattern: DrumPattern, bpm: number): void {
    this.#pattern = pattern;
    this.#bpm = bpm;
  }

  /** Plays one sound now, to audition it. */
  trigger(instrument: InstrumentCode, step: Exclude<Step, 'rest'> = 'hit'): void {
    const context = this.#audio();
    this.#voice(instrument, context.currentTime, LEVEL[step]);
  }

  #audio(): AudioContext {
    if (!this.#context) {
      const context = new AudioContext();
      const compressor = new DynamicsCompressorNode(context, { threshold: -10, ratio: 4 });
      const master = new GainNode(context, { gain: 0.8 });
      master.connect(compressor).connect(context.destination);

      const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const samples = noise.getChannelData(0);
      for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;

      this.#context = context;
      this.#output = master;
      this.#noise = noise;
    }
    // Browsers start an audio context suspended until a user gesture.
    void this.#context.resume();
    return this.#context;
  }

  #schedule(run: number): void {
    const context = this.#context;
    const pattern = this.#pattern;
    if (!context || !pattern) return;

    const stepLength = 60 / this.#bpm / STEPS_PER_BEAT;
    // Back from a throttled background tab: start again from now rather than catch up in a burst.
    if (this.#nextTime < context.currentTime - stepLength) this.#nextTime = context.currentTime + 0.05;

    while (this.#nextTime < context.currentTime + LOOKAHEAD) {
      const step = this.#step;
      const time = this.#nextTime;
      // A step already gone by, the scheduler having woken up late, is dropped: played now, it
      // would come out cut short, with a click. A step missed is heard less than a step mangled.
      if (time >= context.currentTime) {
        for (const row of pattern.rows) {
          const value = row.steps[step];
          if (value !== 'rest') this.#voice(row.instrument, time, LEVEL[value]);
        }
      }
      setTimeout(
        () => {
          if (run === this.#run) this.#listener?.(step);
        },
        Math.max(0, (time - context.currentTime) * 1000),
      );
      this.#nextTime += stepLength;
      this.#step = (step + 1) % STEP_COUNT;
    }
  }

  /** Plays one sound at `time`, then disconnects all its nodes once its last source has ended. */
  #voice(instrument: InstrumentCode, time: number, level: number): void {
    const hit: Hit = { nodes: [], last: undefined, end: -Infinity };
    this.#hit = hit;
    try {
      this.#sound(instrument, time, level);
    } finally {
      this.#hit = undefined;
    }
    if (hit.last) {
      hit.last.onended = () => {
        for (const node of hit.nodes) node.disconnect();
      };
    }
  }

  #sound(instrument: InstrumentCode, time: number, level: number): void {
    switch (instrument) {
      case 'BD':
        return this.#drum(time, level, 150, 45, 0.11, 0.5);
      case 'SD':
        this.#tone('triangle', 185, time, 0.12, this.#envelope(time, level * 0.5, 0.12));
        this.#noiseBurst(time, 0.22, this.#filter('highpass', 1400, this.#envelope(time, level * 0.6, 0.22)));
        return;
      case 'RS': {
        const out = this.#filter('highpass', 400, this.#envelope(time, level * 0.5, 0.045));
        this.#tone('triangle', 1700, time, 0.05, out);
        this.#tone('square', 455, time, 0.05, out);
        return;
      }
      case 'CP':
        return this.#clap(time, level);
      case 'CH':
        this.#chokeOpenHats(time);
        this.#metal(time, level * 0.35, 0.05, 7500);
        return;
      case 'OH': {
        this.#chokeOpenHats(time);
        const gate = this.#node(new GainNode(this.#context!, { gain: 1 }));
        gate.connect(this.#destination());
        this.#openHats.push({ gate, start: time });
        this.#metal(time, level * 0.35, 0.45, 7500, gate);
        return;
      }
      case 'LT':
        return this.#drum(time, level * 0.8, 105, 70, 0.3, 0.45);
      case 'MT':
        return this.#drum(time, level * 0.8, 155, 105, 0.25, 0.4);
      case 'HT':
        return this.#drum(time, level * 0.8, 215, 150, 0.2, 0.35);
      case 'CR':
        this.#noiseBurst(time, 1.4, this.#filter('highpass', 5000, this.#envelope(time, level * 0.35, 1.4)));
        this.#metal(time, level * 0.15, 1.2, 4000);
        return;
      case 'RD':
        return this.#metal(time, level * 0.22, 0.9, 3200, this.#destination(), 6000);
      case 'CB': {
        const out = this.#filter('bandpass', 800, this.#envelope(time, level * 0.35, 0.3), 3);
        this.#tone('square', 540, time, 0.3, out);
        this.#tone('square', 800, time, 0.3, out);
        return;
      }
      default: {
        const unknown: never = instrument;
        throw new Error(`No voice for ${String(unknown)}`);
      }
    }
  }

  /** A pitched membrane: a sine wave falling from `from` to `to` Hz in `sweep` seconds. */
  #drum(time: number, level: number, from: number, to: number, sweep: number, decay: number): void {
    const oscillator = this.#tone('sine', from, time, decay, this.#envelope(time, level, decay));
    oscillator.frequency.setValueAtTime(from, time);
    oscillator.frequency.exponentialRampToValueAtTime(to, time + sweep);
  }

  /** Three quick bursts of filtered noise, then a short tail: hands clapping slightly apart. */
  #clap(time: number, level: number): void {
    const context = this.#context!;
    const gate = this.#node(new GainNode(context, { gain: 0 }));
    gate.connect(this.#destination());
    const peak = level * 0.7;
    for (let burst = 0; burst < 3; burst++) {
      const start = time + burst * 0.011;
      gate.gain.setValueAtTime(peak, start);
      gate.gain.exponentialRampToValueAtTime(peak * 0.1, start + 0.009);
    }
    gate.gain.setValueAtTime(peak, time + 0.033);
    gate.gain.exponentialRampToValueAtTime(0.0001, time + 0.25);
    this.#noiseBurst(time, 0.26, this.#filter('bandpass', 1100, gate, 0.9));
  }

  /** The cymbal source of an analog drum machine, for hi-hats, crash and ride. */
  #metal(time: number, level: number, decay: number, highpass: number, destination = this.#destination(), band = 10000): void {
    const out = this.#filter('bandpass', band, this.#filter('highpass', highpass, this.#envelope(time, level, decay, destination)), 0.8);
    for (const frequency of METAL) this.#tone('square', frequency, time, decay, out);
  }

  /**
   * Cuts the open hi-hats that started before `time`. Those scheduled ahead, or on the same step,
   * are left alone: a hit only cuts what already rings.
   */
  #chokeOpenHats(time: number): void {
    const ringing = this.#openHats.filter(({ start }) => start < time);
    for (const { gate } of ringing) gate.gain.setTargetAtTime(0, time, 0.008);
    this.#openHats = this.#openHats.filter((openHat) => !ringing.includes(openHat));
  }

  /** The bus of the loop while it plays; the master output for a sound auditioned alone. */
  #destination(): AudioNode {
    return this.#bus ?? this.#output!;
  }

  /** A gain that rises in 2 ms to `peak`, then fades out in `decay` seconds. */
  #envelope(time: number, peak: number, decay: number, destination = this.#destination()): GainNode {
    const gain = this.#node(new GainNode(this.#context!, { gain: 0 }));
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    gain.connect(destination);
    return gain;
  }

  #filter(type: BiquadFilterType, frequency: number, destination: AudioNode, Q = 1): BiquadFilterNode {
    const filter = this.#node(new BiquadFilterNode(this.#context!, { type, frequency, Q }));
    filter.connect(destination);
    return filter;
  }

  #tone(type: OscillatorType, frequency: number, time: number, duration: number, destination: AudioNode): OscillatorNode {
    const oscillator = new OscillatorNode(this.#context!, { type, frequency });
    oscillator.connect(destination);
    return this.#source(oscillator, time, duration);
  }

  #noiseBurst(time: number, duration: number, destination: AudioNode): void {
    const source = new AudioBufferSourceNode(this.#context!, { buffer: this.#noise });
    source.connect(destination);
    this.#source(source, time, duration);
  }

  /** Adds `node` to the sound being built, to be disconnected with it. */
  #node<T extends AudioNode>(node: T): T {
    this.#hit?.nodes.push(node);
    return node;
  }

  /** Starts `source` at `time` for `duration` seconds, keeping track of which source ends last. */
  #source<T extends AudioScheduledSourceNode>(source: T, time: number, duration: number): T {
    this.#node(source);
    source.start(time);
    source.stop(time + duration);
    const hit = this.#hit;
    if (hit && time + duration >= hit.end) {
      hit.last = source;
      hit.end = time + duration;
    }
    return source;
  }
}
