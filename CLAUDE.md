# CLAUDE.md

## What this is

תבשילים: a personal iPhone PWA for home cooking. Every dish has a page that collects its cooks; a cook records how the owner made it (free text), a verdict word (מושלם, טעים, בסדר, לא משהו, לא להכין שוב), a note for next time and one photo. The dish leads with the note that waits for the next cook. Hebrew, RTL, always light, no tab bar. Everything lives in IndexedDB on the device, with a zip backup file (`data.json`, `photos/<photo id>.jpg`, `thumbnails/<photo id>.jpg`).

## Commands

- `npm run dev`: Vite at `http://localhost:5173/cooking-log/`. The app uses a hash router. Through portless: `portless run vite`.
- `npm test`: the Vitest suite (it already passes `--maxWorkers=25%`; don't add it again). One file: `npx vitest run test/unit/waitingNote.test.ts`.
- `npm run lint`: oxlint.
- `npm run build`: `tsc -b && vite build`. This is the type check.
- Run tests and browser jobs under `systemd-inhibit --what=handle-lid-switch:sleep:idle --mode=block`. With the lid closed the laptop suspends about every 30 s, and `sleep:idle` alone doesn't stop that: a test that spans a suspend freezes for about 12 s and fails its waits at random.

## Sources of truth

- `docs/specs/2026-11-28-cooking-log-design.md`: numbered decisions. Add new behaviour there as a new numbered decision.
- `PRODUCT.md`: product principles.
- `.impeccable/surfaces/src-app-tsx.md` and the chosen sketches in `.impeccable/mocks/decision/` (`look-fridge.html`, `home-list.html`, `add-moments.html`, `icon-pot.html`): the visual system ("Fridge note"). Screens are checked at 375×647, the owner's iPhone SE as a Home Screen app.

## Architecture

Imports go downward only: `pages` → `components` → `photo` → `data` → `copy` → `domain`. A folder may skip levels downward, never import upward. The app shell (`App.tsx`, `src/appUpdate/`, `src/recovery/`) sits above `pages`; `recovery` may import `appUpdate`.

- `src/domain/`: pure functions, no React or Dexie. `types.ts` holds the valibot schemas (`Dish`, `Cook`, the five `VERDICTS`). `cookOrder` (date order, cook numbers, today's reusable empty cook), `waitingNote` (the note that waits on a dish, and the note shown above a given cook), `homeList` (per-dish summaries, home order and search, waiting count), `elapsed`, `dayDate`, `text`.
- `src/data/`: the Dexie database (`dishes`, `cooks` indexed by `dishId`, `photos`, `thumbnails`), `dishesRepo` (create, rename, recipe source text and photo, delete with cascade), `cooksRepo` (start, update fields, photo, delete), `photosRepo`, `photoUrls`, `backup`, `rawStoredData` (reads the tables straight from IndexedDB when Dexie can't open). Writes parse with the schemas; dish names are unique after trimming. `RecordsProvider` runs one live query per table; screens read `{ dishes, cooks }` with `useRecords()`.
- `src/copy/`: `common.ts` (`COMMON_COPY`, `VERDICT_WORDS`), `agoText` ("לפני שבוע"), `formats`, `joinParts`.
- `src/photo/`: shrinking photos (1600 px and a 240 px thumbnail) and `usePhotoUrl(photoId, 'photo' | 'thumbnail')`.
- `src/components/`: UI shared by several screens: `Magnet` (placed or an open ring; small, medium, large), `VerdictWord`, `Thumbnail`, `ChoiceGroup`, `NoteField`, `TextField`, `SearchField`, `PhotoButton`, `PhotoViewer`, `ViewablePhoto`, `SheetHeader`, `SheetModal` (every sheet; it names the dialog for VoiceOver), `backupFile`, `deliverFile`, icons, and the hooks `useAction`, `useNamePrompt`, `usePhotoPick`, `useFileDelivery`, `useToday`, toast and delete-confirm.
- `src/appUpdate/`: `useAppUpdate`, `useKeyboardUp` (Ionic's `ionKeyboardDidShow` / `ionKeyboardDidHide` window events) and the `UpdateBar`, fixed at the bottom; while it shows, `--app-update-bar-clearance` lifts the floating button and the page padding.
- `src/recovery/`: `RecoveryBoundary` around the app and the plain "משהו השתבש" screen, drawn without Ionic.
- `src/navigation/paths.ts`: `/` home, `/dishes/:dishId`, `/dishes/:dishId/cooks/:cookId`, `/settings`. One `IonRouterOutlet`, no tabs.
- `src/pages/<feature>/` (`home`, `dish`, `cook`, `settings`): one folder per screen with its own `copy.ts` (`<FEATURE>_COPY`) and CSS. Features don't import from each other.
- The owner's next-time note is set in Playpen Sans Hebrew (class `next-time-text`) wherever it shows; everything else is Heebo.

## Tests

- `test/unit` covers logic and data; `test/ui` renders screens with `renderAt(path)`. The test page is RTL, as the phone is.
- Storage isn't mocked: `fake-indexeddb` backs the real Dexie database. Call `resetDb` in `beforeEach`.
- `test/helpers/records.ts` builds dishes and cooks; `seed.ts` (`seedDish(name, cooks)`) writes them through the repos; `freezeDate` pins "today"; `overlays.ts` drives alerts, action sheets, modals and toasts.
- jsdom has no canvas, so photo shrinking is stubbed in UI tests with `vi.mock('../../src/photo/shrink', ...)` returning `fakeShrunkPhoto()` from `test/helpers/photo.ts`. Check photo and CSS changes in a browser.
