# Changelog

## 1.3.2
- Fix: when this app's storage on the device is full, a change showed on screen but was gone after closing the app, and nothing said so. A message now stays until it is saved, with **Export to file** and **Try again**. For recipes, shopping list, pantry, plan, timers and settings.
- Fix: when saved data could not be read (damaged), the app took it for empty, and the next change was written over it. Its text is now put aside and a message says so, with **Download the copy** and **Delete the copy**. With sync set up, everything comes back from the Sheet.
- The pantry and the plan now save through `js/storage.js` too, instead of their own copy of the same code.

## 1.3.1
- Fix: updating Kitchen threw away Budgeting's offline copy (both apps live on one web address), so Budgeting did not open without internet until it had been online again. Each app now removes only its own old copies.

## 1.3.0
- **Smoother and quicker:** the frosted glass, the grain and the drifting background are gone for good. Every device now has the light look: nearly solid cards over the same, now still, nature scene. The glass blur was redrawn on every frame, which made scrolling and swiping stutter.
- Sheets and pages move in about 0,1 s everywhere, and cards close just as quickly when you pull them down.
- **Settings → Look** is gone, as there is only one look now.
- Cleanup: removed `lightLook.js` and `parallax.js` (with their helpers and tests).

## 1.2.1
- Fix: the page behind an open card could scroll when your finger dragged beside the card. It now stays still and keeps its place.

## 1.2.0
- **Pull down closes every card:** Pantry categories, Pantry item, Saved plan, questions, notices, your name and the shortcut list now close by pulling down, like a recipe, and show the same small handle. It means the same as Cancel: a question is answered with no, and after adding a recipe to the plan it takes it out again. A category name you just changed is kept.
- Fix: the shortcut list opened scrolled to its end on small screens; it now starts at the top.

## 1.1.0
- **Random next recipe:** swiping left on an open recipe (→ on the laptop, or OK after adding one to the plan) now brings a random recipe from the list you came from, with your filter or search still applied. None comes twice until you've seen them all. The cooking plan keeps its order. **Settings → Swiping left shows** brings back the list order on this phone.

## 1.0.0
- **New version numbers:** Kitchen now counts like the other apps (MAJOR.MINOR.PATCH), so the small number next to the title reads **1.0.0** instead of a letter. Phones on an older version see this as an update as usual. Nothing else changed.

## 2026-12-10 c
- **Battery while locked:** the timer sound player is paused whenever no timer runs or the screen is off (an idle one can keep the audio hardware awake), the countdown stops redrawing while the app is hidden, and the 30-minute update check only runs while the app is on screen. Coming back catches up at once, as before.

## 2026-12-10 b
- **Light look feels snappier:** sheets and pages appear with a short 0,14 s movement instead of a 0,3 s glide, and closing a sheet takes 0,1 s (the full look keeps its slower glide).
- Opening and closing screens measures the layout less often, so slow tablets have a little less work before anything moves.

## 2026-12-10 a
For the kitchen tablet (Lenovo Tab M8):
- **Bigger recipe text on tablets:** on a touch screen at least 560 px each way, the recipe text is larger with more room between steps, so it reads from arm's length on the counter. Phones and the laptop are unchanged.
- **Tick off steps:** tap a method step (or Tab to it and press Enter) to fade it out and find your place again; tap again to undo. Timer buttons in a step still start a timer. Nothing is saved.
- **Light look for older devices:** with 2 GB memory or 4 cores or fewer (the Tab M8), the frosted-glass blur, grain and moving background are switched off and the glass becomes nearly solid, so scrolling stays smooth. **Settings → Look** can force it either way.

## 2026-12-08 d
- The vines behind Meals, Sauces and search now rise slowly as you scroll the list, a little faster than the far-off scene, so they feel closer.

## 2026-12-08 c
- Background drift is about 2,5× stronger: each page step moves the scene about 35 px, and scrolling lifts it faster (it was too faint to notice behind the blur).

