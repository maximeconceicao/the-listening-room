---
version: 1
slug: "src-components-turntable-astro"
primary_target: "src/components/Turntable.astro"
related_targets: ["src/components/Vinyl.astro","src/components/RecordSleeve.astro"]
---

# Surface brief: turntable, records and sleeves

## Scope
`src/components/Turntable.astro` (masthead object on every page), `src/components/Vinyl.astro` (playing record and library thumbnails), `src/components/RecordSleeve.astro` (record half out of its sleeve in the library and on the 404). The rest of the site (rice-paper notebook, type, grids, tabs) is out of scope and stays as is.

## Mode
Read. The site is a study notebook; the masthead is the frame the world owns, the reading column stays calm.

## Job
Give the notebook one loud, joyful object: the turntable and its records, stuck on the page like stickers. Decorative, hidden from assistive technologies.

## Constraints (confirmed by the owner)
- Records and sleeves change with the turntable, so a track keeps the same record from the library to its page.
- Kept: the arm swings onto the record on a track page; the same label color per track (hash of the title picks the hue).
- Kept by default (not asked to remove): the skipping record on the 404, the view-transition name that keeps the turntable in place between pages.
- Same footprint in the masthead; works from phone to desktop; reduced motion shows the final state.

## Direction contract
- **THESIS:** The turntable is a die-cut cartoon sticker slapped onto a calm notebook: the one playful object on a quiet page. It refuses the realistic product rendering (brushed aluminium, felt, soft studio shadows) the old one was built on.
- **OWN-WORLD:** Thick warm-ink outlines with round joins, flat fills with a single hard cel-shade band, white glint strokes, a white die-cut margin with a soft lifted shadow, a slight tilt. Sunflower-yellow plinth with a tangerine front edge and little feet, chrome-blue platter with a lathe ring and a tomato hub when empty, tomato knob, mint pilot light. Records are ink black with two shine arcs that stay still while the disc turns, and bright candy labels (hue from the title, lifted toward lemon around yellow), no star on the label and no white die-cut margin around the record (owner's change after the first build); the label is two-tone, half its color and half that color mixed with ink, so the spin and the skip show (owner's choice: "Two-tone label"). Sleeves are plain covers in the label color, ink-outlined, with one shade band along the bottom and a glint, without a white die-cut margin and with nothing drawn on them (owner: "Remove the vinyl and the white border on the covers", "keep the vinyl inside the cover, but remove the ones draw on it"); half the real record peeks out and slides further out on hover.
- **STORY:** In the library, every track is a sticker record peeking out of a sticker sleeve that slides further out on hover; on a track page the same record spins on the sticker turntable, the arm swings on with a bounce, the light pops on and notes float up; on the 404 the record skips and the arm jolts.
- **FIRST VIEWPORT:** Masthead: title at left, the tilted sticker turntable at right in the existing slot (7.5 to 14rem wide, 5:4), its top edge level with the first line of the heading block (the title's capitals in the library; the artist line on a track page, "ERREUR 404" on the 404), as Masthead.astro already aligns it. The page's primary action is unchanged (track links in the library, back link on a track).
- **FORM:** seed: none (pinned) — "I want them to be in a cartoon style, fun and playfool. The turntable can look like a sticker" (world); owner's confirmed answers: "Records + sleeves too", "A sticker on the notebook" (the objects are the one loud, joyful thing on an otherwise calm page), keep "Arm swings onto the record" and "Same label color per track" (first-surface experience); later: "Remove the star and the white border on the vinyls".
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Signature interaction
The arm swings onto the record with a cartoon overshoot, the pilot light pops on, and small music notes float up from the spinning record.
