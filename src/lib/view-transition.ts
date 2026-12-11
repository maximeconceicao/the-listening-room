/**
 * `view-transition-name` of a track's record, shared by its row in the library and the
 * header of its page, so the browser morphs one into the other on navigation.
 *
 * Names must be unique on a page, or the browser skips the whole transition, so the
 * encoding never maps two ids to one name: every character a CSS identifier cannot hold
 * (dots, spaces, accented letters…) becomes its hex code point between underscores, and
 * the underscore itself is escaped so it only ever delimits a code. The prefix keeps ids
 * starting with a digit valid.
 */
export function vinylTransitionName(trackId: string): string {
  const escaped = trackId.replace(/[^a-zA-Z0-9-]/gu, (char) => `_${char.codePointAt(0)?.toString(16)}_`);
  return `vinyl-${escaped}`;
}
