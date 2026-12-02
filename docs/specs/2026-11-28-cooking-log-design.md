# תבשילים: design

A personal iPhone PWA for home cooking. Every dish has a page that collects its cooks; each cook records how the owner made it, a one-word verdict and a note for next time, and the dish leads with that note the next time it is opened. This file is the source of truth for product behaviour. New behaviour is added as a new numbered decision: "(added YYYY-MM-DD, extends/clarifies N)".

Items marked **(assumed)** were settled without asking the owner and can be struck by number. The owner approved the build plan that lists them (`~/.claude-personal/plans/2026-11-28-cooking-log-new-iphone-pwa.md`) on 2026-11-28 without striking any.

## Decisions

### Dishes and cooks

1. **One record is a dish with its cooks.** A dish has a page; each time the owner makes the dish they add a cook to it. Why: the point is to start each cook from the last one, so the cooks of a dish have to sit together. Decided by the owner on 2026-11-26.
2. **A cook holds a date, the method, a verdict, a note for next time and one photo. Only the date is always there.** The other four are optional. Decided by the owner on 2026-11-26 (the fields); "all optional" follows from 9.
3. **The method is free text in the owner's words.** There is no ingredients list and there are no steps. Why: the owner writes what they did, amounts and times, and doesn't want to fill a recipe format. Decided by the owner on 2026-11-26.
4. **The verdict is one of five words: מושלם, טעים, בסדר, לא משהו, לא להכין שוב.** It is always shown as the word, never as a colour or a score alone. Decided by the owner on 2026-11-28.
5. **One tap on a verdict word chooses it, and a tap on the chosen word clears it.** Why: a verdict tapped by mistake needs a way back to "no verdict". (assumed)
6. **A cook has at most one photo, of the result.** It is taken or chosen from the "תמונה" button, shows as a thumbnail on the cook and on the dish's last-cook panel, opens full size when tapped on the cook's page, and can be replaced or removed; removing asks first. On the dish's last-cook panel the thumbnail is part of the panel, which opens the cook. (clarified 2026-11-28 by the owner: one big tap target on the dish page) Decided by the owner on 2026-11-26 (one optional photo); the rest is assumed.
7. **The recipe source belongs to the dish, not to each cook.** It is free text and one optional photo; text that is a web address opens as a link. It is set from the "מקור המתכון" button on any cook's page and shown there, and a dish's ⋯ menu also reaches it. Why: a dish is usually made from one recipe, and the cook's note says what was done differently. Decided by the owner on 2026-11-28 (on the dish); free text plus a photo is assumed.
8. **A cook's date starts as today and changes from the date pill. A future date isn't allowed.** (assumed)
9. **A cook left with nothing written is kept.** It counts as a cook with its date, and the owner fills in the rest after eating. A mistaken one is removed with delete. Why: logging "I made it" has to work with one tap. Decided by the owner on 2026-11-28.
10. **"בישול חדש" on a dish creates a cook dated today and opens it. If the dish's newest cook is from today and completely empty, that one opens instead.** Why: a double tap shouldn't leave two empty cooks. (assumed, extends 9)
11. **Cook numbers ("בישול 7") follow date order, oldest first, and aren't stored.** Two cooks on one day are ordered by when they were added. Changing a cook's date can renumber. (assumed)
12. **A cook and a dish can each be deleted after a confirm.** Deleting a cook removes its photo; deleting a dish removes its cooks and all their photos and the source photo. (assumed)
13. **A dish can be renamed and keeps its cooks.** Names are trimmed, a blank name saves nothing, and two dishes can't share a name. (assumed)

### The note for next time

14. **A dish leads with its waiting note.** Opening a dish shows the note for next time first and largest, before any cook. Why: it is the reason the app exists; the owner wants to see what they told themselves within seconds. Decided by the owner on 2026-11-26 (the dish page shows the latest note on top).
15. **Which note waits:** the next-time note of the dish's newest cook. A cook with no verdict and no next-time note is still in progress and doesn't hide the note before it. A newer cook with a verdict and no next-time note means nothing waits. Why: the note has to stay in view while the owner is cooking from it, and go away once that cook has been judged without a new note. (assumed)
16. **A cook's page shows, on top, the note that was waiting when that cook was made:** the note that waited on the dish just before that cook, by the rule in 15. So a judged cook without a note closes the earlier note for every later cook, and a cook still in progress doesn't. A dish's first cook has none. (clarified 2026-11-28 by the owner; it first read "the newest next-time note among the dish's earlier cooks", which disagreed with 15) Why: while cooking, the owner acts on the last note. (assumed)
17. **A dish with no waiting note shows its last cook first, with no note panel.** A dish whose cooks were all deleted shows an empty state with "בישול חדש". (assumed)