## 2026-12-08 b
- Fix: the background scene could vanish on the phone after the last update. It now lies in the page's own layer stack, so it can't slip behind the page colour.

## 2026-12-08 a
- **Background with depth:** the nature scene behind the app drifts slowly as you swipe between pages and scroll, as if it were far away on the horizon and travelling with you. It follows the finger while you pull a page and glides into place after. Off when the phone asks for reduced motion.

## 2026-12-06 b
- **Start screen once a day:** the steaming pot greets for 2 seconds on the first opening of the day; later openings go straight in (the app is ready in about 0,1 s).
- New **speed checks** (shared phone checks): start, layout jumps, every page and the common taps measured on a phone slowed down 4×, also with two years of made-up recipes, pantry and saved plans (`tests/bigdata.js`). Everything answers within 90 ms.

## 2026-12-06 a
Brought up to the shared phone standard (`mobile.md`), checked by the new shared phone checks (54/54).
- **Bigger tap areas:** page icons, the logo, Edit and Copy on a recipe, servings − / +, pantry filters and Have / Low / Out, Meal / Sauce switch, Ingredients / Method buttons, pantry category arrows and the tags line are all at least 44 px. **Ingredient lines** in a recipe are now full 44 px rows (easier to tap with wet fingers).
- **Easier to read:** the muted grey text is a little stronger in light and dark mode (it was below the contrast minimum); the badge numbers on the page icons are 12 px.
- **Screen readers:** ingredient lines stay a proper list, with a button inside each line.
- **Safe areas:** the top bar stays clear of the status bar and notch.
- **Safety net:** if something breaks, a banner says "Something went wrong. Your recipes are safe." with Reload; a short note goes into a local error log (Settings → Privacy: copy or clear).
- **Content security policy:** the page may only load its own files and talk to Google Apps Script.
- **Recipe form survives the app being closed:** what you typed is kept on the phone; Kitchen reopens the form with it filled in, or offers "Continue" on the start screen. Save, Cancel and Delete throw it away.
- **Update banner:** an open app now says "A new version is ready · Reload" when a newer version is published (it never reloads by itself).

## 2026-12-03 a
- Pantry: Low and Out rows get a small basket button that puts just that item on the shopping list; once it's there, the basket turns into a tick. Restock still adds all the rest at once.

## 2026-12-02 f
- Meals sheet: one lush vine instead of many small ones, hanging about two thirds of the way across; the warm glow in dark mode is much softer.

## 2026-12-02 e
- Meals, Sauces and search: blurred vines falling from above behind the list (a dusky green in dark mode, a misty meadow green in light mode), and the recipe cards on it are see-through frosted glass again.

## 2026-12-02 d
- Saved plans: when you finish a cooking plan, tick **Save this week to cook again later**. It's saved as "Week of …" (rename it by tapping the name). **Saved plans** sits at the bottom of the cooking plan, open when the plan is empty; **Add** puts that week's meals back in the plan at the same servings. Shared between both phones (a new "saved-plans" tab in the Sheet appears by itself; no script change).

## 2026-12-02 c
- Cooking plan: **Finish plan** only appears once every meal is ticked as cooked, so it can't be pressed by accident. A meal you won't cook can still leave the plan with its ×.

## 2026-12-02 b
- Shopping list: rows under "Check you have" show their pantry status (Have, Low, Out or Not in pantry), live, so you can tick off what you have at a glance. "Salt and pepper" shows one label each.

## 2026-12-02 a
- The suggestion ("Need an idea?") is gone, with its shortcuts I, T and K. The recipes page starts with the plan, Meals and Sauces.
- Shopping list: the "For:" line only names recipes that still have something left to buy. Once everything is ticked, the next shopping from the plan starts a fresh list instead of adding to the old one.
- Pantry while cooking: a line like "Salt and black pepper" or "butter or oil" gets a row of chips for each, so you can mark just the salt as low.

## 2026-11-28 a
- Pantry while cooking: in a recipe, tap an ingredient to get Have / Low / Out for it; one more tap sets it. Lines that are low or out show a small label. Something not in the pantry yet is added with the status you pick. Restock works as before.

