### Final User Acceptance Test (UAT) Results

**Project:** BunnyFit, Habit and Activity Tracking (Exercise Domain) | **Course:** CPE 334, Final Delivery (brief §3.4)
**Document version:** 0.1.2 (0.1.1 approved on PR #174 at `a744175`; 0.1.2 changes this line only) | **Author:** Onsinee (`justfepwx12`) | **Reviewer:** Nakagamon (`fahsai-02`)
**Issue:** #152 | **Cases:** `docs/uat/final-uat-cases.md` (0.1.3)

| Version | Date | Change |
| --- | --- | --- |
| 0.1.0 | 11 Dec 2026 | Record of the partner team's run of 10 Dec 2026 on `final-v1.0.0`. |
| 0.1.1 | 11 Dec 2026 | Review of PR #174: the result lines of items 8 and 9 and the summary say what the PASS does not cover; §3 states how the two observations are handled. No result of the UAT team is changed. |
| 0.1.2 | 11 Dec 2026 | Status line only (issue #145): version 0.1.1 was approved by the reviewer (`fahsai-02`) on PR #174 at `a744175` and merged on 11 Dec 2026; the line "draft, review pending" is replaced. No result changes |

--------------------------------------------------------------------------------

#### 1. Test round

| Item | Value |
| --- | --- |
| UAT team | Habitarc: Theeraphat Jaingam, Chanya Poolketkij |
| Date and time | 10 Dec 2026, 19:51 to 20:01 (Asia/Bangkok), as written by the testers |
| Release tag / commit | `final-v1.0.0` (`41f3a46`) |
| Cloud Run revision | `s27d6b925-00013-7mv`. Not written by the testers and not read on the day: it is the revision of the last successful deploy run before the test (#145). |
| URL | `https://s27d6b925-4d7hbszvwq-as.a.run.app` |
| Form used | The short-form checklist (10 items), see section 2 |
| Result | 10 PASS, 0 FAIL, 0 BLOCKED as returned. Item 9 was run without one step and item 8 is not counted as a re-test of #159 (§2) |
| Problems reported by the UAT team | None |
| Acceptance decision of the UAT team | Accepted |

#### 2. Differences from the committed checklist and what was not run

The returned file is not the committed `docs/uat/final-uat-quick-test.md` 0.1.3:

- Item 9 has no step "compare the monthly average on the card with the one higher on the same page" (`UAT-F10` step 3, AC-26b). **That step was not run**, and the item 9 screenshots do not show the upper average.
- Item 8 is labelled a re-test of #159 and expects "loaded without hanging". Latency is not accepted by hand (cases §5), so **this record does not count item 8 as a re-test of #159**.

Also not run by the UAT team (cases §1.1): every **[API tool]** step, `UAT-S1-03`, `04`, `05`, `06`, `09`, and the other steps the short form leaves out. Claims about them do not rest on this record.

Re-test of a fix: item 1 re-tested #122 (Lab 6) and passed.

#### 3. Observations of the Product Team on the evidence

These are our own reading of the screenshots, not findings of the UAT team and not a re-test.

- `10-reminder-added.png`, `10-reminder-updated.png`, `10-reminder-persisted.png`: at 360 px the reminder label "UAT stretch" is partly hidden behind the On/Off button. **Handling: known limitation of `final-v1.0.0`, Minor** (the reminder can still be switched, edited and deleted, as item 10 did; the label cannot be read in full in the list). No code fix before submission. To be listed in the defect and debt register (#146).
- `06-weight-rejected.png` shows the banner "Please fix the highlighted field." but not the field message the tester quoted. **Handling: limitation of this evidence, not recorded as a product defect.** The field message for an out-of-range weight is checked by `TEST-23-4` (`tests/e2e/validation_feedback.spec.ts`, RTM §3.1, AC-23).

#### 4. Results per item

Steps, expected results and actual results are copied from the returned file; the text marked "Product Team note" on the result lines of items 8 and 9 is ours. Evidence is in `docs/uat/final-uat-evidence/`.

##### Item 1. Sign in and out (UAT-S1-02, UAT-RT-122 / #122)

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Signed out, add `/today` to the URL and open it | The Login page |
| 2 | Sign in as Alice with a wrong password | "Email or password is incorrect." |
| 3 | Sign in as Alice with the correct password | The Today page |
| 4 | Press "Log out" | The Login page |
| 5 | Signed out, open `/manager/library` | The Login page |

**Result (PASS / FAIL / BLOCKED):** PASS  **Tester:** Theeraphat Jaingam  **Date and time:** 2026-12-10 19:51 +07

**Actual result (what you saw):**
1. Signed out, opened `/today` -> redirected to `/login`. (`final-uat-evidence/01-login-redirect.png`)
2. Signed in as `alice@exercise.test` with wrong password -> alert `"Email or password is incorrect."` shown, email kept, password cleared. (`final-uat-evidence/01-wrong-password.png`)
3. Signed in as Alice with correct password -> landed on `/today` showing clean initial state (`"Add an exercise to your plan first"`, `Body weight: 70.5 kg`). (`final-uat-evidence/01-alice-today.png`)
4. Pressed `"Log out"` -> redirected to `/login`. (`final-uat-evidence/01-logout-login.png`)
5. Signed out, opened `/manager/library` -> redirected to `/login`. (`final-uat-evidence/01-manager-library-redirect.png`)

##### Item 2. Set a goal and complete it (UAT-S1-01)

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Sign in as the Manager, "New template": name `UAT Sit-up`, category Bodyweight, mode BODYWEIGHT_REPS, body part `Core`, MET 3.8, range 1 to 4000; save | `UAT Sit-up` is in the library |
| 2 | Log out, sign in as Alice, My Plan > "Add exercise" > pick `UAT Sit-up`: sets 3, reps per set 10, priority 4, every day | The plan shows `UAT Sit-up` 3 x 10 |
| 3 | Open Today | Target 30 reps, 0.0% |
| 4 | "Record": sets 1, reps per set 10 | 33.3% |
| 5 | "Quick Complete" | 100.0%, and the card moves behind "History (N)" |

**Result (PASS / FAIL / BLOCKED):** PASS  **Tester:** Theeraphat Jaingam  **Date and time:** 2026-12-10 19:53 +07

**Actual result (what you saw):**
1. Signed in as Manager, created template `UAT Sit-up` (Bodyweight, `BODYWEIGHT_REPS`, Core, MET 3.8, range 1–4000) -> `"Template \"UAT Sit-up\" saved."` and card appeared in library. (`final-uat-evidence/02-manager-library-template.png`)
2. Logged out, signed in as Alice, My Plan > `"Add exercise"` > picked `UAT Sit-up` (sets 3, reps per set 10, priority 4, every day) -> `"\"UAT Sit-up\" added to your plan."`, plan lists `UAT Sit-up` `3 × 10 reps`, `Priority 4`. (`final-uat-evidence/02-alice-plan.png`)
3. Opened Today -> target `30 reps`, `0.0%` (`0 / 4 points`). (`final-uat-evidence/02-today-initial.png`)
4. Pressed `"Record"` (sets 1, reps per set 10) -> `"Activity logged."`, `33.3%` (`1.33 / 4 points`). (`final-uat-evidence/02-today-record-33.png`)
5. Pressed `"Quick Complete"` -> `"Quick Complete added."`, `100.0%` (`4 / 4 points`), card moved behind `"History (1)"`, Today shows `"All activities are done for today. Completed ones are in History."`. (`final-uat-evidence/02-today-complete.png`)

##### Item 3. Access by role (UAT-S1-07)

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Still as Alice, open `/manager/library` | "You don't have access to this page" |
| 2 | Log out, sign in as the Manager, open `/today` | The same page; no participant data |

**Result (PASS / FAIL / BLOCKED):** PASS  **Tester:** Theeraphat Jaingam  **Date and time:** 2026-12-10 19:53 +07

**Actual result (what you saw):**
1. As Alice, opened `/manager/library` -> `/403` `"You don't have access to this page"`. (`final-uat-evidence/03-alice-forbidden.png`)
2. Logged out, signed in as Manager, opened `/today` -> `/403` `"You don't have access to this page"`, no participant data shown. (`final-uat-evidence/03-manager-forbidden.png`)

##### Item 4. Data is kept after signing in again (UAT-S1-08)

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Log out, close the tab, open the app again, sign in as Alice | Today still shows 100.0% |
| 2 | Press "History (N)", then open Entries | 10 reps (Manual) and 20 reps (Quick), no duplicates |

**Result (PASS / FAIL / BLOCKED):** PASS  **Tester:** Theeraphat Jaingam  **Date and time:** 2026-12-10 19:54 +07

**Actual result (what you saw):**
1. Logged out, closed browser session/tab, reopened app and signed in as Alice -> Today still shows `100.0%` (`4 / 4 points`). (`final-uat-evidence/04-alice-today-persisted.png`)
2. Pressed `"History (1)"`, opened `Entries` -> `10 reps Manual` and `20 reps Quick`, no duplicates. (`final-uat-evidence/04-alice-history-entries.png`)

##### Item 5. Edit and delete today's entry (UAT-F05), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Sign in as Bob, My Plan, add `Push-up`: 3 sets x 10 reps, priority 4, every day | Today: target 30 reps, 0.0% |
| 2 | "Record": sets 1, reps per set 10 | 33.3% |
| 3 | "Entries" > "Edit": Sets 21, Total reps 30; save | Rejected; the message says Sets is over its limit |
| 4 | Change to Sets 3, Total reps 30; save | "Entry updated", 100.0% |
| 5 | "History (1)" > "Entries" > "Delete", confirm | "Entry deleted", 0.0% |

**Result (PASS / FAIL / BLOCKED):** PASS  **Tester:** Chanya Poolketkij  **Date and time:** 2026-12-10 19:56 +07

**Actual result (what you saw):**
1. Signed in as Bob, My Plan, added `Push-up` (3 sets x 10 reps, priority 4, every day) -> Today shows Target `30 reps`, `0.0%` (`0 / 4 points`).
2. Pressed `"Record"` (sets 1, reps per set 10) -> `"Activity logged."`, `33.3%` (`1.33 / 4 points`).
3. Pressed `"Entries"` > `"Edit"`: Sets 21, Total reps 30, save -> rejected (`"Please fix the highlighted fields."`, `"Sets: integer 1-20"`). (`final-uat-evidence/05-edit-rejected.png`)
4. Changed to Sets 3, Total reps 30, save -> `"Entry updated"`, `100.0%` (`4 / 4 points`), card moved behind `"History (1)"`. (`final-uat-evidence/05-entry-updated.png`)
5. Opened `"History (1)"` > `"Entries"` > `"Delete"`, confirmed `"Delete this entry?"` -> `"Entry deleted"`, `0.0%` (`0 / 4 points`). (`final-uat-evidence/05-entry-deleted.png`)

##### Item 6. Body weight and calories (UAT-F11), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open Today | "Set your body weight to see calories" |
| 2 | "Record" Push-up: sets 2, reps per set 10 | Saved, 66.7% |
| 3 | Open Profile, press the pen button, enter `801`, save | Rejected (range 1-800) |
| 4 | Enter `70`, save | "Weight saved" |
| 5 | Go back to Today | The card shows "≈ 13.3 kcal" |

**Result (PASS / FAIL / BLOCKED):** PASS  **Tester:** Theeraphat Jaingam  **Date and time:** 2026-12-10 19:57 +07

**Actual result (what you saw):**
1. Opened Today -> `"Set your body weight to see calories"`. (`final-uat-evidence/06-no-weight-today.png`)
2. Pressed `"Record"` on Push-up (sets 2, reps per set 10) -> `"Activity logged."`, `66.7%` (`2.67 / 4 points`). (`final-uat-evidence/06-logged-66.png`)
3. Opened Profile, pressed pen button (`Edit my information`), entered `801`, saved -> rejected (`"Please fix the highlighted field."`, `"weightKg: number 1-800, at most 1 decimal place"`). (`final-uat-evidence/06-weight-rejected.png`)
4. Entered `70`, saved -> `"Weight saved"`, `Current weight 70 kg`. (`final-uat-evidence/06-weight-saved.png`)
5. Returned to Today -> Push-up card shows `"≈ 13.3 kcal · 3 min"` (and `Calories today: ≈ 13.3 kcal`). (`final-uat-evidence/06-today-calories.png`)

##### Item 7. Change and end a goal (UAT-F07), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | My Plan, open the Push-up card > "Edit": sets 2, reps per set 10 > "Save changes", confirm | "Goal updated from today." |
| 2 | Open Today | 100.0% |
| 3 | My Plan > "End" on Push-up > "End exercise" | "Exercise ended after today." |
| 4 | "Schedule & reminders", week view, press "Next" | Every day of next week is a rest day |

**Result (PASS / FAIL / BLOCKED):** PASS  **Tester:** Theeraphat Jaingam  **Date and time:** 2026-12-10 19:58 +07

**Actual result (what you saw):**
1. My Plan > Push-up card > `"Edit"`: sets 2, reps per set 10 > `"Save changes"`, confirmed -> `"Goal updated from today."`, card shows `2 × 10 reps`. (`final-uat-evidence/07-goal-updated.png`)
2. Opened Today -> `100.0%` (`4 / 4 points`), card behind `"History (1)"`. (`final-uat-evidence/07-today-100.png`)
3. My Plan > `"End"` on Push-up > `"End exercise"` -> `"Exercise ended after today."`, future dates (`2026-12-11` onward) no longer show exercises. (`final-uat-evidence/07-exercise-ended.png`)
4. Opened `"Schedule & reminders"`, week view (`7 Dec – 13 Dec`), pressed `"Next"` (`14 Dec – 20 Dec`) -> every day Mon-Sun shows `"Rest day"`. (`final-uat-evidence/07-next-week-rest.png`)

##### Item 8. History and streak (UAT-F08, re-test of #159), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open Today | "1-day streak" |
| 2 | Press the streak badge | The History page; today shows 100.0% |
| 3 | Open today's row | Push-up, 20 reps, "Manual" |
| 4 | Press "Last 7 days" | Seven days, loaded without hanging |

**Result (PASS / FAIL / BLOCKED):** PASS (Product Team note: not counted as a re-test of #159, §2)  **Tester:** Chanya Poolketkij  **Date and time:** 2026-12-10 19:59 +07

**Actual result (what you saw):**
1. Opened Today -> `"1-day streak"`.
2. Pressed streak badge -> `/history` shows `"1-day streak"`, today (`Thursday, 10 December 2026`) shows `100.0%` (`"Today, counts toward your streak"`). (`final-uat-evidence/08-history-page.png`)
3. Opened today's row -> `19:56 Push-up 20 reps Manual`. (`final-uat-evidence/08-history-today-row.png`)
4. Pressed `"Last 7 days"` -> 7 days (`4 Dec` to `10 Dec`) loaded immediately without hanging. (`final-uat-evidence/08-history-last7days.png`)

##### Item 9. Monthly summary (UAT-F10, Sprint 3), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open Progress (current month) and scroll below the calendar | A card "Summary: <month year>". If the release has no such card, record BLOCKED |
| 2 | Read the values on the card | Targeted days 1, Rest days 0, Days at 70% or more 1, Monthly average 100.0%, Current streak 1 day, Estimated calories 13.3 |
| 3 | Look at the exercise list under the numbers | Push-up: 20 reps, 13.3 kcal |
| 4 | Go back one month | "No targeted days in this month", the label reads "Current streak (as of today)", no exercise list |

**Result (PASS / FAIL / BLOCKED):** PASS (Product Team note: steps 1 to 4 as returned; the comparison with the upper monthly average, `UAT-F10` step 3, AC-26b, was not run, §2)  **Tester:** Chanya Poolketkij  **Date and time:** 2026-12-10 19:59 +07

**Actual result (what you saw):**
1. Opened Progress (`December 2026`) and scrolled below the calendar -> `"Summary: December 2026"` card shown. (`final-uat-evidence/09-monthly-summary.png`)
2. Card values: `Targeted days 1`, `Rest days 0`, `Days at 70% or more 1`, `Monthly average (targeted days only) 100.0%`, `Current streak 1 day`, `Estimated calories (kcal) 13.3`. (`final-uat-evidence/09-monthly-summary.png`)
3. Exercise list under the numbers: `Push-up 20 reps · 13.3 kcal`. (`final-uat-evidence/09-monthly-summary.png`)
4. Went back one month (`November 2026`) -> `"Summary: November 2026"` shows `"No targeted days in this month"`, `"Current streak (as of today)"` (`1 day`), `Estimated calories (kcal) 0.0`, and no exercise list. (`final-uat-evidence/09-prev-month-summary.png`)

##### Item 10. Schedule and reminders (UAT-F09, Sprint 3), as Alice

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Sign in as Alice, My Plan > "Schedule & reminders" | A week view of 7 days; "Month" shows the whole month |
| 2 | "Add reminder", time 07:30, leave the name empty, save | Rejected (the label needs 1-40 characters) |
| 3 | Enter the label `UAT stretch`, save | "Reminder added" |
| 4 | Switch it off, then "Edit" the time to 08:00 | "Reminder updated", and it is still off |
| 5 | Log out, sign in as Alice again, open the same page | The reminder is still there: 08:00, off |
| 6 | "Delete", confirm | "Reminder deleted" |

**Result (PASS / FAIL / BLOCKED):** PASS  **Tester:** Chanya Poolketkij  **Date and time:** 2026-12-10 20:01 +07

**Actual result (what you saw):**
1. Signed in as Alice, My Plan > `"Schedule & reminders"` -> Week view shows 7 days (`7 Dec – 13 Dec`); `"Month"` shows whole December 2026. (`final-uat-evidence/10-schedule-week.png`, `final-uat-evidence/10-schedule-month.png`)
2. Pressed `"Add reminder"`, time `07:30`, empty label, saved -> rejected (`"Please fix the highlighted fields."`, `"Label: must be text of 1-40 characters"`). (`final-uat-evidence/10-reminder-rejected.png`)
3. Entered label `UAT stretch`, saved -> `"Reminder added"`, `07:30 UAT stretch Every day On`. (`final-uat-evidence/10-reminder-added.png`)
4. Switched off (`UAT stretch: Off`), pressed `"Edit"` and changed time to `08:00`, saved -> `"Reminder updated"`, `08:00 UAT stretch`, still `Off`. (`final-uat-evidence/10-reminder-updated.png`)
5. Logged out, signed in as Alice again, opened `/schedule` -> reminder persisted (`08:00 UAT stretch Every day Off`). (`final-uat-evidence/10-reminder-persisted.png`)
6. Pressed `"Delete"`, confirmed `"Delete the reminder \"UAT stretch\"?"` -> `"Reminder deleted"`, `"No reminders yet."`. (`final-uat-evidence/10-reminder-deleted.png`)
