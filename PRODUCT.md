# Product

<!-- impeccable:product-schema 1 -->

## Platform

ios

## Stack

React + TypeScript + Vite, Ionic React forced to iOS mode, Dexie (IndexedDB), `vite-plugin-pwa`, `fflate` for a zip backup that holds the photos. The same stack as the owner's מצרכים app, chosen by the owner on 2026-11-26. Hosted on GitHub Pages; no server.

## Users

One person, the owner, who cooks at home. Nobody else looks at the app. They open a dish before cooking to read what they did last time and what they told themselves to change, glance at it while cooking, and write how it came out after eating.

## Product Purpose

Remember how each dish was made, how it came out, and what to do differently next time, so every cook of a dish starts from the last one instead of from memory. Success means that before cooking a dish again the owner sees their own "next time" note within seconds, and after eating they can record the cook in under a minute.

## Positioning

A private log of the owner's own cooks, dish by dish. Recipe apps hold other people's recipes and stay the same however the dish came out; here the dish keeps a history of what the owner actually did, their verdict each time, and the note they left for the next cook. No account, no sharing, no recipe catalogue.

## Operating Context

- Before cooking: standing in the kitchen or planning the meal, the owner opens the dish to read the last cook and the note for next time.
- While cooking: the phone lies on the counter, hands are busy or dirty; the owner glances at the notes and sometimes jots an amount or a time.
- After eating: the owner writes how it came out, picks a verdict and leaves a note for next time.
- Installed as an iPhone Home Screen web app; works offline. The owner's מצרכים record names an iPhone SE (375×647 as a Home Screen app).

## Capabilities and Constraints

- A dish has a page and collects its cooks. Each time the owner makes the dish they add a cook.
- A cook: a date, a free-text note in the owner's words on how they made it (what they did, amounts, times), an optional verdict, an optional note for next time, and one optional photo of the result. A cook with nothing written is still a cook.
- No structured ingredients list or steps: the method is free text.
- The verdict is one of five Hebrew words, written out: מושלם, טעים, בסדר, לא משהו, לא להכין שוב.
- The recipe source (free text or a link, and one optional photo) belongs to the dish, not to each cook.
- The dish page leads with the note that waits for the next cook.
- A cook's page saves by itself; there is no save button.
- Screens work fully without photos; notes are the main thing.
- Hebrew UI, full RTL. Dish names and recipe sources may be in English, so screens mix RTL and LTR text.
- Photos and data live on the device only, with a zip backup exported by hand.
- הגדרות has "דיווח על באג / הצעה": a sheet for the text, then a prefilled GitHub issue with none of the owner's data.
- Out of the first version: who ate, a "want to try" list, grouping by kind or verdict, keeping the screen awake while cooking, sharing.
- Behaviour is decided in `docs/specs/2026-11-28-cooking-log-design.md`.

## Brand Commitments

- Name: תבשילים. Folder and repo: `cooking-log`.
- Must feel at home as an iPhone app.
- Owner's standing taste: rounded corners and panels, calm screens with little text at once, one accent, no decorative patterns or ornamental bands.
- Always light.

## Evidence on Hand

- Single-user tool: no testimonials, customers or metrics exist, and none should be invented.
- Dish photos are the owner's own, taken at runtime; design mockups use labelled placeholder photos and invented sample dishes and notes.

## Product Principles

1. Next time comes first: opening a dish leads with what the owner told themselves to change, before anything else.
2. Readable from the counter: while cooking, the last cook's notes can be read at a glance without touching the phone much.
3. Never blocked: a cook can be saved with only the dish name; the verdict, the notes and the photo can wait or be skipped.
4. The owner's words, not a recipe format: the method is free text, and the app never asks for ingredients or steps.
5. A word, not a score: verdicts are plain Hebrew words, always written out.

## Accessibility & Inclusion

Touch targets of at least 44pt, usable one-handed. Follows the system text size where Ionic allows. Verdicts must stay readable without relying on colour. Photos carry the dish name as their text alternative.
