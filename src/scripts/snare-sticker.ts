/**
 * Plays the snare sticker (SnareSticker.astro) along with a pattern: at each step that sounds,
 * whatever the instrument, one stick bounces off the head, the left and the right in turn, its
 * paper margin with it, and the head gives a little. An accent bounces higher and sparks where
 * the tip strikes. At fast tempos the moves shorten, so each ends before its part moves again.
 * Nothing moves when the reader asks for reduced motion.
 */
import { STEPS_PER_BEAT, strongestStep, type DrumPattern } from '../lib/drums';

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');
const EASING = 'cubic-bezier(0.2, 0, 0.4, 1)';
const SIDES = ['left', 'right'] as const;
/** Part of the time before a part moves again that its move may take. */
const FIT = 0.9;

/** Returns what to call at each step, with the pattern playing at `bpm`, `stepsPerBeat` steps a beat. */
export function snarePlayer(
  sticker: Element,
): (pattern: DrumPattern, step: number, bpm: number, stepsPerBeat?: number) => void {
  const skin = sticker.querySelector('.skin');
  let turn = 0;

  return (pattern, step, bpm, stepsPerBeat = STEPS_PER_BEAT) => {
    const stroke = strongestStep(pattern, step);
    if (stroke === 'rest' || REDUCED_MOTION.matches) return;

    const side = SIDES[turn % SIDES.length];
    turn += 1;
    const accent = stroke === 'accent';
    const stepMs = 60000 / bpm / stepsPerBeat;

    // The left stick lifts its tip turning back (counterclockwise), the right one the other way.
    // A stick comes back at the earliest two steps later, the sticks taking turns.
    const lift = (side === 'left' ? -1 : 1) * (accent ? 16 : 9);
    const bounce = [{ rotate: '0deg' }, { rotate: `${lift}deg`, offset: 0.45 }, { rotate: '0deg' }];
    const stickTiming = { duration: Math.min(accent ? 260 : 200, stepMs * 2 * FIT), easing: EASING };
    sticker.querySelector(`[data-stick="${side}"]`)?.animate(bounce, stickTiming);
    sticker.querySelector(`[data-stick-cut="${side}"]`)?.animate(bounce, stickTiming);

    const skinTiming = { duration: Math.min(160, stepMs * FIT), easing: EASING };
    skin?.animate([{ scale: '1 1' }, { scale: `1.02 ${accent ? 0.8 : 0.9}`, offset: 0.2 }, { scale: '1 1' }], skinTiming);

    if (accent) {
      sticker.querySelector(`[data-spark="${side}"]`)?.animate(
        [
          { opacity: 1, scale: '0.6' },
          { opacity: 1, scale: '1', offset: 0.25 },
          { opacity: 0, scale: '1.1' },
        ],
        { duration: Math.min(200, stepMs * 2 * FIT), easing: EASING },
      );
    }
  };
}
