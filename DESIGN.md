---
name: The Listening Room
description: A guitarist's quiet study notebook in daylight, with one cartoon sticker turntable stuck on it.
colors:
  rice-paper: "#f5f2ec"
  paper-surface: "#eeeae2"
  soft-ink: "#2b2a26"
  muted-ink: "#6a655b"
  ruled-line: "#b8b0a1"
  barline: "#8f8676"
  quiet-line: "#e0dad0"
  sage-moss: "#4b6343"
  clay: "#94512b"
  sticker-paper: "#fffdf7"
  sticker-sun: "#ffc93a"
  sticker-sun-shade: "#f5ae1f"
  sticker-tangerine: "#ff8a3a"
  sticker-sky: "#d4e9f7"
  sticker-sky-shade: "#8fbbdb"
  sticker-tomato: "#ff5e4e"
  sticker-mint: "#2fd39a"
  sticker-cream: "#fff4dc"
  sticker-off: "#d9d1c1"
typography:
  display:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.75rem, 1.6rem + 5vw, 5rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.25rem, 1.5rem + 3.2vw, 3.75rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  subtitle:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  lede:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.08em"
  data-mono:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1
rounded:
  none: "0px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "1rem"
  "4": "1.5rem"
  "5": "2.5rem"
  "6": "4rem"
  "7": "6rem"
  "8": "9rem"
components:
  tag:
    textColor: "{colors.muted-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.3em 0.75em"
  tag-genre:
    backgroundColor: "{colors.sage-moss}"
    textColor: "{colors.rice-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.3em 0.75em"
  transport-key:
    textColor: "{colors.clay}"
    typography: "{typography.data-mono}"
    rounded: "{rounded.none}"
    padding: "0.4em 0.9em"
  transport-key-hover:
    backgroundColor: "{colors.clay}"
    textColor: "{colors.rice-paper}"
  fact-cell:
    textColor: "{colors.soft-ink}"
    rounded: "{rounded.none}"
    padding: "1rem 1.5rem"
  tab-block:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.soft-ink}"
    rounded: "{rounded.none}"
    padding: "1.5rem"
  rehearsal-mark:
    textColor: "{colors.soft-ink}"
    typography: "{typography.data-mono}"
    rounded: "{rounded.none}"
    size: "2.25rem"
  sticker-turntable:
    backgroundColor: "{colors.sticker-sun}"
    width: "clamp(7.5rem, 3rem + 16vw, 14rem)"
  record-sleeve:
    size: "5rem"
---

# Design System: The Listening Room

## Overview

**Creative North Star: "A Sticker on the Notebook"**

The page is a quiet listening room in daylight: rice paper, soft ink, sage and clay, laid out with the bones of a technical document. Square corners, ruled grids drawn in fine warm-grey hairlines, mono labels like the markings on the back of an amplifier, and a lot of air. Everything a guitarist reads with an instrument in hand (chord grids, ASCII tabs, the spec plate of key, tempo and time signature) lives in this calm register, and it never raises its voice.

