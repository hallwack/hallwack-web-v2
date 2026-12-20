---
name: Hallwack Field Notebook
description: One quiet column of short project notes, with ink drawings and working miniatures in Kumo blue.
colors:
  paper: "#ffffff"
  ink: "#20242a"
  soft-ink: "#565b63"
  kumo-blue: "#056dff"
  rule: "#dcdcd8"
  blue-wash: "#056dff12"
  scroll-thumb: "#b9bcc2"
  demo-booking: "#1668d6"
  demo-break: "#c92a33"
  demo-other: "#7c3aed"
  paper-dark: "#0a0b0d"
  ink-dark: "#e4e5e8"
  soft-ink-dark: "#a2a7b0"
  kumo-blue-dark: "#3d8bff"
  rule-dark: "#333740"
  blue-wash-dark: "#3d8bff1f"
  scroll-thumb-dark: "#454a54"
typography:
  display:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2rem, 6vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.2
  lead:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.65
  meta:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.65
  hand:
    fontFamily: "Kalam, cursive"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.65
  margin-note:
    fontFamily: "Kalam, cursive"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  slot-label:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.65
  track-title:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.65
  plate-coord:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.4
  log:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.65
  log-payload:
    fontFamily: "ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  sm: "3px"
  md: "6px"
  demo: "8px"
  lg: "10px"
  round: "50%"
spacing:
  row: "0.875rem"
  entry: "1.25rem"
  gutter: "1.5rem"
  note: "2rem"
  section-narrow: "4rem"
  section: "5.5rem"
components:
  text-link:
    textColor: "{colors.kumo-blue}"
  action-link:
    textColor: "{colors.kumo-blue}"
    padding: "0.6rem 0"
  field-note:
    padding: "2rem 0 2.25rem"
  ledger-row:
    padding: "0.875rem 0"
  hand-note:
    textColor: "{colors.kumo-blue}"
    typography: "{typography.hand}"
  margin-note:
    textColor: "{colors.kumo-blue}"
    typography: "{typography.margin-note}"
    width: "10rem"
  plate-piece:
    textColor: "{colors.kumo-blue}"
    rounded: "{rounded.sm}"
  add-slot:
    textColor: "{colors.kumo-blue}"
    backgroundColor: "transparent"
    typography: "{typography.slot-label}"
    rounded: "{rounded.sm}"
  add-slot-hover:
    backgroundColor: "{colors.blue-wash}"
  text-button:
    textColor: "{colors.kumo-blue}"
    typography: "{typography.meta}"
    padding: "0.6rem 0"
  text-button-disabled:
    textColor: "{colors.soft-ink}"
  delete-piece:
    textColor: "{colors.soft-ink}"
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    size: "1.75rem"
  delete-piece-hover:
    textColor: "{colors.kumo-blue}"
    backgroundColor: "{colors.blue-wash}"
  spotify-card:
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0.5rem"
  demo-event-booking:
    backgroundColor: "{colors.demo-booking}"
    textColor: "#ffffff"
    rounded: "4px"
    padding: "0.125rem 0.25rem"
  demo-event-break:
    backgroundColor: "{colors.demo-break}"
    textColor: "#ffffff"
  demo-event-other:
    backgroundColor: "{colors.demo-other}"
    textColor: "#ffffff"
  log-row:
    textColor: "{colors.ink}"
    typography: "{typography.log}"
    padding: "0.3rem 0"
  stack-row:
    padding: "0.875rem 0"
  theme-toggle:
    textColor: "{colors.ink}"
    backgroundColor: "transparent"
    rounded: "{rounded.round}"
    size: "2.75rem"
  theme-toggle-hover:
    backgroundColor: "{colors.blue-wash}"
---

# Design System: Hallwack Field Notebook

## Overview

**Creative North Star: "The Field Notebook"**

A developer's own field notebook: one narrow column on plain paper, white by day and near-black at night, where each piece of work is a short written note, shown with a small ink drawing beside it or a working miniature below it. Text carries the page. Ruled lines separate entries, Kumo blue is the pen, and the drawings are line work of a single hand.

The personal quality comes from small things: short handwritten notes in the margin, and pieces of steel plate that can be drawn on. The system refuses the portfolio built from a greeting, a row of buttons and a grid of cards.

**Key Characteristics:**
- One centred column, read top to bottom
- Flat paper with ruled dividers, no containers around notes
- One accent, Kumo blue, shared by links and drawings
- Line drawings and working miniatures in place of screenshots and photography
- Little motion: a demo unfolds when opened and moves only when operated, and night sparks twinkle in dark mode

## Colors

