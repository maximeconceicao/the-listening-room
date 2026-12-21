/**
 * How the rhythms are shelved: `src/content/rhythms/<genre>/<rhythm>/`. The genre is the folder a
 * rhythm sits in, never written in its frontmatter; the rhythm's own folder names its page
 * (`/rythmes/<rhythm>/`), so it can move to another genre without changing its address. Pure
 * functions, apart from astro:content (see rhythms.ts), so they can be tested.
 */

/** The fields of a genre or a rhythm that order them. */
interface Titled {
  id: string;
  data: { title: string };
}

export interface GenreSection<G, R> {
  genre: G;
  /** In alphabetical order of title. */
  rhythms: R[];
}

const FRENCH = new Intl.Collator('fr', { sensitivity: 'base', numeric: true });

/** Alphabetical order of title, as a French reader expects it (É with E); ties by id. */
export function compareTitles(a: Titled, b: Titled): number {
  const byTitle = FRENCH.compare(a.data.title, b.data.title);
  if (byTitle !== 0) return byTitle;
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
}

/** The genre folder of a rhythm's `index.md`: `src/content/rhythms/rock/rock-backbeat/index.md` → `rock`. */
export function genreFolderOf(filePath: string): string {
  const [genre, , file] = filePath.split('/').slice(-3);
  if (genre === undefined || file !== 'index.md') {
    throw new Error(`"${filePath}" is not the index.md of a rhythm folder inside a genre folder`);
  }
  return genre;
}

/**
 * The rhythm folders found in more than one genre, among the paths of every rhythm's `index.md`.
 * The folder names the page, so two of them would collide, one silently replacing the other.
 */
export function duplicateSlugs(indexPaths: string[]): string[] {
  const genresOf = new Map<string, string[]>();
  for (const path of indexPaths) {
    const [genre, slug] = path.split('/').slice(-3, -1);
    if (genre === undefined || slug === undefined) continue;
    genresOf.set(slug, [...(genresOf.get(slug) ?? []), genre]);
  }
  return [...genresOf].filter(([, genres]) => genres.length > 1).map(([slug]) => slug);
}

/** The entries (tracks) whose `rhythms` frontmatter references the rhythm `rhythmId`. */
export function entriesPlaying<E extends { data: { rhythms: { id: string }[] } }>(rhythmId: string, entries: E[]): E[] {
  return entries.filter((entry) => entry.data.rhythms.some((reference) => reference.id === rhythmId));
}

/**
 * The rhythms shelved under their genre, genres and rhythms in alphabetical order. A genre with
 * no rhythm yet is left out; a rhythm whose folder is not a genre (no `index.md` of its own)
 * fails the build.
 */
export function groupByGenre<G extends Titled, R extends Titled>(
  genres: G[],
  rhythms: R[],
  genreOf: (rhythm: R) => string,
): GenreSection<G, R>[] {
  const known = new Set(genres.map((genre) => genre.id));
  for (const rhythm of rhythms) {
    const genre = genreOf(rhythm);
    if (!known.has(genre)) {
      throw new Error(`Rhythm "${rhythm.id}" sits in "${genre}", which has no index.md: add src/content/rhythms/${genre}/index.md`);
    }
  }

  return [...genres]
    .sort(compareTitles)
    .map((genre) => ({
      genre,
      rhythms: rhythms.filter((rhythm) => genreOf(rhythm) === genre.id).sort(compareTitles),
    }))
    .filter((section) => section.rhythms.length > 0);
}

/** Text as the rhythm search compares it: lower case, without accents or punctuation. */
export function searchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Whether every word of `query` starts a word of `text`, both as `searchText` gives them. */
export function matchesSearch(query: string, text: string): boolean {
  const words = searchText(text).split(' ');
  return searchText(query)
    .split(' ')
    .filter(Boolean)
    .every((term) => words.some((word) => word.startsWith(term)));
}
