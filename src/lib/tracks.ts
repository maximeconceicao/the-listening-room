import { getCollection, type CollectionEntry } from 'astro:content';
import { parseChordGrid, type ChordGrid } from './grid';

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

/** All tracks, most recently added first. */
export async function getTracks(): Promise<Track[]> {
  const tracks = await getCollection('tracks');
  return tracks.sort((a, b) => b.data.added.getTime() - a.data.added.getTime());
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

/** Path of a file in the track's folder, in the same form as `import.meta.glob` keys. */
function trackFilePath(track: Track, relativePath: string): string {
  if (!track.filePath) throw new Error(`Track "${track.id}" has no source file`);
  const folder = track.filePath.slice(0, track.filePath.lastIndexOf('/'));
  return `/${folder}/${relativePath.replace(/^\.\//, '')}`;
}
