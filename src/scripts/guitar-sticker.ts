/**
 * Plays the guitar sticker (GuitarSticker.astro) along with the tab editor: each note written
 * makes the matching string of the sticker ring, a short wobble across its length that dies out.
 * Nothing moves when the reader asks for reduced motion.
 */
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

/** Inside the sticker's turned drawing, a string runs along x: it rings along y. */
const RING: Keyframe[] = [
  { translate: '0 0' },
  { translate: '0 1.4px', offset: 0.2 },
  { translate: '0 -1.1px', offset: 0.45 },
  { translate: '0 0.6px', offset: 0.7 },
  { translate: '0 0' },
];

/** Returns what to call when a note is written on `string`, of a tab with `stringCount` strings. */
export function guitarPlayer(sticker: Element): (string: number, stringCount: number) => void {
  const strings = [...sticker.querySelectorAll<SVGElement>('[data-string]')];

  return (string, stringCount) => {
    if (REDUCED_MOTION.matches || strings.length === 0) return;
    // A tab of 4 or 7 strings still rings the sticker's six, from the top one to the bottom one.
    const index = stringCount > 1 ? Math.round((string * (strings.length - 1)) / (stringCount - 1)) : 0;
    strings[index]?.animate(RING, { duration: 300, easing: 'cubic-bezier(0.2, 0, 0.4, 1)' });
  };
}
