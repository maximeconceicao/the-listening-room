import { describe, expect, it } from 'vitest';
import {
  compareTitles,
  duplicateSlugs,
  entriesPlaying,
  genreFolderOf,
  groupByGenre,
  matchesSearch,
  searchText,
} from './rhythm-library';

describe('entriesPlaying', () => {
  const track = (id: string, rhythms: string[]) => ({ id, data: { rhythms: rhythms.map((r) => ({ id: r })) } });

  it('keeps the tracks referencing the rhythm, in their order', () => {
    const tracks = [track('a', ['reggae-one-drop']), track('b', ['rock-backbeat']), track('c', ['ska', 'reggae-one-drop'])];
    expect(entriesPlaying('reggae-one-drop', tracks).map((t) => t.id)).toEqual(['a', 'c']);
  });

  it('finds none when no track references it', () => {
    expect(entriesPlaying('reggae-one-drop', [track('a', [])])).toEqual([]);
  });
});

const entry = (id: string, title: string) => ({ id, data: { title } });

describe('compareTitles', () => {
  it('sorts accented titles with their letter, as a French reader expects', () => {
    const titles = [entry('techno', 'Techno'), entry('electro', 'Électro'), entry('funk', 'Funk et soul')];
    expect(titles.sort(compareTitles).map((t) => t.id)).toEqual(['electro', 'funk', 'techno']);
  });

  it('orders same titles by id, whatever their input order', () => {
    const same = () => [entry('b', 'Rock'), entry('a', 'Rock')];
    expect(same().sort(compareTitles).map((t) => t.id)).toEqual(['a', 'b']);
    expect(same().reverse().sort(compareTitles).map((t) => t.id)).toEqual(['a', 'b']);
  });
});

describe('genreFolderOf', () => {
  it('gives the folder holding the rhythm folder', () => {
    expect(genreFolderOf('src/content/rhythms/rock/rock-backbeat/index.md')).toBe('rock');
  });

  it('refuses a path that is not the index.md of a rhythm folder', () => {
    expect(() => genreFolderOf('src/content/rhythms/rock/rock-backbeat/drums.md')).toThrow(/not the index\.md/);
    expect(() => genreFolderOf('index.md')).toThrow(/not the index\.md/);
  });
});

describe('duplicateSlugs', () => {
  it('finds a rhythm folder shelved in two genres', () => {
    const paths = [
      '/src/content/rhythms/latin/tresillo/index.md',
      '/src/content/rhythms/rock/rock-backbeat/index.md',
      '/src/content/rhythms/afro/tresillo/index.md',
    ];
    expect(duplicateSlugs(paths)).toEqual(['tresillo']);
  });

  it('ignores a path too short to hold a genre and a rhythm folder', () => {
    expect(duplicateSlugs(['index.md', 'index.md'])).toEqual([]);
  });

  it('finds nothing when every rhythm folder is unique', () => {
    expect(duplicateSlugs(['/a/rock/backbeat/index.md', '/a/rock/half-time/index.md'])).toEqual([]);
  });
});

describe('groupByGenre', () => {
  const genres = [entry('rock', 'Rock'), entry('electro', 'Électro'), entry('jazz', 'Jazz')];
  const genreOf: Record<string, string> = { motorik: 'rock', backbeat: 'rock', 'electro-808': 'electro' };
  const rhythms = [entry('motorik', 'Motorik'), entry('electro-808', 'Électro — 808'), entry('backbeat', 'Backbeat')];

  it('shelves the rhythms under their genre, both in alphabetical order', () => {
    const sections = groupByGenre(genres, rhythms, (rhythm) => genreOf[rhythm.id]);
    expect(sections.map(({ genre, rhythms }) => [genre.id, rhythms.map((r) => r.id)])).toEqual([
      ['electro', ['electro-808']],
      ['rock', ['backbeat', 'motorik']],
    ]);
  });

  it('leaves out a genre with no rhythm yet', () => {
    const sections = groupByGenre(genres, rhythms, (rhythm) => genreOf[rhythm.id]);
    expect(sections.map(({ genre }) => genre.id)).not.toContain('jazz');
  });

  it('fails on a rhythm whose folder is not a genre', () => {
    expect(() => groupByGenre(genres, [entry('dembow', 'Dembow')], () => 'reggaeton')).toThrow(
      /src\/content\/rhythms\/reggaeton\/index\.md/,
    );
  });
});

describe('searchText', () => {
  it('drops case, accents and punctuation', () => {
    expect(searchText('Baião / forró — Zabumba')).toBe('baiao forro zabumba');
  });
});

describe('matchesSearch', () => {
  it('matches the start of words, without accents', () => {
    expect(matchesSearch('forro', 'Baião / forró — zabumba et triangle')).toBe(true);
    expect(matchesSearch('elec', 'Électro — 808')).toBe(true);
  });

  it('needs every word of the query', () => {
    expect(matchesSearch('rock half', 'Rock half-time')).toBe(true);
    expect(matchesSearch('rock disco', 'Rock half-time')).toBe(false);
  });

  it('does not match inside a word', () => {
    expect(matchesSearch('ock', 'Rock — backbeat')).toBe(false);
  });

  it('matches everything with an empty query', () => {
    expect(matchesSearch('  ', 'Rock — backbeat')).toBe(true);
  });
});