## 2026-11-27 c
- Cards are a little more see-through (a recipe stays frosted enough that the card under it is only a blur).
- The daily suggestion pops up as its own card at the bottom, with the handle and a shade behind it; pull it down, tap the shade, Back or Esc to close.
- While swiping a recipe, a small label says what letting go will do: "Keep pulling for the next recipe", then "Let go for the next recipe" (or "…add it to the cooking plan") once it will.
- Fix: the Recipes tab always goes back to the recipes page (it sometimes stopped one page short).

## 2026-11-27 b
- Sheets (meals, sauces, search, the plan, a recipe) are floating frosted cards: a gap on every side, rounded all round, the handle on top. They rise and settle in like a card set down.
- Swiping a recipe moves it like a card: it tilts a little as it follows your finger and flies off turned, the next one comes in the same way; its bottom bar moves with it.
- Meals, sauces and search float above the search bar, which stays usable.

## 2026-11-27 a
- Fix: the Settings page showed an empty name and sync link (since 2026-11-26 g). Nothing was lost; the page just didn't fill them in.

## 2026-11-26 g
- The suggestion card closes like the other sheets: pull it down, tap beside it, phone Back or Esc. The × is gone.
- The Projects page is gone; the app is recipes, shopping and pantry. Old projects stay in the Google Sheet, unread.

## 2026-11-26 f
- Star ratings are gone: no stars on recipe cards or in the plan's review, no "Best rated" sort, and the suggestion no longer uses them. Old ratings stay in the saved data, unseen.

## 2026-11-26 e
- Suggestion card: × now puts it away (it opened the recipe before).
- Shopping list: the "For: …" line goes away once the list is empty.
- The nature scene behind the glass is much softer, about as blurred as it looks through a panel.

## 2026-11-26 d
- Behind the glass: a blurred nature scene, a forest lake at dusk in dark mode and a birch meadow in the morning in light mode.
- Recipes page: the question is gone; "Need an idea?", Meals and Sauces sit at the bottom, in thumb reach.

## 2026-11-26 c
- New, lighter look: frosted glass panels over a soft glow of moss and hinoki instead of the stone texture, one friendly font (DM Sans), rounder shapes. Same calm colours.
- Recipes page: a hello ("Thursday evening — What shall we cook, Tõnis?"), and rows with an icon and a preview of the newest dishes. The suggestion card is compact.
- Pantry: Have, Low and Out are soft green, yellow and terracotta labels.

## 2026-11-26 b
- The suggestion card is put away: a quiet "Need an idea?" row takes its place on the recipes page. Tap it (or press I) to see a suggestion; × or I puts it away again. It starts put away each time the app opens.

## 2026-11-26 a
- The pantry's bottom bar is now the same search as on the recipes page: typing opens the results sheet on the pantry, with pantry items first and recipes after. + (or Enter) adds what you typed to the pantry.
- The search on the recipes page now shows recipes first, then pantry items.

## 2026-11-08 h
- The suggestion card now turns over like a card picked up by hand: it lifts, tilts, swings over and settles.

## 2026-11-08 g
- The method shows each ingredient's total amount in brackets where a step mentions it ("Cook the noodles (200 g)"), at the planned servings.

## 2026-11-08 f
- Start screen: the pot is now exactly the size and place of Android's own start icon, the text sits below it, and it shows for at least 2 seconds.

## 2026-11-08 e
- Starting the app shows the pot with a wobbling lid and rising steam: "Something's cooking…".

## 2026-11-08 d
- Timers: tap a time in a recipe ("20 min") to start a timer. Several can run at once, as chips above the bottom bar on every page; tap the clock to pause, × to stop, the name to open the recipe.
- When time is up the chip turns green and chimes and vibrates until you tap Done (or press X).
- The screen also stays on while a timer runs.

## 2026-11-08 c
- The phone screen stays on while a recipe is open, and dims as usual again once it's closed.

