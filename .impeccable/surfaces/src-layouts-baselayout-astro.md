---
version: 1
slug: "src-layouts-baselayout-astro"
primary_target: "src/layouts/BaseLayout.astro"
related_targets: ["src/styles/global.css","src/pages/index.astro","src/pages/404.astro","src/pages/tracks/[slug].astro"]
---

# Surface brief: the whole site in the sticker world

## Scope
Every page and component outside the turntable, records and sleeves (already built, see src-components-turntable-astro.md): global.css tokens and base styles, BaseLayout, BackLink, TrackHeader (artist, facts, tags), YouTubePlayer frame, Transcriptions (setup, timecode keys, tab blocks), ChordGrid (form, section labels, bars frame), track notes prose, library page, 404 page.

## Mode
Read and Operate: a practice notebook used guitar in hand and away from the instrument. Minimal and efficient: comprehension, reachability and reading speed first.

## Constraints (confirmed by the owner)
- "Ensure that the rest of the site follows this new, playful, cartoon-style artistic direction. Keep the site minimalist and efficient."
- Practice zones: "Frame only". Tabs and the chord grid sit in sticker panels with candy badges; chords, barlines and tab text stay plain, high-contrast, same size, monospace.
- Everything else may change ("you are free to change what you want. Keep it coherent").
- 404 label: "Make it a sticker": "Erreur 404" becomes a tilted tomato sticker beside the title, not a label above it.
- Copy, content, routes, behaviors (YouTube timecode playback, hover slide, view transition) unchanged.

## Direction contract
- **THESIS:** The notebook itself joins the cartoon: every piece of the interface is a sticker or a marker stroke on a dotted notebook page, so the turntable is no longer a foreign object. It refuses both the hushed editorial notebook it replaces and a toy-box page where decoration competes with the tabs.
- **OWN-WORLD:** Rice paper with a faint dot grid. Fredoka (rounded, chunky) for headings, labels and controls; Archivo for running text; IBM Plex Mono only for tabs and chords. Ink outlines 2.5px with round corners; panels are white sticker paper with a soft lift; pills for tags and badges; buttons in tomato with one hard cel-shade band at their bottom edge that flattens on press. Sun highlighter behind section headings and on link hover. Sticker palette (sun, tangerine, sky, tomato, mint) now global; ink text on every candy fill.
- **STORY:** The owner opens the library, scans covers and titles in a sticker panel, picks a track, reads the key and tempo on sticker cards, presses a tomato key to play a passage, and reads tabs and the chord grid inside calm white panels.
- **FIRST VIEWPORT:** Unchanged composition: back pill at top, heading block at left in Fredoka, the sticker turntable at right; on a track, the facts as a row of sticker cards under it, then the outlined video. Primary action: track titles in the library; the back pill and timecode keys on a track.
- **FORM:** seed: none (pinned) — extension of the established sticker world (DESIGN.md, North Star "A Sticker on the Notebook") to every surface; owner: "Ensure that the rest of the site follows this new, playful, cartoon-style artistic direction. Keep the site minimalist and efficient."
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
