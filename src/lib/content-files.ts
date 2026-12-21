/**
 * What the content entries made of a folder share (a track, a rhythm): the files beside their
 * `index.md`, found among the keys of an `import.meta.glob`, their drum patterns and their notes.
 */
import { parseDrumPatterns, type DrumPattern } from './drums';

/** The fields of a content entry these helpers read. */
interface FolderEntry {
  id: string;
  filePath?: string;
  body?: string;
}

/** Path of a file in the entry's folder, in the same form as `import.meta.glob` keys. */
export function entryFilePath(entry: FolderEntry, relativePath: string): string {
  if (!entry.filePath) throw new Error(`Entry "${entry.id}" has no source file`);
  const folder = entry.filePath.slice(0, entry.filePath.lastIndexOf('/'));
  return `/${folder}/${relativePath.replace(/^\.\//, '')}`;
}

/**
 * The patterns of the `drums.md` at `file`, among the raw `files` of a glob, in whole bars of
 * `barSteps` steps (one bar of 4/4 in sixteenths by default), or `undefined` when there is none.
 * A mistake in the file fails the build, naming it.
 */
export function loadDrumFile(files: Record<string, string>, file: string, barSteps?: number): DrumPattern[] | undefined {
  const source = files[file];
  if (source === undefined) return undefined;

  try {
    return parseDrumPatterns(source, barSteps);
  } catch (error) {
    throw new Error(`Invalid drum patterns in ${file}`, { cause: error });
  }
}

/** Whether the page shows a Notes section: the entry's `index.md` has a body beyond the frontmatter. */
export function hasNotes(entry: FolderEntry): boolean {
  return Boolean(entry.body?.trim());
}
