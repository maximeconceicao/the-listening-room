import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyPattern, type DrumPattern, type Step } from '../lib/drums';
import { drumMachineStickerPlayer } from './drum-machine-sticker';

/** A pad of the sticker: its light and its face record the animations they are given. */
function fakePad() {
  const lit = { animate: vi.fn() };
  const face = { animate: vi.fn() };
  return { lit, face, querySelector: (selector: string) => (selector === '.lit' ? lit : selector === '.pad-face' ? face : null) };
}

/** A sticker of sixteen pads, found by `[data-pad="<n>"]` as in the drawing. */
function fakeSticker() {
  const pads = Array.from({ length: 16 }, fakePad);
  const sticker = {
    querySelector: (selector: string) => pads[Number(/data-pad="(\d+)"/.exec(selector)?.[1])] ?? null,
  } as unknown as Element;
  return { sticker, pads };
}

function patternWithSnare(at: number, step: Step): DrumPattern {
  const pattern = emptyPattern();
  pattern.rows.find((row) => row.instrument === 'SD')!.steps[at] = step;
  return pattern;
}

let reducedMotion = false;

beforeEach(() => {
  reducedMotion = false;
  vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('drumMachineStickerPlayer', () => {
  it('lights the pad of the step, without pressing it on a rest', () => {
    const { sticker, pads } = fakeSticker();
    drumMachineStickerPlayer(sticker)(emptyPattern(), 5, 120);

    expect(pads[5].lit.animate).toHaveBeenCalledOnce();
    expect(pads[5].lit.animate.mock.calls[0][0]).toEqual([{ opacity: 0.3 }, { opacity: 0 }]);
    expect(pads[5].face.animate).not.toHaveBeenCalled();
    expect(pads[4].lit.animate).not.toHaveBeenCalled();
  });

  it('presses the pad of a step that sounds, an accent deeper and brighter', () => {
    const { sticker, pads } = fakeSticker();
    const play = drumMachineStickerPlayer(sticker);
    play(patternWithSnare(4, 'hit'), 4, 120);
    play(patternWithSnare(12, 'accent'), 12, 120);

    expect(pads[4].face.animate.mock.calls[0][0][1]).toMatchObject({ translate: '0 2px' });
    expect(pads[12].face.animate.mock.calls[0][0][1]).toMatchObject({ translate: '0 3.5px' });
    expect(pads[12].lit.animate.mock.calls[0][0][0]).toEqual({ opacity: 0.8 });
  });

  it('lights a hit between a rest and an accent', () => {
    const { sticker, pads } = fakeSticker();
    drumMachineStickerPlayer(sticker)(patternWithSnare(8, 'hit'), 8, 120);
    expect(pads[8].lit.animate.mock.calls[0][0][0]).toEqual({ opacity: 0.55 });
  });

  it('comes back to the first pad past the sixteenth step', () => {
    const { sticker, pads } = fakeSticker();
    drumMachineStickerPlayer(sticker)(emptyPattern(), 17, 120);
    expect(pads[1].lit.animate).toHaveBeenCalledOnce();
  });

  it('does nothing on a sticker without that pad', () => {
    const sticker = { querySelector: () => null } as unknown as Element;
    expect(() => drumMachineStickerPlayer(sticker)(patternWithSnare(0, 'hit'), 0, 120)).not.toThrow();
  });

  it('shortens the moves at fast tempos, to end before the next step but one', () => {
    const { sticker, pads } = fakeSticker();
    // At 300 BPM a step lasts 50 ms: the move takes 90 ms, not the 260 ms of slow tempos.
    drumMachineStickerPlayer(sticker)(emptyPattern(), 0, 300);
    expect(pads[0].lit.animate.mock.calls[0][1].duration).toBeCloseTo(90);
  });

  it('keeps still when the reader asks for reduced motion', () => {
    reducedMotion = true;
    const { sticker, pads } = fakeSticker();
    drumMachineStickerPlayer(sticker)(patternWithSnare(0, 'accent'), 0, 120);

    expect(pads[0].lit.animate).not.toHaveBeenCalled();
    expect(pads[0].face.animate).not.toHaveBeenCalled();
  });
});