## 2026-11-08 b
- The app icon is the steaming pot again, now in black and white (rice paper on charred black). The ensō stays inside the app.

## 2026-11-08 a
- Search on the recipes page also finds pantry items, listed first with their Have / Low / Out button, so one tap marks something running low.

## 2026-11-07 f
- One width for everything: pages, sheets and the bars at the bottom share the same edges.
- The search bar and + look like the shopping list's "Add" field; all bottom bars match.
- Pantry: the button now says "Restock: add N to shopping", without the green.
- A project opens as a sheet on top of the projects list (no Back button).
- Settings is its own page after Projects: swipe to it, or tap its icon, which now matches the others.
- Once the plan is shopped for, the card on the recipes page steps through the planned meals.
- The whole suggestion card opens the dish, also between the arrows; a back arrow that can't be used is hidden.

## 2026-11-07 e
- Recipes page: search and + moved to a bar at the bottom.
- Meals, Sauces & condiments and search results open as a sheet on top, like the cooking plan and recipes; Filter sits at the top of that sheet.
- A recipe opened from a list or the plan closes back to that list or plan.
- Fixed: pressing a key right after Esc could close the next screen too.

## 2026-11-07 d
- The cooking plan opens as a sheet over the recipes page, like a recipe: pull it down, tap above it, or press Back or Esc to close it.

## 2026-11-07 c
- The recipe page's servings and Add to plan buttons are gone: servings are set in the plan, and swiping right adds to it. A planned recipe shows its amounts for the planned servings.
- The bottom bar shows only when a recipe has headings to jump to.
- Fixed: answering two "Are you sure?" questions quickly could take the first answer for the second.

## 2026-11-07 b
- "Are you sure?" questions now appear in the app's own style, without the site address on top.

## 2026-11-07 a
- Taking a meal out of the cooking plan asks first.

## 2026-11-06 z
- Plan: servings numbers no longer overlap the − button. Shopped meals can be taken out (×). Meals keep their place when ticked or rated, and **Hide cooked** folds away the ticked ones.

## 2026-11-06 y
- **Cooking plan**: swipe a recipe right (or tap **Add to plan**) to plan it. A **Cooking plan** row appears above Meals. There you set servings, add every recipe to the shopping list in one go, and after eating tick what you cooked, rate it and add notes, then **Finish plan**. Shared between both phones.
- Recipe page: the bottom bar is now servings and **Add to plan**; rating moved into the plan's review. Tags fold behind one line, and only the title's first line runs beside the edit and copy buttons.

## 2026-11-06 x
- The suggestion's bottom corners belong to the arrows only, so a tap near them never opens the recipe.

## 2026-11-06 w
- No vibration on swipes. The recipes page stays still behind an opening or closing recipe. The arrows turn the suggestion over like a playing card.

## 2026-11-06 v
- A very short vibration when you press something or finish a swipe (Android).
- The round arrows now have proper arrowheads, leading the way.
- Smoother recipe swiping: much less work per finger movement, and a plainer sheet that's quick to move.

## 2026-11-06 u
- The suggestion has two round arrows in its bottom corners, like the ensō: clockwise for another idea, counterclockwise to go back.
- Smoother recipes: swiping moves them like cards, and opening and closing wait until the recipe is drawn.

## 2026-11-06 t
- Pressing a button or card now pushes it down, instead of a blue flash. The suggestion presses in, then the recipe rises from below and sinks back when closed.
- Smoother swiping: pages move on their own layer, at most once per screen refresh, and costly effects are gone.

## 2026-11-06 s
- An undo arrow next to **Another idea** goes back to the previous suggestion.

## 2026-11-06 r
- The ensō turns counterclockwise while syncing, following its brushstroke.

## 2026-11-06 q
- Going from a recipe to the shopping list closes the recipe, so swiping back leads to Recipes. Tapping anywhere on the suggestion opens it. The ensō now shows the sync: it turns while syncing and goes green when up to date.

