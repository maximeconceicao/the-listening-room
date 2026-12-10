/** The fields that set a track's place in the library. */
interface Ordered {
  id: string;
  data: { added: Date };
}

/**
 * Library order: most recently added first. Tracks added the same day are ordered by id,
 * compared code point by code point rather than by locale, so the list stays the same
 * from one build machine to the next.
 */
export function compareNewestFirst(a: Ordered, b: Ordered): number {
  const byDate = b.data.added.getTime() - a.data.added.getTime();
  if (byDate !== 0) return byDate;
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
}
