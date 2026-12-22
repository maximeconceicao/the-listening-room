# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primarily the owner: a guitarist using the site as a personal music study notebook. Visitors may find it because it is public on GitHub Pages, but they are not the target audience, so decisions are made for the owner's practice first.

The owner uses track pages in two situations, about equally:

- **Practicing, guitar in hand:** reading chord grids and tabs while playing along with the synced YouTube video.
- **Studying away from the instrument:** reading notes, analysing harmony, listening.

All devices matter (desktop or laptop, tablet on a music stand, phone); none takes priority.

## Product Purpose

A digital garden for studying music: each track gets a page with its metadata (key, scales, tempo, time signature, tuning, capo), a chord grid and song structure, ASCII guitar transcriptions synced to timecodes in a YouTube video, and personal working notes. The library page lists every track, sorted by the date it was added. Success means the owner can quickly find a track and practice or study it without friction.

## Positioning

A personal, curated working notebook rather than a public tab database: the content is the owner's own analysis and transcriptions, written in Markdown and versioned in Git, with each transcription tied to the exact passage of the recording.

## Operating Context

- New tracks are added by creating a folder `artist--title` in `src/content/tracks/` with an `index.md` (frontmatter + notes), an optional `chords.md`, and `tabs/*.txt` ASCII tabs: exports of Guitar Pro files for long transcriptions, or files written in the tab editor page for short ones (riffs, phrases, fixes).
- A rhythm library sits beside the tracks: `src/content/rhythms/<genre>/<rhythm>/` holds an `index.md` (tempo, swing, YouTube examples, notes) and a `drums.md`, one page per rhythm to play its pattern. A track lists the rhythms it plays in its `rhythms` frontmatter. The 125 rhythms are armonai.app's grids played by the kit and nine synthesized hand percussions (shaker, tambourine, clave, congas, bongos, timbales, güiro), in 4/4, 3/4, 2/4, 7/8, 6/8 and 12/8, one or two bars; only those built on an 808 bass line are left out; their titles and notes are the owner's own.
- Two in-browser tools write content files without a backend: the sequencer (`drums.md`) and the tab editor (`tabs/*.txt`). Their work in progress stays in the browser; the owner downloads or copies the file and commits it.
- Practice happens alongside the instrument, with the page's YouTube player playing the passage a transcription covers (start and end timecodes).

## Capabilities and Constraints

- Static site built with Astro, deployed to GitHub Pages under the base path `/the-listening-room/` with trailing slashes. No backend.
- All content lives in `src/content/tracks/` and is validated by the content schema (`src/content.config.ts`): title, artist and date added are required; YouTube is an 11-character video ID only; timecodes need a video; a transcription's end must come after its start.
- Guitar Pro `.gp` sources are never served by the site (they stay visible in the public repo); only `.txt` ASCII exports are displayed.
- Tuning defaults to "Standard" and is shown above transcriptions only.
- Interface and content language: French (`lang="fr"`).

## Brand Commitments

- Name: **The Listening Room**.
- Voice: plain, concise French, notebook-like ("Carnet d'analyses musicales : grilles d'accords, relevés de guitare et notes de travail.").

## Evidence on Hand

- Real track: `src/content/tracks/biga-ranx--montagne/`.
- Placeholder track: `src/content/tracks/cannonball-adderley--autumn-leaves/` (marked as an example to delete; its transcriptions are invented phrases with arbitrary timecodes). Do not treat it as a real transcription.
- No testimonials, audience, or usage data; none should be invented.

## Product Principles

1. The owner's practice comes first; public visitors are a side effect.
2. Usable with a guitar in hand: transcriptions, chords and the player must be readable and reachable without fiddling.
3. Content is plain Markdown and text in Git; the site never needs a backend. Its tools (sequencer, tab editor) only produce files to commit, and stay simple: enough to write with an instrument in hand, never a replacement for Guitar Pro.
4. Works equally on desktop, tablet and phone.
