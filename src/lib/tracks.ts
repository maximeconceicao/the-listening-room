import { getCollection, type CollectionEntry } from 'astro:content';
import { entryFilePath, loadDrumFile } from './content-files';
import type { DrumPattern } from './drums';
import { parseChordGrid, type ChordGrid } from './grid';
import { compareNewestFirst } from './order';

export type Track = CollectionEntry<'tracks'>;

/**
 * Raw text of every chords.md, keyed by path from the project root
 * (e.g. `/src/content/tracks/<slug>/chords.md`). Going through Vite keeps
 * these files watched in dev, so editing them reloads the page.
 */
const chordFiles = import.meta.glob<string>('/src/content/tracks/*/chords.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Raw text of every drums.md, keyed like `chordFiles`. */
const drumFiles = import.meta.glob<string>('/src/content/tracks/*/drums.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Raw text of every ASCII tab export (`.txt`) stored in a track folder, keyed like `chordFiles`. */
const tabFiles = import.meta.glob<string>('/src/content/tracks/*/**/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export type Transcription = Track['data']['transcriptions'][number] & {
  /** ASCII tab, as exported from Guitar Pro. */
  tab: string;
};

/** All tracks, most recently added first; same-day additions by id. */
export async function getTracks(): Promise<Track[]> {
  const tracks = await getCollection('tracks');
  return tracks.sort(compareNewestFirst);
}

/** URL of a track's detail page, honoring the configured base path. */
export function trackUrl(track: Track): string {
  return `${import.meta.env.BASE_URL}tracks/${track.id}/`;
}

/** Parsed `chords.md` of a track, or `undefined` when the track has none. */
export function loadChordGrid(track: Track): ChordGrid | undefined {
  const file = entryFilePath(track, 'chords.md');
  const source = chordFiles[file];
  if (source === undefined) return undefined;

  try {
    return parseChordGrid(source);
  } catch (error) {
    throw new Error(`Invalid chord grid in ${file}`, { cause: error });
  }
}

/** Parsed `drums.md` of a track, or `undefined` when the track has none. */
export function loadDrumPatterns(track: Track): DrumPattern[] | undefined {
  return loadDrumFile(drumFiles, entryFilePath(track, 'drums.md'));
}

/** Transcriptions declared in the frontmatter, with their tab text. Fails the build if a file is missing. */
export function loadTranscriptions(track: Track): Transcription[] {
  return track.data.transcriptions.map((transcription) => {
    const file = entryFilePath(track, transcription.file);
    const tab = tabFiles[file];
    if (tab === undefined) {
      throw new Error(`Transcription "${transcription.title}" of track "${track.id}": file not found ${file}`);
    }
    return { ...transcription, tab: tab.trimEnd() };
  });
}
