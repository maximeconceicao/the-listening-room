/** What a track's page holds beyond its header. */
export interface TrackContents {
  hasTranscriptions: boolean;
  hasChordGrid: boolean;
  hasNotes: boolean;
}

/** Tags listed on the home page for a track, in the order its page shows the sections. */
export function contentTags({ hasTranscriptions, hasChordGrid, hasNotes }: TrackContents): string[] {
  const tags = [
    { label: 'Relevés', present: hasTranscriptions },
    { label: 'Accords', present: hasChordGrid },
    { label: 'Notes', present: hasNotes },
  ];
  return tags.filter((tag) => tag.present).map((tag) => tag.label);
}
