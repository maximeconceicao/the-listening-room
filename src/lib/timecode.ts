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

/** Formats seconds as `m:ss`, or `h:mm:ss` from an hour on; fractions of a second are dropped. */
export function formatTimecode(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = String(total % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${secs}` : `${minutes}:${secs}`;
}
