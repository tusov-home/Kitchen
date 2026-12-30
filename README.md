# Kitchen

Our household kitchen app: recipe book, shopping list and pantry. When a recipe worked out with Claude is just how we want it, we paste it here, so we can find it again and cook it exactly the same way.

**Open it:** https://tusov-home.github.io/Kitchen/

Plain HTML, CSS and JavaScript modules. No build step: GitHub Pages serves the files as they are.

## Hosting rule

Kitchen lives in the `tusov-home` organization so it has its own web address. Part Coach sits at the root of `ttusov-art.github.io`, and an app at a site's root claims every address below it: apps placed under it can't be installed separately, and Part Coach clears their offline helpers when it starts. So: **never put an app in a `*.github.io` root repository** next to other apps.

## What to read

| When | Read |
|---|---|
| What a page or feature does today, installing, bringing recipes over from Claude chats | [`docs/USER-GUIDE.md`](docs/USER-GUIDE.md) |
| A look or layout change, the app's own feature rules | `docs/STYLE.md` |
| A rule of the phone standard this app does not follow yet | `docs/STATUS.md` |

## Keyboard shortcuts

| Key | Action | Where |
|---|---|---|
| `N` | Add recipe | list, recipe |
| `/` | Search | list |
| `A` | Open / close meals | list |
| `S` | Open / close sauces & condiments | list |
| `F` | Show / hide filters (opens meals first) | list |
| `E` | Edit recipe (your own) | recipe |
| `C` | Make my copy | recipe |
| `→` | Next recipe | recipe |
| `←` | Add to the plan, then next | recipe |
| `P` | Add to / take out of the plan; on Recipes: open the plan | recipe, list |
| `I` / `M` | Jump to ingredients / method | recipe |
| `Ctrl+S` | Save | edit form |
| `Esc` | Back / cancel | recipe, edit form |
| `←` / `→` | Previous / next page | Recipes, Shopping, Pantry, Settings |
| `N` or `/` | Search or add an item | Pantry |
| `C` | Edit categories | Pantry |
| `L` | Open shopping list | list, recipe |
| `X` | Stop a ringing timer | everywhere |
| `?` | Show all shortcuts | everywhere |

## Sync between phones (Google Sheet, one-time setup, ~10 minutes)

Recipes are always saved on the device first, so the app works offline. With sync set up, every phone and laptop shares the same recipes through a Google Sheet in your Drive.

