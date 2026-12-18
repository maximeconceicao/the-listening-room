import { getCollection, type CollectionEntry } from 'astro:content';
import { parseDrumPatterns, type DrumPattern } from './drums';
import { parseChordGrid, type ChordGrid } from './grid';
import { compareNewestFirst } from './order';
import { parseStructure, type SongSection } from './structure';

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

/** Raw text of every structure.md, keyed like `chordFiles`. */
const structureFiles = import.meta.glob<string>('/src/content/tracks/*/structure.md', {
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
  const file = trackFilePath(track, 'chords.md');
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
  const file = trackFilePath(track, 'drums.md');
  const source = drumFiles[file];
  if (source === undefined) return undefined;

  try {
    return parseDrumPatterns(source);
  } catch (error) {
    throw new Error(`Invalid drum patterns in ${file}`, { cause: error });
  }
}

/**
 * Parsed `structure.md` of a track, or `undefined` when the track has none. Its timecodes play
 * in the track's video, so a structure without a `youtube` video ID fails the build.
 */
export function loadStructure(track: Track): SongSection[] | undefined {
  const file = trackFilePath(track, 'structure.md');
  const source = structureFiles[file];
  if (source === undefined) return undefined;
  if (!track.data.youtube) throw new Error(`Invalid structure in ${file}: its timecodes require a "youtube" video ID`);

  try {
    return parseStructure(source);
  } catch (error) {
    throw new Error(`Invalid structure in ${file}`, { cause: error });
  }
}

/** Transcriptions declared in the frontmatter, with their tab text. Fails the build if a file is missing. */
export function loadTranscriptions(track: Track): Transcription[] {
  return track.data.transcriptions.map((transcription) => {
    const file = trackFilePath(track, transcription.file);
    const tab = tabFiles[file];
    if (tab === undefined) {
      throw new Error(`Transcription "${transcription.title}" of track "${track.id}": file not found ${file}`);
    }
    return { ...transcription, tab: tab.trimEnd() };
  });
}

/** Whether the track's page shows a Notes section: its `index.md` has a body beyond the frontmatter. */
export function hasNotes(track: Track): boolean {
  return Boolean(track.body?.trim());
}

/** Path of a file in the track's folder, in the same form as `import.meta.glob` keys. */
function trackFilePath(track: Track, relativePath: string): string {
  if (!track.filePath) throw new Error(`Track "${track.id}" has no source file`);
  const folder = track.filePath.slice(0, track.filePath.lastIndexOf('/'));
  return `/${folder}/${relativePath.replace(/^\.\//, '')}`;
}
