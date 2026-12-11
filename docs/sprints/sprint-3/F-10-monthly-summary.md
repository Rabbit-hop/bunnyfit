### Feature Engineering Contract: F-10 Monthly Progress Summary
**Project Title:**  Habit and Activity Tracking System (Exercise Domain)
**Course:**  CPE 334 Software Engineering
**Feature ID:**  F-10
**Sprint:**  3 (implementation after F-08 and F-11 are merged; plan §6.3)
**Contract Version:**  0.2.5
**SRS Baseline Version:**  1.1.0 (Feature Inventory, RTM and System-Level SDS as on `staging/sprint-3` at `463405d`)
**Date:**  11 December 2026 (0.2.5, 0.2.4); 8 December 2026 (0.2.2, 0.2.3); 4 December 2026 (0.2.1); 3 December 2026 (0.2.0); 23 November 2026 (0.1.0 – 0.1.3)
**Status:**  Approved: 0.2.1 by the reviewer on PR #158 (issue #141); later revisions as given in the Status column of each row. The API of §4 is implemented (issue #142); the latency run (#144) was not merged when 0.2.2 and 0.2.3 were written; it was merged later (PR #164, RTM 1.1.33). The screen of §6 is implemented (issue #143, PR #165). Both are released in `final-v1.0.0`. The Status column of every revision row gives the pull request and commit at which its approval is recorded on GitHub (the text of the row at that commit is the same as now). Rows that name PR #180 are approved by that PR, which cannot be merged without the reviewer's approval; every other row names its own approval. An approval was not read sentence by sentence.
**Primary Author:**  Nakagamon  |  **Reviewer:**  Onsinee
**Repository Path:**  `docs/sprints/sprint-3/F-10-monthly-summary.md`

--------------------------------------------------------------------------------

