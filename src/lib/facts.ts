// Type-only on purpose: content.config.ts imports this module, so a value import
// from ./tracks would load astro:content while the collections are being defined.
import type { Track } from './tracks';

/** Tuning assumed when a track does not declare one. */
export const DEFAULT_TUNING = 'Standard';

/** The frontmatter fields needed before playing a track. */
type PlayingSetup = Pick<Track['data'], 'key' | 'bpm' | 'timeSignature' | 'tuning' | 'capo'>;

export interface TrackFact {
  label: string;
  value: string;
}

/**
 * Facts shown in the track header, in display order. Empty when the track only has
 * the default tuning, since "Accordage : Standard" alone tells nothing.
 */
export function trackFacts({ key, bpm, timeSignature, tuning, capo }: PlayingSetup): TrackFact[] {
  const onlyDefaults = !key && bpm === undefined && !timeSignature && capo === undefined && tuning === DEFAULT_TUNING;
  if (onlyDefaults) return [];

  const facts = [
    { label: 'Tonalité', value: key },
    { label: 'Tempo', value: bpm === undefined ? undefined : `${bpm} BPM` },
    { label: 'Mesure', value: timeSignature },
    { label: 'Accordage', value: tuning },
    { label: 'Capo', value: capo === undefined ? undefined : `Case ${capo}` },
  ];
  return facts.filter((fact): fact is TrackFact => Boolean(fact.value));
}

/**
 * Reminder shown above the tabs, which cannot be read right without it.
 * Only when tuning or capo differ from the default, otherwise the header is enough.
 */
export function tabSetup({ tuning, capo }: Pick<PlayingSetup, 'tuning' | 'capo'>): string | undefined {
  if (tuning === DEFAULT_TUNING && capo === undefined) return undefined;
  const parts = [`Accordage : ${tuning}`];
  if (capo !== undefined) parts.push(`Capo : case ${capo}`);
  return parts.join(' · ');
}
