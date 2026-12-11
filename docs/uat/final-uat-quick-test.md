# BunnyFit Sprint 3 (Final Release): UAT Quick Test

Checklist version 0.1.3 (the version of the UAT cases document when this checklist was handed over; that document has a later version number).

Everything is tested in the browser; no API tool is needed. Fill in the results in a copy of this file and return it with the `evidence/` folder.

## Test round

| Item | Value |
| --- | --- |
| Product team | BunnyFit: 67070501064 Nakagamon Saengdara, 67070501078 Onsinee Chotchuangsakulchai |
| UAT team | Habitarc (members are named in the handed-over copy) |
| URL | https://s27d6b925-4d7hbszvwq-as.a.run.app |
| Release tag / commit | _(BunnyFit fills in after the release)_ |
| Cloud Run revision | _(BunnyFit fills in after the release)_ |
| Test date (Asia/Bangkok) | |

## Scope

| Group | Items |
| --- | --- |
| **New in Sprint 3** (monthly summary F-10, schedule and reminders F-09) | 9, 10 |
| **Sprint 3 system quality** (access control, messages for invalid input, data kept after signing in again) | 3, 4, the rejection steps in 5, 6, 10 |
| **Re-test of a fix** (#122 from Lab 6) | 1 |
| Sprint 1 and Sprint 2 features that must still work | 2, 5, 6, 7, 8 |

## Before you start

1. Ask BunnyFit to reset the data (once).
2. Finish on one date; do not cross midnight (Asia/Bangkok).
3. Make the browser window about as wide as a phone (about 360 px).
4. Run items 1 to 10 in order. Later items use data from earlier ones.
5. Accounts: `manager@exercise.test`, `alice@exercise.test`, `bob@exercise.test`. Passwords are sent separately in a private chat.
6. For each item write PASS (every step matches), FAIL (write what you actually saw) or BLOCKED (write why). BLOCKED is not a pass.
7. Take at least one screenshot per item. No password may appear in a screenshot.

---

## 1. Sign in and out (UAT-S1-02, UAT-RT-122 / #122)

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Signed out, add `/today` to the URL and open it | The Login page |
| 2 | Sign in as Alice with a wrong password | "Email or password is incorrect." |
| 3 | Sign in as Alice with the correct password | The Today page |
| 4 | Press "Log out" | The Login page |
| 5 | Signed out, open `/manager/library` | The Login page |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

## 2. Set a goal and complete it (UAT-S1-01)

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Sign in as the Manager, "New template": name `UAT Sit-up`, category Bodyweight, mode BODYWEIGHT_REPS, body part `Core`, MET 3.8, range 1 to 4000; save | `UAT Sit-up` is in the library |
| 2 | Log out, sign in as Alice, My Plan > "Add exercise" > pick `UAT Sit-up`: sets 3, reps per set 10, priority 4, every day | The plan shows `UAT Sit-up` 3 x 10 |
| 3 | Open Today | Target 30 reps, 0.0% |
| 4 | "Record": sets 1, reps per set 10 | 33.3% |
| 5 | "Quick Complete" | 100.0%, and the card moves behind "History (N)" |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

## 3. Access by role (UAT-S1-07)

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Still as Alice, open `/manager/library` | "You don't have access to this page" |
| 2 | Log out, sign in as the Manager, open `/today` | The same page; no participant data |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

## 4. Data is kept after signing in again (UAT-S1-08)

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Log out, close the tab, open the app again, sign in as Alice | Today still shows 100.0% |
| 2 | Press "History (N)", then open Entries | 10 reps (Manual) and 20 reps (Quick), no duplicates |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

## 5. Edit and delete today's entry (UAT-F05), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Sign in as Bob, My Plan, add `Push-up`: 3 sets x 10 reps, priority 4, every day | Today: target 30 reps, 0.0% |
| 2 | "Record": sets 1, reps per set 10 | 33.3% |
| 3 | "Entries" > "Edit": Sets 21, Total reps 30; save | Rejected; the message says Sets is over its limit |
| 4 | Change to Sets 3, Total reps 30; save | "Entry updated", 100.0% |
| 5 | "History (1)" > "Entries" > "Delete", confirm | "Entry deleted", 0.0% |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

## 6. Body weight and calories (UAT-F11), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open Today | "Set your body weight to see calories" |
| 2 | "Record" Push-up: sets 2, reps per set 10 | Saved, 66.7% |
| 3 | Open Profile, press the pen button, enter `801`, save | Rejected (range 1-800) |
| 4 | Enter `70`, save | "Weight saved" |
| 5 | Go back to Today | The card shows "≈ 13.3 kcal" |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

## 7. Change and end a goal (UAT-F07), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | My Plan, open the Push-up card > "Edit": sets 2, reps per set 10 > "Save changes", confirm | "Goal updated from today." |
| 2 | Open Today | 100.0% |
| 3 | My Plan > "End" on Push-up > "End exercise" | "Exercise ended after today." |
| 4 | "Schedule & reminders", week view, press "Next" | Every day of next week is a rest day |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

## 8. History and streak (UAT-F08), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open Today | "1-day streak" |
| 2 | Press the streak badge | The History page; today shows 100.0% |
| 3 | Open today's row | Push-up, 20 reps, "Manual" |
| 4 | Press "Last 7 days" | Seven days are listed |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

## 9. Monthly summary (UAT-F10, Sprint 3), as Bob

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open Progress (current month) and scroll below the calendar | A card "Summary: <month year>". If the release has no such card, record BLOCKED |
| 2 | Read the values on the card | Targeted days 1, Rest days 0, Days at 70% or more 1, Monthly average 100.0%, Current streak 1 day, Estimated calories 13.3 |
| 3 | Look at the exercise list under the numbers | Push-up: 20 reps, 13.3 kcal |
| 4 | Compare the monthly average on the card with "Monthly average (targeted days only)" higher on the same page | Both show 100.0% |
| 5 | Go back one month | "No targeted days in this month", the label reads "Current streak (as of today)", no exercise list |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

## 10. Schedule and reminders (UAT-F09, Sprint 3), as Alice

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Sign in as Alice, My Plan > "Schedule & reminders" | A week view of 7 days; "Month" shows the whole month |
| 2 | "Add reminder", time 07:30, leave the name empty, save | Rejected (the label needs 1-40 characters) |
| 3 | Enter the label `UAT stretch`, save | "Reminder added" |
| 4 | Switch it off, then "Edit" the time to 08:00 | "Reminder updated", and it is still off |
| 5 | Log out, sign in as Alice again, open the same page | The reminder is still there: 08:00, off |
| 6 | "Delete", confirm | "Reminder deleted" |

**Result (PASS / FAIL / BLOCKED):** ______  **Tester:** ______  **Date and time:** ______

**Actual result (what you saw):**

---

## Problems found (write "None" if there are none)

A small wording difference with correct behaviour is not a defect. For a defect, open an Issue at https://github.com/Rabbit-hop/bunnyfit/issues

| Issue | Item | Steps | Expected | Actual | Severity (Critical / Major / Minor) |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Re-test after a fix (only if BunnyFit releases a fix)

| Issue | Item | Release tag / revision | Tester | Date and time | Actual result | PASS / FAIL |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

## Acceptance decision (made by the UAT team)

- [ ] Accepted
- [ ] Accepted with minor limitations: __________
- [ ] Not accepted: __________

Tester 1 (name, student ID): ______________
Tester 2 (name, student ID): ______________
Date: ______________
