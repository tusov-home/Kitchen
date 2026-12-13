# Working on Kitchen

Notes for Claude sessions on this repository. Read this first; the README
explains the app itself (features, files, shortcuts, sync setup).

## Standards (read first)

Three layers, nothing copied:
1. **Every app:** the `home-web-app-builder` skill.
2. **Phone apps:** `mobile.md` in the same skill (master: `tusov-home/app-standards`). Its status table lists
   Kitchen's open gaps; fix them when touching that area and update the table there.
3. **Kitchen only:** `docs/STYLE.md`.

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
2. **Bump `APP_VERSION`** in `js/version.js` (MAJOR.MINOR.PATCH, digits
   only, since 1.0.0: PATCH a fix or small tweak, MINOR something new or
   visible, MAJOR a data change older versions cannot read) and add a
   CHANGELOG entry. The version shows next to the title, so Tõnis can see
   when his phone has the new version. Older CHANGELOG entries keep their
   date + letter names; `js/lib/versions.js` counts every date version as
   older than 1.0.0.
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
   - For anything visible, the **shared phone checks** (tap sizes, text
     size, widths, landscape, 200 % text, typing, CSP, error banner,
     offline, axe): clone `tusov-home/app-standards` next to this repo
     once, then `python3 ../app-standards/tests/phone_checks.py tests/phone.config.json`.
     New page or dialog? Add it to the config. Screenshots land in
     `tests/screenshots/` (not committed).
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

## Look and feel

Kitchen's colours, materials, sheets, page order and its own feature rules are in **`docs/STYLE.md`**. Read it before
any look or layout change, and keep it current (it replaced this section on 2026-12-05).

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
