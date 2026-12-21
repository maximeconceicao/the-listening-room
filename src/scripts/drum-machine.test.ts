import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyPattern, INSTRUMENTS, STEP_COUNT, type DrumPattern } from '../lib/drums';
import { DrumMachine } from './drum-machine';
import { audio, sources, stubWebAudio } from './fake-web-audio';

beforeEach(() => {
  vi.useFakeTimers();
  stubWebAudio();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('DrumMachine', () => {
  it.each(INSTRUMENTS.map(({ code }) => code))('disconnects every node of a %s once its last source has ended', (code) => {
    const machine = new DrumMachine();
    machine.trigger('BD'); // Builds the audio context and its master output first.
    const [compressor, master] = audio.created;
    audio.created = [];

    machine.trigger(code);
    const nodes = [...audio.created];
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
    machine.play(pattern, { bpm: 120 }, listener);
    // The bus of the loop, made right after the context's compressor and master.
    const bus = audio.created[2];
    audio.created = [];

    // The main thread stalls: the scheduler wakes up 0.05 s after step 2 should have sounded.
    audio.clock = 0.35;
    vi.advanceTimersByTime(25);

    // Step 2 is dropped; the next two, still ahead, sound.
    const starts = [...new Set(sources(audio.created).map((source) => source.startAt))].sort((a, b) => a - b);
    expect(starts).toHaveLength(2);
    expect(starts[0]).toBeCloseTo(0.425);
    expect(starts[1]).toBeCloseTo(0.55);
    // The grid still lights the step dropped, so it keeps time with the loop: its callback,
    // due at once, was set when the tick ended.
    vi.advanceTimersByTime(1);
    expect(listener).toHaveBeenCalledWith(2);

    // The hits played on the loop's bus clean up after themselves, and leave the bus in place.
    for (const source of sources(audio.created)) source.onended?.();
    expect(audio.created.filter((node) => node.connected)).toEqual([]);
    expect(bus.connected).toBe(true);
    machine.stop();
  });

  it('plays the off-beat sixteenths late with swing, and lights them when they sound', () => {
    const pattern: DrumPattern = emptyPattern();
    pattern.rows.find((row) => row.instrument === 'BD')!.steps = Array(STEP_COUNT).fill('hit');
    const machine = new DrumMachine();
    const listener = vi.fn();
    audio.created = [];
    // At 120 BPM a step lasts 0.125 s; at 50 the off-beat sixteenth is a third of a step late.
    machine.play(pattern, { bpm: 120, swing: 50 }, listener);

    // Scheduled 0.25 s ahead: step 0 at 0.05, step 1 at 0.175 pushed back to 0.2167.
    const starts = [...new Set(sources(audio.created).map((source) => source.startAt))].sort((a, b) => a - b);
    expect(starts).toHaveLength(2);
    expect(starts[0]).toBeCloseTo(0.05);
    expect(starts[1]).toBeCloseTo(0.175 + 0.125 / 3);

    // The grid lights step 1 when it sounds, not when the straight grid reaches it.
    vi.advanceTimersByTime(180);
    expect(listener).not.toHaveBeenCalledWith(1);
    vi.advanceTimersByTime(40);
    expect(listener).toHaveBeenCalledWith(1);
    machine.stop();
  });

  it('loops all the steps of another grid, at its own steps per beat', () => {
    // One bar of 12/8 on the triplet grid: 12 steps, 3 a beat.
    const pattern: DrumPattern = { label: 'Shuffle', rows: [{ instrument: 'CH', steps: Array(12).fill('hit') }] };
    const machine = new DrumMachine();
    const steps: (number | undefined)[] = [];
    audio.created = [];
    // At 120 BPM a beat lasts 0.5 s, a step of the triplet grid a third of it.
    machine.play(pattern, { bpm: 120, stepsPerBeat: 3 }, (step) => steps.push(step));

    const starts = [...new Set(sources(audio.created).map((source) => source.startAt))].sort((a, b) => a - b);
    expect(starts[1] - starts[0]).toBeCloseTo(0.5 / 3);

    // Run a bar and a half: the 12 steps sound in turn, then the bar starts again.
    for (let tick = 0; tick < 120; tick++) {
      audio.clock += 0.025;
      vi.advanceTimersByTime(25);
    }
    expect(steps.slice(0, 15)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2]);
    machine.stop();
  });

  it('loops every bar of a longer pattern before starting again', () => {
    const pattern: DrumPattern = { label: 'A', rows: [{ instrument: 'BD', steps: Array(32).fill('hit') }] };
    const machine = new DrumMachine();
    const steps: (number | undefined)[] = [];
    // At 240 BPM a sixteenth lasts 62.5 ms: two bars take 2 s.
    machine.play(pattern, { bpm: 240 }, (step) => steps.push(step));
    for (let tick = 0; tick < 100; tick++) {
      audio.clock += 0.025;
      vi.advanceTimersByTime(25);
    }
    expect(steps.slice(14, 34)).toEqual([14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 0, 1]);
    machine.stop();
  });

  it('keeps the swing and the grid when only the tempo is updated', () => {
    const pattern: DrumPattern = emptyPattern();
    pattern.rows.find((row) => row.instrument === 'BD')!.steps = Array(STEP_COUNT).fill('hit');
    const machine = new DrumMachine();
    machine.play(pattern, { bpm: 120, swing: 50 }, () => {});
    audio.created = [];
    // A new tempo, 60 BPM: steps of 0.25 s, the off-beat ones still pushed back a third of a step.
    machine.update(pattern, { bpm: 60 });
    for (const clock of [0.3, 0.35]) {
      audio.clock = clock;
      vi.advanceTimersByTime(25);
    }

    const starts = [...new Set(sources(audio.created).map((source) => source.startAt))].sort((a, b) => a - b);
    // Steps 0 and 1 went at 0.05 and 0.2167; step 2 at 0.3 (on the beat), step 3 at 0.55 + 0.25 / 3.
    expect(starts[0]).toBeCloseTo(0.3);
    expect(starts[1]).toBeCloseTo(0.55 + 0.25 / 3);
    machine.stop();
  });
});
