/*
 * For the tests only. Node has no Web Audio: stand-ins that record what the code does with its
 * nodes, and an audio clock the test moves by hand. `stubWebAudio` puts them in place of the real
 * ones, in a `beforeEach`; `vi.unstubAllGlobals` takes them away.
 */
import { vi } from 'vitest';

/** The audio clock, and every node created since `stubWebAudio`, in order. */
export const audio = { clock: 0, created: [] as FakeNode[] };

const param = () => ({
  setValueAtTime: () => undefined,
  linearRampToValueAtTime: () => undefined,
  exponentialRampToValueAtTime: () => undefined,
  setTargetAtTime: () => undefined,
});

export class FakeNode {
  connected = false;
  constructor() {
    audio.created.push(this);
  }
  connect<T>(destination: T): T {
    this.connected = true;
    return destination;
  }
  disconnect(): void {
    this.connected = false;
  }
}

class FakeGain extends FakeNode {
  gain = param();
}

/** An oscillator or a buffer source; an oscillator keeps the frequency it was made with, in Hz. */
export class FakeScheduled extends FakeNode {
  startAt = 0;
  stopAt = 0;
  onended: (() => void) | null = null;
  frequency = param();
  readonly hz: number | undefined;
  constructor(_context?: unknown, options?: { frequency?: number }) {
    super();
    this.hz = options?.frequency;
  }
  start(time: number): void {
    this.startAt = time;
  }
  stop(time: number): void {
    this.stopAt = time;
  }
}

class FakeContext {
  sampleRate = 100;
  destination = {};
  get currentTime(): number {
    return audio.clock;
  }
  createBuffer(_channels: number, length: number) {
    return { getChannelData: () => new Float32Array(length) };
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
}

/** Renders, as the samples of its one channel, the index of each sample: where a slice starts shows. */
class FakeOfflineContext extends FakeContext {
  readonly length: number;
  constructor({ length, sampleRate }: { length: number; sampleRate: number }) {
    super();
    this.length = length;
    this.sampleRate = sampleRate;
  }
  startRendering() {
    const samples = Float32Array.from({ length: this.length }, (_, index) => index);
    return Promise.resolve({ getChannelData: () => samples });
  }
}

export function stubWebAudio(): void {
  audio.clock = 0;
  audio.created = [];
  vi.stubGlobal('AudioContext', FakeContext);
  vi.stubGlobal('OfflineAudioContext', FakeOfflineContext);
  vi.stubGlobal('GainNode', FakeGain);
  vi.stubGlobal('DynamicsCompressorNode', FakeNode);
  vi.stubGlobal('BiquadFilterNode', FakeNode);
  vi.stubGlobal('OscillatorNode', FakeScheduled);
  vi.stubGlobal('AudioBufferSourceNode', FakeScheduled);
}

/** The oscillators and buffer sources among `nodes`. */
export const sources = (nodes: FakeNode[]) => nodes.filter((node): node is FakeScheduled => node instanceof FakeScheduled);