On top of that notebook sits exactly one loud object: the turntable and its records, drawn as die-cut cartoon stickers and slapped onto the page at a slight tilt. Thick warm-ink outlines with round joins, flat candy fills with one hard cel-shade band, white glint strokes and a soft lifted shadow; the turntable alone also carries a white die-cut margin, while records and their covers are cut to the ink outline. The sticker family is the only place where saturated color, rounded forms, shadow and playful motion are allowed. It is decorative and hidden from assistive technologies; it carries identity (each track's label color) and joy, never information the reader needs.

The sticker family replaced a realistic product rendering (brushed aluminium, felt, soft studio shadows); that rendering is rejected. The notebook in turn rejects decoration of its own: no gradients, no rounded cards, no shadows anywhere outside the stickers.

**Key Characteristics:**
- Calm rice-paper notebook with brutalist structure: square corners, 1px ruled grids, mono technical labels.
- Two quiet accents with fixed jobs: sage for links, focus and genres; clay for transport actions and setup notes.
- One loud element per page: the sticker turntable in the masthead, plus sticker record sleeves where tracks are listed.
- Each track owns one label color, derived from its title, the same in the library and on its page.
- Motion lives in the stickers (spin, bounce, floating notes); the notebook only fades colors.

## Colors

A warm, low-contrast paper palette with two earthy accents, plus a separate bright candy palette reserved for the sticker objects.

### Primary
- **Sage Moss** (#4b6343): links on hover, the focus ring, filled genre tags, section labels of the chord grid, list markers and blockquote rules, text selection. The notebook's one interactive color.

### Secondary
- **Clay** (#94512b): transport actions (timecode keys, the 404 return key), the transcription setup line, the 404 code. Used for things you press to move through the recording.

### Neutral
- **Rice Paper** (#f5f2ec): the page background, also the theme color. Text on filled sage or clay.
- **Paper Surface** (#eeeae2): tab blocks, code blocks, the video frame before it loads.
- **Soft Ink** (#2b2a26): all body and heading text; also the outline color of every sticker.
- **Muted Ink** (#6a655b): ledes, artists, metadata labels, chord degrees, outlined tags.
- **Ruled Line** (#b8b0a1): grid frames, section rules, tag outlines. Never text.
- **Barline** (#8f8676): chord-grid barlines, which carry meaning and keep 3:1 against the paper.
- **Quiet Line** (#e0dad0): separators between library rows. Never text.

### Sticker palette (the sticker objects only)
- **Sticker Paper** (#fffdf7): the turntable's die-cut margin, glint and shine strokes, the edge of the floating notes, the spindle hole on a thumbnail.
- **Sunflower** (#ffc93a) with **Sun Shade** (#f5ae1f): the turntable's top face and its single cel-shade band.
- **Tangerine** (#ff8a3a): the turntable's front edge.
- **Chrome Sky** (#d4e9f7) with **Sky Shade** (#8fbbdb): platter, arm pivot, lathe ring, the spindle seen through a playing record.
- **Tomato** (#ff5e4e): hub, power knob, headshell, the pilot light when the record skips (blinking to Pilot Off at each jump).
- **Mint** (#2fd39a): the pilot light while a record plays.
- **Cream** (#fff4dc): the tonearm tube and spindle.
- **Pilot Off** (#d9d1c1): the pilot light with no record.
- **Candy Labels** (oklch(0.8 0.14 hue)): record labels and sleeves. The hue is the FNV-1a hash of the track title mod 360; around lemon (hue 95, within 55°) lightness is lifted by up to 0.09 so yellows stay lemon, not mustard. The record label is two-tone: its right half mixes the label with 24% soft ink. Sleeve shade bands mix the label with 18% soft ink.

### Named Rules
**The One Loud Object Rule.** Saturated color belongs to the sticker objects only. If a candy hue appears on text, a rule, a button or a background of the notebook, it is wrong.

**The Accent Jobs Rule.** Sage marks what you navigate (links, focus, genres); clay marks what you press to play (transport keys). Never swap them, never add a third notebook accent.

**The Same Record Rule.** A track's label color and sleeve tilt come from its title through `src/lib/label-color.ts`, never hand-picked, so the record in the library is the record on the turntable.

## Typography

**Sans:** Archivo (Helvetica Neue, Arial fallback), variable 400 to 800. A grotesque with a firm, slightly technical voice for headings and reading text.
**Mono:** IBM Plex Mono (ui-monospace fallback), 400 to 600. Labels, chords, tabs, timecodes, years: everything that reads like a marking or a measurement.

### Hierarchy
- **Display** (700, clamp(2.75rem, 1.6rem + 5vw, 5rem), line-height 1.02, -0.03em): the site name on the library only.
- **Headline** (700, clamp(2.25rem, 1.5rem + 3.2vw, 3.75rem), line-height 1.02, -0.03em, balanced): every other page title (a track's title, the 404 sentence), held to 14 to 18ch.
- **Title** (600, clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem), line-height 1.15, -0.015em): section headings; track titles in library rows on small screens.
- **Subtitle** (500, 1.25rem, -0.01em): h3 inside notes.
- **Lede** (400, 1.25rem, line-height 1.5, max 38ch, muted): the one sentence under a page title.
- **Body** (400, 1.0625rem, line-height 1.7, measure 68ch): notes and prose.
- **Label** (mono 400, 0.75rem, line-height 1.4, 0.08em, uppercase, muted): metadata keys of the spec plate, table column heads, the library count, the back link. Tags use the same face at 0.06em.
- **Data mono** (mono 500, 0.875rem): timecode keys, rehearsal marks. Chords in the grid use mono at body size; tabs use mono at 0.875rem (0.75rem on phones), line-height 1.4.

### Named Rules
**The Marking Rule.** Mono uppercase is for keys and measurements the reader scans (Tonalité, Tempo, column heads, tags), never for sentences or invented headings above titles.

## Layout

One centered column, max 64rem wide, with a fluid gutter (clamp(1.25rem, 5vw, 3rem)); prose holds to a 68ch measure. The spacing scale runs 0.25, 0.5, 1, 1.5, 2.5, 4, 6, 9rem; below 40rem the two page-level steps shrink (6rem to 4.5rem, 9rem to 5.5rem) so the video, tabs and grid stay a short scroll apart.

The masthead is the same on every page: a nav row of fixed height (4rem) above a two-column stage, heading block at left (minmax(0, 1fr)), sticker turntable at right (auto), aligned on their top edges with the heading's capitals trimmed (`text-box: trim-start cap alphabetic`) so the first cap line sits level with the turntable's top. `scrollbar-gutter: stable` keeps the turntable from shifting between short and long pages.

Track pages stack header, video, transcriptions, chord grid and notes, each section opened by a 1px ruled line after a 9rem gap. The library is a ruled list that becomes a four-column subgrid table from 60rem (sleeve, title, artist, genres). Breakpoints observed: 36rem (chord grid to two bars per line, tabs smaller), 40rem (phone spacing, masthead lede full width), 60rem (library table).

## Elevation & Depth

The notebook is flat: no shadows, no layering, depth comes only from paper surface tint and ruled lines. Shadows exist on the sticker objects alone, where they say "this is stuck on top of the paper".

**Shadow Vocabulary**
- **Sticker lift** (`drop-shadow(0 0.4cqi 0.3cqi ink 22%) drop-shadow(0 2.5cqi 3cqi ink 14%)`): the turntable body; the record sleeve uses the same pair scaled to its size (`0 1px 0.5px` and `0 6% 8%` of the sleeve).
- **Cartoon cast** (`drop-shadow(0.9cqi 1.3cqi 0 ink 22%)`): the tonearm floating above the record, a hard flat shadow that always falls the same way.

### Named Rules
**The Flat Paper Rule.** Nothing on the notebook casts a shadow. A shadow means a sticker.

## Shapes

The notebook is square-cornered throughout (no border-radius anywhere): tags, keys, spec cells, tab blocks, the video frame, rehearsal marks. Structure is drawn with 1px lines; the spec plate draws its top and left edge on the container and right and bottom on each cell so rules stay single when cells wrap.

The stickers are the opposite: generously rounded rectangles and circles, outlined in soft ink at a thick stroke (3.5 units on the 200 by 160 turntable grid, 4.5 on the 100-unit sleeve) with round caps and joins, one hard cel-shade band per face, and white glint strokes at the top left. Only the turntable has a white die-cut margin around its outline; record and sleeve stop at the ink outline (the sleeve's viewBox crops to it). Stickers sit off square: the turntable at -3deg, each sleeve at a whole-degree tilt from -3 to 3 picked by its title. Records carry a plain two-tone label (no star or mark); sleeves are plain covers with nothing drawn on them.

## Components

### Tags
Outlined chips in mono label type (0.3em 0.75em, 1px ruled-line border, muted text). Genre tags on a track page are filled sage with rice-paper text, so genre versus tag does not rest on color alone. In a library row, hovering the row turns tag borders and text sage.

### Transport keys
The timecode button of a transcription and the 404 return link: square, 1px clay border, clay mono text (0.875rem, 500), padding 0.4em 0.9em (0.6em 1em on the 404). Hover fills clay with rice-paper text over 120ms. Focus uses the global sage ring.

### Spec plate
A ruled grid of fact cells (key, tempo, time signature, scales, capo): each cell flexes from 10rem, label in mono label type above a 1.25rem 500 value, padding 1rem 1.5rem.

### Chord grid
Rehearsal marks are 2.25rem square mono boxes (ruled border; sage border and text for section labels). Bars run four per line (two below 36rem) between barline-colored 1px rules, chords in mono with the muted degree right under each.

### Tab block
ASCII tabs on paper surface, 1.5rem padding (1rem on phones), mono 0.875rem, line-height 1.4, horizontal scroll, no border.

### Library row
Sleeve, title link (600), muted artist, tags. The whole row is the click target (the title's `::after` covers it); hover turns the title sage and slides the record out of its sleeve; keyboard focus outlines the whole row in sage at 0.5rem offset. Rows are separated by quiet lines under a ruled top line.

### Navigation
The back link is a mono label in the masthead's nav row, muted, sage on hover. Links in prose are ink with a 1px ruled-line underline offset 0.25em, turning sage with a currentColor underline on hover. Focus everywhere: 2px sage outline, 3px offset.

### Sticker Turntable (signature)
The one loud object, in the masthead of every page, 7.5 to 14rem wide at 5:4, tilted -3deg, carrying the `turntable` view-transition name so it stays put between pages (450ms, cubic-bezier(0.2, 0, 0, 1)). Sunflower plinth with a tangerine front edge and ink feet, chrome-sky platter with a lathe ring and a tomato hub when empty, tomato knob, pilot light; the top face carries one Sun Shade band along its right and front edges. In the library it is empty and off. On a track page the track's record drops in with an overshoot (500ms), the arm swings on with a bounce (800ms after 450ms), the knob turns, the light pops mint with rays, and three ink notes with a white edge float up in turn. On the 404 the record skips every 2.4s, the arm twitches and a jolt sparks off the stylus, and the light is tomato, blinking to Pilot Off between 71% and 78% of each 2.4s period. Reduced motion shows the final state.

### Sticker Record and Sleeve (signature)
The record: ink disc with two lighter grooves, a two-tone candy label covering a third of the diameter (half the label color, half that color with 24% ink, so the spin and the 404 skip read), an ink label edge, and two still white shine arcs the disc turns under, spinning at one turn per 1.8s when playing. No star on the label, no white margin around the disc. The sleeve: a plain cover in the label color, ink-outlined, with one shade band along the bottom (label with 18% ink) and a glint, cropped to its outline with no die-cut margin and nothing drawn on it; the real thumbnail record peeks out by half at the right (margin -0.45 of the sleeve size). Cover and record share the sticker-lift shadow and the title-picked tilt. Sized by `--sleeve-size` (5rem default, 3rem in library rows, 2.25rem in the wide table); setting `--record-out: 1` on hover or focus slides the record a further 30% out with a 40deg turn (420ms overshoot).

## Do's and Don'ts

### Do:
- **Do** keep the notebook on rice paper (#f5f2ec) with soft ink (#2b2a26) text and 1px ruled lines (#b8b0a1) for structure.
- **Do** use sage moss (#4b6343) for links, focus and genres, and clay (#94512b) for transport actions only.
- **Do** keep every notebook element square-cornered and shadowless.
- **Do** derive record label colors and sleeve tilts from the track title via `labelColor` and `stickerTilt`.
- **Do** draw any new sticker object in the sticker grammar: ink outline with round joins, flat candy fills, one hard cel-shade band, white glint, slight tilt, sticker-lift shadow, `aria-hidden`.
- **Do** make every sticker animation resolve to its final state under reduced motion.

### Don't:
- **Don't** put sticker colors, rounded corners or shadows on notebook text, buttons, cards or backgrounds.
- **Don't** add a second loud object to a page; the turntable (plus sleeves where tracks are listed) is the only one.
- **Don't** return to realistic turntable rendering: no brushed metal, felt, gradients or soft studio lighting.
- **Don't** add a star, mark or white margin to records, or a die-cut margin, window or drawing to sleeve covers.
- **Don't** use stickers to carry information the reader needs; they are decorative and hidden from assistive technologies.
- **Don't** set sentences or invented labels above titles in mono uppercase; the label style is for metadata keys and measurements.
