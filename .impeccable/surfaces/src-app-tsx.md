---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/pages"]
---

## Scope

The whole app and its screens: home (the list of dishes), a dish's page, a cook's page, the dish picker, the recipe-source sheet, הגדרות. Mode: Operate. Platform: iOS Home Screen web app, Ionic iOS mode, Hebrew RTL, designed at 375×647 first (iPhone SE). Build path: code-led; the chosen sketch is `.impeccable/mocks/decision/look-fridge.html`.

## Audience and job

The owner, who cooks at home. Before cooking: open the dish and read what they told themselves to change. While cooking, phone on the counter and hands busy: glance at the note and the last method, jot what they did. After eating: one word for how it came out and a note for next time.

## Direction contract

THESIS: The note for next time is a white note under a magnet, first and biggest on the dish; every cook below it is one quiet row. Refuses the category default of a recipe card where a hero photo and an ingredients list lead and the cook's own notes sit at the bottom.

OWN-WORLD: Fridge-door ground #edf0ef; white panels #ffffff at 18 to 22px radius with one soft shadow; ink #16191b, soft ink #5d6367, hairline #e2e6e5; basil green #17804a as the only accent, on the magnet, the next-time label and the main button; verdict words as ink pills on #e7f1eb. Heebo throughout, weight 800 for titles; the owner's next-time note alone in Playpen Sans Hebrew 500. The magnet is a round green disc with a soft highlight and shadow. No paper texture, tilt, tape, patterns or ornaments; navigation and controls stay standard iOS.

STORY: The owner opens a dish and reads their own note before anything else, sees how the last cook went, taps once for a new cook, and after eating leaves the next note under the magnet.

FIRST VIEWPORT: On a dish, 20px status strip on the ground; a 44px row with back to תבשילים and a ⋯ button; the dish name at 34px weight 800 with one 14px line of count and last date; the note panel with a 24px magnet, the label "בפעם הבאה" in green and the note at 23px in the hand-written face; the last cook's panel with its number, date, verdict pill, two lines of method and a 52px photo; a panel of earlier cooks at 46px a row; and a 50px green "בישול חדש" pill pinned 16px from the bottom.

Signature interaction: writing a next-time note fills the open ring on the field into the magnet, and that note then leads the dish. Motion: the ring fills in about 200ms, and swaps with no motion under reduce-motion; pages push and sheets rise the standard iOS way.

Raises carried from the declined hand: only the note is at full strength and older cooks sit quieter; the note is set big enough to read from across the counter; the magnet marks the note that still waits for its cook; green appears three times on a screen; every cook carries its number in sequence; one large element per screen.

FORM: Fridge note (the note left on a fridge door under a round magnet), position 1 on the ordered list; the owner's rule ranks the page best first, so the roll's assigned index was not used. seed:522d5e88a1dba27e

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment

Opening a dish you haven't made in a month and seeing, before anything else, the line you wrote to yourself last time.

## Chosen sketches

Picked by the owner on impeccable's decision page on 2026-11-28. All are in `.impeccable/mocks/decision/`.

- A dish's page (the look): `look-fridge.html`
- Home: `home-list.html`
- A cook's page: `add-moments.html`
- App icon: `icon-pot.html`

## Unresolved

- The dish picker, the recipe-source sheet, the photo viewer, הגדרות and the empty states have no sketch; they inherit this system (spec 33).
- A dish with no waiting note, and one with no cooks, have no sketch (spec 17).
- The sketches were drawn 390 wide and 647 tall; the build is checked at 375×647 (spec 27).
- The cook sketch shows no control for deleting the cook or for a photo once it is set (spec 6, 12).
- The dish sketch shows no recipe source; it is reached from the ⋯ menu and from a cook's page (spec 7).
- The update bar has no tab bar to sit above, so its place and how the floating button makes room for it are the build's to settle (spec 37).
