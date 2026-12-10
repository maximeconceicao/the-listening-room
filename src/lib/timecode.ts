/** Matches `m:ss`, `mm:ss` or `h:mm:ss` (minutes take two digits once hours are given). */
export const TIMECODE_PATTERN = /^(?:(\d+):([0-5]\d)|([0-5]?\d)):([0-5]\d)$/;

/** Converts a timecode such as `"1:05"` or `"1:02:03"` into seconds. */
export function toSeconds(timecode: string): number {
  const match = TIMECODE_PATTERN.exec(timecode);
  if (!match) {
    throw new Error(`Invalid timecode "${timecode}" (expected m:ss or h:mm:ss)`);
  }
  const [, hours = '0', minutesAfterHours, minutesAlone, seconds] = match;
  const minutes = minutesAfterHours ?? minutesAlone;
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}
