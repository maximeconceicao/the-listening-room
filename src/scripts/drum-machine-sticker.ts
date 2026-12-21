/**
 * Plays the drum machine sticker (DrumMachineSticker.astro) along with the sequencer: at each step
 * the pad of that step, row by row as in the grid, lights up like the running light of a step
 * sequencer; a step that sounds, whatever the instrument, also presses its pad, an accent deeper and
 * brighter. At fast tempos the moves shorten, so each ends before the pad comes round again.
 * Nothing moves when the reader asks for reduced motion.
 */
import { STEP_COUNT, STEPS_PER_BEAT, strongestStep, type DrumPattern } from '../lib/drums';

const EASING = 'cubic-bezier(0.2, 0, 0.4, 1)';
/** Part of the time before the next step that a move may take, over two steps. */
const FIT = 0.9;
/** How much paper washes over a pad at its step: a rest, a hit, an accent. */
const LIGHT = { rest: 0.3, hit: 0.55, accent: 0.8 };
/** How far a pressed pad's face sinks into its shade band, in the drawing's units. */
const PRESS = { hit: 2, accent: 3.5 };

/** Returns what to call at each step, with the pattern playing at `bpm`. */
export function drumMachineStickerPlayer(sticker: Element): (pattern: DrumPattern, step: number, bpm: number) => void {
  return (pattern, step, bpm) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pad = sticker.querySelector(`[data-pad="${step % STEP_COUNT}"]`);
    if (!pad) return;

    const stroke = strongestStep(pattern, step);
    const stepMs = 60000 / bpm / STEPS_PER_BEAT;
    const timing = { duration: Math.min(260, stepMs * 2 * FIT), easing: EASING };

    pad.querySelector('.lit')?.animate([{ opacity: LIGHT[stroke] }, { opacity: 0 }], timing);
    if (stroke === 'rest') return;
    pad
      .querySelector('.pad-face')
      ?.animate([{ translate: '0 0' }, { translate: `0 ${PRESS[stroke]}px`, offset: 0.25 }, { translate: '0 0' }], timing);
  };
}
