import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { gridIssues } from './lib/drum-grid';
import { MAX_BPM, MAX_SWING, MIN_BPM, STEPS_PER_BEAT } from './lib/drums';
import { DEFAULT_TUNING } from './lib/facts';
import { TIMECODE_PATTERN, toSeconds } from './lib/timecode';

const timecode = z.string().regex(TIMECODE_PATTERN, 'Expected a timecode such as "1:05" or "1:02:03"');

/** YouTube video ID only, not the full URL. */
const youtubeId = z.string().regex(/^[\w-]{11}$/, 'Expected a YouTube video ID (11 characters), not a URL');

const timeSignature = z.string().regex(/^\d+\/\d+$/, 'Expected a time signature such as "4/4"');

const transcription = z
  .object({
    title: z.string().min(1),
    /** Path to the ASCII export, relative to the track folder (e.g. `tabs/theme.txt`). */
    file: z
      .string()
      .regex(/^[\w./-]+\.txt$/, 'Expected a relative path to a .txt file, e.g. "tabs/theme.txt"')
      .refine((path) => !path.split('/').includes('..'), 'Path must stay inside the track folder'),
    start: timecode.optional(),
    end: timecode.optional(),
  })
  .refine((t) => !t.end || t.start, { message: '"end" requires "start"', path: ['end'] })
  .refine((t) => !t.start || !t.end || toSeconds(t.end) > toSeconds(t.start), {
    message: '"end" must be after "start"',
    path: ['end'],
  });

const tracks = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: './src/content/tracks',
    // The folder name is the slug: `bill-evans--waltz-for-debby/index.md` → `bill-evans--waltz-for-debby`.
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z
    .object({
      title: z.string().min(1),
      artist: z.string().min(1),
      added: z.coerce.date(),
      album: z.string().optional(),
      year: z.number().int().min(1000).max(9999).optional(),
      genres: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      youtube: youtubeId.optional(),
      key: z.string().optional(),
      scales: z.array(z.string()).default([]),
      bpm: z.number().int().positive().optional(),
      timeSignature: timeSignature.optional(),
      /** Rhythms of the rhythm library the track plays: its page is listed on theirs. */
      rhythms: z.array(reference('rhythms')).default([]),
      tuning: z.string().trim().default(DEFAULT_TUNING),
      capo: z.number().int().min(1).max(12).optional(),
      transcriptions: z.array(transcription).default([]),
    })
    .refine((track) => track.youtube || track.transcriptions.every((t) => !t.start), {
      message: 'Timecodes require a "youtube" video ID',
      path: ['transcriptions'],
    }),
});

/*
 * The rhythm library: `src/content/rhythms/<genre>/index.md` for each genre, and inside it a
 * folder per rhythm, `<genre>/<rhythm>/index.md` (frontmatter, then notes) with its `drums.md`.
 * The genre is the folder a rhythm sits in (see src/lib/rhythm-library.ts).
 */
const genres = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: './src/content/rhythms',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z.object({
    title: z.string().min(1),
  }),
});

const example = z.object({
  title: z.string().min(1),
  artist: z.string().min(1),
  youtube: youtubeId,
  /** Where the rhythm can be heard in the video. */
  start: timecode.optional(),
});

const rhythms = defineCollection({
  loader: glob({
    pattern: '*/*/index.md',
    base: './src/content/rhythms',
    // The rhythm's folder is the slug, whatever its genre: `rock/rock-backbeat/index.md` → `rock-backbeat`.
    generateId: ({ entry }) => entry.split('/')[1],
  }),
  schema: z
    .object({
      title: z.string().min(1),
      bpm: z.number().int().min(MIN_BPM).max(MAX_BPM),
      timeSignature,
      /** The steps the tempo counts as one beat: 4, sixteenths, by default; 3 for the triplet grid of a 12/8. */
      stepsPerBeat: z.number().int().min(1).max(12).default(STEPS_PER_BEAT),
      /** How an odd meter groups its notes into beats, e.g. "2+2+3" in 7/8 (see src/lib/drum-grid.ts). */
      grouping: z.string().optional(),
      /** In percent: how late the off-beat sixteenths sound, 50 being the triplet (see `swingDelay`). */
      swing: z.number().int().min(0).max(MAX_SWING).default(0),
      /** Recordings to hear the rhythm in. */
      examples: z.array(example).default([]),
    })
    .superRefine((rhythm, context) => {
      for (const { field, message } of gridIssues(rhythm)) {
        context.addIssue({ code: 'custom', message, path: [field] });
      }
    }),
});

export const collections = { tracks, genres, rhythms };
