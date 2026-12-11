### UI Specification (Sprint 1)

**Project Title:** Habit and Activity Tracking System — BunnyFit (Exercise Domain)
**Course:** CPE 334 Software Engineering
**Document Version:** 0.17.58
**SRS Baseline Version:** 1.1.0 (Feature Inventory 1.1.0, RTM 1.1.0, System-Level SDS 1.1.0)
**Date:** 11 December 2026 (0.17.58, 0.17.57); 6 November 2026
**Status:**  Approved: 0.6.0, and every later revision as given in the Status column of each row (0.7.0 reconciled the UI with PR #36; 0.8.0 aligns S-02 Today with the design reference). The Status column of every revision row gives the pull request and commit at which its approval is recorded on GitHub (the text of the row at that commit is the same as now). Rows that name PR #180 are approved by that PR, which cannot be merged without the reviewer's approval; every other row names its own approval. An approval was not read sentence by sentence.
**Primary Author:** Onsinee | **Reviewer:** Nakagamon
**Repository Path:** `docs/sprints/sprint-1/ui-spec.md`
**Scope:** Sprint 1 screens for F-01, F-02, F-03 and the Sprint 1 subset of F-04/F-06. Participant navigation in Sprint 1 is Today and My Plan; Profile (S-07) and monthly progress (S-06) are Sprint 2 (CHANGE-04/06) and open placeholder pages in the five-item bottom bar (0.7.0). The wider design is not a Sprint 1 gate.

**Source baselines**

| Document | Version | Role |
| --- | --- | --- |
| SRS | 1.1.0 | Functional and business requirements, error envelope A.5 |
| Feature Inventory | 1.1.0 | Feature scope and dependencies |
| System-Level SDS | 1.1.0 | Stack, data model, UI conventions, routes and roles |
| RTM | 1.1.0 | 28 AC groups / 80 atomic AC and target test paths |
| API Specification | 0.6.0 | Reconciled HTTP contract used by this UI |

**Document Revision History**

| Version | Date | Description of Changes | Author(s) | Status |
| --- | --- | --- | --- | --- |
| **0.3.0** | 6 Nov 2026 | Initial committed draft. Reconciled from v0.2.0 against baseline 1.1.0 and Sprint 1 contracts 0.3.0. Monthly progress (S-06) and Profile (S-07) marked Sprint 2 (CHANGE-06/04); Sprint 1 navigation excludes both routes; Sprint 1 is mobile-first, with tablet and desktop layouts optional in Sprint 2. | Onsinee | Approved (PR #15 at `13163f2`) |
| **0.4.0** | 6 Nov 2026 | PR #15 review-fix pass: added contract precedence, API 0.4.0, category endpoint for S-04, Today/Rest Day discriminator and observable disabled controls, Quick Complete No-op behavior, exact contract copy, session-header test ids, and traceability/nit fixes. No baseline or contract change. | Onsinee | Approved (PR #15 at `13163f2`) |
| **0.5.0** | 6 Nov 2026 | PR #15 second review-fix pass: aligned S-04 to the F-03 two-tab Add Exercise dialog, aligned contract copy and empty states, moved the start date to the server `date` and extended the today rule to every date-aware screen, added the ledger time/value/kind and remaining-limit/range helper text, labelled AC-25 extras as supplementary, and fixed the health/test-id/viewport notes. No baseline or contract change. | Onsinee | Approved (PR #15 at `13163f2`) |
| **0.6.0** | 6 Nov 2026 | Reviewer approval recorded after re-review of `752f07d..13163f2`. Status set to Approved and the API Specification reference updated to 0.6.0; no UI, baseline or contract content changed. | Onsinee | Approved |
| **0.7.0** | 13 Nov 2026 | Reconciled with the UI implemented in PR #36; no baseline, API or contract change. (1) S-05 My Plan is a calendar (Month/Week) with a day summary and that day's list, not a plain list. (2) Participant navigation is a five-item bottom bar: Today, Progress, centre Add (opens S-04 via `/plan?add=1`), My Plan, Profile; Progress and Profile open Sprint 2 placeholders. (3) S-08/S-09: the Template Form is a dialog on `/manager/library` (the two `/manager/library/templates/*` routes were removed) and Categories is a dialog; the Library has category chips, a name search and a card grid. (4) The template picture picker is UI-only and nothing is saved until the API accepts `imageUrl`. (5) Welcome and Loading share one layout; Welcome is shown at `/welcome`. | Onsinee | Approved (PR #36 at `09c1baf`) |
| **0.8.0** | 13 Nov 2026 | S-02 Today look aligned to the design reference (issue #10): a Monday-to-Sunday week row (`today-week`, day buttons `today-day-<YYYY-MM-DD>`, today marked; tapping any other day opens nothing and only shows the message "Only today's activity can be viewed and logged."), the overall card as a "Today's progress" row with the percentage on the right and "x / y points" below, and per plan item card a coloured exercise tile, a mode badge, a priority badge "P<weight>", "Target …", "Logged a of t … · score s", the item ratio as a percentage (`item-pct`), the Quick Complete / Completed and Log buttons and a small "Entries" link. Data sources, API calls and the S-02/S-03 test ids are unchanged, but the Today behaviour changes as described below; there is still no global "Add activity" control and no body-weight chip in Sprint 1. S-03 helper text follows F-04 R6 (daily cap and `rangeMax`, not the target; the contract takes precedence over this spec). The Today screen shows the date, the week row and the progress card on the page and only the activities in one soft-blue panel (activity cards 65 % white) under a title-only header; completed activities move behind a History button and Today lists only the unfinished ones; the "Log" button is labelled "Record". No baseline or API change and no edit to F-04. This does change what Today shows: the F-04 UI text (Today screen, Quick Complete row: when the target is reached the button shows "Completed" and a click shows "Already completed, nothing added") still holds, but a completed item is no longer on the Today list; it is reached through History, which shows it with the same card and the same button. Past days have no view in Sprint 1 (a tap on another day only shows a message). | Onsinee | Approved (PR #117 at `1e1e01f`) |
| **0.13.0** | 26 Nov 2026 | S-02 Today calorie display for F-11 (contract 0.1.2 §6, issue #71 Part 2, P11-2): item card kcal and estimated minutes (`item-kcal`), "Calories today" total on the progress card (`today-kcal`), "Set your body weight" link to Profile instead of numbers when `calorieError` is `BODY_WEIGHT_REQUIRED` (`today-weight-prompt`), and a "Not in today's plan" list for unplanned or Rest Day activity with kcal and a "not scored" badge (`today-other-activity`). Numbered 0.13.0 because 0.9.0-0.12.0 exist on the unmerged `feature/profile-logout-nav`; whichever merges second renumbers. No API, baseline or contract change | Onsinee | Approved (PR #117 at `1e1e01f`) |
| **0.13.1** | 26 Nov 2026 | S-02 "Not in today's plan": without a weight, each row's kcal cell (`other-kcal`) shows "Set your body weight" as a link to `/profile`, like the progress card (`today-weight-prompt`); was plain text. Requested in the PR #117 review (item 4); F-11 §6 does not require it. No API, baseline or contract change | Onsinee | Approved (PR #117 at `1e1e01f`) |
| **0.14.0** | 26 Nov 2026 | (Written as 0.13.0 on this branch; renumbered to 0.14.0 on 26 Nov 2026 when `staging/sprint-2` with 0.13.0 and 0.13.1 of PR #117 was merged in; commits before that merge use 0.13.0.) S-06 Monthly Progress aligned to the screen built for AC-15 in PR #119 (issue #75); no baseline, API or AC change. (1) Month card copy follows the F-06 contract §6 (contract precedence): "Monthly average (targeted days only): 64.3%", subtitle "N targeted days counted, M rest days excluded", and "No targeted days yet" when `averagePercent` is null; this replaces "Based on N targeted days" and "No targeted days this month". (2) A fourth day state NO_PLAN for a past date the server did not return (before the first plan start). (3) Streak badge and "View your history" link per F-08 §6. (4) The first request has no `month`; a tab that becomes visible again asks the server for today. (5) The month arrows close an open day drawer. **Numbering:** 0.9.0-0.12.0 are used by the unmerged branch `feature/profile-logout-nav`, so this row takes 0.13.0 to avoid a clash. | Onsinee | Approved (PR #125 at `40de6ce`) |
| **0.15.0** | 27 Nov 2026 | Visual refresh of the logged-in screens, issue #124 (styling only: `web/src/styles.css`; no markup, route, API, AC or test-id change). It overrides the visual wording of this document where they differ; the S-02 header sentence in Section 4 (line "Header: the title "Today" in the shared page-holder header; everything else sits in one soft-blue panel...") and Section 3 text about the blue page-holder block were not rewritten. (1) The blue page-holder block with wavy layers and the session-bar background are removed; the page title now sits in the same row as the session header (display name, role pill, Log out), and the user name, already in the DOM as `session-display-name` for screen readers, is shown. Below 430px wide the role pill is visually hidden (still in the DOM) so the name fits. (2) S-02 Today: the date, body-weight chip, streak badge, week row and progress card form one group and "Today's activities" with the exercise cards a second group, both without a panel background; the activity cards are solid white. Body weight (blue) and streak (pink) sit side by side under the date. (3) Buttons are smaller: `.btn` 40px (was 48px), `.pill` and Log out 36px, Entries 36px; these are below the 44px touch-target size used before. (4) Secondary text on Today uses one muted colour; the progress bar track is darker; week days have a thin outline. **Not covered:** the bottom navigation was not changed; screens other than Today were not checked by eye. | Nakagamon | Approved (PR #130 at `53f736e`) |
| **0.16.0** | 27 Nov 2026 | Review of PR #130 (issue #124), point 1: Section 3.6 stated "Touch targets are at least 44 px", an accessibility rule that revision 0.15.0 left unchanged while the stylesheet set buttons to 40 px and 36 px. This row changes the rule explicitly: standard buttons at least 40 px, compact controls (pill buttons, Log out, Entries toggle) at least 36 px; the sentence in Section 3.6 is replaced accordingly. **Not covered:** no touch-target measurement of other controls (inputs, bottom bar, calendar days, chips) was made; the 44 px figure is no longer a stated requirement for any control. Decision taken by the first author after the reviewer's request; the second member has to approve it in the review of PR #130. **Also in this row (supersedes the role-pill sentence of 0.15.0):** the role pill is no longer hidden below 430 px. The session bar shows the display name and the role on one line when they fit between the title and Log out, and the role moves under the name when they do not (CSS wrapping, no breakpoint; with the width reserved for the title this happens at 360 px even for the short name "Alice"). | Nakagamon | Approved (PR #130 at `53f736e`) |
| **0.17.0** | 29 Nov 2026 | Page backgrounds, issue #124 (styling only: `web/src/styles.css` and the image file `web/public/assets/Background_Mobile_Sub.png`; no markup, route, API, AC or test-id change). (1) The sub-page background image `Background_Mobile_Sub.png` is replaced by a new image (light-blue band at the top, white grid-paper panel below); it is used on every screen except Loading, S-01 Login and S-07 Profile. (2) S-07 Profile now uses the same background as the Loading screen and S-01 Login (`Background_Mobile.png`, anchored bottom) instead of the sub-page background. **Not covered:** contrast of text on the new grid image was not measured. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.1** | 29 Nov 2026 | S-04 Add exercise, "From library" tab, issue #124 (styling only; no route, API, AC, behavior or test-id change): the template list is a two-column grid of cards in the style of the Manager library cards (rounded 20 px corners, dark 2 px outline, centred text, picture `imageUrl` or the default `/character/emoji.png`, decorative with empty `alt`). Each card is still the same `button` with `aria-pressed` and `template-card-<id>`, showing the same name, mode, body part and range; the selected card is filled with the primary colour. **Not covered:** the card text contrast on the selected fill was not measured. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.2** | 29 Nov 2026 | S-04 Add exercise, "From library" filters, issue #124 (no route, API, AC or behavior change): the filters use the Manager library look. Category is a row of round chips (All + one per category, `picker-category-chip-<id>`), Mode a row of pill chips (All modes + one per tracking mode, `picker-mode-chip-<mode>`), both `button` with `aria-pressed`; the name search is the Manager search box (magnifier circle, rounded input, placeholder "Search exercises", accessible name still "Search by name", test id `picker-search` unchanged). The two `select` elements stay in the DOM visually hidden (`sr-only`) with their test ids `picker-category` and `picker-mode`, as on the Manager library, and set the same filter state as the chips. **Not covered:** keyword pills of the Manager library are not added to the picker. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.3** | 29 Nov 2026 | Priority weight (1-5) and Repeat days (Mon-Sun) chips in the S-04 Add exercise and S-05 edit dialogs, issue #124 (styling only; no markup, behavior or test-id change): each chip sits on a carrot (`web/public/icon/carrot.svg`, used as a CSS mask) of 60 x 60 px, pale peach when not chosen and orange when chosen; the radio/checkbox inputs, `priority-<n>` and `repeat-day-<n>` are unchanged. Reminder toggles (`ReminderList`) keep the old chip look. **Not covered:** text contrast on the carrot colours was not measured. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.4** | 29 Nov 2026 | Supersedes the colours and day shape of 0.17.3 (issue #124, styling only; no markup, behavior or test-id change): Priority weight 1-5 keep the carrot, now pale pink (`--color-pink`) when not chosen and pink (`#f48cc4`) when chosen. Repeat days Mon-Sun no longer use the carrot: each is a plain 52 px circle, pale blue (`--color-sky`) when not chosen and light blue (`--color-primary`) when chosen. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.5** | 29 Nov 2026 | Supersedes the colours of 0.17.4 (issue #124, styling only): a chosen priority carrot uses the search-icon pink (`--color-pink`), a carrot not chosen is pale lilac (`--color-sky`); a chosen repeat-day circle uses the page fill blue (`--color-cloud`) with a 2 px `--color-primary` outline, a day not chosen is white with the thin border. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.6** | 29 Nov 2026 | S-04 Add exercise, issue #124 (styling only; no markup, behavior or test-id change): every chosen blue control in the dialog (active tab, active mode pill, selected template card) uses the page fill blue `--color-cloud` (#dee7fd); the tab not chosen is white, and the active tab has a 2 px `--color-primary` outline. The seven repeat-day circles share one row and shrink with the dialog width (at most 52 px, label 0.75rem), in the add and the edit dialog. **Not covered:** circle size at 320 px width was not checked. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.7** | 29 Nov 2026 | Issue #124, styling only (no markup, behavior or test-id change). (1) Supersedes how 0.17.0 draws the sub-page background: the light-blue header band is now a CSS band 72 px (4.5rem) high (the session bar is 56 px, or 72 px when the role pill wraps under the name), and the grid paper below it is a new file `web/public/assets/Background_Mobile_Sub_Grid.png` (the 0.17.0 image with its top band cut off). Before, the band was part of the picture and grew with the page height, so on long pages such as My Plan it reached "Schedule & reminders". (2) S-05 My Plan: the page holder has 1.5rem top padding so "Schedule & reminders" starts below the band; the day summary ("Add exercise" card) uses the search-icon pink `--color-pink`; the calendar card, day panel and plan cards have a 2 px outline (was 1 px). Checked by screenshots of My Plan and Today at 360 px and 480 px on the local dev server (Schedule & reminders top at 96 px, band ends at 72 px). | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.8** | 29 Nov 2026 | Navigation (behavior change, not styling): the Profile item of the participant bottom bar now opens S-07 Profile on `/profile` (implemented in issue #71) instead of the notice "Profile is coming in Sprint 2."; the notice (`nav-coming-soon`) is removed. This supersedes the "placeholder page" wording for Profile in the Scope line and Sections 2 and 4 (Navigation), which were not rewritten. E2E: the bottom-bar test in `tests/e2e/plan_ui.spec.ts` now expects `/profile` and `profile-page`. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.9** | 29 Nov 2026 | S-04 Add exercise, issue #124 (styling only; no markup, behavior or test-id change): every blue button in the dialog looks like the active "All modes" pill, page fill blue `--color-cloud` with a 2 px `--color-text` outline: the chosen tab, chosen mode pill, chosen template card, chosen repeat day and the primary buttons (Save `plan-save`, Retry). Supersedes the 2 px `--color-primary` outlines of 0.17.5 and 0.17.6 inside this dialog; the edit dialog keeps them. Checked by a screenshot at 360 px on the local dev server. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.10** | 29 Nov 2026 | Issue #124, styling only. Supersedes the picture part of 0.17.0 and 0.17.7: the sub-page background (every screen except Loading, S-01 Login, S-07 Profile) is drawn in CSS with no image: a 72 px light-blue band (`#dfe9fd`), 6 px light-blue side edges, and a light-blue grid (`#dce4fc`, 2 px lines, 28 px cells) on white (`#fcfdfe`) below the band; colours sampled from the design picture `Background_Mobile_Sub.png`. `Background_Mobile_Sub_Grid.png` (added in 0.17.7) is removed; `Background_Mobile_Sub.png` stays in the repository as the design reference but is no longer used by the stylesheet. Checked by screenshots of Today and My Plan at 360 px on the local dev server. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.11** | 29 Nov 2026 | S-05 My Plan, issue #124 (layout only; same link, text, target `/schedule` and test id `plan-schedule-link`): "Schedule & reminders" moves from the page header to the top right of the day panel, the card under the day summary with "Add exercise"; it shows in every panel state (loading, error, empty, list). The 1.5rem header padding of 0.17.7 is removed since the header holds only the title now. Checked by a screenshot at 360 px on the local dev server. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.12** | 29 Nov 2026 | S-07 Profile, issue #124 (styling only): supersedes 0.17.0 point (2); Profile uses the same CSS grid-paper background as My Plan and the other sub-pages (0.17.10). Only Loading and S-01 Login keep `Background_Mobile.png`. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.13** | 29 Nov 2026 | Issue #124, styling only. (1) Every pink of the logged-in screens uses one shade `#ffe5f3`: the tokens `--color-pink` (was `#fed6f2`) and `--color-pink-bar` (was `#fecbdb`) are both `#ffe5f3`. This covers the bottom bar, progress bar fill, rest banner, priority badges, search icon circle, chosen priority carrot, calendar plan dot, My Plan day summary, pink mode tiles and the streak badge. Loading and Welcome/Login use no pink token (their pink is in `Background_Mobile.png`) and do not change. (2) Supersedes the side edges of 0.17.10: the grid paper goes edge to edge with no light-blue side edges; only the 72 px header band stays. **Not covered:** the calendar plan dot and the progress bar fill are paler now; their visibility was not measured. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.14** | 29 Nov 2026 | Issue #124, styling only. Exception to 0.17.13: the participant bottom bar uses the pink of the Welcome background floor, `#fed6f2` (new token `--color-pink-welcome`, the most common pink sampled from the bottom of `Background_Mobile.png`); every other pink stays `#ffe5f3`. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.15** | 29 Nov 2026 | Issue #124, styling only (no markup, behavior or test-id change). Every blue button on the logged-in screens looks like the active "All modes" pill: page fill blue `--color-cloud` with a 2 px `--color-text` outline. This covers `.btn-primary` (Save, Add exercise, Quick Complete, Retry and the rest), the active bottom-bar item, active tabs, active mode pills, the selected template card, chosen toggle chips (repeat days, reminders) and pressed `.pill` buttons. Not changed: the Welcome page button and the S-01 Login "Sign In" button (both keep `--color-primary`), and blue elements that are not buttons (body-weight chip, plan-card day chips, mode tiles, calendar today outline). Supersedes 0.17.9 for the Add exercise dialog only in that the rule is now global. Checked by screenshots of Login and Today at 360 px on the local dev server. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.16** | 29 Nov 2026 | S-07 Profile layout, issue #124 (markup and styling; no route, API, AC or behavior change; every test id kept). Following the design reference `profile2.png`: the display name (`profile-display-name`) is shown large and centred over a light-blue arc, with a round 170 px avatar (`/character/emoji.png`, decorative) under it. A white "My stat" card holds two dark tiles: "Current weight" (`profile-current-weight`, or the `profile-no-weight` text when no weight is set) and "Since" (`profile-weight-date`, only when a weight is set; the date is shown without the old "(since ...)" brackets), then the email (`profile-email`) and the unchanged "Body weight (kg)" form. Not taken from the reference: the "Biography" button, the blood-pressure/speed charts and the Settings / Help & FAQ / About menu, because the app has no such features (agreed with the user). Checked by a screenshot at 360 px (Vite from the branch against the local API). **Not covered:** the no-weight state was not looked at. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.17** | 29 Nov 2026 | S-07 Profile, issue #124. Supersedes the "Not taken from the reference" part of 0.17.16 (user decision): the design-reference controls are added as **mock-ups with no feature behind them**. Four round 44 px icon buttons around the avatar (Profile information `profile-mock-info`, Copy name `profile-mock-copy-name`, Achievements `profile-mock-achievements`, Settings `profile-mock-settings`), a dark "Biography" pill under the avatar (`profile-mock-biography`), and a menu card under the My stat card with Settings, Help & FAQ and About BunnyFit rows (`profile-mock-menu-settings`, `-menu-help`, `-menu-about`). All are `button` elements with `aria-disabled="true"`, an accessible name, a "(coming soon)" tooltip and no click handler, so they do nothing and screen readers announce them as unavailable; icons are inline SVG. No route, API or AC change; the weight form and its test ids are unchanged. Checked at 360 px on the local dev server: forced clicks on four of them leave the URL unchanged with no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.18** | 29 Nov 2026 | Issue #124. (1) S-07 Profile, supersedes the round buttons and the Biography pill of 0.17.17: the four mock-up buttons (Profile information, Copy name, Achievements, Settings; same test ids `profile-mock-*`) sit on an arc under the avatar. The chosen one is at the bottom centre as a dark pill showing its icon and label; pressing another circle moves it there with an animation (it slides along the arc and grows into the pill while the previous one shrinks back to a circle). This is the only effect: no feature, route or API behind them. They are `button` elements with `aria-pressed` (no longer `aria-disabled`) and keep their accessible names; the animation is off under `prefers-reduced-motion`. The separate Biography pill (`profile-mock-biography`) is removed; Profile information is chosen first. The menu rows of 0.17.17 are unchanged. (2) S-02 Today: the week card, progress card, activity cards and the empty card have a 2 px `--color-border` outline like the My Plan cards. Checked at 360 px on the local dev server: screenshots before, during and after pressing Achievements (URL unchanged, no page error) and of Today. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.19** | 29 Nov 2026 | S-07 Profile, issue #124 (UI interaction change, no route, API or AC change). (1) The "Body weight (kg)" form is no longer always shown: a pen button (`profile-edit-weight`, accessible name "Edit body weight", `aria-expanded`) at the top right of the My stat card opens and closes it. The form, its label, input, error and Save (`profile-form`, `profile-weight-input`, `field-error-weightKg`, `profile-save`) are unchanged once open; it stays open after a rejected save (the typed value stays, AC-23) and closes after a successful save. E2E `tests/e2e/validation_feedback.spec.ts` (TEST-23-4 and the S-07 UI test) now click the pen before filling the weight; the assertions are unchanged. (2) The large display name over the avatar (`profile-display-name`, added in 0.17.16) is removed; the display name stays visible in the session bar (`session-display-name`) on this screen, which covers "Shows ... display name" of the F-04 Profile row. Checked at 360 px on the local dev server (form hidden until the pen is pressed, no page error); no weight was saved in that check. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.20** | 29 Nov 2026 | S-07 Profile, issue #124 (styling only; test ids and behaviour as in 0.17.18/0.17.19). The avatar is larger, 210 px (was 170 px), with `/character/emoji2.png` (was `emoji.png`). The three circles that are not chosen climb the lower right of the avatar on a slanted curve (at 40, 12 and -16 degrees from the avatar centre), as in the design reference, instead of two on the right and one on the left; the chosen one stays the pill at the bottom centre. Checked at 360 px on the local dev server before and after pressing Settings. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.21** | 29 Nov 2026 | S-07 Profile, issue #124 (styling only). The circles that are not chosen always keep the fixed order Profile information, Copy name, Achievements, Settings, from the one nearest the pill up the curve; the chosen one is left out of that order and shown as the pill (before, the circles rotated with the choice). Checked on the local dev server by pressing each of the four in turn and reading the circle positions. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.22** | 29 Nov 2026 | S-07 Profile, issue #124 (styling only). Supersedes the fixed order of 0.17.21: the four buttons keep their **cyclic** order Profile information -> Copy name -> Achievements -> Settings -> Profile information. The chosen one moves to the pill at the bottom centre and the ones after it in that cycle fill the curve from the pill upward. The move animates along the circle around the avatar (a registered CSS property `--arc-angle` with `cos()`/`sin()` positions, 0.7 s), always forward: the circles flow down the curve towards the pill and the previous pill travels on around the left and top of the avatar to the top of the line. Off under `prefers-reduced-motion`. Checked on the local dev server: positions read after choosing Copy name, Settings and Profile information, and a frame taken during the move. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.23** | 29 Nov 2026 | S-07 Profile, issue #124 (UI behaviour on this screen only; no route, API, schema or AC change). The four round buttons now choose the one panel shown under them (`#profile-panel`, `aria-controls`); only that panel is rendered. **Profile information** (`profile-panel-info`, chosen first): the My stat card as before (weight tiles, email) plus Height and Joined rows and a Goal graph box, all shown as "coming soon" placeholders because the app has no height, join-date or goal data in the API; the pen (`profile-edit-weight`, now named "Edit my information") opens the edit area with the working body-weight form (unchanged test ids and behaviour) and disabled "Height (cm)" and "New password" fields marked "Coming soon" (no API for them). **Copy name** (`profile-panel-copy-name`): pressing the button copies the user's own display name to the clipboard (`navigator.clipboard.writeText`), shows the name, a status line ("Copied to the clipboard." or a fallback message) and a "Copy again" button. **Achievements** (`profile-panel-achievements`): a note that achievements are coming in a future update. **Settings** (`profile-panel-settings`): the Settings / Help & FAQ / About menu moves here (rows still `aria-disabled` mock-ups). Real height, join date, goal graph and password change need a new contract, API and tests (outside #124). Checked on the local dev server: each button shows only its own panel; Copy name put "Alice" on the clipboard; no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.24** | 29 Nov 2026 | S-07 Profile, issue #124. The edit area ends with Cancel (`profile-cancel`) and Save (`profile-save`, unchanged id) side by side at the bottom, after the Height and New password fields. Cancel closes the edit area and drops the typed weight and any error; nothing is saved. Save is outside the `<form>` element but is its submit button through the `form` attribute, so pressing Enter in the weight field still saves. Checked on the local dev server with invalid input only (no weight saved): Enter and Save both show the field error; Cancel closes the area, and reopening shows an empty field with no error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.25** | 29 Nov 2026 | S-07 Profile, issue #124. Supersedes the Copy name panel of 0.17.23: Copy name is an action, not a section. Pressing it copies the user's own display name to the clipboard and shows a pop-up ("Name copied", or "Could not copy the name" when the browser refuses) above the bottom bar for 2.5 s (`profile-copy-popup`, a `role="status"` element that stays in the page so the text is announced). The chosen section and the circles do not move, and the Copy name button has no `aria-pressed`. The panel `profile-panel-copy-name` is removed. Checked on the local dev server: the clipboard held "Alice", the pop-up showed and was gone after 2.9 s, the information section and the circle positions stayed the same. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.26** | 29 Nov 2026 | S-07 Profile, issue #124. (1) Mock-up controls explain themselves: pressing Achievements, or a Settings / Help & FAQ / About BunnyFit menu row, shows the short pop-up "... is coming in a future update" (same pop-up as Copy name, now `profile-popup`, was `profile-copy-popup`; 2.5 s, `role="status"`, wraps on narrow screens). The menu rows are no longer `aria-disabled`; they only show this pop-up. Achievements still also shows its section. (2) Supersedes the pill of 0.17.18-0.17.22: the chosen round button stays a circle (52 px, dark) at the bottom centre and its label drops down under it as a dark pill joined to the circle, as in the design reference (`profile2.png`); the label unfolds after the circle arrives (0.45 s delay). Checked on the local dev server: each pop-up text read back, screenshots of the information and achievements states, no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.27** | 29 Nov 2026 | S-05 My Plan, issue #124 (styling only): the "Add exercise" button on the pink day summary (`plan-add`) is dark (`--color-text`) with white text; the plan cards in the day panel (the exercises the user added) use the page fill blue `--color-cloud` (was `--color-sky`). Checked by a screenshot at 360 px on the local dev server. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.28** | 29 Nov 2026 | S-07 Profile, issue #124 (styling only): the Settings icon (round button and menu row) is a gear (8 teeth and an axle hole, inline SVG drawn for this app) instead of the sun-like spokes. Checked by a screenshot on the local dev server. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.29** | 29 Nov 2026 | S-07 Profile, issue #124 (styling only): the dropped-down label of the chosen round button overlaps the circle by 12 px and has two small concave corners where the circle meets its flat top, so circle and label read as one smooth tab shape as in the design reference. Checked by a zoomed screenshot on the local dev server. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.30** | 29 Nov 2026 | S-05 My Plan, issue #124 (styling; visible text of the day chips changes). Supersedes the card colour of 0.17.27: the plan cards use `--color-sky`, the pale blue of the priority carrots that are not chosen. The repeat-day chips on a plan card look like the repeat-day circles of the add and edit dialogs: one row of circles showing the short day name ("Mon" ... "Sun", was the first letter), white with a thin border when off, `--color-cloud` with a 2 px dark outline when on; accessible names ("Mon on" / "Mon off") unchanged. The "Add exercise" button stays dark (0.17.27). The schedule screen's day chips are not changed. Checked by a screenshot of a plan card at 360 px on the local dev server. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.31** | 29 Nov 2026 | S-07 Profile, issue #124 (styling only): the avatar is 240 px (was 210 px); the round buttons follow it on a circle of radius 154 px (was 139 px) and the button area is 330 px high. Checked at 360 px and 480 px on the local dev server: the rightmost circle stays inside the screen (right edge 350 of 360, 410 of 480) and the page does not scroll sideways. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.32** | 29 Nov 2026 | S-05 My Plan, issue #124 (interaction change on the plan cards; data and actions unchanged). Each plan card is a compact row as in the design reference (a tracker list row): name with the target under it, the priority badge (now dark with white text) and a round chevron button (`plan-item-toggle`, `aria-expanded`, `aria-controls`). Pressing the chevron drops the details down under the row: tracking mode and body part, the repeat-day circles (on = light pink `--color-pink` with a 2 px dark outline, was `--color-cloud`), the date range and Edit / End. Closed details stay in the page as `hidden`, so Edit / End need one press on the chevron first. E2E change: `tests/e2e/plan_edit_ui.spec.ts` presses `plan-item-toggle` before `plan-item-edit` / `plan-item-end` (3 places); not run yet. Checked on the local dev server at 360 px: closed and open screenshots, Edit hidden while closed and visible after the press, no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.33** | 29 Nov 2026 | S-05 My Plan, issue #124 (styling only): reverts the dark priority badge of 0.17.32; the plan card priority badge is pink (`--color-pink`) with dark text again (slightly bolder and padded to sit with the chevron). | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.34** | 29 Nov 2026 | S-05 My Plan, issue #124 (styling only): the pink day summary card (date, "N exercises planned", Add exercise) has a 2 px dark outline (`--color-text`), the same thickness as the other My Plan cards. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.35** | 29 Nov 2026 | S-05 My Plan, issue #124 (styling only): the day summary outline uses the same colour as the other My Plan cards (`--color-border`, 2 px) instead of the dark outline of 0.17.34. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.36** | 29 Nov 2026 | S-05 My Plan, issue #124 (styling only): the day summary outline is pink, 2 px, using the new token `--color-pink-line` (#f6b3d8), a deeper pink than the card fill `--color-pink` so the outline stays visible. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.37** | 29 Nov 2026 | S-06 Schedule & reminders, issue #124 (styling; the Back link moves). In the My Plan style: the title is smaller so it fits the header band in two lines; "Back to My Plan" (`schedule-back`) moves from the header into the top of the schedule card; both cards are white with a 2 px border; the Week / Month switch and the range arrows span the card; day rows are rounded pale-blue rows like the plan cards, today is pink with the pink outline and its "Today" badge stays on the date line; the reminder notice is pink; the Repeat-on circles show in one row like the My Plan cards (chosen = light pink with a 2 px dark outline); the "On" checkbox, which shared the password show/hide class and was positioned outside the card, is a normal row in the form. Checked at 360 px on the local dev server: screenshots of the schedule and the open reminder form, no sideways scroll, no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.38** | 29 Nov 2026 | Issue #124 (styling only): pink outlines removed. S-05 My Plan: the day summary card has no outline again (reverts 0.17.34-0.17.36). S-06 Schedule & reminders: the today row and the reminder notice keep their pink fill without the pink outline. The `--color-pink-line` token is removed (no longer used). | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.39** | 29 Nov 2026 | S-06 Monthly Progress, issue #124 (styling only): in the My Plan style, the blue panel around the content is removed; the streak badge, the white calendar card (now 2 px border) and the history link sit straight on the page. "View your history" (`progress-history-link`, still a link to /history) looks like the History pill button on Today (`btn btn-secondary pill`). Checked at 360 px on the local dev server: screenshot, the link still opens /history, no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.40** | 29 Nov 2026 | S-06 Monthly Progress, issue #124 (new display cards; no API change): a dashboard after the reference "Dashboard (Stat)" sits between the streak badge and the month calendar (`progress-dashboard`, `web/src/components/ProgressDashboard.tsx`). A This Week / This Month switch (`dashboard-week` / `dashboard-month`); a Progress card with the period figure (`dashboard-average`), the change against the period before in percentage points (`dashboard-change`, shown only when both periods have a value), a bar per day and the mascot; an Exercise Breakdown placeholder (`dashboard-breakdown`, "coming in a future update": the API has no per-exercise data); an Activity Trend line of the daily percentages on a 0-100 axis (gaps for days without a score, hover titles), and an `sr-only` table of the same numbers. Data: only `GET /api/progress/monthly` for this month and the month before (the previous month is optional). This Month uses the server `averagePercent` of both months; This Week is the client-side mean of the server daily percentages of the targeted days Monday to today, compared with the whole week before (pure helper `web/src/lib/dashboard.ts`, supplementary unit test `tests/unit/progress_dashboard.test.ts`, 6 passed; not RTM evidence). NOTE for review: the weekly mean and the change are values derived in the browser that no contract names; F-06 owners should confirm or move them server-side. The month calendar, its card and the day drawer are unchanged (their E2E tests not run yet). Checked at 360 px on the local dev server: screenshots of both periods, no sideways scroll, no console error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.41** | 29 Nov 2026 | History, issue #124 (styling; the Show button loses its visible word): the Show button (`history-apply`) is a round magnifier icon on the same row as From / To; its accessible name stays "Show" (`aria-label`, `title`). Each day is a rounded pale-blue row with a 2 px border and a chevron that turns when the day is open (date, percent / "Rest day" and chevron on one line, the status line under them), as in the tracker-row design reference. Behaviour of the range and of opening a day is unchanged. Checked at 360 px on the local dev server: screenshot with a day open, the icon button found by its name "Show" and pressed, no sideways scroll, no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.42** | 29 Nov 2026 | Issue #124 (styling only): every dialog (e.g. Add exercise) scrolls without a visible scrollbar at its side (`scrollbar-width: none` / `::-webkit-scrollbar`); scrolling and the dialog content are unchanged. S-06 Monthly Progress: "View your history" stays under the calendar, aligned to the right. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.43** | 29 Nov 2026 | Bottom bar, issue #124 (styling only): the bar uses `--color-pink` (the pink of the My Plan day summary card; was `--color-pink-welcome`, now removed as unused); the chosen tab loses its 2 px dark outline (it still lifts, with its label and shadow); the centre Add button has no circle behind it: the add icon itself (dark rounded square, plus cut out so the bar pink shows) is drawn at 46 px, as in the design reference. Checked by a screenshot of the bar on the local dev server. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.44** | 29 Nov 2026 | Bottom bar, issue #124 (animation only): pressing Today, Progress, My Plan or Profile makes the chosen circle jump out of the bar, overshoot and settle (0.55 s), with a squash-and-stretch of its icon and the label sliding up under it; the centre Add button is not animated. Off under `prefers-reduced-motion`. Checked on the local dev server: the tab offset sampled over time (about -7, -21, -12, -14, -14 px), Add has no animation. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.45** | 29 Nov 2026 | Bottom bar, issue #124 (animation only; tabs and their links unchanged): a pink bump in the bar colour rises out of the bar under the chosen tab (64 px circle joined to the bar edge by two concave shoulders) and slides along the bar to the newly chosen tab (0.45 s), with the jump of 0.17.44 on the tab itself, after the design reference (an animated bottom navigation with a floating circle, codewithfaraz.com example 1). The bump is a decorative `aria-hidden` element positioned from the chosen tab (`BottomNav.tsx`, measured after each route change and on resize; the first placement does not slide); Add never moves it; it hides on screens that are not a tab (e.g. History). No slide under `prefers-reduced-motion`. Checked on the local dev server: positions Today 42 px, mid-slide about 98 px, My Plan 251 px; unchanged after Add; hidden on /history; screenshots; no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.46** | 29 Nov 2026 | Bottom bar, issue #124 (animation only). Supersedes the bump of 0.17.45: the bar has a round notch cut out under the chosen tab (hole radius 31 px around the lifted 46 px tab, so an 8 px gap shows the page), so the chosen tab floats apart from the bar as in the design reference; the notch slides to the newly chosen tab (0.45 s). Drawn by the bar background only (`.bottom-nav::before` with a radial-gradient mask; `--notch-x` / `--notch-r` registered properties set from `BottomNav.tsx`). Add never moves it; no notch on screens that are not a tab. No slide under `prefers-reduced-motion`. Checked on the local dev server: --notch-x Today 42 px, mid-slide about 115 px, My Plan 251 px, none on /history; screenshots; no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.47** | 29 Nov 2026 | Bottom bar, issue #124 (styling / animation only): the notch has rounded corners where the bar edge turns into it (14 px arcs tangent to the bar top and the hole; mask = bar minus hole minus two corner pieces, `mask-composite`); the chosen tab is lifted higher (24 px, was 14; the jump peaks at 32) and is dark (`--color-text`) with a white icon instead of light blue; hole radius 30 px around it. Checked by zoomed screenshots on the local dev server (Progress, My Plan, Profile chosen), no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.48** | 29 Nov 2026 | Bottom bar, issue #124 (colours only), after the colours of the design reference: bar dark navy `#1d1b2f` with 18 px rounded top corners (supersedes the pink of 0.17.43); tabs are grey `#4a4a5c` circles with white icons; the chosen tab is navy with a peach `#f6b8a0` icon and a white label; the Add icon is peach with the plus cut out. Colours sampled from the reference image. Checked by a zoomed screenshot on the local dev server, no page error. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.49** | 29 Nov 2026 | Bottom bar, issue #124 (colours only): reverts the navy scheme of 0.17.48 at the user's request. The bar is `--color-pink` again with its 1 px top border (no rounded corners); tabs are `--color-cloud` circles with dark icons; the chosen tab is dark (`--color-text`) with a white icon and a dark label; Add is the dark rounded square with the plus cut out. The notch, lift and slide of 0.17.46-0.17.47 are kept. Checked: screenshot of the bar, and the full E2E suite (71 passed) plus `pnpm test` (626 passed in 39 files) and type-check on this branch against the migrated and seeded test database. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.50** | 29 Nov 2026 | Bottom bar, issue #124 (styling only): the bar gets its 18 px rounded top corners back (the 1 px top border of 0.17.49 is dropped), and its colours are sampled from the user's reference image: bar `#fecbdb`, tab circles `#e0e9ff` (set on `.bottom-nav` only, so `--color-pink` and `--color-cloud` elsewhere are unchanged). Icons, the dark chosen tab, the Add square and the notch slide are as in 0.17.49. Checked: screenshot of the bar at 360 px on the dev server. Not run: E2E (colour/radius only). | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.51** | 29 Nov 2026 | Bottom bar, issue #124 (colours only): pink and dark are swapped at the user's request. The bar is dark (`--color-text`); the chosen tab is pink `#fecbdb` with a dark icon; Add is a pink rounded square with the plus cut out (the dark bar shows through); tab labels are white. Tab circles (`#e0e9ff`, dark icons), the rounded corners and the notch slide are as in 0.17.50. Checked: screenshot of the bar at 360 px on the dev server and a build. Not run: E2E after this change. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.52** | 29 Nov 2026 | Bottom bar, issue #124 (styling only): the notch under the chosen tab is redrawn as one SVG mask shape (a radius-30 half circle with curved shoulders into the top edge) in place of the circle plus two 14 px corner pieces of 0.17.47, which left dark specks at the shoulders and uneven corners. Size still follows `--notch-r` and position `--notch-x`, so the grow-in and slide are unchanged; colours as in 0.17.51. Checked: 2x screenshots at 360 px with Today and Progress chosen, and a build. Not run: E2E after this change. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.53** | 29 Nov 2026 | Bottom bar, issue #124 (colours only): the tab circles change from light blue `#e0e9ff` to white, and Add from pink to a white rounded square with the plus cut out. The bar (dark), the chosen tab (pink `#fecbdb` with a dark icon), the white labels and the notch are as in 0.17.52. Checked: 2x screenshot at 360 px and a build. Not run: E2E after this change. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.54** | 29 Nov 2026 | PR #135 review follow-ups, issue #124 (no route, API, AC or visible change). (1) S-06 Progress: the dashboard no longer requests the current month itself; the page passes its own `GET /api/progress/monthly` answer in (`current` prop) and the dashboard requests only the month before, so the dashboard adds one request instead of two. Measured with Playwright on the production build (`pnpm run build`, served by the API): 3 monthly requests per visit, 2 of them for the current month, and both of those come from the page's own load, which this PR does not change. (2) S-04 Add exercise: the copies of the Category and Mode selects that are kept for the E2E tests (`picker-category`, `picker-mode`) get `tabIndex=-1` and an `aria-hidden` wrapper, so keyboard and screen-reader users meet only the chips (checked: 40 Tab presses never focus them; `selectOption` on `picker-mode` still works). (3) The BottomNav comment now says that Add opens `/plan?add=1`, so the notch moves under My Plan. (4) The unused CSS `button.bottom-nav-item` and `.bottom-nav-notice` is removed. | Onsinee | Approved (PR #135 at `e6b12cb`) |
| **0.17.55** | 9 Dec 2026 | Visual changes before the final release, issue #170 (no route, API, AC, test-id or button-name change); asked for by the user while looking at the screens, some beyond the issue text. Session header: dark `--color-text`, white text, 68 px; user name above a light-pink role pill (the name is now visible text); title on one line, smaller on narrow screens for the long titles; side space 20 px, 24 px from 430 px. Bottom bar: the chosen tab rises 18 px instead of 24 px and its label stays inside the bar. Outlines: one colour `--color-line` (`rgba(58, 74, 140, 0.65)`) and one width `--line-width` (2 px) for cards and buttons; the colour also for the other controls that had a `--color-text` border. `btn-secondary` is white everywhere except Log out; a pressed pill keeps its own fill. Today body-weight chip `#dfe8fe`. S-05 My Plan: the day panel has no box; an empty day shows the rabbit picture, message and button centred in a white outlined box; Schedule & reminders at the top right. Schedule: the previous/next arrows are the calendar card's arrow buttons. S-07 Profile: the arc behind the avatar is the header colour and narrower (135 % instead of 170 %). Unused header and title CSS removed. | Nakagamon | Approved (PR #171 at `1a5e258`) |
| **0.17.56** | 9 Dec 2026 | PR #171 review follow-up, issue #170 (styling only). Schedule: the "today" row keeps the card outline on its pink fill (as built in 0.17.55; the unused transparent border rule is removed). History: the date columns can shrink, so the search button stays inside the screen; below 430 px the date inputs have less padding and smaller text and the button is 44 px, so the whole date is readable at 360 px. | Nakagamon | Approved (PR #171 at `1a5e258`) |
| **0.17.57** | 11 Dec 2026 | Status line only (issue #145): a note that the revisions of this file up to 0.17.56 were merged through reviewed pull requests although the Status column of its rows reads Draft (review-pending). No content, rule, API, AC, test or schedule changes; the per-row Status column is not changed | Nakagamon | Approved (PR #180) |
| **0.17.58** | 11 Dec 2026 | Entry rule of Section 2 only (issue #145): says that S-00 is served at `/welcome` after a redirect from `/`, as built and as SDS 1.1.2 already records; read from `web/src/App.tsx`. No screen, route, API, AC or test-id change Status update, same PR (issue #145): the Status column of every row and the Status line now give the approval recorded on GitHub; the note that the rows still read Draft (review-pending) is removed. No content, rule, API, AC, test or schedule changes. | Nakagamon (67070501064) | Approved (PR #180) |

**Source-of-truth rule:** the approved baseline (SRS/RTM/SDS/plan 1.1.0) and Sprint 1 feature contracts 0.3.0 take precedence over this consolidated specification. The exact request/response shapes and rules in the F-xx contracts are authoritative; the UI may not depend on removed endpoints or fields. The v0.2.0 draft is reconciliation history only.

**Sprint 1 UI scope:**

- S-00 Welcome is a should-have and is not a gate for Sprint 1.
- The daily progress panel stays on Today; the monthly progress screen (S-06) is Sprint 2 with AC-15 (CHANGE-06).
- Participant Sprint 1 navigation is Today and My Plan. Profile and monthly progress are Sprint 2; Calendar and other tabs are later.
- Sprint 1 is mobile-first. Tablet and desktop layouts are optional and planned for Sprint 2.
- Manager templates and categories use one **Exercise Library** screen, following the F-02 wording: a category list and a template table grouped by category.
- Final artwork, colours and image assets are supplied by the design owner later; the tokens below are provisional.

**Reconciled changes from the v0.2.0 draft**

| Area | v0.2.0 draft | Final Sprint 1 specification |
| --- | --- | --- |
| App name | Inconsistent app name | **BunnyFit** everywhere |
| Participant navigation | Five tabs from Sprint 1 | Today and My Plan in Sprint 1; Profile and monthly progress in Sprint 2; other tabs later |
| Manager navigation | Separate Templates and Categories screens | One **Exercise Library** at `/manager/library` with a category list and a template table grouped by category |
| Welcome | Required S-00 | Optional S-00; ship without mascot if the asset is not available |
| Exercise selection | X1/X2 endpoints | `GET /api/user-exercises` for existing snapshots; template and custom exercises are created by `POST /api/plan-items` |
| Today | `quickCompleteAvailable` and `offPlanEntries` from the daily progress response | Use `isRestDay` for Rest Day; show Quick Complete when `ratio < 1`; keep the "Completed" button clickable at `ratio >= 1` for the No-op; read off-plan entries from `GET /api/entries` |
| Log entry | Weight (kg) input stored as `loadKg` | No `loadKg` field in `LedgerEntry`; do not show the load input in Sprint 1 |
| Progress daily | `item`, `overall`, `offPlanEntries` | `items`, `totalScore`, `totalWeight`, `overallPercent` |
| Progress monthly | `averageOverallPct`, `days[].status` | `averagePercent`, `days[].isRestDay`; derive TARGETED / REST / FUTURE in the UI; Sprint 2 (CHANGE-06) |
| Monthly progress sprint | Sprint 1 screen | Sprint 2 (CHANGE-06); S-06 hidden in Sprint 1 |
| Profile | `bodyWeightKg`, `effectiveDate` | `currentWeightKg`, `weightEffectiveDate`; send `weightKg`; Sprint 2 (CHANGE-04) |
| Profile sprint | Sprint 1 route | Sprint 2 (CHANGE-04); S-07 hidden in Sprint 1 |
| Template MET | 1–20 | Greater than 0 and at most 25, one decimal place |
| Cardio category | Visible for cardio modes | Visible and required only for `CARDIO_DISTANCE`; forbidden otherwise |
| Template range | Reps per set | Bounds the plan target; total reps for reps modes |
| Baseline counts | RTM 1.0.0 / 75 AC | RTM 1.1.0 / 80 atomic AC |

--------------------------------------------------------------------------------

#### 1. Purpose and assumptions

- The UI is a mobile-first single-page app built with React and TypeScript. It is served by the API container and talks only to the `/api` endpoints in the API Specification.
- The UI is never an authority. Hiding a button or route does not protect data; the backend enforces role and ownership rules.
- All displayed scores, percentages, dates, calories and cumulative values come from API responses. The UI does not recompute them.
- The UI may derive presentation state only: for example, whether a month day is TARGETED, REST or FUTURE from `isRestDay` and the current date.
- The SPA root is `web/` per SDS §2.5 and AGENTS.md; the repository layout is resolved (`server/`, `web/`, `prisma/`).

#### 2. Roles, routes and navigation

| Route | Screen | Role | Sprint | API calls | AC |
| --- | --- | --- | --- | --- | --- |
| `/` | S-00 Welcome | Public | S1 should-have | Reads session only | None |
| `/login` | S-01 Login | Public | S1 | `POST /api/auth/login` | AC-01a, AC-01b, AC-22a |
| `/today` | S-02 Today | Participant | S1 | `GET /api/progress/daily`, `POST /api/entries`, `POST /api/entries/quick-complete`, `GET /api/entries`, `GET /api/user-exercises` | AC-04a-b, AC-06, AC-10a-b, AC-13 |
| modal | S-03 Log Entry | Participant | S1 | `POST /api/entries` | AC-04a, AC-10a-b, AC-11 |
| `/plan` | S-05 My Plan | Participant | S1 | `GET /api/plan-items` | AC-03a, AC-03c |
| modal | S-04 Add Exercise | Participant | S1 | `GET /api/plan`, `GET /api/categories`, `GET /api/templates`, `POST /api/plan-items` | AC-03a-c, AC-11 |
| `/progress` | S-06 Monthly Progress | Participant | S2 (AC-15, CHANGE-06) | `GET /api/progress/daily`, `GET /api/progress/monthly` | AC-15 |
| `/profile` | S-07 Profile | Participant | S2 (AC-17, CHANGE-04) | `GET /api/profile`, `PUT /api/profile` | AC-17a-d |
| `/manager/library` | S-08 Exercise Library | Manager | S1 | `GET/POST /api/categories`, `PUT/DELETE /api/categories/:id`, `GET/POST /api/templates`, `GET/PUT/DELETE /api/templates/:id` | AC-02a-c |
| dialog on `/manager/library` (0.7.0; the two template-form routes were removed) | S-09 Template Form | Manager | S1 | `GET /api/templates/:id`, `POST /api/templates`, `PUT /api/templates/:id`, `GET /api/categories` | AC-02a, AC-02b, AC-11 |
| `/403`, `*` | S-10 Error Pages | Any | S1 | None | AC-12a, AC-22b |

**Navigation.** Participant: a bottom bar with Today, Progress, Add, My Plan and Profile (0.7.0). Add opens the S-04 dialog on `/plan` (`/plan?add=1`). Progress and Profile are Sprint 2 (CHANGE-06/04) and open placeholder pages; Log out is in the top header. Manager: Exercise Library, Log out. Sprint 1 uses a bottom tab bar on mobile. Tablet and desktop navigation is optional and planned for Sprint 2. After login: Participant goes to `/today`; Manager goes to `/manager/library`.

**Entry rule.** An unauthenticated visitor opening `/` sees S-00. *As built (0.17.58):* `/` redirects an unauthenticated visitor to `/welcome`, where S-00 is shown (`web/src/App.tsx`, `RootRedirect`); the route table above lists the screen at `/`. Its button goes to `/login`. A visitor with a valid session opening `/` or `/login` is redirected to their landing page. If S-00 is not shipped, `/` redirects unauthenticated visitors to `/login` and authenticated visitors to their landing page.

**Route guards are UX only.** No session redirects to `/login`. Wrong role shows `/403`. The API still returns 401 or 403, and automated tests prove protection through the API.

#### 3. Shared UI behaviour

##### 3.1 Session

- Store the token in memory and `sessionStorage`. Send it as `Authorization: Bearer <token>`.
- On app start call `GET /api/auth/me`. A 401 clears the session.
- The shared session header shows `displayName` and `role` from `/me` plus a "Log out" button. Test ids: `session-display-name`, `session-role`, `logout-button`.
- Log out: call `POST /api/auth/logout`, then clear state and go to `/login`, even if the call fails; show a notice when it fails.
- Any 401 `UNAUTHENTICATED`: clear the session and go to `/login?reason=expired` with a banner.
- Any 403 `FORBIDDEN`: navigation goes to `/403`; an action on a loaded page shows an error notice.

##### 3.2 Loading, empty and error states

| State | Rule |
| --- | --- |
| Loading | Skeleton placeholders for lists and cards. Disable submit buttons with a spinner while a request is pending |
| Empty | Every list has a message and one call to action |
| Error | `ErrorNotice` at the top of the affected card or form, with Retry for network and 5xx errors |
| Success | Brief toast after create or update; refresh the screen from the response body |
| Updates | No optimistic updates; change the UI only after the API answers |

##### 3.3 Error notice

- Component `ErrorNotice`: `role="alert"`, `data-testid="error-notice"`, receives focus after a failed submit.
- Field errors from `fields[]` appear under the matching input as `data-testid="field-error-<field>"` and name the field and limit.
- The UI maps the API `code` to a message. The server `message` is only a fallback.
- `totalReps` errors appear under the "Reps per set" input. `userExerciseId` and `templateId` errors appear as form-level notices.

| Code | Message shown |
| --- | --- |
| `INVALID_CREDENTIALS` | Email or password is incorrect. |
| `UNAUTHENTICATED` | Please sign in again. |
| `FORBIDDEN` | You do not have permission to do this. |
| `LOG_DATE_MISMATCH` | This entry is not for today. Please reload the page. |
| `VALIDATION_ERROR` | Field-level messages from `fields[]`; if no fields, the server message. On Quick Complete, a `fields[].field` of `sets` shows a card-level notice: "Quick Complete cannot add the remaining target within today's limits." |
| `QUICK_COMPLETE_NOT_AVAILABLE` | Quick Complete is not available for this exercise today. |
| `ENTRY_NOT_EDITABLE` *(Sprint 2)* | Only today's entries can be edited or deleted. |
| `CATEGORY_HAS_TEMPLATES` | This category still has templates. Delete or move them first. |
| `NOT_FOUND` | That item no longer exists. |
| `INTERNAL_ERROR` or network failure | Something went wrong. Please try again. |

##### 3.4 Forms and validation

- The client checks only required, numeric, integer where needed, and greater than zero.
- The server owns range and cap validation. Show its field errors inline and keep the entered values after a rejected submit.
- Durations are entered as minutes and seconds and sent as `durationSec`; display `mm:ss`, or `h mm` at 60 minutes or more.
- Distance is entered in km with up to 2 decimals. Percentages and calories show 1 decimal. Body weight, in Sprint 2, is entered in kg with 1 decimal.
- Reps modes ask for Sets and Reps per set, then send `sets` and `totalReps = sets * repsPerSet`.
- Do not show a load/weight input in the Sprint 1 log form; `LedgerEntry` has no `loadKg` field.

##### 3.5 Dates and the today rule

- Every screen that needs "today" uses a server date, never the browser clock. Today uses the `date` returned by `GET /api/progress/daily`; Add Exercise uses the `date` returned by `GET /api/plan` (the call defaults to today).
- Log forms send `logDate` equal to the displayed Today date.
- Add Exercise sets the start date `effectiveFrom` default and minimum to the `GET /api/plan` date.
- If Today stays open past midnight, the server returns 400 `LOG_DATE_MISMATCH`; show the notice and reload Today.
- No date picker exists for logging. Past days are read-only.

##### 3.6 Accessibility and layout

- Every input has a visible label. Show progress as text as well as a bar.
- Touch target sizes (revision 0.16.0): standard buttons (`.btn`) are at least 40 px high; compact controls (pill buttons, Log out, the Entries toggle) are at least 36 px high. These are below the 44 px that earlier revisions required; the team accepted this for the visual refresh of issue #124. Other controls were not changed by that issue. The Sprint 1 layout works from 360 px width in a single column.
- Playwright UI tests use a 360 × 800 viewport to match the Sprint 1 mobile-first minimum width.
- Tablet and desktop layouts are optional and planned for Sprint 2.
- Stop decorative motion when `prefers-reduced-motion` is set.

##### 3.7 Provisional design tokens

Final colours and assets are supplied by the design owner later. Until then use these tokens through CSS variables.

| Token | Value | Use |
| --- | --- | --- |
| `--color-bg` | `#0F172A` | Page background |
| `--color-surface` | `#1F2A3A` | App bars and sheets |
| `--color-card` | `#243447` | Cards, modals and inputs |
| `--color-accent-teal` | `#2F5561` | Fog, dividers and secondary fills |
| `--color-mint` | `#D6F5E3` | Primary buttons and positive progress |
| `--color-coral` | `#FF7A45` | Accents, alerts and selected states |
| `--color-text` | `#F7FAFC` | Body text |

Use soft white for small body text on card teal. Do not use coral as a large background fill.

#### 4. Sprint 1 screen specifications

##### S-00 Welcome (should-have)

- Public entry screen shown to unauthenticated visitors at `/`.
- Content: BunnyFit wordmark, tagline "Move More, Be Healthier", heading "Let's Get Moving!", Thai support text, optional mascot image, and the CTA "เริ่มต้นใช้งาน" that goes to `/login`.
- No API call, no auto-advance, no RTM acceptance criterion.
- If the original mascot artwork is unavailable, ship the wordmark, heading, support text and CTA without `welcome-mascot`. Never substitute a redrawn or generated rabbit.
- Asset path follows the final SPA root, for example `<spa-root>/public/assets/bunnyfit-mascot.png` plus `@2x`.
- Test ids: `welcome-title`, `welcome-tagline`, `welcome-cta`, and `welcome-mascot` when the asset exists.

##### S-01 Login (F-01)

- Fields: email and masked password. Button "Sign in". No registration or password recovery links.
- Flow: `POST /api/auth/login` returns 200; store the session and go to the role landing page.
- 401 `INVALID_CREDENTIALS`: show the notice, clear the password, keep the email and focus the password field.
- 400: show field errors.
- Already logged in: redirect to the landing page. `?reason=expired` shows the session banner.
- Test ids: `login-email`, `login-password`, `login-submit`, `error-notice`.

##### S-02 Today (F-04, F-06)

- Header: the title "Today" in the shared page-holder header; everything else sits in one soft-blue panel whose first line is the date, followed by a Monday-to-Sunday week row. Today is marked; tapping another day does not open a screen, it only shows the short message "Only today's activity can be viewed and logged." Logging and Quick Complete stay for today only (`LOG_DATE_MISMATCH`); a day view belongs to the Sprint 2 history. The body-weight chip from `GET /api/profile` (`70.5 kg`, link to Profile, or "Set your body weight") is Sprint 2 with the Profile screen (CHANGE-04); daily overall progress card with a bar, `overallPercent` and `totalScore / totalWeight`.
- When `overallPercent` is null, show "Rest day: no goal today" in the overall card instead of a percentage (F-06 §6).
- Today lists only the plan items that are **not completed** (`ratio < 1`), under "Today's activities" (`open-list`). Completed items (`ratio >= 1`) are kept behind the **History** button (`history-toggle`, label "History (N)"; pressing it shows them in `history-list` with the same card, and "Back" returns; `history-empty` when none, `all-done` when every item is completed). Plan item card for each `items[]`: name, tracking-mode badge, priority badge, target text, actual vs target, mini bar from `ratio`, item score, and buttons. Today shows only the total `items[].target` and unit, for example "Target 40 reps"; the detailed "4 × 10 reps @ 40 kg" breakdown belongs to My Plan, which has the plan-item fields.
- Quick Complete is enabled when the day is not a rest day and `ratio < 1`. It calls `POST /api/entries/quick-complete`, then refreshes from `GET /api/progress/daily` and `GET /api/entries`. A 200 with `entry: null` shows "Already completed, nothing added". When `ratio >= 1` the button reads "Completed" and **remains clickable**; clicking it makes the No-op request and shows the same notice. F-04 §6 defines this behaviour, so the button is not disabled.
- Rest Day (`isRestDay: true`, `items: []`): show the banner "Rest day: log anything you did" (F-04 §6), an explanation that entries are saved but not scored, and a picker built from `GET /api/user-exercises`. Each picker row has a **disabled** Quick Complete control with the explanation "Quick Complete is not available for this exercise today" and an enabled "Log" action. Entries created from the picker are labelled "not scored". This keeps TEST-23-3 observable without inventing a planned item.
- First-time vs Rest Day: both have `isRestDay: true` and `items: []`. If `GET /api/user-exercises` returns `[]`, show the first-time state "Add an exercise to your plan first" with a link to `/plan` (F-04 §6); if it returns snapshots, show the Rest Day panel above.
- The button labelled **"Record"** (it records what was actually done; test ids `item-log`, `rest-day-log`; it was "Log" before 0.8.0) opens S-03 for that exercise.
- "Entries" expands the ledger for that exercise from `GET /api/entries`. Each row shows the entry time (from `createdAt`, displayed in Asia/Bangkok), the value with its unit, and the kind (`Manual` or `Quick`).
- There is no global "Add activity" control in Sprint 1; logging is per planned card or through the Rest Day picker. Off-plan logging on a targeted day is AC-04d, deferred to Sprint 2.
- States: loading skeletons; error notice with Retry; first-time user with no exercises shows "Add an exercise to your plan first" and a link to `/plan`.
- Test ids: `today-date`, `today-overall-pct`, `rest-day-banner`, `rest-day-picker`, `rest-day-quick-complete`. Inside each item card, `item-<userExerciseId>` contains `item-quick-complete`, `item-log` and, when expanded, `item-entries`; these repeat once per card. `rest-day-quick-complete` repeats once per Rest Day picker row.

##### S-03 Log Entry modal (F-04)

Title: "Log activity - {exercise}". Fields by mode:

| Mode | Fields sent |
| --- | --- |
| `WEIGHT` | Sets, Reps per set -> `sets`, `totalReps` |
| `BODYWEIGHT_REPS` | Sets, Reps per set -> `sets`, `totalReps` |
| `BODYWEIGHT_TIME`, `YOGA`, `CARDIO_TIME` | Duration (min + sec) -> `durationSec` |
| `CARDIO_DISTANCE` | Distance (km) -> `distanceKm` |

- Show a live preview such as "Adds 20 reps (2 x 10)".
- Show the daily limit left as helper text ("Daily limit left: …"): the stricter of the daily cap and the template `rangeMax` minus today's total for that exercise (F-04 R6). The target is not a limit: entries above it are accepted (AC-14b, the ratio stays capped at 1.0).
- Save calls `POST /api/entries` with `logDate`. Success closes the modal and refreshes the card. A 400 keeps it open with inline errors.
- Cancel discards. Save is disabled while pending.
- Test ids: `log-sets`, `log-reps`, `log-duration-min`, `log-duration-sec`, `log-distance`, `log-save`.

##### S-05 My Plan (F-03)

- (0.7.0) Calendar card with a Month | Week switch and previous/next arrows; today and the selected day are marked; a dot (Month) or a mascot (Week) marks days that have exercises. Below it a day summary (long date, "N exercises planned" or "Rest Day", button "Add exercise") and that day's list. "Today" comes from `GET /api/plan`; the whole plan comes from one `GET /api/plan-items` and the items on a date are computed in the browser (F-03 contract R12).
- List item: exercise name, mode, target, repeat-day chips, priority, date range. The target summary uses the plan fields, for example "4 × 10 reps @ 40 kg" or "3.5 km".
- Empty state: "No exercises in your plan yet. Add your first one" with a button "Add your first one" that opens S-04. A day with nothing planned shows "Rest Day: nothing is planned for this date."
- Button "Add exercise" opens the S-04 dialog.
- Sprint 2 adds Edit and End actions.

##### S-04 Add Exercise dialog (F-03)

Modal dialog opened from My Plan. It has two tabs: **From library** and **Custom**. It adds no separate route.

**From library**

- List from `GET /api/templates` grouped by category, with category and mode filters (categories from `GET /api/categories`) and client-side name search. Each card shows name, mode, body part and allowed range.
- Choosing a template pre-fills the target section from the template: name, body part, unit and Valid Range.

**Custom**

- Fields: name (required, 1-80 characters), tracking mode, body part (required, 1-50 characters), and cardio category only for `CARDIO_DISTANCE`.
- Show the note "Default calories value is set by the system".
- The form is part of Sprint 1; AC-03d and AC-16a-b are verified in Sprint 2 (CHANGE-05/08).

**Target and common fields**

- Target fields by mode, using `targetSets`, `targetRepsPerSet` (+ `loadKg` for weight training), `targetDurationSec` or `targetDistanceKm`.
- Show the allowed range (the template Valid Range or the central limit) as helper text.
- Priority weight 1-5.
- Repeat days: seven toggles, all seven on by default.
- Start date `effectiveFrom`: use the `date` returned by `GET /api/plan` as both the default and the minimum; dates before it are disabled, and the browser clock is never used.
- End date: optional, empty by default.
- Summary line, for example "Every day - 3 sets x 10 reps - from 9 Nov" or "Mon, Wed, Fri - ... - until 30 Nov".

Selection or custom data is kept in dialog state. Save sends everything in one `POST /api/plan-items` request; there is no separate create-exercise call.

- Save calls `POST /api/plan-items` with `source: "TEMPLATE"` and `templateId`, or `source: "CUSTOM"` and `exercise`. A 201 creates both the snapshot and the plan item in one transaction, closes the dialog, shows a success notice and refreshes My Plan. A 400 shows inline errors. On failure neither row is stored.
- Save is disabled while the request is pending.
- Test ids: `add-exercise-dialog`, `template-card-<id>`, `tab-from-library`, `tab-custom`, `target-sets`, `target-reps`, `target-load`, `priority-<1..5>`, `repeat-day-<1..7>`, `plan-save`.

##### S-06 Monthly Progress (F-06) *(Sprint 2, CHANGE-06)*

Deferred to Sprint 2 with AC-15; this screen is not part of the Sprint 1 gate.

- Month switcher with previous and next; do not go past the current month. (0.14.0) The first request has no `month`, so the server's today chooses the current month; when the tab becomes visible again the screen asks the server for today (as S-05 My Plan does). The arrows close an open day drawer.
- (0.14.0) Summary follows F-06 §6: "Monthly average (targeted days only): 64.3%" with the subtitle "N targeted days counted, M rest days excluded"; "No targeted days yet" when `averagePercent` is null.
- Use `days[]` from `GET /api/progress/monthly`. Derive display state: date after today is FUTURE; `isRestDay` is REST; (0.14.0) a past date not in `days[]` (before the first plan start, or no plan) is NO_PLAN; otherwise TARGETED.
- TARGETED shows its percentage. REST shows "Rest" in muted style. FUTURE is disabled. (0.14.0) NO_PLAN shows "–" and is disabled.
- Selecting a day opens a read-only day drawer using `GET /api/progress/daily`. It has no log buttons.
- (0.14.0) Streak badge at the top and a "View your history" link to `/history` (F-08 §6).

##### S-07 Profile (FR-08) *(Sprint 2, CHANGE-04)*

Deferred to Sprint 2 with AC-17a-d; this screen is not part of the Sprint 1 gate.

- Show display name, email (read-only), current weight and its effective date.
- Field "Body weight (kg)" and Save call `PUT /api/profile` with `{ "weightKg": ... }`.
- Success toast and the new value; each save appends a new weight record.
- Server 400 `VALIDATION_ERROR` is shown inline. If no weight exists, show "No weight set" and the hint "Needed to estimate calories" in Sprint 2.
- Sprint label: `GET/PUT /api/profile` and S-07 are Sprint 2 (CHANGE-04); RTM 1.1.0 defers AC-17 verification to Sprint 2. Do not claim AC-17 in the Sprint 1 gate.

##### S-08 Exercise Library (F-02)

One screen at `/manager/library` with two areas.

**Templates area**

- (0.7.0) Card grid of templates with Edit/Delete; category chips (All plus one per category), a name search and a mode filter. Button "New template" opens the S-09 dialog; button "Categories" opens the categories dialog.
- Delete confirmation: "Delete this template? Participants' existing plans are not affected."
- Empty state: "No exercises yet. Add the first one".

**Categories area**

- (0.7.0) The categories dialog lists categories with add and rename.
- Delete shows the notice "This category still has templates. Delete or move them first" when templates still exist (`CATEGORY_HAS_TEMPLATES`).

The Manager never sees participant data. Opening `/today` as a Manager shows `/403`.

##### S-09 Template Form (F-02)

- (0.7.0) A dialog opened from the Exercise Library (no separate route). The earlier `/manager/library/templates/new` and `/:id` routes were removed.
- Fields: category, name, tracking mode, target body part, Valid Range min and max, MET, and cardio category.
- The unit label follows the mode: `reps`, `seconds` or `km`.
- MET is greater than 0 and at most 25, step 0.1.
- Cardio category is shown and required only for `CARDIO_DISTANCE`; it is forbidden for other modes.
- Valid Range bounds the plan target. `rangeMax` also caps a single entry and the daily cumulative value (F-02 R10, F-04 R6). For reps modes the range is in total reps.
- Tracking mode is disabled when editing.
- (0.7.0) A picture picker is shown; it is UI-only: the choice is not saved and the dialog says so until the API accepts `imageUrl`.
- Changing the mode clears fields that no longer apply.
- Server errors appear inline.

##### S-10 Error pages

- `/403`: "You don't have access to this page" with a button to the landing page.
- `*`: "Page not found" with the same button.

#### 5. Sprint 2 and Sprint 3 outline

**Sprint 2**

- Today: edit and delete icons on today's entries only; `ENTRY_NOT_EDITABLE` appears as a notice.
- Calories appear on item cards and as a total. When `calorieError` is `BODY_WEIGHT_REQUIRED`, show "Set your body weight" instead of a number. Implemented in 0.13.0 (F-11 §6): item card "≈ 18.4 kcal · 4.5 min" (`item-kcal`); progress card "Calories today: ≈ 368.0 kcal" (`today-kcal`), shown also on a Rest Day and as "≈ 0.0 kcal" when nothing is logged; without a weight the progress card shows the link "Set your body weight" to `/profile` (`today-weight-prompt`) and item cards show the same text; exercises in `otherActivity` are listed under "Not in today's plan" (`today-other-activity`) with name, logged amount, kcal and a "not scored" badge; without a weight their kcal cell (`other-kcal`) is the same "Set your body weight" link to `/profile` (0.13.1). The prompt is informational and never blocks Quick Complete or logging.
- Streak badge on Today and Progress. When `todayPending`, show "Today counts once you reach 70%".
- Monthly Progress screen (S-06): monthly average over targeted days (AC-15, CHANGE-06).
- History screen: date range selector, default 30 days, newest first.
- Edit Plan Item: confirmation that changes apply from today and do not change past days. End sets the end date.
- Profile screen (S-07) and AC-17 verification (CHANGE-04).
- Optional tablet and desktop layouts.

**Sprint 3**

- Schedule week/month view.
- Reminders list with add, edit and delete; include "Reminders are saved and shown in the app; no email or push message is sent."
- Monthly Summary: targeted and Rest Day counts, days at or above 70%, monthly average, current streak, total calories and per-exercise totals. Layout and charts are defined in the F-10 contract.

#### 6. Empty and state matrix (Sprint 1)

| Screen | Loading | Empty | Error | Success |
| --- | --- | --- | --- | --- |
| S-02 Today | Card skeletons | "Add an exercise to your plan first" + link, or Rest Day panel | Notice + Retry | Card and overall refreshed |
| S-05 My Plan | List skeleton | "No exercises in your plan yet. Add your first one" + button | Notice + Retry | - |
| S-04 Add Exercise | Template skeleton | "No templates available yet" | Notice, inline field errors | Toast, dialog closed, My Plan refreshed |
| S-06 Progress (S2) | Grid skeleton | "No targeted days yet" (0.14.0) | Notice + Retry | - |
| S-07 Profile (S2) | Field skeleton | "No weight set" hint | Inline error | Toast |
| S-08 Exercise Library | Table skeleton | "No exercises yet. Add the first one" or "No categories yet" | Notice + Retry | Toast after delete |

#### 7. UI to AC and test traceability

Protection of data is always proven by API tests, never by UI behaviour alone.

| AC | UI evidence | Test file or scenario |
| --- | --- | --- |
| AC-25 | Main journey (RTM): Manager creates a template → Participant logs in and lands on Today → selects the template and sets the goal → logs 1 set / 10 reps → presses Quick Complete → sees 100% → logs out and in again → sees the same data | `tests/e2e/main_journey.spec.ts` |
| Supplementary checks *(not part of the AC-25 pass criteria)* | S-00 CTA when present; invalid-login notice; protected-URL redirect after logout; session header showing display name and role | `tests/e2e/main_journey.spec.ts` |
| AC-12a (UI side, supplementary) | Manager opening `/today` sees `/403`. RTM AC-25 owns `main_journey.spec.ts`; this row is supplementary UI evidence | `tests/e2e/main_journey.spec.ts` |
| AC-23 | Sets 21 shows `VALIDATION_ERROR` field error; Quick Complete is disabled with an explanation on a Rest Day; editing an old entry shows `ENTRY_NOT_EDITABLE` in Sprint 2; mocked midnight shows `LOG_DATE_MISMATCH` and reloads. The Rest Day picker and disabled control are rendered from `GET /api/user-exercises`, so TEST-23-3 has an observable target | `tests/e2e/validation_feedback.spec.ts` |
| AC-08b (S2) | History shows past days; streak badge equals the API value | `tests/e2e/streak_history.spec.ts` |
| AC-09c (S3) | Reminders screen states it is display-only | `tests/integration/reminder.test.ts` |

#### 8. Decisions

1. React and TypeScript single-page app, served by the API container.
2. Token kept in memory and `sessionStorage`, sent as a Bearer header.
3. Client validates only required, numeric and positive values; server validates caps and ranges.
4. The UI sends `logDate` equal to the displayed server date.
5. No optimistic updates.
6. Past days are read-only. Full History is Sprint 2.
7. Off-plan logging uses existing snapshots. A Participant cannot create a standalone snapshot in Sprint 1.
8. Duration uses minutes and seconds; reps are entered per set and sent as `totalReps`.
9. App screens use English copy. S-00 is the only Thai screen.
10. The Add Exercise dialog keeps its selection in memory and creates the snapshot and plan item in one `POST /api/plan-items` call; it adds no separate route.
11. S-00, the BunnyFit design tokens and final artwork are design-only items. They are not added to the approved RTM.
12. Final tokens and assets are supplied by the design owner later. The palette in this document is provisional.
13. The Manager's **Exercise Library** uses one screen at `/manager/library` with a category list and a template table grouped by category.
14. Profile (S-07) and monthly progress (S-06) are Sprint 2 (CHANGE-04/06); Sprint 1 shows only the daily progress panel on Today.
15. Sprint 1 is mobile-first. Tablet and desktop layouts are optional and planned for Sprint 2.
16. Repository layout is resolved: SDS §2.5 and AGENTS.md fix `server/`, `web/` and `prisma/` at the repository root; the SPA root is `web/`.
17. Playwright Sprint 1 UI tests use a 360 × 800 viewport. The 360 px minimum width is a UI-spec decision, not a requirement taken from the baseline.

#### 9. Open items

1. Resolve the off-plan custom exercise gap: Sprint 1 has no standalone `POST /api/user-exercises`.
