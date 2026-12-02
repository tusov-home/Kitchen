# Working on Kitchen

Notes for Claude sessions on this repository. Read this first; the README
explains the app itself (features, files, shortcuts, sync setup).

## The app and the people

- Household app for Tõnis and his wife Kristiina: recipe book, shared
  shopping list and pantry (a Projects page was removed 2026-11-26 g).
- Live at https://tusov-home.github.io/Kitchen/ (GitHub Pages, deployed
  from branch `main`, folder `/`). Installed as an app on both phones.
- Devices: Tõnis has an Android phone (Chrome) and a Windows laptop
  (Chrome/Edge, uses keyboard shortcuts a lot). Both use **dark mode**.
- Tõnis wants to learn as we go: end each change with a short
  "What changed, and why" (files touched, one new concept explained
  plainly), except in quick design mode below. Keep answers short and practical. Ask 1–4 questions before
  bigger features; build small clear changes straight away.

## Rules for every change

1. **No build step.** Plain HTML/CSS and native ES modules, served as-is.
   One job per module; UI modules never touch storage directly (they go
   through `state.js`, `shoppingState.js` or a `createCollection` store).
   Pure logic goes in `js/lib/` with unit tests.
2. **Bump `APP_VERSION`** in `js/version.js` (date + letter, must always
   increase, e.g. `2026-11-05 d` → `2026-11-05 e`, new day → `… a`) and add
   a CHANGELOG entry. The letter shows next to the title, so Tõnis can see
   when his phone has the new version.
3. **New file? Add it to `APP_FILES` in `sw.js`** and bump `CACHE`
   (`kitchen-app-vN`). Check with:
   `for f in $(find js -name "*.js"); do grep -q "\"$f\"" sw.js || echo "missing $f"; done`
4. **Run the tests** before pushing:
   - `node --test tests/*.test.mjs` (pure helpers + `Code.gs` on a fake Sheet)
   - `python3 tests/app_test.py <screenshot-folder>` (Playwright: Android
     phone profile, laptop with keyboard, two devices syncing through a
     fake Sheet, offline, site answering 404). Run it twice for flakiness.
   - For layout changes, take screenshots (dark and light, widths 340,
     360, 412 px) and look at them. No sideways scrolling allowed.
5. **Update the README** (features, shortcuts, files list) when behaviour
   or files change.
6. Tõnis has given standing permission: commit and push to `main` without
   asking, using the attribution lines from the session. Then **wait for
   the "pages build and deployment" run to finish and tell him the result**
   (green, or red with the failed step). Find the run for the commit with:
   `gh run list -R tusov-home/kitchen --commit "$(git rev-parse HEAD)" --json status,conclusion,databaseId`
   `gh run list` and `gh run view` work from a session; `gh api .../pages`
   and fetching the live site from the shell are blocked, so judge by the
   run. It can take a minute before the run appears.

## Quick design mode

Tõnis changes design ideas often and wants to feel them quickly. For
look-only changes (colours, spacing, wording, moving a button), which touch
only `css/style.css`, `index.html` or display code and no data or sync:

- Run `python3 tests/app_test.py` once instead of twice, plus the node tests.
- Screenshot only the changed page; dark mode at one phone width is enough,
  unless the change could break a narrow layout.
- Still bump `APP_VERSION`, add a one-line CHANGELOG entry and report green.
- Report in one or two lines. Skip "What changed, and why" unless he asks or
  a new concept really came up. Update the README only if the steps changed.
- He may send several ideas in one message: do them all in one publish.

Anything touching saved data, sync, `sw.js` or `Code.gs` gets the full rules
above. If a look-only change turns out bigger than expected, say so.

## Data and sync (don't break these)

- Local-first: everything is saved on the phone (`localStorage`, keys
  `kitchen.*.v1`), then synced with a Google Sheet through
  `apps-script/Code.gs`. Never rename storage keys or fields without a
  migration; old data must keep loading.
- `Code.gs` is field-agnostic: one Sheet tab per collection (`Recipes`,
  `shopping`, `pantry`, `pantry-sections`, `plan`, `saved-plans`), each item
  stored as JSON. The plan is one item (id `current`) whose meals merge
  entry by entry. `chores` and `projects` tabs may remain from removed
  features; the app no longer reads them.
  New fields and new collections need **no script change**. If a change
  ever does need it, say so clearly — Tõnis has to paste it by hand.
- Merging: the newest version of an item wins (`updatedAt`), but maps of
  timestamped entries (`{ key: { …, at } }` — ratings, shopping items,
  plan meals) merge entry by entry. Deletions are kept as
  `deleted` markers so they reach the other phone.
- Ownership: whoever adds a recipe owns it; only `canEdit()` in
  `js/lib/recipes.js` decides who may edit. Others view, rate, copy.

## Look and feel (frosted glass, since 2026-11-26 c)

- Calm colours only through the tokens at the top of `css/style.css` (moss,
  hinoki wood, deep leaf green buttons; dark = charred wood + rice paper).
  No cream + orange, no emoji, thin line SVG icons. One font: DM Sans
  (self-hosted in `fonts/`, OFL), titles bold and slightly tight.
