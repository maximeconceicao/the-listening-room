/** What Space already works on when it has the focus: a control, a field, a tab, which Space scrolls. */
const FOCUSED_CONTROLS = 'a, button, input, select, textarea, summary, iframe, [tabindex], [contenteditable]';

/**
 * Whether a key press is Space for the page, to play or stop, rather than for what has the focus.
 * Shared by the transport of a track's page and the sequencer.
 */
export function isPageSpace(event: KeyboardEvent): boolean {
  if (event.key !== ' ' || event.repeat) return false;
  if (event.metaKey || event.ctrlKey || event.altKey) return false;
  const target = event.target instanceof Element ? event.target : null;
  return !target?.closest(FOCUSED_CONTROLS);
}