1. Create a new Google Sheet, e.g. **Kitchen recipes**.
2. In the Sheet: **Extensions → Apps Script**. Delete the sample code and paste everything from [`apps-script/Code.gs`](apps-script/Code.gs). Save (`Ctrl+S`).
3. **Deploy → New deployment**. Click the gear next to *Select type* and choose **Web app**.
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
4. Press **Deploy**, allow access with your Google account (Google shows a warning because it's your own unverified script: *Advanced → Go to … (unsafe)* is expected here).
5. Copy the **Web app URL** (ends with `/exec`).
6. In the Kitchen app: **Settings (last icon in the top bar) → Web app link**, paste it, press **Save and sync**. The ensō turning green in the top bar means synced.
7. Send the same link to the other phone (e.g. in a private message) and paste it there too.

**`Code.gs` should rarely change:** it stores whole recipes without needing to know their fields. If an update ever does change it (the CHANGELOG says so), paste the new code over the old one, save, then: Deploy → Manage deployments → ✏ Edit → Version: *New version* → Deploy. The link stays the same.

Sync status dot: green = synced, amber = offline (will sync later), red = sync problem (open Settings to see the message).

## Privacy

- Recipes are stored on each device (browser storage) and, with sync, in your own Google Sheet.
- **The web app link works like a password:** anyone who has it can read and change the recipes. Keep it between yourselves; it is never stored in this repository.
- Nothing else is sent anywhere. No tracking, no analytics. A **content security policy** in `index.html` lets the page talk only to itself and Google Apps Script.
- **Error log** (`kitchen.errors.v1`, last 20) and the **recipe form draft** (`kitchen.draft.v1`, 7 days) stay on the device and are never synced; the error log can be copied or cleared in Settings → Privacy.
- Saved data that could not be read is kept as a copy on this device only (`kitchen.….unreadable`) until you delete it; it is never synced.
- Deleted recipes leave a small marker for 90 days so the deletion reaches every phone; then the Sheet removes it.
- To delete everything: delete the recipes in the app and delete the Sheet in Google Drive.

## Files

```
CLAUDE.md             working rules for Claude sessions on this repository
docs/STYLE.md         Kitchen's own look and feature rules (shared phone rules: mobile.md in app-standards)
docs/USER-GUIDE.md    what each page and feature does, installing, bringing recipes over
docs/STATUS.md        where Kitchen stands against the phone standard
TODO.md               Next / To check / Ideas / Done
index.html            page structure (all screens and dialogs)
manifest.webmanifest  app name, icons and colours for installing
sw.js                 service worker: keeps a copy of the app for offline use
icons/                app icons (Android, Windows, iPhone, browser tab) and the ensō
backgrounds/          the blurred nature scenes behind the pages, light and dark
tools/make_backgrounds.py  paints those scenes with code (needs Python, not used by the app)
tools/make_icons.py   draws the app icons: a pot in rice paper on charred black
js/pwa.js             registers the service worker, shows the Install button
js/update.js          "A new version is ready · Reload" when a newer version is published
js/errors.js          safety net (plain script, loads first): catches errors, local error log, banner
js/lib/versions.js    comparing app versions (date + letter and MAJOR.MINOR.PATCH)
css/style.css         the look (colour tokens, light + dark)
js/main.js            starts the app, wires modules together, shows the right screen
js/version.js         APP_VERSION, bumped with every change
js/state.js           the recipes in memory; the only place that changes them
js/collection.js      a small reusable store (used by the pantry)
js/pantryState.js     the pantry
js/shoppingState.js   the shopping list; the only place that changes it
js/storage.js         saving on the device, settings, export/import files
js/sync.js            talks to the Google Sheet
js/lib/recipes.js     pure helpers: title from text, tags, search, merging
js/lib/markdown.js    turns Claude's Markdown into safe HTML, scales the ingredients part
js/lib/nextRecipe.js  picks the next recipe when swiping: at random or in order
js/lib/scale.js       pure helpers: find servings, scale and format amounts
js/lib/sections.js    finds the ingredients part of a recipe (shared rules)
js/lib/shopping.js    pure helpers: read ingredients, shop sections, add up, merge lists
js/lib/pantry.js      pure helpers: pantry categories, statuses, matching ingredients
js/lib/dates.js       pure helpers: dates and date labels
js/ui/router.js       which screen belongs to which address (#/r/…)
js/ui/list.js         recipes page rows; the meals/sauces/search sheet with filters
js/ui/recipe.js       one recipe, at the planned servings
js/ui/ask.js          "Are you sure?" questions in the app's style
js/ui/haptics.js      the short vibration on a press
js/ui/plan.js         the cooking plan page and its row on Recipes
js/planState.js       the shared cooking plan
js/lib/plan.js        pure helpers: plan meals, merging, servings steps
js/ui/recipeJump.js   the bar jumping to notes, ingredients and method
js/ui/recipeQueue.js  which recipe comes next when swiping
js/ui/saveBanner.js   the messages "Not saved" (storage full) and "could not be read" (damaged data)
js/ui/name.js         whose phone this is (asked once)
js/ui/shopping.js     the shopping list screen
js/ui/tabs.js         the page icons and swiping between pages
js/ui/pantry.js       the pantry screen
js/ui/pantrySections.js  the Pantry categories dialog
js/ui/recipePantry.js  Have / Low / Out on a recipe's ingredients, while cooking
js/ui/savedPlans.js   saved cooking plans, at the bottom of the plan
js/savedPlansState.js saved cooking plans (synced, Sheet tab "saved-plans")
js/lib/savedPlans.js  pure helpers: naming, saving and re-adding a saved plan
js/ui/dialogPull.js   pull any dialog card down to close it (means Cancel)
js/ui/editor.js       add/edit form
js/ui/settings.js     settings page: your name, sync, backup, privacy
js/ui/screenAwake.js  keeps the phone screen on while a recipe is open or a timer runs
js/ui/recipeSteps.js  method steps you can tap to mark done
js/ui/timers.js       tappable times in recipes, the timer chips, the chime
js/timerState.js      the timers on this phone (saved, not synced)
js/lib/timers.js      finding times in text, timer names, the clock
js/lib/methodAmounts.js  finds ingredients in method steps and adds their amounts
js/ui/shortcuts.js    all keyboard shortcuts in one table
js/ui/toast.js        short pop-up messages
apps-script/Code.gs   the Google Sheet side of sync (stores each item as JSON; one tab per collection)
tests/                unit tests and browser tests (made-up recipes only)
```

## Tests

```
python3 ../app-standards/tests/lint.py   # reads the code for mistakes (app-standards README, Lint)
node --test tests/*.test.mjs     # pure helpers + Code.gs against a fake Sheet
python tests/app_test.py         # browser: Android phone + laptop with keyboard, fake Sheet
python3 ../app-standards/tests/phone_checks.py tests/phone.config.json   # shared phone checks incl. speed with 2 years of made-up data (tests/bigdata.js)
```

## Credits

- The nature scenes behind the pages are painted by `tools/make_backgrounds.py`, made for this app.
- The app icon (a steaming pot) is drawn by `tools/make_icons.py`, made for this app.
- Font: [DM Sans](https://github.com/googlefonts/dm-fonts) by Colophon Foundry, SIL Open Font License 1.1 (licence file in `fonts/`). Self-hosted: no requests to Google.
- Icons and the ensō mark: drawn for this app.

## Roadmap

- Weekly meal plan built from saved recipes
- Shopping list generated from the plan
- Servings scaling
- "New version available" banner
