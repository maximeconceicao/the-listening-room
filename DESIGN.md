---
name: The Listening Room
description: A guitarist's study notebook drawn as cartoon stickers on a dotted page, calm where you read and play.
colors:
  rice-paper: "#f5f2ec"
  dot-grid: "#ddd6c8"
  sticker-paper: "#fffdf7"
  ink: "#2b2a26"
  muted-ink: "#6a655b"
  quiet-line: "#e6e0d5"
  sun: "#ffc93a"
  sun-shade: "#f5ae1f"
  tangerine: "#ff8a3a"
  sky: "#d4e9f7"
  sky-shade: "#8fbbdb"
  tomato: "#ff5e4e"
  tomato-shade: "#d8412f"
  mint: "#2fd39a"
  mint-shade: "#1fae7d"
  cream: "#fff4dc"
  pilot-off: "#d9d1c1"
typography:
  display:
    fontFamily: "Fredoka, ui-rounded, Arial Rounded MT Bold, sans-serif"
    fontSize: "clamp(2.75rem, 1.6rem + 5vw, 5rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Fredoka, ui-rounded, Arial Rounded MT Bold, sans-serif"
    fontSize: "clamp(2.25rem, 1.5rem + 3.2vw, 3.75rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Fredoka, ui-rounded, Arial Rounded MT Bold, sans-serif"
    fontSize: "clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.005em"
  subtitle:
    fontFamily: "Fredoka, ui-rounded, Arial Rounded MT Bold, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.005em"
  label:
    fontFamily: "Fredoka, ui-rounded, Arial Rounded MT Bold, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
  control:
    fontFamily: "Fredoka, ui-rounded, Arial Rounded MT Bold, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1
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
  tab:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  chord:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  sm: "0.5rem"
  md: "0.875rem"
  pill: "999px"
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
  panel:
    backgroundColor: "{colors.sticker-paper}"
    rounded: "{rounded.md}"
  key:
    backgroundColor: "{colors.tomato}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "0.5em 1.05em 0.62em"
  key-quiet:
    backgroundColor: "{colors.sticker-paper}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "0.5em 1.05em 0.62em"
  tag:
    backgroundColor: "{colors.sticker-paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.2em 0.8em 0.25em"
  tag-genre:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.2em 0.8em 0.25em"
  tag-setup:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.2em 0.8em 0.25em"
  fact-card:
    backgroundColor: "{colors.sticker-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1rem 1.5rem"
  rehearsal-mark:
    backgroundColor: "{colors.sticker-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    size: "2.25rem"
  rehearsal-mark-section:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    size: "2.25rem"
  tab-block:
    backgroundColor: "{colors.sticker-paper}"
    textColor: "{colors.ink}"
    typography: "{typography.tab}"
    rounded: "{rounded.md}"
    padding: "1.5rem"
  error-sticker:
    backgroundColor: "{colors.tomato}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.sm}"
    padding: "0.3em 0.7em 0.35em"
  quote-note:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1rem 1.5rem"
  sticker-turntable:
    backgroundColor: "{colors.sun}"
    width: "clamp(7.5rem, 3rem + 16vw, 14rem)"
  record-sleeve:
    size: "5rem"
---

# Design System: The Listening Room

## Overview

**Creative North Star: "A Sticker on the Notebook"**

The page is a notebook of rice paper with a faint dot grid, and everything the owner touches is stuck onto it as a cartoon sticker: white sticker-paper panels with a 2.5px ink outline, round corners and a soft lift; pill tags; tomato keys with one hard shade band along their bottom edge; a stroke of sun highlighter under each section heading. The turntable, its records and their sleeves are the loudest stickers on the page, no longer a foreign object on a quiet one.

The site stays minimalist and efficient because it is a practice notebook used guitar in hand. Color lives in fills, never in text: every candy fill carries ink text and an ink outline, and running text stays Archivo ink on paper. The practice zones are framed, not decorated: tabs and the chord grid sit inside calm white panels, and their contents (tab text, chords, barlines) stay plain, high-contrast, monospace.