## 2026-11-06 p
- A recipe now opens as a sheet on top of the recipes page; tap above it or pull it down to close.
- The recipe title runs under the edit and copy buttons.
- Ticked shopping items fold away into **Ticked**, so only what's left to buy is visible.
- Categories looks like the buttons next to it, and the sync dot sits inside the ensō.

## 2026-11-06 o
- Recipe: pull down from the top to close it. The bottom buttons are now servings, Rate, Cooked and Shopping, which opens the list; adding is done by swiping right. Edit and copy moved next to the title.
- Plan shopping is gone: recipes are added by swiping.
- Shopping, Pantry and Projects: adding and the other main actions moved to a bar at the bottom.

## 2026-11-06 n
- The notice after swiping right has a **Cancel** button, which takes the recipe off the list and stays on it.
- Servings moved into the bottom bar, where Back was; tap the number to go back to the recipe as written. Use the phone's Back or the page icons to leave a recipe.

## 2026-11-06 m
- Swipe through recipes: left brings the next one, right adds this one to the shopping list, and OK on the notice brings the next. The order follows the list you came from. On the laptop: → and ←.

## 2026-11-06 l
- Recipe page: all the buttons now sit at the bottom, in thumb reach.
- A new bar above them jumps straight to Notes, Ingredients or Method, and shows where you are (I and M on the laptop).
- The stars moved behind a **Rate** button (R), which also shows everyone's ratings.

## 2026-11-06 k
- The page icons moved from the bottom into the top bar, and the Kitchen name is gone: the ensō and version letter are enough.
- A smaller suggestion title that stops after three lines, so long names no longer push Meals and Sauces & condiments off the screen.

## 2026-11-06 j
- Removed the yellow line from the "low or out" panel on the Pantry page.

## 2026-11-06 i
- Pantry categories are now yours: tap **Categories** on the Pantry page (C on the laptop) to add, rename, reorder and remove them. They sync between both phones.
- New categories to start with: Grains, pasta & rice; Tins & jars; Oils, vinegars & sauces; Spice mixes. New items are sorted into them; existing items stay where they are.

## 2026-11-06 h
- Two kinds of recipe: **Meals** and **Sauces & condiments**, each with its own row on the recipes page (A and S on the laptop). Choose the type in the recipe form; existing recipes count as meals.
- The daily suggestion only picks meals. Search and Plan shopping cover both.
- Fixed: after cancelling Plan shopping, the Recipes tab did nothing.

## 2026-11-06 g
- **Plan shopping** moved to the top of the Shopping page. It opens the recipes to pick from, and Cancel brings you back.
- Keyboard shortcuts now work right after ticking a checkbox.

## 2026-11-06 f
- Opening the recipe form no longer jumps into the text box, so the phone keyboard stays closed until you tap.
- On the laptop, N then Ctrl+V still works: pasting lands in the recipe text.

## 2026-11-06 e
- The **+** button to add a recipe is back on the recipes page, on the same row as the search box.

## 2026-11-06 d
- Removed the timber from the top bar and tab bar. They are now the same stone as the wall, with a thin line.

## 2026-11-06 c
- Pop-up messages are now the same deep leaf green as the main buttons.

## 2026-11-06 b
- Chores are gone. The Home tab is now **Projects** and holds only projects. Old chores stay untouched in the Google Sheet.

## 2026-11-06 a
- New materials: timber top and tab bars, and stone for the walls and panels, lit from above for depth. They are drawn by code and work offline.
- Main buttons are now deep leaf green.

## 2026-11-05 i
- **Add to shopping list** on the recipe page (shortcut A) adds its ingredients to the current list, for the servings shown. If the recipe is already on the list, it asks first, because the amounts would add up.

## 2026-11-05 h
- Two initial buttons in the corner of the suggestion, **T** and **K**, choose whose recipes it picks from. Both on means all recipes, and one always stays on. Each phone starts with its own person and remembers your choice.
- The dish on screen stays if it still counts; otherwise the next one appears straight away.

