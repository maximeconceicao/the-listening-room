/** FNV-1a parameters for 32-bit hashes. */
const FNV_OFFSET_BASIS = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/**
 * Lightness and chroma of a record label: the hue changes from one title to the next, so
 * all labels sit in the same bright candy register as the cartoon turntable.
 */
const LABEL_LIGHTNESS = 0.8;
const LABEL_CHROMA = 0.14;

/**
 * At an even lightness, yellows turn to mustard: labels lighten toward the hue of lemon,
 * up to this much at its center, fading to nothing this many degrees either side of it.
 */
const LEMON_HUE = 95;
const LEMON_LIFT = 0.09;
const LEMON_SPREAD = 55;

/** Largest tilt, in degrees either way, of a record sleeve stuck on the page. */
const MAX_TILT = 3;

/**
 * 32-bit FNV-1a hash of a string's UTF-16 code units. Not cryptographic: it only needs
 * to spread close titles apart and give the same result on every build.
 */
export function hashString(text: string): number {
  let hash = FNV_OFFSET_BASIS;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return hash >>> 0;
}

/** Hue, in degrees from 0 to 359, of the record label drawn for this title. */
export function labelHue(seed: string): number {
  return hashString(seed) % 360;
}

/** Lightness, from 0 to 1, of a label of this hue: lifted around yellow, even elsewhere. */
export function labelLightness(hue: number): number {
  const distance = Math.abs(((hue - LEMON_HUE + 540) % 360) - 180);
  if (distance >= LEMON_SPREAD) return LABEL_LIGHTNESS;
  const lift = LEMON_LIFT * Math.cos(((distance / LEMON_SPREAD) * Math.PI) / 2);
  return Math.round((LABEL_LIGHTNESS + lift) * 100) / 100;
}

/** CSS color of the record label drawn for this title. */
export function labelColor(seed: string): string {
  const hue = labelHue(seed);
  return `oklch(${labelLightness(hue)} ${LABEL_CHROMA} ${hue})`;
}

/**
 * Tilt, in whole degrees from -3 to 3, of the sleeve sticker drawn for this title: stuck on
 * by hand, a little off square. Taken from other bits of the hash than the hue.
 */
export function stickerTilt(seed: string): number {
  return ((hashString(seed) >>> 9) % (MAX_TILT * 2 + 1)) - MAX_TILT;
}
