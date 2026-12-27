# TODO

How this list works (`how-i-build` §7): **Next** = asked for, in order (`bug:` first); **To check** = only a real
phone can confirm; **Ideas** = maybe later; **Done** = shipped, with the version. Status against the phone
standard: `docs/STATUS.md`.

## Next
- Bug (found in the code, 26/12/2026): a full storage is not said. `storage.saveRecipes()` gives false, but `js/state.js` ignores it (`js/shoppingState.js` and `js/timerState.js` too), so a recipe can show and be gone after a restart. Budgeting had the same and shares the storage space: its fix (2.1.3, `js/ui/savebanner.js`, `tests/save.spec.py`) is the example. Reproduce it first.
- Tests (27/12/2026): 57 fixed waits in the browser tests; wait for a state instead (app-standards `rules/testing.md`). On a slow GitHub machine a fixed wait turns a test red without a bug. A session of its own. Start with `close_recipe()` (see Ideas).

## To check
- Please check on your phone (1.0.0): the update banner appears once, and after Reload the title shows 1.0.0.
- 1.2.1: drag beside an open card (Pantry categories); the page behind stays still.
- 1.3.1: open Kitchen and Budgeting once each with internet, then switch on flight mode: do both open?
- 1.3.0: scrolling and swiping feel as smooth as with Look → Light.

## Ideas
- Lint: 11 old findings are recorded (`python3 ../app-standards/tests/lint.py --list`): 2 unused imports, 4 hidden errors, 5 places that use `localStorage` themselves (`js/main.js`, `js/ui/editor.js`). First: copying the error log says nothing when it fails (`js/ui/settings.js`).
- Tests: with `python3 ../app-standards/tests/slow_draw.py 25 tests/app_test.py` (pages drawn 25 ms late) the first test stops in `close_recipe()`: it taps beside the recipe while the recipe is already closing. Harmless so far, but it may fail now and then on GitHub. Make it wait for the page, then look for more places (22/12/2026).
- Faster start: open from the saved copy and fetch the new version complete in the background (also ends mixed old/new files during a publish). Measured 1,2 s instead of 1,6–3,2 s; not needed for now (16/12/2026).
- Long lists: skip drawing recipes off screen (`content-visibility`); about a third less layout work with 260 recipes.
- What's new after an update (`mobile.md` §7; open in `docs/STATUS.md`): Budgeting's `WHATS_NEW` is the pattern.

## Done
- 1.3.1: updating no longer removes Budgeting's offline copy.
- 1.3.0: frosted glass, grain, drifting background and Settings → Look removed; quick movements everywhere.
- 1.2.1: the page behind an open card no longer scrolls.
- 1.2.0: every dialog card closes by pulling down.
- 1.1.0: swiping left brings a random recipe (list order as a setting).
- 1.0.0: MAJOR.MINOR.PATCH version numbers.