## 2026-11-05 g
- **All recipes** now has the same panel look as the search box.
- While it's folded, the page fills the whole phone: the suggestion grows down to the search and All recipes rows, which sit just above the tab bar.

## 2026-11-05 f
- Fixed updates: right after a new version was published, a phone could load the new page with old code and styling, so buttons looked wrong or did nothing. The app now always checks every file for changes when it's online.

## 2026-11-05 e
- The recipes page now opens with only today's suggestion, the search and one **All recipes** row. Tap the row (or press A) to unfold the list together with **Filter**, **Plan shopping** and **+**.
- Searching, filtering with F and planning shopping unfold it by themselves. Each app start begins folded again.

## 2026-11-05 d
- Calmer recipes page. First: **today's suggestion**, one recipe with a short reason ("A favourite, rated 5 ★ · Not cooked in a while"). It's the same on both phones each day, prefers well-rated dishes you haven't cooked lately, and weekend dishes on weekends. **Another idea** shows the next one.
- Second: a full-width search. While you search or plan shopping, the suggestion steps aside.
- Filters, tags and sorting are folded behind **Filter** (shortcut F); adding a recipe is the **+** next to "All recipes".

## 2026-11-05 c
- The installed app keeps working from its saved copy when the website answers with an error (for example while GitHub Pages is being republished), instead of showing GitHub's "404" page.

## 2026-11-05 b
- New look, in a calm Japandi style: stone paper, sumi ink, moss and hinoki wood colours, with dark mode as charred wood and rice paper.
- Titles in Zen Old Mincho, everything else in Zen Kaku Gothic New (self-hosted, no Google requests).
- A brushed ensō as the app icon, by the title, behind the active tab and on empty pages. Thin line icons instead of emoji.
- Quieter layout: more space, lists as sheets of paper without outlines, section names in normal case, softer buttons.
- Reinstall the app to get the new icon on the home screen.

