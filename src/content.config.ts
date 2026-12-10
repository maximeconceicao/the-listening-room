import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { DEFAULT_TUNING } from './lib/facts';
import { TIMECODE_PATTERN, toSeconds } from './lib/timecode';

const timecode = z.string().regex(TIMECODE_PATTERN, 'Expected a timecode such as "1:05" or "1:02:03"');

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
      /** YouTube video ID only, not the full URL. */
      youtube: z
        .string()
        .regex(/^[\w-]{11}$/, 'Expected a YouTube video ID (11 characters), not a URL')
        .optional(),
      key: z.string().optional(),
      scales: z.array(z.string()).default([]),
      bpm: z.number().int().positive().optional(),
      timeSignature: z
        .string()
        .regex(/^\d+\/\d+$/, 'Expected a time signature such as "4/4"')
        .optional(),
      tuning: z.string().trim().default(DEFAULT_TUNING),
      capo: z.number().int().min(1).max(12).optional(),
      transcriptions: z.array(transcription).default([]),
    })
    .refine((track) => track.youtube || track.transcriptions.every((t) => !t.start), {
      message: 'Timecodes require a "youtube" video ID',
      path: ['transcriptions'],
    }),
});

export const collections = { tracks };