This world replaced the hushed editorial notebook of square corners, hairline rules and sage and clay accents, and it equally refuses a toy-box page where decoration competes with the tabs. It also refuses realistic object rendering (brushed metal, felt, soft studio light) for the turntable.

**Key Characteristics:**
- Dotted rice-paper ground; white sticker-paper panels outlined in ink, rounded, softly lifted.
- Fredoka for headings, labels and controls; Archivo for reading; IBM Plex Mono only for tabs and chords.
- Candy fills (sun, tangerine, sky, tomato, mint, cream) always under ink text, never as text color.
- One hard shade band per sticker face, from the turntable's plinth to the press keys.
- Each track owns one label color from its title, the same on its sleeve, its record and the turntable.
- Motion belongs to the stickers (spin, bounce, floating notes, keys that sink); reading surfaces stay still.

## Colors

A warm paper ground with ink, and a bright candy palette used only as sticker fills.

### Primary
- **Tomato** (#ff5e4e) with **Tomato Shade** (#d8412f): press keys (timecodes, the 404 return key) and their bottom shade band; the 404 sticker; the turntable's hub, knob and headshell; the pilot light when the record skips.
- **Sun** (#ffc93a) with **Sun Shade** (#f5ae1f): the highlighter under section headings and hovered links, the sun underline of links (Sun Shade), text selection, section letters in the chord grid, the library row hover wash (22% sun into sticker paper), the turntable's top face and its shade band.

### Secondary
- **Mint** (#2fd39a) with **Mint Shade** (#1fae7d): genre tags; a play key while its passage plays, and its shade band; the pilot light while a record plays.
- **Sky** (#d4e9f7) with **Sky Shade** (#8fbbdb): the setup tag (tuning, capo) above tabs; the turntable's platter, lathe ring and arm pivot.
- **Tangerine** (#ff8a3a): list markers in notes; the turntable's front edge.
- **Cream** (#fff4dc): quotes in notes; the tonearm tube and spindle.

### Neutral
- **Rice Paper** (#f5f2ec): the page ground and theme color.
- **Dot Grid** (#ddd6c8): the 1.5rem dot pattern of the ground. Never text.
- **Sticker Paper** (#fffdf7): panels, fact cards, plain tags, quiet keys, the turntable's die-cut margin, glints and shines.
- **Ink** (#2b2a26): all text, every outline, the focus ring, the video frame ground.
- **Muted Ink** (#6a655b): ledes, artists, labels, chord degrees, repeat marks.
- **Quiet Line** (#e6e0d5): separators between rows inside a panel. Never text.
- **Pilot Off** (#d9d1c1): the shade band of a quiet key; the turntable's pilot light with no record.
- **Candy Labels** (oklch(0.8 0.14 hue)): record labels and sleeve covers. The hue is the FNV-1a hash of the track title mod 360; around lemon (hue 95, within 55°) lightness is lifted by up to 0.09 so yellows stay lemon, not mustard. The record label's shaded half mixes the label with 24% ink; the sleeve's shade band mixes it with 18% ink.

### Named Rules
**The Ink On Candy Rule.** Candy colors are fills, never text: every sun, tomato, mint, sky or cream surface carries ink text and an ink outline, and no candy color is ever set as a text color on the ground.

**The Same Record Rule.** A track's label color and sleeve tilt come from its title through `src/lib/label-color.ts`, never hand-picked, so the record in the library is the record on the turntable.

## Typography

**Display face:** Fredoka (ui-rounded, Arial Rounded MT Bold fallback), 400 to 700. Rounded and chunky: the voice of headings, labels, controls and short data values.
**Text face:** Archivo (Helvetica Neue, Arial fallback). Ledes, notes and artist names in rows: everything read at length.
**Mono:** IBM Plex Mono (ui-monospace fallback), only where alignment carries meaning: tabs and chords.

### Hierarchy
- **Display** (Fredoka 600, clamp(2.75rem, 1.6rem + 5vw, 5rem), line-height 1.02, -0.015em): the site name on the library only.
- **Headline** (Fredoka 600, clamp(2.25rem, 1.5rem + 3.2vw, 3.75rem), line-height 1.02, -0.015em, balanced): every other page title, held to 14 to 18ch.
- **Title** (Fredoka 600, clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem), line-height 1.15): section headings (with the sun highlighter), library track titles on small screens.
- **Subtitle** (Fredoka 500, 1.25rem): h3s, transcription titles; also the artist line above a track title (muted) and fact values (600).
- **Label** (Fredoka 500, 0.875rem, line-height 1.4, 0.01em, muted, sentence case): fact keys, the library count, table column heads, "Structure". Tags use the same size.
- **Control** (Fredoka 600, 0.875rem, line-height 1): keys and the 404 sticker.
- **Lede** (Archivo 400, 1.25rem, line-height 1.5, max 38ch, muted): the one sentence under a page title.
- **Body** (Archivo 400, 1.0625rem, line-height 1.7, measure 68ch): notes and prose.
- **Tab** (Plex Mono 400, 0.875rem, line-height 1.4; 0.75rem below 36rem) and **Chord** (Plex Mono, 1.0625rem, degrees at 0.8125rem muted).

### Named Rules
**The Three Voices Rule.** Fredoka speaks (headings, labels, controls), Archivo explains (anything read as a sentence), Plex Mono transcribes (tabs and chords only). A mono label or a Fredoka paragraph is wrong.

## Layout

One centered column, max 64rem, fluid gutter clamp(1.25rem, 5vw, 3rem); prose holds to 68ch. Spacing scale: 0.25, 0.5, 1, 1.5, 2.5, 4, 6, 9rem; below 40rem the two page-level steps shrink (6rem to 4.5rem, 9rem to 5.5rem) so the video, tabs and grid stay a short scroll apart.

The masthead is the same on every page: a 4rem nav row (the back key on inner pages) above a two-column stage, heading at left, sticker turntable at right, aligned on their top edges with the heading's capitals trimmed (`text-box: trim-start cap alphabetic`). `scrollbar-gutter: stable` keeps the turntable still between pages.

A track page stacks header, fact cards (a wrapping row, each card flexing from 10rem, 1rem apart), tags, the outlined video, transcriptions, chord grid and notes; sections are 9rem apart and open on their highlighted heading, with no rules between them. The library is one panel holding rows 0.5rem in from its edge, separated by quiet lines; from 60rem it becomes a four-column subgrid table (sleeve, title, artist, genres) with column heads aligned to the rows. Breakpoints: 36rem (two bars per line, smaller tabs), 40rem (phone spacing), 60rem (library table).

## Elevation & Depth

Depth is one shallow step: stickers lift off the paper, nothing stacks above that. Panels, fact cards, the video frame, the 404 sticker and code blocks share one soft lift; keys use an inset shade band instead of a cast shadow.

**Shadow Vocabulary**
- **Lift** (`0 1px 1px ink 12%, 0 0.5rem 1rem -0.5rem ink 22%`): panels, fact cards, the video frame, prose code blocks, the 404 sticker.
- **Key shade** (`inset 0 -0.25em 0 tomato-shade` or `pilot-off` on a quiet key; `-0.125em` while pressed): the one hard cel-shade band of a press key.
- **Sticker lift** (`drop-shadow(0 0.4cqi 0.3cqi ink 22%) drop-shadow(0 2.5cqi 3cqi ink 14%)`): the turntable body; the sleeve uses the same pair scaled to its size.
- **Cartoon cast** (`drop-shadow(0.9cqi 1.3cqi 0 ink 22%)`): the tonearm floating above the record.

### Named Rules
**The One Step Rule.** A sticker lifts once off the paper. No stacked shadows, no hover elevation, no glows; a pressed key sinks by flattening its shade band, never by moving its shadow.

## Shapes

Everything is a rounded sticker. Panels, fact cards, the video frame, quotes and code blocks use 0.875rem corners; small stickers (rehearsal marks, the 404 sticker, library rows on hover) use 0.5rem; tags and keys are pills. Outlines are ink: 2.5px on panels, keys and the video frame, 2px on tags, rehearsal marks, quotes and chord-grid barlines; separators inside a panel are 1.5px quiet lines.

The sticker objects draw at a thicker relative stroke (3.5 units on the 200 by 160 turntable grid, 4.5 on the 100-unit sleeve) with round caps and joins, one hard cel-shade band per face and white glints at the top left. Only the turntable has a white die-cut margin; records and covers stop at the ink outline. Stickers stuck by hand sit off square: the turntable at -3deg, the 404 sticker at -6deg, each sleeve at a whole-degree tilt from -3 to 3 picked by its title. Panels and cards that hold content stay square to the page.

## Components

### Keys
Pills to press, like the turntable's knob. Tomato fill, 2.5px ink outline, ink Fredoka 600 at 0.875rem, padding 0.5em 1.05em 0.62em, with a hard tomato-shade band inset along the bottom. Hover lightens the fill 14% toward white; active sinks 0.125em and halves the band (120ms, cubic-bezier(0.2, 0, 0, 1)). The quiet variant is sticker paper with a pilot-off band: the back key in the nav row. Icons are inline SVG at 1em in the key's ink (arrow, play, pause, previous, next, restart, loop, close); play, pause and the skips are filled (`.key-icon.solid`). Uses: timecode keys (tabular numerals), the transport, the 404 return key, the back key.

States: a play key whose passage plays turns **mint** with a Mint Shade band (the pilot light) and shows the pause icon; a switch that is on (loop, a slowed speed) is filled **sun** with a Sun Shade band (`aria-pressed="true"` or `data-on`); a disabled key fades to 40% and stops reacting. An icon-only key (`.key-square`) narrows its side padding to 0.62em.

### Transport
The player of the passage being practiced, shown from the first press of a timecode key until closed: a panel fixed 1rem above the bottom of the screen, as wide as the page column, popping up with the sticker overshoot (420ms). It holds what plays (Fredoka title, muted tabular time and range, and an ink-outlined pill of progress filling with sun, absent for a passage without an end), the transport keys (previous, restart, play/pause in tomato, mint while playing, next) and the options (loop, disabled for a passage without an end; speed cycling 1×, 0,75×, 0,5×; close). Its keys are a size up (1rem) for a guitar in hand. One row from 52rem; below, what plays sits above the keys, with the options pushed right and wrapping onto their own row when the width runs out; below 36rem, keys return to 0.875rem and loop keeps its icon only. While it shows, the page gains bottom padding of its height so it never hides the notes.

### Tags
Small pill stickers: 2px ink outline, Fredoka 500 0.875rem, padding 0.2em 0.8em 0.25em, filled through `--tag-fill`. Sticker paper for plain tags, mint (600) for genres so the difference does not rest on color alone, sky for the tuning and capo setup above tabs.

### Panels and fact cards
`.panel`: sticker paper, 2.5px ink outline, 0.875rem corners, lift. It frames the library list, each fact card (Fredoka label above a 1.25rem 600 value, padding 1rem 1.5rem), the chord-grid sheet and each tab block.

### Chord grid
Rehearsal marks in the form line are 2.25rem paper stickers with a 2px ink outline and 0.5rem corners, Fredoka 600; inside the sheet each section letter is filled sun. Bars run four per line (two below 36rem) between 2px ink barlines; chords are plain Plex Mono with the muted degree beneath. Nothing else is decorated.

### Drum sheet
A pattern's name is a sun rehearsal mark beside its listen key (tomato, mint while playing). The sheet is a panel fitted to its grid: Fredoka instrument names (two-letter codes below 40rem) and the steps of a bar, grouped by beat (four of four in 4/4, four of three on a 12/8 triplet grid, 4 + 4 + 6 in a 7/8), every other beat on a faint band (28% pilot-off into sticker paper), beat numbers muted above. A pattern of several bars stacks them 1.5rem apart, each numbered in the name column ("Mesure 2", the number alone below 40rem). A rest is a dot of the notebook (muted on the beat); a hit a 56% ink square; an accent a full ink square. Steps cap at 2.25rem. While playing, the step that sounds washes mint. In the sequencer the hand percussions fold away under the kit behind a quiet "Percussions" key with a chevron (turned up while open), pinned at the left like the names; it opens by itself when the pattern loaded plays one. In the sequencer the steps are buttons with a 1.5px quiet outline, ink on hover, and keep their 2.375rem whatever the width: when the bar is wider than the column, the panel scrolls it sideways, snapping one beat at a time under the instrument column pinned on paper at its left (codes below 40rem, the names kept for screen readers). Below 40rem wide or 30rem tall, the sequencer's play key and tempo leave the top row for a paper bar under the grid, stuck 1rem above the bottom of the screen while the grid shows (the track page's transport, in place), with clear, download and copy on one row above the grid.

### Tab block
A panel holding ASCII tabs in plain ink Plex Mono 0.875rem, 1.5rem padding (1rem on phones), horizontal scroll, keyboard focusable. Beside a transcription's play key, a quiet "Modifier" key opens it in the tab editor, shown only when the editor can read it.

### Tab editor
The tab block made writable, on its own page. The sheet is a panel fitted to the tab, Plex Mono a size up (1.125rem, 1rem below 40rem, rows 1.75rem) so a fingertip finds a column; the strings' names stay pinned on paper at its left while a long tab scrolls sideways under them. Inside, nothing is decorated: the column under the cursor sits on a faint band (40% pilot-off into sticker paper) so a chord reads at a glance, and the cursor is one cell filled sun, as the site's text selection. Focused, the whole panel takes the focus ring, not the strings inside it. Undo, clear, download (tomato) and copy open the board on one row, undo an icon-only key below 40rem; with a keyboard at hand, a muted Fredoka line of shortcuts follows the sheet, each key a small paper cap in Plex Mono. On a touch screen the shortcuts give way to a pad: a paper panel of quiet keys on a grid of ten (frets 1 to 0; the tab's own symbols in Plex Mono 600 and backspace; four arrows and two wide keys, insert and remove a column), stuck 1rem above the bottom of the screen while the sheet shows, like the sequencer's play bar, and the cursor, brought into view, stops above it.

### Library row
Sleeve, Fredoka title, Archivo muted artist, mint genre tags, inside the library panel. The whole row is the click target; hover washes it 22% sun with 0.5rem corners and slides the record out of its sleeve; keyboard focus draws a 3px ink outline inset on the row.

### Rhythm library
The rhythms page and each rhythm's page have the Sticker Snare in the masthead; on a rhythm's page it plays along with the pattern. The library reaches the rhythms page through the small snare, its first easter egg. The rhythms page stacks the count, a paper search field (a pill with the 2.5px ink outline, Fredoka, shown only with scripts), then the genres as mint tags with their count, linking to their shelf. Each shelf opens on its genre with the sun highlighter and holds one panel of rows, as the library does: a Fredoka title and, at the right, the muted tempo and swing; the whole row is the link and washes 22% sun on hover. A rhythm's page has the genre muted above the title (as the artist above a track's), fact cards (tempo, time signature, swing), the drum sheet, then examples (a panel of rows, each a square play key, the title linking to YouTube, the muted artist and start; the video opens in an outlined 16:9 frame above the list only when asked for), the tracks of the notebook that play it, notes, and the other rhythms of its genre.

### Links and focus
Links are ink with a 2px Sun Shade underline offset 0.25em; hovered, a sun highlighter fills their lower half and the underline turns ink. Focus everywhere: 3px ink outline, 3px offset. Selection is sun under ink.

### Section heading
Fredoka title with a sun highlighter band behind its lower part (55% to 90% of the line), fitted to the text. The library count opts out of it.

### 404 sticker
"Erreur 404" inside the h1, an inline tomato sticker: 2.5px ink outline, 0.5rem corners, lift, Fredoka 600 0.875rem, tilted -6deg, raised 0.55em.

### Notes prose
Archivo body; tangerine list markers; quotes as cream notes with a 2px ink outline and 0.875rem corners; code blocks as panels.

### Video frame
16:9 with a 2.5px ink outline, 0.875rem corners, lift, ink ground behind the embed.

### Sticker Turntable (signature)
The loudest sticker, in the masthead of every page but the rhythms, the sequencer and the tab editor (see Sticker Snare, Sticker Drum Machine and Sticker Guitar), 7.5 to 14rem wide at 5:4, tilted -3deg, with a white die-cut margin and the `turntable` view-transition name so it stays put between pages (450ms, cubic-bezier(0.2, 0, 0, 1)). Sun plinth with one Sun Shade band along the top face's right and front edges, tangerine front edge, ink feet, sky platter with a lathe ring and a tomato hub when empty, tomato knob, pilot light. In the library it is empty and off. On a track page the track's record drops in with an overshoot (500ms), the arm swings on with a bounce (800ms after 450ms), the knob turns, the light pops mint with rays, and three ink music notes, each with a full white sticker edge drawn as a layer under the ink, float up in turn. On the 404 the record skips every 2.4s, the arm twitches, a jolt sparks off the stylus, and the light is tomato, blinking to Pilot Off between 71% and 78% of each period. Reduced motion shows the final state. Its short custom properties map to the global tokens.

### Sticker Snare
The turntable's stand-in on the rhythms page and each rhythm's page, through the masthead's `object` slot: same 200 × 160 grid and 5:4 box, -3deg tilt, sticker lift and `turntable` view-transition name, but its own silhouette, so it never reads as a turntable. A snare drum seen a little from above with two sticks crossed over it, their tips resting on the head. Mint shell between two tomato hoops, the right third in Mint Shade and Tomato Shade, four cream lugs following the curve, a paper glint on the left; a tomato rim around a cream head shaded Pilot Off at the back right. Sticks: sun wood 6 wide in a 12-wide ink outline, a sun bead at the tip. The die-cut margin follows each piece, 7 of paper outside the ink: the drum, and each stick with its bead, drawn under the drum and turning with its stick; nothing fills the gaps between them. While a rhythm's pattern plays, at each step that sounds (any instrument), one stick bounces off the head, left and right in turn (9deg, 200ms), and the head gives (scale 1.02 × 0.9, 160ms); an accent bounces higher (16deg, 260ms, head 0.8) and three ink lines, with their own paper edge, spark where the tip struck and stay there as it lifts (200ms). At fast tempos each move shortens to fit before its part moves again. Reduced motion: nothing moves.

A small one (3rem wide, no view-transition name) is one of the library page's three easter eggs (see Sticker Drum Machine and Sticker Guitar): a wordless link to the rhythm library (its name only for assistive technologies and as a tooltip), stuck at 12deg on the notebook in the header's bottom padding, under the turntable, clear of the lede and the library at every width. Hovered or focused, it straightens and grows to 1.2 with an overshoot (300ms), and its sticks tap once, the left then the right 160ms later (14deg, 380ms). Reduced motion: it only shows its focus outline.

### Sticker Drum Machine
The turntable's stand-in on the sequencer page, on the same terms as the snare (masthead `object` slot, 200 × 160 grid, 5:4 box, -3deg tilt, sticker lift, `turntable` view-transition name). A cartoon drum machine seen from the front: a sky box with 14 corners, its front edge below a seam in Sky Shade, a paper glint at the top left, and no feet, so it never reads as the turntable. At its left sixteen pads, four rows of four, one row per beat as in the sequencer's grid: tomato, tangerine, sun and mint, each pad a small key with a 2.2 ink outline and its shade band at the bottom (Tomato Shade, tangerine with 18% ink, Sun Shade, Mint Shade). At its right a cream screen with four ink level bars, two tomato knobs with their ink mark, and a three-line ink grille. The die-cut margin follows the box, 7 of paper outside the ink. While the sequencer plays, the pad of each step lights with a wash of sticker paper, like the running light of a step sequencer (30% on a rest, 55% on a hit, 80% on an accent); a step that sounds (any instrument) also presses its pad, the face sinking into its shade band (2 units, 3.5 on an accent). Each move takes up to 260ms and shortens at fast tempos to end within two steps. Reduced motion: nothing moves.

A small one (3rem wide, no view-transition name) is the library's second easter egg, a wordless link to the sequencer stuck at -6deg left of the snare, with the same straighten-and-grow on hover or focus; its pads light once in a wave from the top left corner, one diagonal after the other (360ms, 45ms apart).

### Sticker Guitar
The turntable's stand-in on the tab editor page, on the same terms as the snare (masthead `object` slot, 200 × 160 grid, 5:4 box, -3deg tilt, sticker lift, `turntable` view-transition name). A cartoon electric guitar lying across the sticker at -30deg, headstock up and to the right. Double-cutaway body in sky, its lower edge a Sky Shade band, a paper glint on the upper bout; a cream pickguard outlined in ink, two ink pickups, a pilot-off bridge and two tomato knobs. Neck and flared headstock in sun wood with a Sun Shade band along their lower edge, thin ink frets closing up toward the body, a cream nut and six tomato pegs. Six thin ink strings (1.1 wide) run from the bridge to the nut. The die-cut margin follows the body, the neck and the headstock, 7 of paper outside the ink. In the editor, each note written rings its string: a short wobble across it that dies out (1.4 units, 300ms); a tab of another string count is spread over the six. Reduced motion: nothing moves.

A small one (3rem wide, no view-transition name) is the library's third easter egg, a wordless link to the tab editor stuck at -9deg left of the drum machine, with the same straighten-and-grow on hover or focus; its strings ring once from the high one down, a strum (300ms, 35ms apart).

### Sticker Record and Sleeve (signature)
The record: ink disc with two lighter grooves, a two-tone candy label covering a third of the diameter (half the label color, half mixed with 24% ink, so the spin and the 404 skip read), an ink label edge, and two still white shine arcs the disc turns under, spinning one turn per 1.8s when playing. No star on the label, no white margin around the disc. The favicon is the same record. The sleeve: a plain label-color cover, ink-outlined, with one shade band along the bottom (label with 18% ink) and a glint, cropped to its outline with nothing drawn on it; the real record peeks out by half (margin -0.45 of the sleeve size). Sized by `--sleeve-size` (5rem default, 3rem in library rows, 2.25rem in the wide table); `--record-out: 1` on hover or focus slides the record 0.3 of the size further out with a 40deg roll (420ms, cubic-bezier(0.34, 1.56, 0.64, 1)). Cover and record share the sticker-lift shadow and the title-picked tilt.

## Do's and Don'ts

### Do:
- **Do** frame content in `.panel` (sticker paper #fffdf7, 2.5px ink outline, 0.875rem corners, lift) on the dotted rice-paper ground.
- **Do** put ink text and an ink outline on every candy fill (sun #ffc93a, tomato #ff5e4e, mint #2fd39a, sky #d4e9f7, cream #fff4dc).
- **Do** make every pressable action a `.key`: tomato pill with a tomato-shade band, or `.key-quiet` for secondary navigation, with an inline SVG icon when it needs one.
- **Do** keep tabs and chords plain ink Plex Mono inside their panels; decorate the frame, never the content.
- **Do** derive record label colors and sleeve tilts from the track title via `labelColor` and `stickerTilt`.
- **Do** draw any new illustrated object in the sticker grammar: ink outline with round joins, flat candy fills, one hard cel-shade band, white glint, slight tilt, sticker-lift shadow, `aria-hidden`, and a reduced-motion final state.

### Don't:
- **Don't** set candy colors as text color, or put white text on a candy fill.
- **Don't** add a second shadow level, hover elevation or glow; the lift is the only depth.
- **Don't** use mono for labels or headings, or Fredoka for paragraphs.
- **Don't** decorate inside the practice zones: no candy fills, stickers or motion among chords, barlines or tab text.
- **Don't** use text glyphs as icons; draw icons as inline SVG in the key's ink.
- **Don't** put labels above titles; a status like the 404 code is a sticker beside the title.
- **Don't** add a star, mark or white margin to records, or a die-cut margin, window or drawing to sleeve covers.
- **Don't** return to square hairline grids, sage and clay accents, or realistic turntable rendering.