### Screens

18. **There is no tab bar.** Home is the one top-level screen, and הגדרות opens from the gear in its corner. Why: there is one list, and a tab bar is for two to five sections. (assumed; the chosen home sketch draws it)
19. **Home is one list of dishes** with a title, a count of dishes and of waiting notes, a search field and a floating "בישול חדש" button. Layout: `.impeccable/mocks/decision/home-list.html`, picked by the owner on impeccable's decision page on 2026-11-28.
20. **A home row shows the dish name and one line under it:** the waiting note with a small magnet, or, when nothing waits, how long ago it was last cooked and how many cooks it has ("לפני שבוע · 12 בישולים"). At the row's end is the verdict of the newest cook that has one. (assumed, clarifies 19)
21. **Dishes are ordered by their last cook, newest first, and the search field filters by name.** There are no filters or grouping. (assumed)
22. **"בישול חדש" on home opens a sheet to pick the dish:** a search field over the owner's dishes, most recent first; typing a name that doesn't exist offers to create the dish. Picking opens the new cook's page, under the rule in 10. (assumed)
23. **A dish's page shows the waiting note, then the last cook, then the earlier cooks one line each, and "בישול חדש" pinned at the bottom.** Layout: `.impeccable/mocks/decision/look-fridge.html`, picked by the owner on impeccable's decision page on 2026-11-28.
24. **A cook is one page with two moments:** how the owner made it, for while cooking, and how it came out with the note for next time, for after eating. The same page serves a new cook and an old one. Layout: `.impeccable/mocks/decision/add-moments.html`, picked by the owner on impeccable's decision page on 2026-11-28.
25. **A cook's page saves by itself as the owner types, and shows a small "נשמר" mark.** There is no save button and no separate edit mode. Why: a cook started at the stove mustn't be lost when the phone goes back on the counter. (assumed, from the chosen sketch)
26. **הגדרות has backup and restore, "דיווח על באג / הצעה" and the version with its build time.** The report is a sheet for the text, then a prefilled GitHub issue with the version and device details and none of the owner's data. Decided by the owner on 2026-11-28 (same as מצרכים).
27. **Screens are designed and checked at 375×647 first,** the owner's iPhone SE as a Home Screen app. (assumed, same as מצרכים)

### Look

28. **The look is "Fridge note".** A light fridge-door ground, white rounded panels, and one basil green. A round green magnet marks the note that waits for the next cook. Picked by the owner on impeccable's decision page on 2026-11-28. The full contract is in `.impeccable/surfaces/src-app-tsx.md`.
29. **The owner's next-time note is set in a hand-written face (Playpen Sans Hebrew) wherever it appears:** on the dish, on a cook's page, in a home row and in the field once typed. Everything else is Heebo. Why: the owner's own words to themselves should look like their own note, the same way everywhere. (assumed, from the chosen sketches)
30. **The magnet on the next-time field is an open ring while the field is empty and fills in once there is text.** A state is never shown by the ring alone: the field's own text or placeholder says the same. (assumed)
31. **The app is always light.** No dark mode in the first version. Why: the look was chosen as a light one, and a kitchen is bright. (assumed)
32. **The app icon is a white covered pot on basil green, with a dark green round knob on its lid,** drawn as solid shapes with soft depth. Drawing: `.impeccable/mocks/decision/icon-pot.html`, picked by the owner on impeccable's decision page on 2026-11-28.
33. **Screens without a sketch inherit the look:** the dish picker, the recipe-source sheet, the photo viewer, הגדרות and the empty states. (assumed)

### Data and the app around it

34. **Everything lives on the phone only,** with a zip backup exported and restored by hand from הגדרות. Restoring replaces everything after a confirm. There is no account, no server, and no sharing of dishes with other people; the backup file itself leaves the phone through the iOS share sheet. Decided by the owner on 2026-11-26 (same stack as מצרכים).
35. **Photos are stored twice:** at most 1600 px, plus a 240 px thumbnail. (assumed, same as מצרכים)
36. **Stack:** React, TypeScript, Vite, Ionic React in iOS mode, Dexie, valibot, `vite-plugin-pwa`, `fflate`, Vitest, oxlint, GitHub Pages from a public repo. Decided by the owner on 2026-11-26.
37. **The app checks for a new version on open, on return from the background and hourly,** and shows a "גרסה חדשה זמינה" bar with "עדכון". The bar hides while the keyboard is up. (assumed, carried over from מצרכים)
38. **If a page can't draw or the database can't open, a plain "משהו השתבש" screen offers "ייצוא גיבוי" and "טעינה מחדש".** It is drawn in the system font, without Ionic, so it shows even when the app's own files fail (an exception to 29). (assumed, carried over from מצרכים)
39. **There is no backup reminder.** (assumed, same as מצרכים)
40. **Not in the first version:** who ate, a "want to try" list, grouping by kind or verdict, keeping the screen awake while cooking, sharing dishes with other people. (assumed)
41. **Dish names and notes are shown right to left, even when they start with an English word;** only fields being typed in, and the recipe-source line, follow the direction of their text. Why: a name like "Pasta ברוטב פטריות" set by its first word moved to the left edge of a Hebrew list. (added 2026-11-28, clarifies 29)