## 2026-11-05 a
- **Projects** for small home improvements without a deadline. The Chores tab is now **Home**, with a "Chores | Projects" switch at the top; Home reopens whichever you used last.
- Each project has a status (💡 Idea, 🔨 Doing, ✅ Done), a rough size (an evening / a weekend / bigger), who, notes that save by themselves, a **steps** checklist with progress, and **things to buy**.
- "Add to shopping list" puts the things to buy on the shared list (marked with the project's name); ticking them off while shopping marks them as bought in the project.
- Ticking the first step moves an idea to Doing. Marking it Done has Undo.
- Steps and things to buy merge item by item between phones, so you can both work on the same project. Projects sync through a new Sheet tab; no `Code.gs` change needed.
- Shortcuts: N adds a project, E edits it, Esc goes back.
- Fixed: a page could replay its slide-in animation when you came back to it.

## 2026-11-04 b
- Swiping between pages is more sensitive: about 55 px is enough, or a short quick flick.
- The page now follows your finger while you swipe. Let go far enough and it slides away while the next page glides in; let go early and it springs back. On the first and last page it only stretches a little. (Turned off if the phone is set to reduce motion.)

## 2026-11-04 a
- **Tab bar** at the bottom: Recipes · Shopping · Pantry · Chores. Swipe left/right to move between them (not from the very edge of the screen, which Android keeps for Back), or press ← / → on the laptop. Badges show items to buy, pantry items low or out, and chores due today or late.
- **Pantry**: what you have at home, by Fridge, Freezer, Fruit & veg, Cupboard, Spices & oils, Other. Tap the status to switch Have → Low → Out. "Add to shopping list" puts everything low or out on the list; ticking it off while shopping sets it back to Have. Recipe shopping lists move things you have to "Check you have". "Start with common staples" fills an empty pantry.
- **Chores**: repeating (every day / week / 2 weeks / month / 3 months / custom) and one-off chores, for one of you or anyone. Grouped as Late, Today, This week, Later, Any time, Done. Ticking a repeating chore moves it to its next date (keeping its rhythm if done a little late), with Undo.
- Pantry and chores sync through two new Sheet tabs. No `Code.gs` change needed if you have the version from 2026-10-31 h.
- The 🛒 moved from the top bar into the tab bar.

## 2026-11-01 d
- Show recipes by owner (Everyone / each name), once two people own recipes.
- Sort the list by Newest, A–Z or Best rated (average of everyone's stars; unrated at the end).
- Both choices are remembered on each phone.

## 2026-11-01 c
- Import accepts simpler files (e.g. made by Claude from old chats): missing id, owner or date are filled in, and importing the same file twice doesn't create doubles. See "Bring recipes over from Claude chats" in the README.

## 2026-11-01 b
- The version letter is shown small next to the title.
- Opening Settings no longer puts the cursor in a text box, so the phone keyboard stays closed until you tap one.

## 2026-11-01 a
- Shopping list: on the recipe list tap **🛒 Plan shopping**, pick recipes, then **Make shopping list**. Ingredients are sorted by shop section (Produce, Meat & fish, Dairy & eggs, Bakery, Pantry, Other, Check you have) and the same ingredient from several recipes is added up.
- Tick items off while shopping; ✕ removes one; add your own items ("2 lemons", "toilet paper"); **Remove ticked** and **Start over**.
- If a list already exists, choose **Add to current list** or **Start a new list**.
- The list is shared between phones through the Sheet's new "shopping" tab, ticks merged item by item. Needs the `Code.gs` from version h (no further script change).
- 🛒 in the top bar opens the list and shows how many items are left. Shortcuts: P (plan), L (list).

## 2026-10-31 h
- New `Code.gs` that stores each recipe as one block of data: future app features no longer need script updates. It converts an existing Sheet automatically on its first sync (ratings, owners and everything else kept). **Paste it once and deploy a new version.**

## 2026-10-31 g
- Recipes have an owner: whoever adds a recipe owns it ("Added by Kadi"). The app asks whose phone it is before the first save.
- Only the owner can edit, delete or mark "Cooked today". Others can view and rate it, and **Make my copy** to adjust it as their own recipe, linked to the original ("copy of … (Kadi)").
- Recipes from before this update have no owner; the first person to edit one becomes its owner.
- Shortcut: C to make a copy.
- Sheet sync stores owner and copy link. **Update `Code.gs` in Apps Script and deploy a new version.**

## 2026-10-31 f
- Installed app's bottom bar and start-up screen use the dark background (we both use dark mode). Reinstall the app to pick this up straight away.

## 2026-10-31 e
- Star ratings (1–5) per person: each phone asks once whose phone it is. Tap the same star again to clear. The list shows the average.
- Servings: found automatically from "Serves 2" (editable in the form). The − / + stepper on a recipe scales the ingredient amounts and highlights them; the method (temperatures, times) is never changed.
- Shortcuts: 1–5 to rate, + / − for servings.
- Sheet sync stores servings and ratings; ratings from two phones are merged person by person. **Update `Code.gs` in Apps Script and deploy a new version.**

## 2026-10-31 d
- Phone status bar and app title bar now match the page background instead of orange (light and dark mode).

## 2026-10-31 c
- Installable as an app on Android and Windows (manifest, icons, "Install app" button).
- Opens and works offline (service worker keeps a copy of the app files).

## 2026-10-31 b
- Recipe book: paste a recipe from Claude, title taken from the first line, tags and notes.
- Recipe list with search (name, tag, ingredient) and tag filter.
- Recipe view with formatted ingredients, steps and tables; "Cooked today" adds the date to the notes.
- Edit and delete recipes.
- Sync between devices through a Google Sheet (Apps Script in `apps-script/Code.gs`).
- Export/import a backup file.
- Keyboard shortcuts: N, /, E, Ctrl+S, Esc, ? (shortcut list).
- Phone Back button works between screens.

## 2026-10-31 a
- First version: landing page with an "Add recipe" button (placeholder) and the `N` shortcut.
