### Final User Acceptance Test (UAT) Cases

**Project:** BunnyFit, Habit and Activity Tracking (Exercise Domain) | **Course:** CPE 334, Final Delivery (brief §3.4)
**Document version:** 0.1.5 (0.1.3 approved on PR #167 at `e620c8b`; 0.1.4 and 0.1.5 are changes of the close-out of issue #145: the Status line, one sentence about the checklist version, and the three handoff cells of section 1) | **Author:** Onsinee (`justfepwx12`) | **Reviewer:** Nakagamon (`fahsai-02`)
**Issues:** #151 (cases), #152 (results) | **Release under test:** `final-v1.0.0` (not released when this was written)

| Version | Date | Change |
| --- | --- | --- |
| 0.1.0 | 8 Dec 2026 | First draft: reuse of the Lab 6 cases, re-test of #122, new cases for F-05, F-07, F-08, F-09, F-10 and F-11. Expected texts of the new cases were taken from the code of `staging/sprint-3` at `98dad30` (F-10: from the contract 0.2.1, its screen is not built yet). No case has been run. |
| 0.1.1 | 8 Dec 2026 | Author's scripted dry run on a local machine (build of the application code of `98dad30`, throwaway database, 360 px browser): the steps of `UAT-RT-122`, `UAT-F05`, `UAT-F11`, `UAT-F07`, `UAT-F08` and `UAT-F09` matched. `UAT-F10` and Block A (Sprint 1 cases) were not run. No case text changed. This is a check of the script, not an acceptance result. |
| 0.1.2 | 9 Dec 2026 | Sprint 3 scope and a short form added (the handed-over checklist). `UAT-F10` compared with the merged screen (#143). Author's scripted dry run of the short form on a local build of `staging/sprint-3` at `5d2c81f`, new database with the seed, 360 px browser: 42 of 42 scripted steps matched (some pages opened by URL instead of the navigation buttons). The full cases were not re-run. This is not an acceptance result. |
| 0.1.3 | 9 Dec 2026 | Review of PR #167: the short-form checklist is now in the repository (`docs/uat/final-uat-quick-test.md`); `UAT-RT-122` has its feature, AC and preconditions; item 8 is no longer labelled a re-test of #159; the item 4 label says what it checks; item 9 gains `UAT-F10` step 3 (AC-26b), which was **not** part of the 0.1.2 dry run. |
| 0.1.4 | 11 Dec 2026 | Status line and one sentence (issue #145): version 0.1.3 was approved by the reviewer (`fahsai-02`) on PR #167 at `e620c8b` and merged on 8 Dec 2026; the line "draft, review pending" is replaced, and the sentence that the checklist has the same version number as this file is reworded (the checklist stays at 0.1.3, the version the UAT team ran). No case changes |
| 0.1.5 | 11 Dec 2026 | Handoff cells of section 1 filled (issue #145, asked in the review of PR #180): release `final-v1.0.0` (`41f3a46`); revision `s27d6b925-00013-7mv` with image tag `41f3a46edb0111683293ca7ce42ce0e9386a7828`, taken from `deployment.md` §7.4 and not read on the day of the session; Habitarc, 10 Dec 2026, 19:51 to 20:01 (+07), taken from `final-uat-results.md` §1. The checklist `final-uat-quick-test.md` stays at 0.1.3. No case, step or expected text changes |

--------------------------------------------------------------------------------

#### 1. Handoff

| Item | Value |
| --- | --- |
| Product team | Nakagamon (67070501064) and Onsinee (67070501078) |
| Repository | https://github.com/Rabbit-hop/bunnyfit |
| Deployed URL | `https://s27d6b925-4d7hbszvwq-as.a.run.app` (`docs/labs/lab-05/deployment.md` §5) |
| Release tag / commit | `final-v1.0.0` (`41f3a46`) |
| Deployed revision and image tag | Revision `s27d6b925-00013-7mv`, image tag `41f3a46edb0111683293ca7ce42ce0e9386a7828` (the image of the last successful deploy run before the session, `deployment.md` §7.4; not read on the day of the session) |
| UAT team and session | Habitarc (Theeraphat Jaingam, Chanya Poolketkij), 10 Dec 2026, 19:51 to 20:01 (Asia/Bangkok), as written by the testers (`final-uat-results.md` §1) |
| Results record | `docs/uat/final-uat-results.md` (#152) |

**Accounts.** `manager@exercise.test` (MANAGER), `alice@exercise.test` and `bob@exercise.test` (PARTICIPANT). Passwords are sent through a private channel only and are never written in Git, issues or screenshots.

**Reset (Product Team).** Deletes **all** data in the deployed database, applies the migrations and the seed. Run in Cloud Shell:

```
gcloud run jobs update s27d6b925-migrate --region asia-southeast1 --command pnpm --args exec,prisma,migrate,reset,--force,--skip-generate
gcloud run jobs execute s27d6b925-migrate --region asia-southeast1 --wait
gcloud run jobs update s27d6b925-migrate --region asia-southeast1 --command pnpm --args run,db:migrate
```

After the reset: 1 Manager, Alice, Bob, 4 categories, 8 templates; no plan items, entries or reminders; Alice has seeded body-weight rows, Bob has none. These commands were run once for Sprint 1 (24 Nov 2026) and have not been run against the final release.

**Conventions**

- "Today" is the date shown on the Today screen (Asia/Bangkok, from the server).
- Use a phone-width window (about 360 px).
- **[API tool]** steps need an HTTP client: `POST /api/auth/login` `{ "email", "password" }`, then `Authorization: Bearer <token>`.
- Record PASS, FAIL or BLOCKED per case. BLOCKED needs a reason and is not a pass.

**Order of the full cases.** Two blocks, each starting from a reset, each run on one Asia/Bangkok calendar date:

1. **Block A:** the Lab 6 cases (section 2), including the #122 re-test (section 3).
2. **Block B:** the new cases (section 4), in the order given.

--------------------------------------------------------------------------------

#### 1.1 Short form used for the handoff

The UAT team receives the checklist `docs/uat/final-uat-quick-test.md` (checklist version 0.1.3, the one the UAT team ran; this file has a later version number) with these ten items. It needs one reset, one Asia/Bangkok date and no API tool. Run the items in order.

| Item | Sprint / purpose | Taken from |
| --- | --- | --- |
| 1 | Re-test of #122 | `UAT-RT-122`; `UAT-S1-02` wrong password and sign-in |
| 2 | Sprint 1 journey | `UAT-S1-01` |
| 3 | Sprint 3 system quality (access) | `UAT-S1-07` steps 1 and 2 |
| 4 | Data kept after logout and login (not after a restart or redeploy) | `UAT-S1-08` steps 1, 2 and 4 |
| 5 | Sprint 2 (F-05) | `UAT-F05` without the API steps |
| 6 | Sprint 2 (F-11) | `UAT-F11` without step 7; step 3 only opens Profile (its text is not checked) |
| 7 | Sprint 2 (F-07) | `UAT-F07` without the rejection check of step 1 (the Edit dialog is still opened) |
| 8 | Sprint 2 (F-08) | `UAT-F08` steps 1 to 4 |
| 9 | **Sprint 3 (F-10)** | `UAT-F10` steps 1 to 4 |
| 10 | **Sprint 3 (F-09)** | `UAT-F09` without the API step |

Not in the short form: every **[API tool]** step (including the token check after logout and access to another user's data) and `UAT-S1-03`, `04`, `05`, `06` and `09`. The results record (#152) lists them as not run by the UAT team; claims about them rest on the full cases or the automated suite. No item re-tests the latency defect #159: latency is not accepted by hand (section 5).

--------------------------------------------------------------------------------

#### 2. Block A: Lab 6 cases reused

Run `UAT-S1-01` to `UAT-S1-09` of `docs/uat/sprint-1-uat-cases.md` (0.3.1) with their IDs, inputs and order, with the changes below. Where the two files differ, this table applies. The other expected texts of that file have **not** all been compared again with the current screens; a difference found in the run is recorded as a finding.

| Case and step | Change for the final release |
| --- | --- |
| 01 steps 1 and 3; 02 step 4 | The header shows the role (MANAGER / PARTICIPANT) and "Log out". The display name is no longer visible text there. |
| 01 step 4, and other My Plan checks | A plan card is a collapsed row with name, target and priority; open it to see repeat days and dates. |
| 01, 04, 05, 06 (Today cards) | Cards also show estimated calories, or "Set your body weight" (Bob). This is not a failure. |
| 02 steps 5 to 7 | Use one API session throughout: log in by API, `GET /api/auth/me` (200), `POST /api/auth/logout` with the same token, `GET /api/auth/me` again (401). Separately, "Log out" in the UI returns to the login form. (Lab 6: the browser and the API tool held different sessions.) |
| Scope note of the Sprint 1 file | The "Not in scope (Sprint 2/3)" row no longer applies to the release. |

--------------------------------------------------------------------------------

#### 3. Re-test of the Lab 6 defect

##### UAT-RT-122 Signed-out access and logout open Login (#122)

**Feature:** F-01. **Related AC:** AC-01d, AC-22a. The destination of the redirect is not stated by an AC; it comes from the route guard and logout rules of `docs/sprints/sprint-1/ui-spec.md`.

**Roles:** none, Alice. **Preconditions:** the release under test contains the fix of #122; Alice's seeded account; no session in the browser (signed out). **Related cases:** `UAT-S1-02` steps 3 and 6, `UAT-S1-07` step 3.

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Signed out, open `/today` directly | The login form at `/login` (not `/welcome`). |
| 2 | Sign in as Alice, press "Log out" | The login form at `/login`. |
| 3 | Signed out, open `/manager/library` directly | The login form at `/login`. |

--------------------------------------------------------------------------------

#### 4. Block B: new cases

Run `UAT-F05` → `UAT-F11` → `UAT-F07` → `UAT-F08` → `UAT-F10` for Bob in this order, on one date. `UAT-F09` uses Alice and can run at any time.

##### UAT-F05 Edit and delete today's entry (AC-05a, AC-05b, AC-18b)

**Role:** Bob. **Preconditions:** reset; Bob has no plan. **Inputs:** library template `Push-up`, 3 sets x 10 reps, priority 4, every day.

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Add the plan item; open Today | Card "Push-up", target 30 reps, 0.0%. |
| 2 | "Record": sets 1, reps per set 10, save | 33.3%. The streak badge reads "No streak yet" with "Today counts once you reach 70%". |
| 3 | Open "Entries", press "Edit"; set Sets 21, Total reps 30, save | Rejected with a message naming Sets and its limit. The dialog stays open. |
| 4 | Set Sets 3, Total reps 30, save | "Entry updated". Today 100.0%; the card moves behind "History (1)". |
| 5 | **[API tool]** As Bob, `GET /api/entries`, then `PUT /api/entries/<id>` with `{ "sets": 3, "totalReps": 30, "logDate": "2020-01-01" }` | 400 `VALIDATION_ERROR` naming `logDate`. The entry is unchanged. |
| 6 | **[API tool]** `PUT /api/entries/<id>` with Alice's token and `{ "sets": 1, "totalReps": 1 }` | 403, no data of Bob's entry. |
| 7 | Press "History (1)", "Entries", "Delete" | A dialog "Delete this entry?". |
| 8 | Confirm | "Entry deleted". The entry list is empty and Today shows 0.0%. |

##### UAT-F11 Calories need a body weight (AC-28b, AC-28c, AC-17b)

**Role:** Bob. **Preconditions:** UAT-F05 done (Push-up planned, no entries; Bob has no weight).

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open Today | "Set your body weight to see calories". |
| 2 | "Record" Push-up: sets 2, reps per set 10, save | Saved (66.7%): a missing weight never blocks logging. The card reads "Set your body weight". |
| 3 | Open Profile | "No weight set. Needed to estimate calories." |
| 4 | Press the pen button, enter `801`, save | Rejected: the message names `weightKg` and the range 1-800. Nothing is saved. |
| 5 | Enter `70`, save | "Weight saved"; current weight 70 kg. |
| 6 | Open Today | The card shows "≈ 13.3 kcal"; "Calories today: ≈ 13.3 kcal" (3.8 MET x 70 kg x 3 min / 60). |
| 7 | Reload the page | Same weight and calories. |

##### UAT-F07 Change and end a goal (AC-07a)

**Role:** Bob. **Preconditions:** UAT-F11 done (20 reps logged, target 30).

| # | Action | Expected result |
| --- | --- | --- |
| 1 | My Plan, open the Push-up card, "Edit"; sets 21, "Save changes", confirm | Rejected with a message naming `targetSets` and its limit. The goal is unchanged. |
| 2 | Set sets 2, reps per set 10, "Save changes" | A confirmation that starts "Save changes from today?" and says past days keep their goal. |
| 3 | Confirm | "Goal updated from today." My Plan shows 2 x 10. |
| 4 | Open Today | The 20 reps are kept and scored against the new target: 100.0%, card behind "History (1)". |
| 5 | My Plan, "End" on Push-up | A dialog "End Push-up?" saying it stays through today. |
| 6 | "End exercise" | "Exercise ended after today." |
| 7 | Open "Schedule & reminders", week view, then "Next" | Push-up is listed today and on no later date; next week's days are rest days. |

##### UAT-F08 History and streak (AC-08a, AC-08b)

**Role:** Bob. **Preconditions:** UAT-F07 done (today at 100.0%).

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open Today | The streak badge reads "1-day streak". |
| 2 | Press the badge | The History page, badge "1-day streak". Days are newest first; today's row shows 100.0% and "Today, counts toward your streak". |
| 3 | Open today's row | The Push-up entry of 20 reps, kind "Manual". |
| 4 | Press "Last 7 days" | Seven days; days before the plan started show "Rest day". |
| 5 | Set From to today and To to yesterday, press the search button | Rejected with a message under From. The previous list stays. |
| 6 | **[API tool]** `GET /api/streak` as Bob | `streak` is 1, the same number as the badge. |

A streak over several days and a broken streak need entries on past dates, which the app does not allow (see section 5).

##### UAT-F09 Schedule and reminders (AC-09a, AC-09b, AC-09c)

**Roles:** Alice, then Bob by API. **Preconditions:** reset, or Alice has no reminders.

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Sign in as Alice, My Plan, "Schedule & reminders" | The week view with seven days, today marked; "Month" shows the whole month. "No reminders yet." and the note "Reminders are saved and shown in the app only. Nothing is sent: no email, push or SMS." |
| 2 | "Add reminder", time 07:30, leave the label empty, save | Rejected: "Label: must be text of 1-40 characters". Nothing is added. |
| 3 | Label `UAT stretch`, "Save reminder" | "Reminder added"; the row shows 07:30 and the label. |
| 4 | Switch the reminder off; "Edit" the time to 08:00 and save | The row stays off; "Reminder updated" with 08:00. |
| 5 | Log out, sign in as Alice again, reopen the page | The same reminder, 08:00, off. |
| 6 | **[API tool]** `GET /api/reminders` as Alice (copy the `id`), then `PUT /api/reminders/<id>` with Bob's token and `{ "label": "x" }` | 403. Alice's reminder is unchanged. |
| 7 | "Delete", accept `Delete the reminder "UAT stretch"?` | "Reminder deleted"; the list is empty. |

##### UAT-F10 Monthly summary (AC-26a, AC-26b, AC-26c)

**Role:** Bob, then Manager by API. **Preconditions:** UAT-F08 done. **Depends on** the F-10 screen (#143) and API (#142) being in the release; if either is not, record the affected steps as BLOCKED.

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open Progress, current month | A summary under the monthly average: targeted days 1, rest days 0, days at 70% or more 1, monthly average 100.0%, current streak 1, estimated calories 13.3 kcal. |
| 2 | Look at the per-exercise list | Push-up, 20 reps, 13.3 kcal. |
| 3 | Compare with the monthly average card above | The same average. |
| 4 | Select the previous month | "No targeted days in this month"; no exercises. |
| 5 | **[API tool]** `GET /api/summary?month=2026-13` as Bob | 400 `VALIDATION_ERROR` naming `month`. |
| 6 | **[API tool]** `GET /api/summary` with the Manager's token; then without a token | 403; then 401. No participant data. |
| 7 | **[API tool]** `GET /api/summary?userId=<Alice's id>` as Bob (Alice's `id` from `GET /api/auth/me` with her token) | 403, none of Alice's data. |

--------------------------------------------------------------------------------

#### 5. Not covered by UAT, and why

- Rejection of edits to an earlier day (AC-05c, AC-18a), past days keeping their old goal (AC-07b), the 70% streak boundary and streaks over several days (AC-19a to AC-19d) and weight changes between dates (AC-28a) need data on past dates. They are left to the automated suite.
- Two goal changes on one day and the kept version history (AC-07c), and the worked calorie examples (AC-20a to AC-20c), are left to the automated suite.
- Latency (NFR-01) is measured, not accepted by hand (#144).
- Custom exercises (F-03, AC-16) have no UAT case in this file.

#### 6. Open items before handoff

1. Fill in the release tag, commit, revision and session (section 1) after #145.
2. Run the reset and sign in once to check the seeded state before the session.
3. ~~Check `UAT-F10` against the built screen (#143)~~ Done (see 0.1.2).
4. ~~Dry-run the cases once~~ Done locally: `UAT-F05` to `UAT-F09` and `UAT-F11` (0.1.1), the short form including the `UAT-F10` screen steps (0.1.2; step 3, added to item 9 in 0.1.3, was not run). The `UAT-F10` API steps and the full Block A have not been run, and nothing has been tried on the deployed service.