### Settled during the build (added 2026-11-28)

42. **Back from a cook's page always goes to its dish,** also when the cook was started from home; back again goes home. Why: the dish page is where the note and the other cooks are. Decided by the owner on 2026-11-28. (extends 22)
43. **"נשמר" shows only after the latest save succeeded.** It hides while a new save is pending and when a save fails (the failure also shows "הפעולה לא הצליחה"). (assumed, clarifies 25)
44. **The recipe-source sheet saves by itself, like a cook:** after a short pause in typing, when the field is left, when the sheet closes and when the app goes to the background. "סיום" only closes it. (assumed, extends 7 and 25)
45. **In the dish picker, return does the first row:** the "הוספת „…“" row when the typed name is new, otherwise the dish with exactly that name (it is moved to the top), otherwise the first match; with nothing typed it does nothing. Names match ignoring case and spaces around them, here and for uniqueness (13). (assumed, extends 22)
46. **Dates show the day and month name ("14 בנובמבר"), and the year only when it isn't this year.** The date pill says "היום, …" or "אתמול, …" for those days. (assumed)
47. **Empty states:** a dish with no cooks has no count line under its name (17), and on home shows "עוד אין בישולים" and sorts by the day it was created; home with no dishes shows only the title, an invitation and the button. The cook's method field has the placeholder "מה עשיתי הפעם?". (assumed, extends 17, 19 and 24)
48. **Restore reads only the backup's own files** (data.json and the photos it names), refuses a file over a size cap, and checks everything before the confirm. (assumed, extends 34)
49. **Known risk: all the owner's apps share one web origin** (shalom-borohov.github.io), so a script bug in any of them could read this app's stored dishes and photos. Kept as it is for now, like the other apps; a fix for all apps (a subdomain each, or a content-security policy) is its own task. Decided by the owner on 2026-11-28.

### Added 2026-12-02

50. **"בישול חדש" on home opens the picker with the text in home's search field,** whether or not it matched a dish. Letters typed while the sheet slides up replace it. Once the picker starts a cook, home's search empties; "ביטול", or swiping the sheet down, leaves it as it was. Home with no dishes shows no search field (47), so the picker then opens empty (assumed). Why: a name searched for on home shouldn't be typed twice, and once the cook has started the search has done its job. (added 2026-12-02 by the owner, issue #7, extends 22 and 45)
51. **Both search fields show a ✕ ("ניקוי") at their end while they hold text:** iOS's circled ✕, with a 44px tap area. Tapping it empties the field and leaves the keyboard as it was; from the keyboard (Tab), focus moves on to the field. Why: emptying a search shouldn't mean holding backspace. (added 2026-12-02 by the owner, issue #8, extends 21 and 22)
52. **When the recipe-source line on a cook is a link, it is a tap target at least 44px tall, across the panel's width, with the text vertically centred and underlined in its own colour.** A plain-text source stays a compact line. Why: mid-cook with busy hands an 18px line is missed, and PRODUCT.md asks for 44pt targets. From issue #6 (UX audit of 2026-11-30). (clarifies 7)
53. **The recipe-source photo is added from the same single "תמונה" button as a cook's photo, which reads "החלפת התמונה" once a photo is set.** In the sheet the photo row sits under the field, then one row of pills: the photo button, then "פתיחת הקישור" for a web address. Why: one way to add a photo everywhere, and the button that is always there keeps its place. Decided by the owner on 2026-12-02 (issue #9). (extends 7 and 33)
54. **Deleting a photo says "מחיקה" throughout: "מחיקת התמונה", "למחוק את התמונה?", "התמונה תימחק מהטלפון." and "מחיקה".** Why: the photo leaves the phone for good, so every word matches the message and the other deletes. Decided by the owner on 2026-12-02, in place of issue #9's "הסרה". (extends 6 and 12)
