/*
 * Paths of the transport icons, drawn on a 24 × 24 grid in the ink of their key (see `.key-icon`
 * in global.css). The filled ones take the `solid` class.
 */

/** Filled. */
export const PLAY_ICON = 'M8 5.5v13l10.5-6.5Z';

/** Filled. */
export const PAUSE_ICON = 'M7 5.5h3v13H7ZM14 5.5h3v13h-3Z';

/** Filled: to the previous passage. */
export const PREVIOUS_ICON = 'M18 6v12l-9-6ZM6 6v12';

/** Filled: to the next passage. */
export const NEXT_ICON = 'M6 6v12l9-6ZM18 6v12';

/** Back to the start of the passage. */
export const RESTART_ICON = 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9M4.5 4.5V9H9';

/** Loop the passage. */
export const LOOP_ICON = 'M17 3l3.5 3.5L17 10M4 11v-.5a4 4 0 0 1 4-4h12M7 21l-3.5-3.5L7 14M20 13v.5a4 4 0 0 1-4 4H4';

/** Close. */
export const CLOSE_ICON = 'M6.5 6.5l11 11M17.5 6.5l-11 11';

/** An arrow pointing left; the tab editor's pad turns it for the other directions. */
export const ARROW_ICON = 'M19 12H5m6-6-6 6 6 6';

/** Undo the last edit. */
export const UNDO_ICON = 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11';

/** Erases the symbol before the cursor. */
export const BACKSPACE_ICON = 'M9 5.5h11v13H9l-6-6.5Zm3.5 4 5 5m0-5-5 5';

/** Opens a menu under its key. */
export const CHEVRON_ICON = 'M6 9.5l6 6 6-6';
