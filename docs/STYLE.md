# Kitchen style

Kitchen's own look and feature rules (layer 3). Shared phone behaviour (touch sizes, Back, undo, offline, type
scale, contrast) is in `mobile.md` in `tusov-home/app-standards`; where this app stands against it: `docs/STATUS.md`.
The colour values live at the top of `css/style.css`; this file says what they are for and why.

**Mood:** a calm Japanese kitchen at dusk: moss, hinoki wood and rice paper, frosted glass over a blurred nature
scene. Quiet, warm, no clutter.

## Look and feel (frosted glass, since 2026-11-26 c)

- Calm colours only through the tokens at the top of `css/style.css` (moss,
  hinoki wood, deep leaf green buttons; dark = charred wood + rice paper).
  No cream + orange, no emoji, thin line SVG icons. One font: DM Sans
  (self-hosted in `fonts/`, OFL), titles bold and slightly tight.
- Materials: frosted glass panels (`--glass`, `backdrop-filter`) over a
  blurred nature scene (`backgrounds/`, painted by
  `tools/make_backgrounds.py`: forest lake at dusk for dark, birch meadow
  for light) with a thin veil and a little grain (`#scene`, `body::after`). The scene is drawn 32 % larger and drifts slowly with page swipes and scrolling (`js/ui/parallax.js`, maths in `js/lib/parallax.js`), like a far horizon travelling with you; the browse sheet's vines rise a little faster with its scroll (`vineLayout`), as they are closer. Off with reduced motion. **Light look** (since 2026-12-10 a, `html.light-look`, `js/lib/lightLook.js`): on devices with ≤ 2 GB memory or ≤ 4 cores, or chosen in Settings, there is no blur, no grain and no drift; glass and sheets become nearly solid `--surface`, and sheets and pages move in 0,1–0,14 s instead of gliding. Tablets (touch, ≥ 560 px each way) get larger recipe text. Blur only on panels over the page (rows, top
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
- Dialog cards have the same handle and close by pulling down too
  (`js/ui/dialogPull.js`, every `<dialog>` in `index.html`); it means Cancel.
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
  Pull down from the top closes the recipe. Swipe left = a random
  recipe from the same list (list order as a setting; the plan keeps its order), swipe right = add to the cooking plan, then OK = next, Cancel = undo.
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
- **Start screen once a day:** the steaming pot greets for at least 2 s on the first opening of the
  day; later openings fade it out as soon as the app is ready (the phone standard's "usable within
  1 s"). Only the date of the last greeting is kept, per device (`kitchen.splash.v1`).
