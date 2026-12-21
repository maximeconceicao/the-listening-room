import { getCollection, type CollectionEntry } from 'astro:content';
import { entryFilePath, loadDrumFile } from './content-files';
import { barLength, drumGrid, type DrumGrid } from './drum-grid';
import type { DrumPattern } from './drums';
import { duplicateSlugs, entriesPlaying, genreFolderOf, groupByGenre, type GenreSection } from './rhythm-library';
import type { Track } from './tracks';

export type Genre = CollectionEntry<'genres'>;
export type Rhythm = CollectionEntry<'rhythms'>;
export type RhythmShelf = GenreSection<Genre, Rhythm>;

/** Raw text of every rhythm's drums.md, keyed by path from the project root, as in tracks.ts. */
const drumFiles = import.meta.glob<string>('/src/content/rhythms/*/*/drums.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Every rhythm's index.md, read only for its path: two rhythm folders of the same name collide. */
const indexFiles = import.meta.glob<string>('/src/content/rhythms/*/*/index.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Every rhythm, shelved under its genre, both in alphabetical order. */
export async function getRhythmShelves(): Promise<RhythmShelf[]> {
  const duplicates = duplicateSlugs(Object.keys(indexFiles));
  if (duplicates.length > 0) {
    throw new Error(`Rhythm folders found in more than one genre (their name is their page): ${duplicates.join(', ')}`);
  }
  const [genres, rhythms] = await Promise.all([getCollection('genres'), getCollection('rhythms')]);
  return groupByGenre(genres, rhythms, genreOf);
}

/** The id of the genre a rhythm is shelved under: its folder's parent. */
export function genreOf(rhythm: Rhythm): string {
  if (!rhythm.filePath) throw new Error(`Rhythm "${rhythm.id}" has no source file`);
  return genreFolderOf(rhythm.filePath);
}

/** URL of the rhythm library, honoring the configured base path. */
export function rhythmsUrl(): string {
  return `${import.meta.env.BASE_URL}rythmes/`;
}

/** URL of a rhythm's page. */
export function rhythmUrl(rhythm: Rhythm): string {
  return `${rhythmsUrl()}${rhythm.id}/`;
}

/** The grid a rhythm's patterns are written on, from its meter (validated by the content schema). */
export function rhythmGrid(rhythm: Rhythm): DrumGrid {
  const { timeSignature, stepsPerBeat, grouping } = rhythm.data;
  return drumGrid(timeSignature, stepsPerBeat, grouping);
}

/**
 * Parsed `drums.md` of a rhythm, in whole bars of its grid. A rhythm is its pattern: the build
 * fails without one.
 */
export function loadRhythmPatterns(rhythm: Rhythm): DrumPattern[] {
  const file = entryFilePath(rhythm, 'drums.md');
  const patterns = loadDrumFile(drumFiles, file, barLength(rhythmGrid(rhythm)));
  if (!patterns) throw new Error(`Rhythm "${rhythm.id}" has no drums.md: expected ${file}`);
  return patterns;
}

/** The tracks of the library that play `rhythm`, from their `rhythms` frontmatter. */
export function tracksPlaying(rhythm: Rhythm, tracks: Track[]): Track[] {
  return entriesPlaying(rhythm.id, tracks);
}
