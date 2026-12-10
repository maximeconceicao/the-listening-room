import { getCollection, type CollectionEntry } from 'astro:content';

export type Track = CollectionEntry<'tracks'>;

/** All tracks, most recently added first. */
export async function getTracks(): Promise<Track[]> {
  const tracks = await getCollection('tracks');
  return tracks.sort((a, b) => b.data.added.getTime() - a.data.added.getTime());
}

/** URL of a track's detail page, honoring the configured base path. */
export function trackUrl(track: Track): string {
  return `${import.meta.env.BASE_URL}tracks/${track.id}/`;
}
