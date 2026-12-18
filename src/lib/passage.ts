/**
 * Playback rules for a passage of the track's video (a section of the structure, a transcription): when to loop, stop or let go,
 * where to resume, how far along it is. Pure functions of the player's current time, so the
 * player script (src/scripts/practice.ts) only has to apply them.
 */

/** A passage of the video, in seconds. Without an end, it plays on to the end of the video. */
export interface Passage {
  start: number;
  end?: number;
}

/**
 * Seconds of slack around a passage. A jump beyond it means the video has been moved elsewhere
 * (through the YouTube controls), and the passage lets go of the player.
 */
export const LEAVE_MARGIN = 1;

/** Speeds offered to slow a passage down, from normal; the speed key cycles through them. */
export const SPEEDS = [1, 0.75, 0.5] as const;

/** Seconds the video may run ahead of the expected position before it counts as a jump. */
export const JUMP_SLACK = 1.5;

/** Whether `time` lies outside the passage, slack included. */
export function isOutside(time: number, passage: Passage): boolean {
  return time < passage.start - LEAVE_MARGIN || (passage.end !== undefined && time > passage.end + LEAVE_MARGIN);
}

/**
 * Whether the video jumped since the previous check, `elapsed` seconds ago: it went back, or
 * further ahead than playing at `rate` could take it. Playing alone is never a jump, however
 * late the check (a background tab checks rarely).
 */
export function isJump(previous: number, time: number, elapsed: number, rate: number): boolean {
  return time < previous - 0.5 || time > previous + elapsed * rate + JUMP_SLACK;
}

/**
 * What to do at `time` while a passage plays: keep going, jump back to its start (`loop`),
 * pause at its end (`stop`), or let go of the player (`leave`) when the video `jumped` out of
 * the passage, through the YouTube controls. Running past the end, even far past it after a
 * late check, stops or loops.
 */
export function tickAction(
  time: number,
  passage: Passage,
  loop: boolean,
  jumped: boolean,
): 'continue' | 'loop' | 'stop' | 'leave' {
  if (jumped && isOutside(time, passage)) return 'leave';
  if (passage.end === undefined || time < passage.end) return 'continue';
  return loop ? 'loop' : 'stop';
}

/**
 * Where playing the passage again starts: at its start once it has run to its end or when the
 * video sits before it; otherwise `undefined`, to resume where it was paused.
 */
export function resumeFrom(time: number, passage: Passage): number | undefined {
  const finished = passage.end !== undefined && time >= passage.end - 0.25;
  return finished || time < passage.start ? passage.start : undefined;
}

/** How far along the passage `time` is, from 0 to 1; `undefined` for a passage without an end. */
export function progress(time: number, passage: Passage): number | undefined {
  if (passage.end === undefined) return undefined;
  const ratio = (time - passage.start) / (passage.end - passage.start);
  return Math.min(1, Math.max(0, ratio));
}

/** The speed after `rate` in the cycle of `SPEEDS`; back to normal from any other rate. */
export function nextSpeed(rate: number): number {
  const index = SPEEDS.findIndex((speed) => speed === rate);
  return index === -1 ? 1 : SPEEDS[(index + 1) % SPEEDS.length];
}

/** A playback rate as written in French: `1×`, `0,75×`. */
export function formatSpeed(rate: number): string {
  return `${String(rate).replace('.', ',')}×`;
}