#### Contract Revision History
| Version | Date | Description of Changes | Author(s) | Status |
| ------ | ------ | ------ | ------ | ------ |
| **0.1.0** | 23 Nov 2026 | Initial concise contract (issue #82): endpoint and response shape, rules, AC-26a–c, STS, Access Matrix rows, DoD, assumptions on F-06, F-08 and F-11, open items | Nakagamon | Approved (PR #103 at `0f0ffec`) |
| **0.1.1** | 23 Nov 2026 | Decisions by the user (issue #82): (1) entries of exercises not planned on the day and free-form Rest Day entries count toward kcal and per-exercise totals (still unscored for percentages); (2) the monthly kcal is the sum of the days' unrounded kcal values rounded once at the end; (3) monthly kcal fields belong to F-10 (Sprint 3), not F-11; (4) field `restDays` renamed `restDaysExcluded` to agree with F-06 §4.2. Open items 3 and 6 closed; new open items 8–9 (conflict with F-11 R6 and F-11 §4.2) | Nakagamon | Approved (PR #103 at `0f0ffec`) |
| **0.1.2** | 23 Nov 2026 | Decision (lead, delegated by the user): days without a `WeightLog` on or before the day are not counted in monthly kcal; new field `kcalDaysSkipped`; `totalKcal` is `null` only when every day with activity lacks a weight (new R11–R13, §3.2 rows, §4.1, STS TEST-26a-7..9). F-11 re-read at v0.1.1: F-11 no longer touches the monthly route and rounds its daily total once; open item 9 closed, open item 8 restated as a precise pending item for the F-11 reviewer | Nakagamon | Approved (PR #103 at `0f0ffec`) |
| **0.1.3** | 23 Nov 2026 | Changes after the review of PR #103 (Onsinee, 23 Nov, `afbf04a`), each checked against the repository before editing: (1) §4.2 states that the service builds the Streak window `[earliest effectiveFrom, today]` through the F-08 service function shared with `GET /api/streak` and what this costs (review item 2); (2) the seed month gives `currentStreak` **2** and `todayPending` true by F-08 R6 (item 3, hand walk below in §5); (3) R7/R8 now say that entries count when dated inside `[from, to]` and §13 item 4 states the decision needed from both members for entries before the first `effectiveFrom` and for a user without a plan (item 4; behaviour **not** changed here); (4) R8 no longer promises a 0.1 difference between rows and total (item 7); (5) §2, §4.2, §11 and §13 items 2 and 8 updated to the F-11 0.1.2 and F-08 0.1.0 interfaces (`calcStreak`, `pickBodyWeight`, `estimateMinutes`, `calcCalories`, `roundKcal`; not `withCalories`); unit is exercise-day (item 8); (6) `buildSummary` signature extended (item 9); (7) §5 fixtures insert explicit `WeightLog` rows, Friday made exact with Squat ratio 1.0 and Plank ratio 0.25 (item 10, nit); (8) §6 text for incomplete kcal (item 11); (9) §12 lists the baseline impact (item 6); (10) test-id order and Clock of TEST-26c-3 (nits). Not taken: concrete kcal numbers in TEST-26a-2 (needs a worked calculation per day; stays open item 5) | Nakagamon | Approved (PR #103 at `0f0ffec`) |
| **0.2.0** | 3 Dec 2026 | Closes the open items before the red-test commit (issue #141). (1) §13 item 4, **behaviour change**, decided by both members (reviewer's decision in the review of PR #103; agreed by Nakagamon on 3 Dec): the activity fields `totalKcal`, `kcalDaysSkipped` and `exercises[]` use the **activity window** `[first day of month, to]`; `[from, to]` stays for `targetedDays`, `restDaysExcluded`, `daysAtOrAbove70` and `averagePercent`; `from` is `null` for a Participant without a plan item (R2, R7, R8, R11, §3.2, §4.1, §4.2, §6; `TEST-26a-4` restated; new `TEST-26a-11`, `26a-12`). (2) §13 item 1 closed: `currentStreak` is the Streak at today (R6, confirmed by the reviewer on PR #103); §3.2 says what it is for a month before the plan (reviewer's nit 4). (3) §13 item 2 closed against the merged code at `463405d`; the exact-fraction addition in `calorieCalc.ts` is not exported yet (§4.2). (4) §13 item 5 closed: the seed-month entries are now fully listed and the expected kcal and per-exercise totals are computed (§5, `TEST-26a-2`); the fixture must replace Alice's four seeded `WeightLog` rows. AC text unchanged | Nakagamon | Approved (PR #158 at `3c1f687`) |
| **0.2.1** | 4 Dec 2026 | Changes after the review of PR #158 (4 Dec, `4fd0fed`), checked against the repository first: (1) the unit of the Plank rows is `seconds`, as stored for `BODYWEIGHT_TIME` (`TEST-26a-2`, §5); (2) §5 states how the rows the current historical helpers cannot insert are created; (3) the seed month belongs to **Carol**, a Participant created by the suite, instead of Alice, so no seeded `WeightLog` row is removed (`persistence.test.ts` expects them) (§5, §8); (4) non-blocking points: `TEST-26a-4` also asserts `from` for October, §4.2 states the reads, `buildSummary` takes `to: string`. Rules, AC text and expected numbers unchanged | Nakagamon | Approved (PR #158 at `3c1f687`) |
| **0.2.2** | 8 Dec 2026 | API implemented (issue #142); the Status line is brought up to date with the approval of 0.2.1. Notes on §4.2, no change of behaviour or response: the sum function exported from `calorieCalc.ts` is `sumExact`; the weight rows of a month are read with a new repository method `listWeightHistory` (every row up to `to`), because `listWeightsUpTo` returns only the latest `effectiveDate` | Nakagamon | Approved (PR #162 at `733e828`) |
| **0.2.3** | 8 Dec 2026 | Screen of §6 implemented (issue #143), no API change. Decision by Nakagamon on the "Month selector" of §6: the card has no second switcher; it follows the month switcher the Progress tab already has (current and past months only), so both monthly averages on the screen are of the same month. The card is placed under the calendar card that holds the F-06 monthly average card. Counts of one read "1 day". An exercise row without kcal reads "no kcal" | Nakagamon | Approved (PR #165 at `0580aa7`) |
| **0.2.4** | 11 Dec 2026 | Status line only (issue #145): the sentence that the latency run (#144) was not merged is brought up to date (PR #164, RTM 1.1.33), and the release `final-v1.0.0` (`41f3a46`) is named. No rule, API, AC, test or screen changes | Nakagamon | Approved (PR #177 at `8f7ecc2`) |
| **0.2.5** | 11 Dec 2026 | Status line only (issue #145): a note that the revisions of this file up to 0.2.4 were merged through reviewed pull requests although the Status column of its rows reads Draft (review-pending). The two items of §12 are closed: P10-1 is applied in SDS 1.1.3 (PR #175) and P10-2 in RTM 1.1.41, §3.1.3 (PR #178). No content, rule, API, AC, test or schedule changes; the per-row Status column is not changed Status update, same PR (issue #145): the Status column of every row and the Status line now give the approval recorded on GitHub; the note that the rows still read Draft (review-pending) is removed. No content, rule, API, AC, test or schedule changes. | Nakagamon | Approved (PR #180) |

*Rule: later changes are new versions with a reason, never silent rewrites.*

--------------------------------------------------------------------------------

#### 1. Feature Summary and Scope
F-10 is a **read-only report** for one Participant and one calendar month. It adds no table and stores nothing: every value is computed on read (SDS §2.4) from the plan (F-03/F-07), the ledger (F-04/F-05), the progress calculation (F-06), the Streak (F-08) and calories (F-11).

| In scope | Out of scope |
| ------ | ------ |
| `GET /api/summary?month=YYYY-MM` with the fields in §4 | Re-specifying the monthly average (F-06), Streak (F-08) or calories (F-11); F-10 only reuses them |
| Summary screen (one card list on the Progress tab, §6) | Charts, export, comparison between months, Manager views (BR-04, Exclusion 3) |
| Consistency with `GET /api/progress/monthly` (AC-26b) | Caching (computed on read) |

--------------------------------------------------------------------------------

#### 2. Linked Requirements and Dependencies
| Requirement / AC | How F-10 serves it |
| ------ | ------ |
| **FR-05**, **FR-06**, **BR-07** | Targeted-days-only average, Streak and calories shown as one monthly report |
| **BR-04 / NFR-02** | Summary is private: Manager 403, foreign `userId` 403, no token 401 |
| **NFR-01 / AC-21b** | The route is one of the "all protected endpoints" in the Sprint 3 latency run (see SYS-01) |

**Depends on:** F-06 (daily result, unrounded percent, monthly average, `GET /api/progress/monthly`; Sprint 2, AC-15), F-08 (current Streak; Sprint 2), F-11 (estimated kcal and `WeightLog` lookup; Sprint 2), F-01 (registry, envelope, Clock). The F-08 contract (0.1.0, PR #107) and the F-11 contract (0.1.2, PR #105, approved) are in `docs/sprints/sprint-2/`; the F-08 contract is not yet approved. This contract does not wait for them.

**Interfaces read from the F-08 (PR #107, 0.1.0) and F-11 (PR #105, 0.1.2) contracts on 23 Nov (listed again in §13):**
- F-08 §4.5 gives `calcStreak(days: DayPercent[], today)`, which needs one `DayPercent` for every date from the earliest plan `effectiveFrom` up to today, and F-08 §3.2 R6 defines the value; `GET /api/streak` returns the same number.
- F-11 (0.1.2, `docs/sprints/sprint-2/F-11-calories.md`) provides `pickBodyWeight(rows, date)` (latest `WeightLog` row with `effectiveDate` on or before the date; one weight per date, F-11 R2/R10), `estimateMinutes`, `calcCalories` (unrounded `Exact`) and `roundKcal`, and §4.2/§11 state that F-10 reuses them per day. F-10 must call these pure functions and round once itself; it must **not** call `withCalories` (it returns rounded values). F-11 computes minutes from the day's **cumulative** values per exercise (R4/R12), so the unit F-10 sums is the **exercise-day**, not the single entry; the three minute formulas are linear, so the numbers agree, but F-10 must not re-implement the minutes rule per entry.
- Assumes F-06 `calcMonthly` returns `targetedDays`, `restDaysExcluded` and `averagePercent` as in F-06 §4.2 and that the F-06 `from`/`to` window rule (R10) is the one F-10 reuses for the percentage fields (0.2.0: the activity fields use the activity window of R2). 0.2.0: the F-08 and F-11 code is merged (§4.2).

--------------------------------------------------------------------------------

#### 3. Feature Design (Feature-Level SDS)
##### 3.1 Business Rules
| ID | Rule |
| ------ | ------ |
| R1 | Only role `PARTICIPANT` may call the route; authorization is checked before validation (as F-06 R1) |
| R2 | Two windows, both ending at `to` = today for the current month, month end for a past month. **Percentage window** `[from, to]`, the F-06 R10 window: `from = max(first day of month, first effectiveFrom of the user)`; it holds no day when the whole month is before the first `effectiveFrom` (`from` is then later than `to`, as `GET /api/progress/monthly` returns it). For a Participant without any plan item `from` is `null` and the window holds no day (this differs from the `from` of `GET /api/progress/monthly`, which is not changed). Used by `targetedDays`, `restDaysExcluded`, `daysAtOrAbove70`, `averagePercent`. **Activity window** `[first day of month, to]`: used by `totalKcal`, `kcalDaysSkipped`, `exercises[]`, whether or not a plan existed on the day |
| R3 | `targetedDays` = days in `[from, to]` on which at least one plan item occurs; `restDaysExcluded` = the other days in `[from, to]` (same name and meaning as F-06 §4.2, so both routes agree) |
| R4 | `daysAtOrAbove70` = number of targeted days whose **unrounded** Daily Overall % is `≥ 70` (SRS A.4; no rounding before comparing) |
| R5 | `averagePercent` is the F-06 monthly average and **must equal** `GET /api/progress/monthly` for the same month and Clock (AC-26b); `null` when `targetedDays` is 0. F-10 calls the same domain function, it does not recompute with a second formula |
| R6 | `currentStreak` is the F-08 Streak at today (not "the streak inside the month"; reviewer confirmed on PR #103). For a past month it is the same number as `GET /api/streak` now, and the UI labels it "as of today". It is computed over the F-08 window `[earliest effectiveFrom, today]`, not over `[from, to]` (§4.2) |
| R7 | `totalKcal` = sum of the **unrounded** kcal of every entry dated in a **counted day** (R11) of the activity window (R2), including days before the first `effectiveFrom` (summed per day, then over the days), **rounded once at the end** to 1 decimal, half up (SRS A.4; decimal arithmetic). **All entries count**, including entries of exercises not planned on that day and free-form Rest Day entries (user decision, 23 Nov 2026): they stay unscored for percentages (F-06) but are counted for kcal. Monthly kcal fields belong to F-10 (Sprint 3), not to F-11 |
| R8 | `exercises[]` has one row per exercise with at least one entry in the activity window (R2) (planned or not, Rest Day or not): the summed tracked value in that exercise's unit (reps, seconds or km) and its kcal (unrounded sum, rounded once); sorted by name, then id. `totalKcal` is the unrounded sum over all entries rounded once; **no tolerance is promised** between the rounded `exercises[].kcal` values and `totalKcal` (each row can move by up to 0.05, so the gap can reach 0.05 × (n + 1) for n rows), and no test asserts that the rows add up to the total (same acceptance as F-11 R6). Only the kcal figures skip uncounted days (R11); `total` (reps, seconds, km) sums all entries |
| R9 | `month` defaults to the current month; a malformed value or a month after the current month → 400 `VALIDATION_ERROR` (as F-06 R13) |
| R10 | Read-only: no request changes any row; past months are computed from the plan versions and entries that existed for each date (BR-11) |
| R11 | **Day with activity** = a calendar day in the activity window (R2) on which the Participant has at least one entry, of any exercise, planned or not, on a Rest Day or not (consistent with R7). A day with activity is **counted** for kcal when a `WeightLog` row with `effectiveDate` ≤ that day exists (F-11 lookup: weight set on day N applies from day N, so earlier days are not counted), and **skipped** otherwise. Days without activity are neither counted nor skipped |
| R12 | `kcalDaysSkipped` (integer ≥ 0) = number of skipped days; 0 when none. `totalKcal` is `null` only when at least one day with activity exists and **every** such day is skipped; a month with no activity at all gives `totalKcal` 0 and `kcalDaysSkipped` 0. `exercises[].kcal` is `null` when every day with activity of that exercise is skipped, otherwise the sum over its counted days |
| R13 | Skipping affects kcal fields only: percentages, `averagePercent`, `daysAtOrAbove70`, `currentStreak`, `targetedDays`, `restDaysExcluded` and `exercises[].total` are unchanged. A response with `kcalDaysSkipped > 0` tells the client the kcal figure is incomplete |

##### 3.2 Failure and Boundary Cases
| Case | Expected behavior |
| ------ | ------ |
| No token / expired / revoked | 401 `UNAUTHENTICATED` |
| Manager token | 403 `FORBIDDEN`, no Participant data in the body |
| `?userId=<other>` | 403 `FORBIDDEN`; `?userId=<own id>` is accepted |
| `month=2026-13`, `2026-11-05`, `abc`, or a future month | 400 `VALIDATION_ERROR` naming `month` |
| Month wholly before the user's first `effectiveFrom`, or a user without a plan | 200; `targetedDays`, `restDaysExcluded`, `daysAtOrAbove70` 0, `averagePercent` null; `from` as in R2 (`null` without a plan). Activity fields follow the entries of the activity window: with no entries `exercises` empty, `totalKcal` 0, `kcalDaysSkipped` 0. `currentStreak` is the Streak as of today (R6), so it can be above 0 for such a past month; 0 without a plan |
| Month with only Rest Days so far | 200; `targetedDays` 0, `averagePercent` null |
| Entry dated in the month but before the first `effectiveFrom` | Counted in `totalKcal`, `kcalDaysSkipped` and `exercises[]`; never in the percentage fields (R2) |
| Free-form entry on a Rest Day or of an unplanned exercise | Never scored (F-06 Q24/Q48); **counted** in `exercises[]` and `totalKcal` (R7, R8) |
| Month with activity on days before the first `WeightLog` (weight set mid-month) | Those days skipped (`kcalDaysSkipped` > 0); `totalKcal` sums the later days (R11, R12) |
| Month with activity and no `WeightLog` at all | `totalKcal` null, `kcalDaysSkipped` = number of days with activity, every `exercises[].kcal` null; all other fields normal |
| Any 4xx | Envelope `{code, message, fields}`; invalid input never gives 5xx (AC-26c) |

##### 3.3 Permissions (Access Matrix rows, for AC-12c / AC-22c)
| Route | Unauthenticated | Manager | Participant (own) | Participant (other's `userId`) |
| ------ | ------ | ------ | ------ | ------ |
| `GET /api/summary?month=` | 401 | 403 | Allow | 403 |

Registry policy: `featureId: 'F-10'`, `auth: 'required'`, `roles: ['PARTICIPANT']`, `ownership: 'self-scoped'`. F-10 has no owner-scoped (`:id`) route.

--------------------------------------------------------------------------------

#### 4. API Specification
Conventions follow SDS §5.1 (JSON, envelope of SRS A.5, `YYYY-MM-DD`, `YYYY-MM`).

##### 4.1 `GET /api/summary?month=YYYY-MM`  (Participant; `month` defaults to the current month)
Success `200 OK` (illustrative shape; field names are fixed, exact decimals follow R4–R8):
```json
{
  "month": "2026-11",
  "from": "2026-11-02",
  "to": "2026-11-09",
  "targetedDays": 6,
  "restDaysExcluded": 2,
  "daysAtOrAbove70": 3,
  "averagePercent": 50,
  "currentStreak": 2,
  "totalKcal": 0.0,
  "kcalDaysSkipped": 0,
  "exercises": [
    { "userExerciseId": "uuid", "name": "Barbell Squat", "trackingMode": "WEIGHT", "unit": "reps", "total": 0, "kcal": 0.0 }
  ]
}
```
`from` is `string | null` (R2). `totalKcal`, `total` and `kcal` above are placeholders (the seed-month values are in §5); `currentStreak` 2 is the hand-computed value of the seed month in §5; `kcalDaysSkipped` is 0 because the test inserts a weight. Errors: 400, 401, 403.

##### 4.2 Internal interface
```ts
buildSummary(input: {
  month: string; from: string | null; to: string;
  monthly: { targetedDays: number; restDaysExcluded: number; averagePercent: number | null };  // result of F-06 calcMonthly
  days: DailyResult[]; exerciseDays: ExerciseDayKcal[];   // per exercise and day: totals and unrounded kcal | no-weight marker
  streak: number;
}): MonthlySummary  // pure, no I/O, no Clock
```
`exerciseDays` has one element per exercise and day with activity in the activity window (R2; unit = exercise-day, §2), built by the service with `pickBodyWeight`, `estimateMinutes` and `calcCalories`; a day without a weight is marked, which is how `kcalDaysSkipped` is derived (R11). The **service** calls F-06 `calcMonthly` (R5) and passes its three values in; `buildSummary` does not recompute them.

**Streak window.** The service builds the Streak with the F-08 service function over `[earliest plan effectiveFrom, today]`, the same function and data as `GET /api/streak`, not over the month's entries (a past month would otherwise load the wrong range and `currentStreak` would differ from `GET /api/streak`, which TEST-26a-2 asserts). The F-08 service function reads the plan (all versions) and the entries of the Streak window itself. In addition the summary needs the plan for the monthly calculation, the entries of the activity window (which can start before the Streak window, for days before the first `effectiveFrom`) and the weight rows, and calls `calcMonthly` on the month. The Streak window grows with the age of the plan, so the route does more reads than F-06 and is one of the routes whose p95 the AC-21b run must show (SYS-01).

**Merged code this relies on (read at `463405d`).** `calcMonthly` (`server/domain/progressCalc.ts`); `calcStreak(days, today)` (`server/domain/streakCalc.ts`) behind the shared service `streak(deps, userId, today)` (`server/domain/historyService.ts`), which returns `{ date, streak, todayPending, todayPercent }`; `pickBodyWeight`, `estimateMinutes`, `calcCalories`, `roundKcal` (`server/domain/calorieCalc.ts`). The addition of two `Exact` values is a module-private `add` in `calorieCalc.ts`: the F-10 implementation (#142) exports it (or a sum function) from that module with no change of behaviour, instead of re-implementing decimal arithmetic. The service reads the entries of the activity window `[first day of month, to]` for the activity fields; the percentage window is a subset of it.

--------------------------------------------------------------------------------

#### 5. Data Specification
**No schema change and no migration.** Reads `UserExercise`, `PlanItem`, `LedgerEntry`, `WeightLog` only.

**Seed month (used by TEST-26a/b).** Clock fixed at Mon 2026-11-09. It belongs to **Carol**, a Participant the suite creates for it and removes with all her rows in cleanup. Carol's plan: Mon–Fri, `effectiveFrom` 2026-11-02, items Squat (WEIGHT, 4 × 10, weight 3) and Plank (BODYWEIGHT_TIME, 120 s, weight 2). Past rows are inserted straight through Prisma, because the API rejects past dates. The current helpers cover only rep-based rows: `createHistoricalEntry` has no `durationSec` and always writes `sets` and `totalReps`, and `createHistoricalPlanItem` fills `targetSets`, `targetRepsPerSet` and `loadKg` even when `targetDurationSec` is given, which `PlanItem_measurement_group_check` rejects. #142 therefore extends both helpers so that a duration row carries only its duration (existing calls unchanged); a `UserExercise` without a plan item (`TEST-26a-12`) is created directly with Prisma. Expected result by hand:

| Date | Day | Daily % (unrounded) | Counts as |
| ------ | ------ | ------ | ------ |
| 2026-11-02 | Mon | 100 | targeted, ≥ 70 |
| 2026-11-03 | Tue | 50 | targeted |
| 2026-11-04 | Wed | 0 (no log) | targeted |
| 2026-11-05 | Thu | 80 | targeted, ≥ 70 |
| 2026-11-06 | Fri | 70 exactly: Squat ratio 1.0 (4 × 10) and Plank ratio 0.25 (30 s of 120 s) = (3 × 1 + 2 × 0.25) / 5 | targeted, ≥ 70 (boundary, no rounding) |
| 2026-11-07, 08 | Sat, Sun | null (a 600 s free-form Plank entry on Sat is stored) | Rest Days |
| 2026-11-09 | Mon (today) | 0 (no log yet) | targeted |

Expected: `from` 2026-11-02, `to` 2026-11-09, `targetedDays` 6, `restDaysExcluded` 2, `daysAtOrAbove70` 3, `averagePercent` 50 (= 300 / 6; the Saturday Rest Day entry has no effect on the percentage). `currentStreak` **2** by F-08 R6 and BR-10: Sun 8 and Sat 7 are Rest Days (skipped), Fri 6 = 70 qualifies, Thu 5 = 80 qualifies, Wed 4 = 0 is a closed targeted day and stops the walk; today (Mon 9, 0 %) adds nothing, so `GET /api/streak` at the same Clock reports `streak` 2 with `todayPending` true (the summary has no `todayPending` field).

**Entries of the seed month** (these produce the percentages above):

| Date | Barbell Squat (sets / total reps) | Plank (seconds) |
| ------ | ------ | ------ |
| 2026-11-02 | 4 / 40 | 120 |
| 2026-11-03 | 2 / 20 | 60 |
| 2026-11-05 | 4 / 40 | 60 |
| 2026-11-06 | 4 / 40 | 30 |
| 2026-11-07 | - | 600 (free-form, Rest Day) |

**kcal of the seed month.** Carol has exactly one `WeightLog` row, 70 kg effective 2026-11-01, so every day with activity is counted and `kcalDaysSkipped` is 0 (the no-weight cases are TEST-26a-7 to 26a-9). METs of the seed templates: Barbell Squat 3.5, Plank 3.8. By F-11 R1–R5:

| Exercise | `total` | Estimated minutes | Unrounded kcal | `kcal` |
| ------ | ------ | ------ | ------ | ------ |
| Barbell Squat | 140 reps | 14 sets × 1.5 = 21 | 3.5 × 70 × 21 / 60 = 85.75 | 85.8 |
| Plank | 870 seconds (includes the Saturday 600) | 870 / 60 = 14.5 | 3.8 × 70 × 14.5 / 60 = 64.2833… | 64.3 |

`totalKcal` = round(85.75 + 64.2833…) = round(150.0333…) = **150.0** (the rounded rows add to 150.1; R8). `exercises[]` order: Barbell Squat, Plank. Entries dated before the first `effectiveFrom` are covered by `TEST-26a-11` (2026-11-01 is a Sunday before the plan).

--------------------------------------------------------------------------------

#### 6. UI Specification
| Element | Behavior |
| ------ | ------ |
| Summary card (Progress tab, under the monthly average card of F-06) | Month selector (current and past months only; the switcher of the Progress tab, 0.2.3); lines: "Targeted days", "Rest days", "Days at 70% or more", "Monthly average (targeted days only)", "Current streak" (labelled "as of today" for a past month), "Estimated calories (kcal)"; a per-exercise list (name, total with unit, kcal). When `kcalDaysSkipped` > 0 the calories line adds "{n} days not counted: no body weight"; when `totalKcal` is `null` the line reads "Set your body weight to see calories" with a link to Profile (as F-11 does for `BODY_WEIGHT_REQUIRED`) |
| Empty month | "No targeted days in this month" in place of the average when `averagePercent` is null; the calories line and the per-exercise list are still shown (they can be non-empty, R2) |
| States | Loading skeleton; retry notice on 5xx; 401 back to Login; 403 access-denied screen (SDS §4.2); a 400 for `month` is shown as a field notice |
| Rounding | Percent and kcal displayed to 1 decimal (SRS A.4); the API stays unrounded for percent |
| Manager | No summary screen |

UI behavior is not a separate AC for F-10; the system tests below cover the data and the access rules.

--------------------------------------------------------------------------------

#### 7. Acceptance Criteria
Text is copied from RTM §3 (`docs/traceability.md`, AC-26a–c).

| AC | Observable outcome |
| ------ | ------ |
| **AC-26a** | Seeded month with known values → the summary matches exactly: targeted / Rest Day counts, days ≥ 70%, monthly average, current Streak, total kcal, per-exercise totals. |
| **AC-26b** | The monthly average in the summary equals the progress endpoint's value (consistent with AC-15). |
| **AC-26c** | Another user's summary → 403; all 4xx errors use the envelope `{code, message, fields}`; invalid input never produces a 5xx. |

--------------------------------------------------------------------------------

#### 8. Software Test Specification (STS)
File: `tests/system/monthly_summary.test.ts` (RTM §2 and §3.1, Level: System, Vitest + Supertest against the real test database). Fixtures: seeded Manager and Bob; Carol (created by the suite) with the seed month of §5; Dana and other Participants named below are created by the suite; replaceable Clock. Rows added to a seeded user are removed in cleanup; no seeded row is changed or deleted.

| Test ID | AC | Level | Precondition / Input | Action | Expected result |
| ------ | ------ | ------ | ------ | ------ | ------ |
| `TEST-26a-1` | AC-26a | System | Seed month of §5, Carol token | `GET /api/summary?month=2026-11` | 200; `from` 2026-11-02, `to` 2026-11-09, `targetedDays` 6, `restDaysExcluded` 2, `daysAtOrAbove70` 3, `averagePercent` 50 |
| `TEST-26a-2` | AC-26a | System | Same | Same | `currentStreak` **2**, equal to `streak` of `GET /api/streak`; `totalKcal` 150.0; `kcalDaysSkipped` 0; `exercises[]` = Barbell Squat `total` 140 (`reps`), `kcal` 85.8, then Plank `total` 870 (`seconds`), `kcal` 64.3 (§5) |
| `TEST-26a-5` | AC-26a | System | Seed month plus an entry of an exercise that is not planned on a targeted day | Same | The entry is counted in `totalKcal` and `exercises[]` and does not change `averagePercent` |
| `TEST-26a-7` | AC-26a | System | Dana: no `WeightLog` before 2026-11-05, a row effective 2026-11-05; entries on Nov 3, Nov 5 and Nov 6 (Nov 3 is a Rest Day free-form entry) | Same month, Clock 2026-11-09 | `kcalDaysSkipped` 1 (Nov 3); `totalKcal` = Nov 5 + Nov 6 unrounded sum rounded once; `averagePercent`, `currentStreak` and counts identical to a run with a weight from Nov 1 |
| `TEST-26a-8` | AC-26a | System | Bob: no `WeightLog` row at all; entries on 3 different days | Same | `totalKcal` null; `kcalDaysSkipped` 3; every `exercises[].kcal` null while `exercises[].total` is the summed value; 200, no error envelope |
| `TEST-26a-9` | AC-26a | System | Dana: weight effective exactly on 2026-11-05 and a later row on 2026-11-07 with a different weight; entries on Nov 4, 5, 7 | Same | Nov 4 skipped; Nov 5 uses the first weight (lookup `effectiveDate` ≤ day), Nov 7 the second; `kcalDaysSkipped` 1 |
| `TEST-26a-6` | AC-26a | System | Two entries whose item kcal are 18.375 and 5.25 on different days (decimal-exact) | Same | `totalKcal` = round(23.625) = 23.6, not 18.4 + 5.3 = 23.7 (round once) |
| `TEST-26a-3` | AC-26a | System | Fri 2026-11-06 stored as exactly 70% (Squat ratio 1.0, Plank ratio 0.25) | Same | Fri counted in `daysAtOrAbove70` (no rounding drift); a variant with 69.99… is not counted |
| `TEST-26a-4` | AC-26a | System | New Participant with no plan **and no entries**; and Carol (seed month) for `month=2026-10` (before the first `effectiveFrom`, no October entries) | Same | 200; counts 0, `averagePercent` null, `exercises` empty, `totalKcal` 0, `kcalDaysSkipped` 0; the Participant without a plan has `from` null and `currentStreak` 0; Carol: `from` 2026-11-02, later than `to` 2026-10-31 (R2), and `currentStreak` equals `GET /api/streak` |
| `TEST-26a-11` | AC-26a | System | Seed month plus a free-form Plank entry of 300 s on 2026-11-01 (before the first `effectiveFrom`) | Same | `from` 2026-11-02 and all percentage fields and `currentStreak` unchanged; Plank `total` 1170, `kcal` 86.5; `totalKcal` 172.2 |
| `TEST-26a-12` | AC-26a | System | A Participant with a `UserExercise` and one entry on 2026-11-03 but no plan item (inserted with the test helpers), with a `WeightLog` row on or before that day | Same | `from` null; counts 0; `averagePercent` null; `exercises` has that one row with its `total` and `kcal`; `totalKcal` = that entry's kcal rounded once |
| `TEST-26a-10` | AC-26a | System | Seed month; Clock 2026-11-09 | `GET /api/summary?month=2026-10` and `GET /api/streak` | `currentStreak` of the past month equals `GET /api/streak` (R6, §4.2) |
| `TEST-26b-1` | AC-26b | System | Seed month | `GET /api/summary?month=2026-11` and `GET /api/progress/monthly?month=2026-11` | `averagePercent` values are equal |
| `TEST-26b-2` | AC-26b | System | Past month fixture (October) | Both routes with `month=2026-10` | Equal |
| `TEST-26b-3` | AC-26b | System | Add a Rest Day free-form entry | Both routes | Both unchanged and still equal |
| `TEST-26c-1` | AC-26c | System | Carol and Bob have data | Carol `GET /api/summary?userId=<Bob>&month=2026-11` | 403 `FORBIDDEN`, envelope, no Bob data; Bob's own request → 200 |
| `TEST-26c-2` | AC-26c | System | Manager token; no token | Same route | 403 with no Participant data; 401 |
| `TEST-26c-3` | AC-26c | System | Carol; Clock fixed at 2026-11-09 (so `2026-12` is in the future) | `month=2026-13`, `2026-11-05`, `abc`, `2026-12` (future) | 400 `VALIDATION_ERROR` each, `fields` names `month`; never 5xx; no rows written |
| `TEST-22c (F-10 route)` | AC-22c | Security | Registry contains `GET /api/summary` | No token; Manager token | 401; 403 (run in the SYS-01 matrix test) |

**Coverage check.** Each AC has at least one test (AC-26a: 12, AC-26b: 3, AC-26c: 3). The ids in this table are not in numeric order. The test IDs `TEST-26a-n` are children of RTM `TEST-26a` (same suffix, same file).

--------------------------------------------------------------------------------

#### 9. TDD Plan and Commit Sequence
| Step | Commit type | Content |
| ------ | ------ | ------ |
| 1 | `docs` | This contract (spec-only), reviewed before implementation |
| 2 | `test` (red) | TEST-26a to 26c with the route absent; failing run recorded |
| 3 | `feat` (green) | `buildSummary`, service, route, registry policy |
| 4 | `test` / `feat` | Matrix rows, summary card UI |
| 5 | PR | Reviewed by the teammate into the sprint staging branch |

--------------------------------------------------------------------------------

#### 10. Definition of Done for F-10
| # | Criterion | Evidence required |
| ------ | ------ | ------ |
| 1 | Contract reviewed and approved before implementation | Review comment; commit order |
| 2 | F-08 and F-11 merged and their open items in §13 resolved | Merge commits |
| 3 | Route, service, pure `buildSummary` and registry policy implemented as in §3–4 | Code matches this contract |
| 4 | All tests in §8 implemented and enabled (none skipped), run on the merge commit | Passed / failed / skipped counts |
| 5 | `GET /api/summary` is in the Endpoint Access Matrix (AC-12c / AC-22c) | Matrix test output |
| 6 | TDD red/green evidence for AC-26a and AC-26b | Failing and passing runs with commit IDs |
| 7 | RTM §3.1 rows AC-26a–c updated with actual test names, result and commit | Updated register |
| 8 | No secret committed; README test commands current | Clean-clone run |

--------------------------------------------------------------------------------

#### 11. Dependencies on Other Contracts
| Item | Direction | Note |
| ------ | ------ | ------ |
| `calcMonthly`, `calcDaily`, `GET /api/progress/monthly` | Needed from F-06 | AC-26b compares with it |
| `calcStreak(days, today)` and the F-08 service function, `GET /api/streak` | Needed from F-08 | §2, §4.2 |
| `pickBodyWeight`, `estimateMinutes`, `calcCalories`, `roundKcal` (not `withCalories`) | Needed from F-11 | §2; unit is exercise-day |
| Registry, `requireRole`, envelope, Clock | Needed from F-01 | |
| Access Matrix row | Provided to SYS-01 | AC-12c / AC-22c extension |

--------------------------------------------------------------------------------

#### 12. Pending Baseline Impact
The route, AC-26a–c, SDS §5 (`GET /api/summary?month=`) and §6.1 exist, but this contract adds behaviour that no baseline text states. These are **proposals for the lead to apply**; this contract edits no baseline document.

| # | Pending item | Document | Status |
| ------ | ------ | ------ | ------ |
| P10-1 | SDS §5 response shape of `GET /api/summary`: `from` and `totalKcal` nullable, `kcalDaysSkipped`, `restDaysExcluded`, `currentStreak` as of today, activity window of R2 | SDS | Applied in SDS 1.1.3 (PR #175, `docs/system-sds.md` §5) |
| P10-2 | RTM note on AC-26a: "total kcal" means the kcal rule of R2, R7, R11–R13 (all entries of the month up to `to` count; days without weight skipped; rounded once) | RTM | Applied in RTM 1.1.41, §3.1.3 (PR #178) |

Decisions recorded in this contract: 0.1.1 (1)–(4) were made by the user on 23 Nov 2026 (issue #82); 0.1.2 (skip rule R11–R13) was decided by Nakagamon as the lead, delegated by the user; both are in 0.1.3, approved by the reviewer on PR #103. The activity window of 0.2.0 was decided by the reviewer on PR #103 and agreed by Nakagamon on 3 Dec 2026.

--------------------------------------------------------------------------------

#### 13. Known Limitations and Open Questions
| # | Item | Position |
| ------ | ------ | ------ |
| 1 | ~~Is `currentStreak` the Streak at today, or as of the end of the requested past month?~~ | **Closed in 0.2.0**: at today (R6), confirmed by the reviewer in the review of PR #103 |
| 2 | ~~Names and shapes of the F-08 Streak function and of the F-11 kcal functions~~ | **Closed in 0.2.0**: checked against the merged code at `463405d` (§4.2); one export of the `Exact` addition is needed in #142 |
| 3 | ~~Do free-form Rest Day entries and unplanned-exercise entries count in totals and kcal?~~ | **Closed in 0.1.1** by the user decision: they count (R7, R8) |
| 4 | ~~Entries dated before the first `effectiveFrom`, and a Participant without a plan~~ | **Closed in 0.2.0** (both members): counted in the activity fields (R2, R7, R8, R11); percentage fields keep `[from, to]`; `from` null without a plan |
| 5 | ~~Concrete expected kcal and per-exercise totals in TEST-26a-2~~ | **Closed in 0.2.0** (§5, §8) |
| 6 | ~~`restDays` vs `restDaysExcluded`~~ | **Closed in 0.1.1**: F-10 uses `restDaysExcluded` as F-06 does |
| 7 | Latency of this route (more reads than progress) | Measured in SYS-01 (AC-21b); no caching unless it fails |
| 8 | ~~Pending item for the F-11 reviewer~~ **Answered in 0.1.3 at interface level** (F-11 0.1.2 §4.4 and §11: the pure functions are reusable and unrounded; use them, not `withCalories`). Original text: F-11 0.1.1 decided R6 (daily `totalCalories` = unrounded sum rounded once; the 0.1.0 conflict is gone) and R12 (`otherActivity` counts), but its API exposes only rounded values: item `calories` rounded to 1 decimal and a rounded daily `totalCalories`; it exposes no unrounded per-day value. Summing the daily totals would round up to ~0.05 per day and break R7 (round once for the month). F-10 needs, from F-11's pure module (not the HTTP response): (a) an unrounded decimal kcal per exercise per day, covering planned items and `otherActivity` alike, plus (b) the weight lookup result per date (found / not found) so F-10 can apply R11. F-11 §11 says the pure functions are reused, which would satisfy this, but its interfaces list (§4) only shows `calcCalories` rounded once | Closed unless the F-11 implementation changes the pure interfaces |
| 9 | ~~F-11 adds monthly kcal fields; days without a body weight~~ | **Closed in 0.1.2**: F-11 0.1.1 §4.2 moved all monthly kcal to F-10 and leaves `GET /api/progress/monthly` unchanged; days without weight are handled by R11–R13 and `kcalDaysSkipped` |