A pen-on-paper palette in two themes: paper, ink and one Kumo blue. Each role is a `light-dark()` pair; the values below are light then dark, and the frontmatter carries dark values with a `-dark` suffix. Component references name the light token and resolve to its pair.

### Primary
- **Kumo Blue** (#056dff / #3d8bff): links, focus rings, drawing strokes, marks on plate pieces, text buttons, the handwritten notes and text selection.

### Neutral
- **Notebook Paper** (#ffffff / #0a0b0d): the page ground, and the text colour on a blue selection.
- **Ink** (#20242a / #e4e5e8): body and heading text, plate piece borders, the closing rule above the footer.
- **Soft Ink** (#565b63 / #a2a7b0): dates, employers, stack lines, captions, plate piece coordinates and the stack descriptions.
- **Ruled Line** (#dcdcd8 / #333740): dividers between entries and the dashed outlines of empty plate slots and the Spotify card.
- **Blue Wash** (#056dff12 / #3d8bff1f, the blue at about 7% and 12% opacity): hover ground of add slots, delete buttons and the theme toggle, and the ground behind album art.
- **Scroll Thumb** (#b9bcc2 / #454a54): the scrollbar thumb only.

### Product Demo Only
Event colours of the scheduling calendar example, with white text, the same in both themes. They belong to the product being illustrated, not to the site.
- **Booking** (#1668d6), **Break** (#c92a33), **Other** (#7c3aed): event chips inside the calendar example.

### Named Rules
**The One Pen Rule.** Kumo Blue is the only accent of the site: drawings, marks, links and text buttons use it. Frames, the theme toggle and the Spotify card title are Ink; a delete button stays Soft Ink until hover. There is no second accent in either theme. A product demo may carry its own data colours, which never leave the demo.
**The Paired Token Rule.** Every site colour is defined as a light and dark pair (demo event colours excepted), so a surface written with the tokens works in both themes. The theme follows the system until the visitor picks one with the toggle, and print is always light.

## Typography

**Display and Body Font:** Schibsted Grotesk (with system-ui, sans-serif), self-hosted, weights 400 to 600.
**Hand Font:** Kalam 400 (with cursive), self-hosted.

**Character:** A plain, readable grotesk does all the writing. Kalam is the handwritten aside in the margin, never the voice of the page.

### Hierarchy
- **Display** (600, fluid 2 to 2.5rem, 1.2, -0.025em): the name, once.
- **Headline** (600, 1.1875rem, 1.2, -0.01em): section headings, in sentence case.
- **Title** (600, 1rem, 1.2): note, entry and project headings. Ledger rows step down to 0.9375rem.
- **Lead** (400, 1.125rem, 1.45): the one-line role under the name.
- **Body** (400, 0.9375rem, 1.65): prose, inside the 34rem column.
- **Meta** (400, 0.8125rem): employer and date lines, stacks, captions and text buttons. Dates use tabular figures.
- **Hand** (Kalam 400, 0.9375rem, rotated -1.2deg from the left): the local-time line in the header.
- **Margin Note** (Kalam 400, 0.875rem, 1.4, rotated -1.5deg): short asides beside a field note.
- **Slot Label** (400, 0.8125rem, Kumo Blue): the "Add" labels in empty plate slots; 0.75rem at 36rem and below.
- **Log** (400, 0.75rem) and **Payload** (system monospace, 0.6875rem, Soft Ink): the message log in the NFC simulation. Monospace is for literal machine data only.
- **Track Title** (600, 0.875rem): the song name in the Spotify card.
- **Plate Coordinate** (400, 0.6875rem, 1.4, Soft Ink, tabular): the position on each plate piece.

### Named Rules
**The Margin Note Rule.** Handwriting appears sparingly, as one short personal sentence in Kumo Blue. It is never used for headings, labels or body copy, and the page reads complete without it.

## Layout

A single centred column: 34rem wide, with at least 1.5rem of space on each side. Top padding is 4rem and bottom padding 5rem; the first section follows the header by 3rem. Sections and the footer are separated by 5.5rem, which drops to 4rem at 36rem and below. Within a section, entries stack under 1px rules with 0.875 to 2rem of padding.

A field note is two columns, text beside an 8.75rem drawing with a 2rem gap; a wide object such as the plate spans both. At 36rem and below the note becomes one column and the drawing shrinks to 7.5rem. Margin notes hang in the left gutter, 1.75rem outside the column, 10rem wide and right-aligned; at 66rem and below they move inline, left-aligned, under the employer line. At 59rem and below top padding becomes 3.75rem, clearing the theme toggle. The toggle sits 0.75rem from the top and right of the page, outside the column. Headings balance and paragraphs use pretty wrapping.

The system spans two pages in the same column, and moving between them cross-fades over 0.4s (at once with reduced motion). The home page carries the header, the lead notes with their working miniatures (plate, calendar, NFC reader), then a link row (a 1px rule, 1rem above it: the "All 14 projects" button) to the projects page, followed by Open source, Work, Study, Stack and the footer. The projects page opens with a back link above its heading, gives the detailed notes with drawings and one demo (point of sale, closed by default), then the ledger and the same footer.

## Elevation & Depth

Flat, with one exception: the Spotify card is lifted, with a top highlight and a soft shadow. There are no other depth shadows or raised surfaces. Separation comes from space and ruled lines. The calendar example uses a 1px Paper ring to separate overlapping event chips.

### Named Rules
**The Flat Paper Rule.** Nothing lifts off the page. Hover changes a line weight, a slot's wash and outline or a drawing's ink, never height.

**The Footer Coast.** A public-domain Whistler coast line (1854–55) runs across the foot of both pages, tinted Kumo Blue at low opacity (a little stronger in dark mode), behind everything and below the contact block (a separate image file, so it does not delay the first paint). It is the only borrowed artwork; hidden in print.

**Still Drawings.** Ink drawings do not animate, and the header has no drawn figure (removed at the owner's request).

**The Contribution Grid.** Under Open source, 26 weeks of GitHub contributions as small squares in four strengths of the accent (empty days in Wash), with a one-line total and a profile link. Hovering or tapping a day shows an Ink tooltip with its count and date that follows the pointer, fading and growing in and out (at once with reduced motion). The grid spans the column; on touch screens each day is at least 1.5rem, so the grid scrolls sideways, starting at the newest week. Clicking or tapping a day opens a popover below it (Paper, 1px Ruled Line), which grows out of the square and slides across to the next one picked (no motion when reduced) listing the public repositories worked on; private ones are only counted, never named. Arrow keys move between days, Enter opens, Escape closes. The squares fill in week by week when first scrolled into view, and a hovered square grows slightly; both off under reduced motion. Real data only: hidden when unavailable, labelled sample data in local preview.

**The Night Sparks.** In dark mode between 18:00 and 06:00 local time, twelve small four-point stars in Kumo Blue, at 40% opacity and placed at random on each visit, twinkle in the side margins, behind everything and never over the text column. As the page scrolls they drift with parallax, larger ones faster, and wrap around the screen. Still under reduced motion; hidden in print.

## Shapes

Lines are drawn, not constructed. Drawings use unfilled strokes with round caps and joins (1.6px in plate marks, 1.6 in the illustrations), in slightly irregular paths. Plate pieces are boxes with a 1.6px Ink border and 3px corners; an empty neighbouring slot is a 1px dashed Ruled Line box with the same corners. Dividers are straight 1px rules; the footer opens with a 2px Ink rule. Nothing is pill-shaped or filled; the only circle is the theme toggle's hit area. Corners step up with the object: 3px on plate controls, 6px on album art, 10px on the Spotify card. Inside the calendar example, event chips are 4px, its button group and tabs 6px and the tab track 8px.

## Components

### Links and Actions
Plain underlined text in Kumo Blue, with no button chrome.
- **Default:** 1px underline, offset 0.22em.
- **Hover:** underline thickens to 2px.
- **Focus:** 2px blue outline, 3px offset (all focusable elements).
- **Action row:** wrapping inline links, 1.5rem column gap, 0.6rem vertical padding.
- **Header actions:** the home header is the exception. "Email me" is a filled button (the Kumo Blue gradient with a fine top highlight) with an envelope icon, "View CV (PDF)" an outlined one with a page icon, both 2.25rem tall with 8px corners and 0.8125rem text; GitHub is an icon alone in an outlined 2.25rem square (below 22rem the "(PDF)" is read out but not shown, so the three stay on one row), named for screen readers and by a tooltip. They are links styled as buttons, and the only filled buttons outside the point-of-sale demo. Outlined buttons of the same size also carry the footer's CV and GitHub links (with their icons) and "All 14 projects" (with an arrow after the label).

### Field Note
The signature entry: title, employer and date line, short first-person paragraph, stack line, an optional source link (0.8125rem), and either a drawing beside the text or a miniature across the full width. A 1px rule on top, no box, no background.

### Ledger Row
The compact form for further work: title left, year right in Soft Ink tabular figures, one-sentence description below ending with the employer in Soft Ink, then a stack line in Soft Ink.

### Ink Drawing
Inline SVG with `fill: none`, Kumo Blue stroke, every path set to `pathLength="1"`. Drawings are static.

### Handwritten Notes
Single Kalam sentences in Kumo Blue, slightly tilted: the local-time line in the header and margin notes beside some field notes. Not every entry gets one.

### Back and More Links
Ordinary underlined text links. The back link sits above the page heading; the "more" link closes a section under a 1px Ruled Line.

### Blog
A list at `/blog` (title, date and summary between 1px rules) and a page per post, in the same column. Post bodies are Markdown, styled by `.post` in `src/styles.css`: the site's type and tokens, monospace only for code.  A post with two or more `##`/`###` headings gets an "On this page" list: sticky in the right margin from 66rem, above the body below that, the current section in Kumo Blue. A post ends with up to three other posts, newest first, under "Other posts". Once a post is published, the home page gains a "Writing" section after Stack: the three newest posts between 1px rules (linked title, date at the right, summary below) and an "All posts" button like "All 14 projects", arrow included.

### Spotify Card
A small live status in the header: a 2.75rem square of album art with title and artist on one truncated line each, the Spotify mark at the right in Spotify green (#1ED760, the brand's colour, used for nothing else), a 1px divider, and a state line in Soft Ink, which adds the position in the song while one is playing and, a last line naming and linking the album or public playlist the song was played from. Hovering or focusing that name opens a ruled list of the playlist's first five songs above it, where Spotify allows reading them. It is at most 22rem wide, a lifted surface: a 1px Ruled Line frame with 10px corners, a faint top-to-bottom gradient, a highlight on its top edge and a soft shadow under it. The track row and the album or playlist name are separate links; under a mouse the card rises 2px and its shadow deepens over 0.25s (at once with reduced motion), and when it holds a link the frame turns Kumo Blue. It stays hidden until there is something to show, and a local preview shows a labelled placeholder. While a song plays, hovering the card with a mouse shows a 6rem vinyl record that grows in, follows the pointer and shrinks away on leaving, the cover as its label; it turns unless reduced motion is set, and Escape dismisses it.

### Expandable Demo
Each home page demo (plate, calendar, card reader) sits under its note in a native details element. The plate is open by default; the other two are closed. The summary is a small blue text link with a chevron that turns when open, reading "Try the …" or "Close the …". The closed calendar and card reader add a plain Soft Ink hint after the link saying what you can do. The closed note keeps its ink drawing beside the text. The demo unfolds and folds over 0.45s (at once with reduced motion or where the browser cannot). Hidden in print.

**Button edge and size.** An outlined button is framed in Ink at 30% over Paper, darker than a Ruled Line, 50% on hover, and Ruled Line when disabled. Buttons grow from 2.25rem to 2.75rem tall on touch screens.

**Demo actions.** Each demo lifts only its main actions into buttons: "Add booking" and "Add break" in the calendar, "Tap card" and "Lift it too fast" in the card reader, and "Play an order" in the point of sale, all outlined. Filled blue is kept for "Email me" and, inside the point-of-sale product, "Take payment". "Undo", "Start again" and "Load more" stay text buttons.

### Scheduling Calendar (product demo)
A working miniature of one client feature, spanning the full note width at 0.8125rem. It has a title with Prev and Next buttons, a tab track (Day, Week, Month, Resource, List) on Blue Wash with the chosen tab on Paper, ruled grids in 1px Ruled Line, coloured event chips that drag (or move with arrow keys) across times, days and barbers, "Add booking", "Add break" and "Start again" text buttons (an added event lands in a random free slot on screen and is ringed briefly), an × on each chip outside Month view to remove it; the List view shows ten rows with a "Load more" button that unfolds the rest and then reads "Show less", a live status line and a note that the bookings are made up. Its chrome uses the site tokens; only the chips use the demo colours. Days outside the month sit on Blue Wash. Week view keeps readable columns and scrolls sideways on narrow screens, with the hours pinned. "Start again" eases the height, pops back only the events that had gone or moved, and fades out added ones. The add and start-again buttons sit above the view, so a growing list never moves them. The chosen tab's Paper slides to the next tab picked, that view slides in from its side and the height eases; a new date fades in (Prev and Next slide from their side), an added chip grows in, a moved one slides to its place and a removed one fades; none of this with reduced motion. Hidden in print.

### Point-of-Sale Simulation (product demo)
Three station screens side by side (Cashier, Kitchen / bar, Waiter), each a 1.6px Ink frame with 10px corners and a fixed height; stacked at 36rem and below. A full-width Menu card sits above them; picking from its made-up items adds to the cashier's order, and after payment the order card then travels to the kitchen/bar screen, on "Mark ready" to the waiter, and on "Served" fades away. Items pop into the till as they are added, a screen's frame lights Kumo Blue as a card lands, and the cards left in a queue slide up. "Play an order" steps one order through by itself (the visitor's picked items if there are any), can be stopped, and is off while a payment made by hand runs; "Start again" sits with it above the screens. Cards move at once with reduced motion. Its buttons illustrate the product and stay inside the demo (8px corners): menu items are outlined with a plus, "Take payment" is filled with a gradient of Kumo Blue (deepening downwards in light, lifting upwards in dark), with a fine highlight on its top edge and Paper text (the one gradient on the site), "Mark ready" and "Served" are outlined and span their card, and it shows a spinner while the pretend payment runs. At 36rem and below, Total and "Take payment" move to an order bar under the menu that sticks to the bottom of the screen and reports when an order is sent. Hidden in print.

### NFC Simulation (product demo)
A miniature of the card reader middleware: a 12rem line drawing (Ink reader, blue card) beside a newest-first log of at most four messages, with outlined buttons "Tap card" or "Remove card" and "Lift it too fast", a live status and a note that the card numbers are made up. Log rows sit under 1px rules: event name in 600, time at right, payload below in monospace. The card slides onto the reader over 0.4s and the read marks fade in; with reduced motion both change at once. One column at 36rem and below; hidden in print.

### Stack List
A definition list under Stack: a 600 label in a 7rem column, the tools beside it, and sometimes a Soft Ink sentence at 0.8125rem. 1px rules between rows; one column at 36rem and below.

### Theme Toggle
An icon button in the page's top right corner: a 2.75rem circle with a 1.25rem moon (in light) or sun (in dark), drawn as 1.6 round-capped Ink strokes. Hover shows Blue Wash; focus uses the standard blue outline. Its label names the mode it switches to. Switching cross-fades the page over 0.4s, or changes at once with reduced motion. The choice is remembered, and the button appears only when script runs. It is hidden in print. Hover or keyboard focus shows a small Ink tooltip with its label, as on the plate delete button; Escape dismisses it.

### Practice Plate
A small map of steel plate pieces that the visitor can extend, trim and draw on. It is a 4 by 4 grid of slots, 2:1.25 (square at 36rem and below) with a 0.5rem gap (0.3125rem narrow). Each piece shows its coordinate in the top left (right is +x, down is +y), and the map starts from two pieces with one sample mark each.
- **Piece:** freehand drawing surface with a crosshair cursor; strokes are 1.6px Kumo Blue with round caps. It is focusable, and Enter or Space adds a sample mark.
- **Add slot:** dashed Ruled Line box labelled "Add left", "Add right", "Add top" or "Add bottom", shown only beside an existing piece. Hover turns the outline solid over Blue Wash.
- **Delete:** a trash icon button in the top right of every piece except (0, 0), 1.75rem (1.5rem narrow), Soft Ink on Paper; hover turns it blue on Blue Wash. Undo restores the piece and its marks. An added piece grows in, a deleted one fades, and "Undo" fades only what changes, never blanking a piece that stays, and "Start again" pops in only the pieces that had gone or changed (at once with reduced motion).
- **Text buttons:** "Undo" and "Start again", underlined blue text with no chrome, 1.5rem apart. Disabled is Soft Ink with no underline.
- **Caption:** a live status line and a Soft Ink note that this is a sketch with made-up marks.

The plate appears only when script runs, and is hidden in print.

## Do's and Don'ts

### Do:
- **Do** keep content in the single 34rem column, separated by space and 1px Ruled Line dividers.
- **Do** illustrate work with line drawings in the same pen (Kumo Blue, unfilled, round caps) or a small working miniature labelled as made-up.
- **Do** write actions as underlined text, whether link or button; icon buttons are limited to the theme toggle, deleting a plate piece and the GitHub link in the home header, and filled or outlined buttons to the header actions, the footer, "All 14 projects" and the main actions of the demos.
- **Do** take colours from the paired tokens and check both themes.
- **Do** label a product demo as made-up and keep its data colours inside it.
- **Do** keep handwriting to a rare margin note.
- **Do** keep drawings static and fully visible without script. The record on the Spotify card is the one thing that moves on hover.

### Don't:
- **Don't** build the greeting, button row and card grid portfolio.
- **Don't** wrap notes or ledger rows in cards; a frame belongs to a distinct object such as a plate piece or the Spotify card.
- **Don't** add a second accent colour or gradient decoration to the site.
- **Don't** add depth shadows or raised surfaces beyond the Spotify card.
