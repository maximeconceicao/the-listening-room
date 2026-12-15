import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyPattern, INSTRUMENTS, STEP_COUNT, type DrumPattern } from '../lib/drums';
import { DrumMachine } from './drum-machine';

/*
 * Node has no Web Audio: a stand-in that records what the machine does with its nodes, and an
 * audio clock the test moves by hand.
 */
let clock = 0;
/** Every node created, in order. */
let created: FakeNode[] = [];

const param = () => ({
  setValueAtTime: () => undefined,
  linearRampToValueAtTime: () => undefined,
  exponentialRampToValueAtTime: () => undefined,
  setTargetAtTime: () => undefined,
});

class FakeNode {
  connected = false;
  constructor() {
    created.push(this);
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

/** An oscillator or a buffer source. */
class FakeScheduled extends FakeNode {
  startAt = 0;
  stopAt = 0;
  onended: (() => void) | null = null;
  frequency = param();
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
    return clock;
  }
  createBuffer(_channels: number, length: number) {
    return { getChannelData: () => new Float32Array(length) };
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
}

beforeEach(() => {
  clock = 0;
  created = [];
  vi.useFakeTimers();
  vi.stubGlobal('AudioContext', FakeContext);
  vi.stubGlobal('GainNode', FakeGain);
  vi.stubGlobal('DynamicsCompressorNode', FakeNode);
  vi.stubGlobal('BiquadFilterNode', FakeNode);
  vi.stubGlobal('OscillatorNode', FakeScheduled);
  vi.stubGlobal('AudioBufferSourceNode', FakeScheduled);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const sources = (nodes: FakeNode[]) => nodes.filter((node): node is FakeScheduled => node instanceof FakeScheduled);

describe('DrumMachine', () => {
  it.each(INSTRUMENTS.map(({ code }) => code))('disconnects every node of a %s once its last source has ended', (code) => {
    const machine = new DrumMachine();
    machine.trigger('BD'); // Builds the audio context and its master output first.
    const [compressor, master] = created;
    created = [];

    machine.trigger(code);
    const nodes = [...created];
    const ending = sources(nodes).filter((source) => source.onended);

    expect(nodes.length).toBeGreaterThan(0);
    expect(nodes.every((node) => node.connected)).toBe(true);
    // Only the source that stops last carries the clean-up.
    expect(ending).toHaveLength(1);
    expect(ending[0].stopAt).toBe(Math.max(...sources(nodes).map((source) => source.stopAt)));

    ending[0].onended?.();
    expect(nodes.filter((node) => node.connected)).toEqual([]);
    // What the sound played into stays in place.
    expect(master.connected).toBe(true);
    expect(compressor.connected).toBe(true);
  });

  it('drops a step whose time went by before the scheduler woke up', () => {
    const pattern: DrumPattern = emptyPattern();
    pattern.rows.find((row) => row.instrument === 'BD')!.steps = Array(STEP_COUNT).fill('hit');
    const machine = new DrumMachine();
    const listener = vi.fn();
    // At 120 BPM a step lasts 0.125 s: steps 0 and 1 fall at 0.05 and 0.175, step 2 at 0.3.
    machine.play(pattern, 120, listener);
    // The bus of the loop, made right after the context's compressor and master.
    const bus = created[2];
    created = [];

    // The main thread stalls: the scheduler wakes up 0.05 s after step 2 should have sounded.
    clock = 0.35;
    vi.advanceTimersByTime(25);

    // Step 2 is dropped; the next two, still ahead, sound.
    const starts = [...new Set(sources(created).map((source) => source.startAt))].sort((a, b) => a - b);
    expect(starts).toHaveLength(2);
    expect(starts[0]).toBeCloseTo(0.425);
    expect(starts[1]).toBeCloseTo(0.55);
    // The grid still lights the step dropped, so it keeps time with the loop: its callback,
    // due at once, was set when the tick ended.
    vi.advanceTimersByTime(1);
    expect(listener).toHaveBeenCalledWith(2);

    // The hits played on the loop's bus clean up after themselves, and leave the bus in place.
    for (const source of sources(created)) source.onended?.();
    expect(created.filter((node) => node.connected)).toEqual([]);
    expect(bus.connected).toBe(true);
    machine.stop();
  });
});
