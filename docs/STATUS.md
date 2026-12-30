# Kitchen: status against the phone standard

Level 3. The rules are in `mobile.md` in `tusov-home/app-standards` (sections § below); this file only says where
Kitchen stands. Fix a gap when touching that area, then update the row here in the same commit.

✓ done · ✗ missing · **to check** = not confirmed · n/a = does not apply. "shared" = measured by the shared phone
checks. Last checked: 30/12/2026, version 1.3.2.

| Rule | Kitchen |
|---|---|
| §1 Bottom bar, thumb zone, swipe between pages | ✓ |
| §1 No sideways-scrolling navigation strips | ✓ |
| §1 `viewport-fit=cover` with safe-area insets | ✓ shared |
| §1 `interactive-widget=resizes-content` | ✓ shared |
| §1 Bars step aside while typing; focus never hidden | ✓ shared (search/add docks hold the field and stay) |
| §1 Landscape / big screens | ✓ shared (no sideways scroll) |
| §2 Targets ≥ 44 px | ✓ shared |
| §3 Money and amounts: `inputmode="decimal"`, comma | n/a (quantities: check) |
| §3 Errors inline in forms | **to check** |
| §4 Undo toast instead of questions, no `confirm()` | ✓ shared |
| §4 Error safety net + local log | ✓ shared |
| §4 A save that fails is said | ✓ (since 1.3.2, also unreadable data; `js/ui/saveBanner.js`; not a form draft that does not fit) |
| §4 Form drafts survive the app being closed | ✓ (recipe form) |
| §4 Taps ≤ 200 ms under 4× CPU slowdown (INP) | ✓ shared (6 taps; worst 88 ms) |
| §5 Page behind a dialog or sheet stays still | ✓ shared (3 dialogs, 4 sheets) |
| §5 Back closes sheet/dialog, pages have addresses | ✓ (hash routes) |
| §6 Next-step bar with pure `nextStep()` | n/a for now (no fixed routine; revisit for the cooking plan) |
| §6 One channel per message | **to check** |
| §6 Tappable notices look tappable | **to check** |
| §7 Offline, `no-cache` fetch, `APP_FILES` | ✓ shared |
| §7 Deletes only its own saved copies | ✓ shared (since 1.3.1) |
| §7 Update banner | ✓ (`js/update.js`) |
| §7 What's new after an update | ✗ |
| §7 Backup restore test from previous version | **to check** |
| §7 Fast start ≤ 1 s, CLS < 0.1, 2 years of data | ✓ shared (start 0,1 s, greeting once a day; pages ≤ 77 ms) |
| §7 `storage.persist()`, backup file | ✓ |
| §8 Reminder outside the app | n/a? |
| §9 axe check, no serious findings | ✓ shared (pages + 2 dialogs) |
| §9 TalkBack pass | ✗ |
| §9 200 % text size | ✓ shared (same) |
| §10 "Both changed it" shown where it matters | ✗ |
| §10 Oldest-format fixture test | **to check** |
| §11 Small text ≥ 12 px, contrast | ✓ shared |
| §11 Glossary in STYLE.md | ✗ |
| §11 Hide amounts | n/a |
| §12 Content security policy | ✓ shared |
| §14 Runs the shared checks | ✓ (86/86) |
| §14 Saved reference screenshots | ✗ |
| §14 Speed part of the shared checks | ✓ |
| §15 Quick tests before publishing, all after | ✓ (since 22/12/2026) |
| Version MAJOR.MINOR.PATCH | ✓ (since 1.0.0) |
