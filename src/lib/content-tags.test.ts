import { describe, expect, it } from 'vitest';
import { contentTags } from './content-tags';

const none = { hasTranscriptions: false, hasChordGrid: false, hasNotes: false };

describe('contentTags', () => {
  it('lists every section in page order when the track has them all', () => {
    expect(contentTags({ hasTranscriptions: true, hasChordGrid: true, hasNotes: true })).toEqual([
      'Relevés',
      'Accords',
      'Notes',
    ]);
  });

  it('lists only the sections the track has', () => {
    expect(contentTags({ ...none, hasTranscriptions: true })).toEqual(['Relevés']);
    expect(contentTags({ ...none, hasChordGrid: true })).toEqual(['Accords']);
    expect(contentTags({ ...none, hasNotes: true })).toEqual(['Notes']);
    expect(contentTags({ ...none, hasChordGrid: true, hasNotes: true })).toEqual(['Accords', 'Notes']);
  });

  it('is empty for a track with nothing beyond its header', () => {
    expect(contentTags(none)).toEqual([]);
  });
});
