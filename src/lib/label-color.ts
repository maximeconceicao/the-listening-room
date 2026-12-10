/** FNV-1a parameters for 32-bit hashes. */
const FNV_OFFSET_BASIS = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/**
 * Lightness and chroma shared by every record label: only the hue changes from one title
 * to the next, so all labels sit in the same soft register as the sage and clay of the theme.
 */
const LABEL_LIGHTNESS = 0.68;
const LABEL_CHROMA = 0.1;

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

/** CSS color of the record label drawn for this title. */
export function labelColor(seed: string): string {
  return `oklch(${LABEL_LIGHTNESS} ${LABEL_CHROMA} ${labelHue(seed)})`;
}