- Materials: frosted glass panels (`--glass`, `backdrop-filter`) over a
  blurred nature scene (`backgrounds/`, painted by
  `tools/make_backgrounds.py`: forest lake at dusk for dark, birch meadow
  for light) with a thin veil and a little grain (`body::before/::after`). Blur only on panels over the page (rows, top
  bar, bottom bars). Sheets are floating frosted cards (since 2026-11-27 b):
  `--card-gap` on every side, rounded all round, handle on top,
  `--sheet-glass` (a recipe uses the near-solid `--sheet-solid`, as it lies
  on other cards). They rise and settle in (`sheet-up`); a swiped recipe
  tilts with the finger and flies off turned. Recipe/plan docks are the
  card's bottom edge and move with it (`syncDock` in `tabs.js`). Meals,
  sauces and search float above the search bar (`#list-dock` stays usable);
  that sheet shows one blurred lush vine at ~2/3 width (`backgrounds/vine-*.webp`, also
  painted by `tools/make_backgrounds.py`) with frosted cards on top. The stone
  texture, Mincho serif and large ensō were retired (Tõnis found them heavy).
- Friendly shapes: big radii (`--radius*`), rows with a tinted icon tile, a
  title and a muted line below, the count on the right. The active tab sits
  on a matcha tile. Pantry statuses are tinted labels (green, yellow,
  terracotta). The small brushed ensō stays as the app mark (sync status).
- Recipes page: only the day ("Thursday evening") at the top; everything
  tappable sits at the bottom, in thumb reach (`.greeting` pushes it down).
- Recipes page order: "Cooking plan" row (only with planned meals) →
  "Meals" and "Sauces & condiments" rows, at the bottom; search and + in
  the bottom bar (`#list-dock`). The daily suggestion was removed
  2026-12-02 a (not used); `#/idea` now just shows the recipes page.
- Everything opens the same way, as a sheet on top of the recipes page:
  Meals, Sauces and search results (one sheet, `#view-browse`, addresses
  `#/meals`, `#/sauces`, `#/search`, Filter at its top; search also lists
  matching pantry items after the recipes, with their status button). The
  pantry's bottom bar is the same search (`#/pantry/search`): the sheet lies
  on the pantry page, pantry items first; + or Enter adds to the pantry, the plan, a recipe.
  A recipe lies on the sheet it came from and closes back to it (`under` in
  `main.js`). Closing: pull down, tap above, Back, Esc.
- One width everywhere: `--content-w` and `--gutter` set the edges of pages,
  sheets and bottom bars alike. Type-in fields in bottom bars use the
  shopping style (`.shop-add`: plain input + `.button`).
- Cooking plan: Finish plan shows only when every meal is ticked cooked; its
  question has a "Save this week" tick box (`askWithOption` in `ask.js`).
  Saved plans (`saved-plans` collection) fold at the bottom of the plan.
- Pages, swipeable in this order: Recipes, Shopping, Pantry, Settings (all icons in the top bar).
- Main actions live in a bar at the bottom of every page (`.page-dock`).
  Keep the `interactive-widget=resizes-content` viewport setting: it lifts
  the bars above the phone keyboard.
- Recipe page: a sheet on top of the recipes page, scrolling by itself
  (`#view-recipe`, not `window`); bottom bar with only the jump bar (hidden when it has nothing); edit and copy sit by the title, which wraps beside them for one line
  only. Tags fold away. "Cooked" and notes happen in the plan's review (no
  star ratings: removed 2026-11-26 f, old `ratings` data kept and merged); shopping happens from the plan.
  Pull down from the top closes the recipe. Swipe left = next
  recipe, swipe right = add to the cooking plan, then OK = next, Cancel = undo.
  While dragging, a pill (`#swipe-hint`) says what letting go does
  ("Keep pulling…" until past `COMMIT_PX`, then "Let go…" in green).
  Servings are set in the plan; a planned recipe shows the planned amounts.
  Tapping an ingredient line opens Have / Low / Out chips for the pantry
  (`js/ui/recipePantry.js`, matching in `ingredientTargets` in
  `js/lib/pantry.js`; "salt and pepper" gets a row each).
  The screen stays on while a recipe is open or a timer runs
  (`js/ui/screenAwake.js`). Times in the text ("20 min") start timers:
  chips above the bottom bar on every page, per phone (`kitchen.timers.v1`,
  never synced), chime + vibration until Done. Method steps show each
  mentioned ingredient's total in brackets (`js/lib/methodAmounts.js`).
  No Back button (phone Back, pull down, or tap above the sheet).
- Dialogs and the recipe form must not pop up the phone keyboard on open:
  the heading takes the focus (`tabindex="-1"`), never a text box.
- Every frequent action gets a keyboard shortcut in `js/ui/shortcuts.js`
  (never while typing, except Esc / Ctrl+S); list them in the README.

## Hosting lessons

- Kitchen lives in the `tusov-home` organization on purpose. Tõnis's
  Part Coach app sits at the root of `ttusov-art.github.io` and claims
  every address below it. **Never put an app in a `*.github.io` root
  repository** next to other apps.
- If a Pages deploy fails with "in progress deployment … please cancel":
  delete the `github-pages` environment (Settings → Environments), then
  push again. Do **not** set Pages to "None" — that takes the site down.
- GitHub Pages lets browsers keep files for 10 minutes. The service worker
  must fetch with `cache: "no-cache"`, or a phone mixes a new `index.html`
  with old JS and CSS right after a publish. `test_update_after_publish`
  guards this.
- The service worker serves its saved copy if the site answers with an
  error, so the installed app survives short outages.

## Test-writing lessons

- Don't click the page background to leave a text box (it may hit a
  recipe card); use `document.activeElement.blur()`.
- Hidden screens keep old content: wait for the screen itself
  (`#view-recipe` visible) before checking its text.
- Init scripts that seed `localStorage` must only do so when it's empty,
  or every reload resets the test phone.
- Selectors for buttons: scope them (`#edit-form button[type=submit]`) —
  several forms have submit buttons.
