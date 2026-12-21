// Type-only on purpose: content.config.ts imports this module, so a value import
// from ./tracks would load astro:content while the collections are being defined.
import type { Track } from './tracks';

/** Tuning assumed when a track does not declare one. */
export const DEFAULT_TUNING = 'Standard';

/** The frontmatter fields shown in the track header. */
type HeaderFacts = Pick<Track['data'], 'key' | 'bpm' | 'timeSignature' | 'scales' | 'capo'>;

export interface TrackFact {
  label: string;
  value: string;
}

/**
 * Facts shown in the track header, in display order. The tuning is left out: it only
 * matters to read the tabs, so it is recalled above them (see `tabSetup`).
 */
export function trackFacts({ key, bpm, timeSignature, scales = [], capo }: Partial<HeaderFacts>): TrackFact[] {
  const facts = [
    { label: 'Tonalité', value: key },
    { label: 'Tempo', value: bpm === undefined ? undefined : `${bpm} BPM` },
    { label: 'Mesure', value: timeSignature },
    { label: scales.length > 1 ? 'Gammes' : 'Gamme', value: scales.join(', ') },
    { label: 'Capo', value: capo === undefined ? undefined : `Case ${capo}` },
  ];
  return facts.filter((fact): fact is TrackFact => Boolean(fact.value));
}

/** Facts shown in a rhythm's header: tempo and time signature as for a track, then the swing, if any. */
export function rhythmFacts({ bpm, timeSignature, swing }: { bpm: number; timeSignature: string; swing: number }): TrackFact[] {
  const facts = trackFacts({ bpm, timeSignature });
  if (swing > 0) facts.push({ label: 'Swing', value: `${swing} %` });
  return facts;
}

/**
 * Reminder shown above the tabs, which cannot be read right without it.
 * Only when tuning or capo differ from the default, otherwise the header is enough.
 */
export function tabSetup({ tuning, capo }: Pick<Track['data'], 'tuning' | 'capo'>): string | undefined {
  if (tuning === DEFAULT_TUNING && capo === undefined) return undefined;
  const parts = [`Accordage : ${tuning}`];
  if (capo !== undefined) parts.push(`Capo : case ${capo}`);
  return parts.join(' · ');
}
