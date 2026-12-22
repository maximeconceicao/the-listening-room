/*
 * The voices of the drum machine, every one synthesized with the Web Audio API (no samples to
 * load). They play into any audio context: the live one of the drum machine (drum-machine.ts), or
 * an offline one that renders a pattern to a file (render-pattern.ts).
 *
 * Every sound builds its own small graph of nodes, disconnected as soon as it has rung out: left
 * connected, the nodes of a loop playing for long pile up and the browser ends up stuttering.
 */
import type { InstrumentCode, Step } from '../lib/drums';

export const LEVEL: Record<Exclude<Step, 'rest'>, number> = { hit: 0.55, accent: 1 };

/** How long the crash rings, in seconds. */
const CRASH_DECAY = 1.4;

/** How long the longest sound rings, in seconds: the crash. */
export const LONGEST_DECAY = CRASH_DECAY;

/** The six detuned square waves of an analog cymbal, in Hz. */
const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];

/** How long the shaker, the ring of the tambourine's jingles and the clave last, in seconds. */
export const SHAKER_DECAY = 0.07;
export const TAMBOURINE_RING = 0.24;
export const CLAVE_DECAY = 0.04;

/** How long the congas and bongos ring, high then low, the timbale and the güiro's scrape, in seconds. */
export const CONGA_DECAY = 0.26;
export const LOW_CONGA_DECAY = 0.32;
export const BONGO_DECAY = 0.14;
export const LOW_BONGO_DECAY = 0.18;
export const TIMBALE_RING = 0.14;
/** Under a sixteenth at 150 BPM (0.1 s): the merengue scrapes on consecutive steps. */
export const GUIRO_DECAY = 0.09;

/** How many ridges the güiro's stick runs over in one stroke. */
const GUIRO_RIDGES = 9;

/** The ring of a tambourine's metal discs: high, inharmonic partials, in Hz. */
const JINGLES = [5300, 6900, 8150, 9600];

/** The nodes of one sound, and the source that stops last: when it ends, the sound has rung out. */
interface Hit {
  nodes: AudioNode[];
  last: AudioScheduledSourceNode | undefined;
  end: number;
}

/**
 * Where every voice of a context ends up: a master gain into a compressor, into the speakers (or
 * the file). Returns the master, the node voices play into.
 */
export function masterChain(context: BaseAudioContext): AudioNode {
  const compressor = new DynamicsCompressorNode(context, { threshold: -10, ratio: 4 });
  const master = new GainNode(context, { gain: 0.8 });
  master.connect(compressor).connect(context.destination);
  return master;
}

/** Two seconds of white noise, the source of snares, claps and cymbals. */
export function noiseBuffer(context: BaseAudioContext): AudioBuffer {
  const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
  return noise;
}

export class DrumVoices {
  readonly #context: BaseAudioContext;
  readonly #noise: AudioBuffer;
  /** Gates of the open hi-hats, with their start time: a later hi-hat cuts them, as on a real kit. */
  #openHats: { gate: GainNode; start: number }[] = [];
  /** The sound `play` is building: every node created meanwhile joins it. */
  #hit: Hit | undefined;
  /** Where the sound `play` is building goes: read through `#out`. */
  #destination: AudioNode | undefined;

  constructor(context: BaseAudioContext) {
    this.#context = context;
    this.#noise = noiseBuffer(context);
  }

  /** Plays one sound at `time` into `destination`, then disconnects all its nodes once its last source has ended. */
  play(instrument: InstrumentCode, time: number, level: number, destination: AudioNode): void {
    const hit: Hit = { nodes: [], last: undefined, end: -Infinity };
    this.#hit = hit;
    this.#destination = destination;
    try {
      this.#sound(instrument, time, level);
    } finally {
      this.#hit = undefined;
      this.#destination = undefined;
    }
    if (hit.last) {
      hit.last.onended = () => {
        for (const node of hit.nodes) node.disconnect();
      };
    }
  }

  /** Forgets the open hi-hats still ringing: the loop that played them has been faded out. */
  reset(): void {
    this.#openHats = [];
  }

  /** Where the sound being built goes. */
  #out(): AudioNode {
    if (!this.#destination) throw new Error('DrumVoices: no sound being built');
    return this.#destination;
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
        const gate = this.#node(new GainNode(this.#context, { gain: 1 }));
        gate.connect(this.#out());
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
        this.#noiseBurst(time, CRASH_DECAY, this.#filter('highpass', 5000, this.#envelope(time, level * 0.35, CRASH_DECAY)));
        this.#metal(time, level * 0.15, 1.2, 4000);
        return;
      case 'RD':
        return this.#metal(time, level * 0.22, 0.9, 3200, this.#out(), 6000);
      case 'CB': {
        const out = this.#filter('bandpass', 800, this.#envelope(time, level * 0.35, 0.3), 3);
        this.#tone('square', 540, time, 0.3, out);
        this.#tone('square', 800, time, 0.3, out);
        return;
      }
      case 'SH':
        return this.#shaker(time, level);
      case 'TB':
        return this.#tambourine(time, level);
      case 'CL':
        return this.#clave(time, level);
      case 'HC':
        return this.#handDrum(time, level, 360, 330, CONGA_DECAY, 1300);
      case 'LC':
        return this.#handDrum(time, level, 250, 222, LOW_CONGA_DECAY, 1100);
      case 'HB':
        return this.#handDrum(time, level * 0.85, 540, 500, BONGO_DECAY, 2600);
      case 'LB':
        return this.#handDrum(time, level * 0.85, 395, 365, LOW_BONGO_DECAY, 2200);
      case 'TI':
        return this.#timbale(time, level);
      case 'GU':
        return this.#guiro(time, level);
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
    const gate = this.#node(new GainNode(this.#context, { gain: 0 }));
    gate.connect(this.#out());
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

  /**
   * Seeds swept in a can: a narrow band of high noise that swells in rather than strikes, and
   * stops short. Quiet, as it often plays every sixteenth.
   */
  #shaker(time: number, level: number): void {
    const envelope = this.#envelope(time, level * 0.22, SHAKER_DECAY, this.#out(), 0.012);
    this.#noiseBurst(time, SHAKER_DECAY, this.#filter('bandpass', 7200, this.#filter('highpass', 4500, envelope), 1.4));
  }

  /**
   * The jingles of a tambourine: a bright splash of noise, and the ring of the metal discs, a few
   * high partials that die out a little after it.
   */
  #tambourine(time: number, level: number): void {
    this.#noiseBurst(time, 0.16, this.#filter('highpass', 6500, this.#envelope(time, level * 0.28, 0.16)));
    const ring = this.#filter('highpass', 5000, this.#envelope(time, level * 0.06, TAMBOURINE_RING));
    for (const frequency of JINGLES) this.#tone('sine', frequency, time, TAMBOURINE_RING, ring);
  }

  /** Two sticks of hard wood: a short, high, almost pure tone, with a tick of noise at the strike. */
  #clave(time: number, level: number): void {
    this.#tone('sine', 2500, time, CLAVE_DECAY, this.#envelope(time, level * 0.5, CLAVE_DECAY));
    this.#noiseBurst(time, 0.012, this.#filter('bandpass', 3200, this.#envelope(time, level * 0.2, 0.012), 2));
  }

  /**
   * A skin struck by the hand, conga or bongo: a round tone that sags a little in pitch, from
   * `from` to `to` Hz in its first 40 ms, under the slap of the palm, a tick of noise around `slap` Hz.
   */
  #handDrum(time: number, level: number, from: number, to: number, decay: number, slap: number): void {
    const oscillator = this.#tone('sine', from, time, decay, this.#envelope(time, level * 0.55, decay));
    oscillator.frequency.setValueAtTime(from, time);
    oscillator.frequency.exponentialRampToValueAtTime(to, time + 0.04);
    this.#noiseBurst(time, 0.02, this.#filter('bandpass', slap, this.#envelope(time, level * 0.25, 0.02), 1.5));
  }

  /**
   * A stick on the timbales, mostly on their metal shell, as in the cáscara: a bright, dry click
   * of two inharmonic tones, over the short ring of the drum.
   */
  #timbale(time: number, level: number): void {
    const click = this.#filter('bandpass', 3000, this.#envelope(time, level * 0.35, 0.06), 1.8);
    this.#tone('triangle', 2100, time, 0.06, click);
    this.#tone('square', 3300, time, 0.06, click);
    this.#tone('sine', 660, time, TIMBALE_RING, this.#envelope(time, level * 0.18, TIMBALE_RING));
  }

  /**
   * A stick scraped along the ridges of a gourd: a band of noise opened and shut in quick ticks,
   * one per ridge, fading as the stroke ends.
   */
  #guiro(time: number, level: number): void {
    const gate = this.#node(new GainNode(this.#context, { gain: 0 }));
    gate.connect(this.#out());
    const tick = GUIRO_DECAY / GUIRO_RIDGES;
    for (let ridge = 0; ridge < GUIRO_RIDGES; ridge++) {
      const start = time + ridge * tick;
      const peak = level * 0.4 * (1 - (ridge / GUIRO_RIDGES) * 0.6);
      gate.gain.setValueAtTime(peak, start);
      gate.gain.exponentialRampToValueAtTime(peak * 0.08, start + tick * 0.8);
    }
    gate.gain.setValueAtTime(0, time + GUIRO_DECAY);
    this.#noiseBurst(time, GUIRO_DECAY, this.#filter('bandpass', 3600, gate, 3));
  }

  /** The cymbal source of an analog drum machine, for hi-hats, crash and ride. */
  #metal(time: number, level: number, decay: number, highpass: number, destination = this.#out(), band = 10000): void {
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

  /** A gain that rises in `attack` seconds (2 ms, a strike) to `peak`, then fades out by `decay` seconds. */
  #envelope(time: number, peak: number, decay: number, destination = this.#out(), attack = 0.002): GainNode {
    const gain = this.#node(new GainNode(this.#context, { gain: 0 }));
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(peak, time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    gain.connect(destination);
    return gain;
  }

  #filter(type: BiquadFilterType, frequency: number, destination: AudioNode, Q = 1): BiquadFilterNode {
    const filter = this.#node(new BiquadFilterNode(this.#context, { type, frequency, Q }));
    filter.connect(destination);
    return filter;
  }

  #tone(type: OscillatorType, frequency: number, time: number, duration: number, destination: AudioNode): OscillatorNode {
    const oscillator = new OscillatorNode(this.#context, { type, frequency });
    oscillator.connect(destination);
    return this.#source(oscillator, time, duration);
  }

  #noiseBurst(time: number, duration: number, destination: AudioNode): void {
    const source = new AudioBufferSourceNode(this.#context, { buffer: this.#noise });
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
