# BunnyFit: Defect and Technical Debt Register (Final Delivery)

Issue #146. State of 11 December 2026. Release: tag `final-v1.0.0` on `main` `41f3a46` (release PR #173, deployed 10 December). The partner UAT record is in the repository (`docs/uat/final-uat-results.md`, PR #174) and the final documents of #153 are merged (PR #175).

## 1. Defects

Severity of #122 is the reporter's. The severities of #108, #159 and #166 were proposed in the first draft; Nakagamon confirmed them on 11 December (#122 Minor, #108 Major, #159 Major, #166 Minor). Onsinee confirms in the review of the PR.

| ID | Found by | Affected behavior | Severity | Fix | Re-test / version | Status |
| --- | --- | --- | --- | --- | --- | --- |
| #122 | Partner UAT (Habitarc), 26 Nov, `sprint1-v1.0.0` | Signed-out visitors and Log out opened `/welcome` instead of `/login`; no protected data shown | Minor | PR #126 (`sprint-1`), port PR #132 (`sprint-2`) | Partner re-test PASS on `sprint1-v1.0.2` (`add83b8`), 28 Nov | Closed |
| #108 | AC-21a benchmark (#75) | Login p95 about 4.1 s (target < 1,000 ms); monthly progress and Quick Complete over 500 ms | Major | PRs #111, #128 | AC-21a re-run PASS, RTM 1.1.29 (PR #133); `sprint2-v1.0.0` | Closed |
| #159 | Early AC-21b run (#144), Sprint 3 code | `GET /api/history` p95 722.4 ms, `GET /api/streak` 680.0 ms (target < 500 ms) | Major | PR #160 | RTM §3.1.1: on mains power 272.8-335.3 ms and 142.4-170 ms at `bc0d2d6`; released in `final-v1.0.0`. The partner UAT item 8 (history) is not a latency re-test: latency is not accepted by hand (UAT record §2) | Closed |
| #166 | AC-21b runs on battery power (#144) | Four of six runs had a route over target: `history`, `summary`, `progress/daily`, login | Minor | None (see L1b) | PR #172 added the past month of `GET /api/summary` to the benchmark. Local run of `final-v1.0.0` (`41f3a46`): on battery 41 passed, 2 failed (`/api/summary` p95 593.4 ms, `?month=2026-10` 664.4 ms); on the charger three runs 43 of 43 | Closed as a **known limitation** (issue closed, target still exceeded on battery) |
| UAT findings of #152 | Partner re-test of `final-v1.0.0`, 10 Dec | None reported by the UAT team: 10 PASS as returned, but one step of item 9 was not run (comparison of the two monthly averages, `UAT-F10` step 3, AC-26b) | - | - | - | No defect from the UAT team. One observation of the Product Team became limitation L7. Record: `docs/uat/final-uat-results.md` (PR #174) |

## 2. Known limitations

| # | Limitation | Effect | Next action |
| --- | --- | --- | --- |
| L1 | Latency was measured on development machines with client, server and database together, not on Cloud Run | The NFR-01 figures do not show deployed response times | Measure the deployed service |
| L1b | On battery power the local latency run of `final-v1.0.0` missed the 500 ms target for `GET /api/summary` (593.4 ms) and `?month=2026-10` (664.4 ms); on the charger all 43 checks passed in three runs. The power source was read before and after the charger runs, not during them, and other containers were running | NFR-01 holds on mains power only; a single run does not settle it | Declared as the #166 known limitation; measure on the deployed service (L1) |
| L2 | The first benchmark of `GET /api/summary` covered the current month only; since PR #172 a past month is included | Closed by #166's change; the limit above remains for battery power | None beyond L1b |
| L3 | Independent acceptance covers `sprint1-v1.0.2` (9 of 9 PASS, 28 Nov) and `final-v1.0.0` (10 PASS as returned on 10 Dec; one step of item 9, `UAT-F10` step 3 / AC-26b, was not run; item 8 is not a latency re-test). Both were run by the same partner team | No acceptance by a third party | None planned |
| L4 | The monthly summary screen has Playwright tests for the values of a past month and for the no-weight case (`tests/e2e/progress_ui.spec.ts`, from line 255), for a server error or 400 notice (line 343) and for a long name at 360 px (line 366). No test was found for loading, 401, 403, the Manager case or the reload after midnight (searched by keyword, not exhaustive); not tried on a real phone | A regression in those cases would not be caught by tests | Add Playwright cases |
| L5 | AC-24b (data intact after redeployment) was checked with one marker written at 00:35Z and read at 01:12Z on 10 Dec, across a redeploy of the same release image (revision `s27d6b925-00012-g77` to `00013-7mv`), not across the first deploy of this release. RTM 1.1.40 (PR #175) records AC-24b as PASS with this condition in §2.2 | The evidence covers a redeploy, not the first deployment | State this wording in Part D |
| L6 | The Cloud SQL instance can be stopped from the portal. On 10 Dec the first deploy failed at the migration step for that reason (instance `STOPPED`, started again from the portal); not a code defect | A stopped database makes the service and a grading visit fail | Check the instance state before UAT, the video and grading |
| L7 | At 360 px the reminder label is partly hidden behind the On/Off button (UAT screenshots `10-reminder-added.png`, `-updated`, `-persisted`; UAT record §3). Found by the Product Team reading the evidence, not reported by the UAT team. Minor, known limitation of `final-v1.0.0`; the reminder can still be switched, edited and deleted | The label cannot be read in full in the list | Fix the layout after submission |

## 3. Technical debt

Compromises in design or process that make later work harder. Unfinished required features are not listed here.

| # | Debt | Impact | Priority | Next action |
| --- | --- | --- | --- | --- |
| D1 | CI runs Playwright only for pull requests into `main` (`.github/workflows/ci.yml:119`); staging PRs rely on local runs | Browser regressions are found late (as with #122) | High | Run e2e on `staging/**` pull requests; revise SDS §9.3 |
| D2 | No workflow runs the performance suite; `pnpm test` excludes `tests/performance` | A latency regression is seen only when someone runs `pnpm run test:perf` | Medium | Run it on the release PR |
| D3 | The category name limit 30 is written three times (`server/domain/libraryValidation.ts:17`, twice in `web/src/pages/LibraryPage.tsx`) | A later limit change can miss one place | Medium | One shared constant or a drift test |
| D4 | `monthlySummary` reads plan items and entries itself and `streak()` reads them again | More database work per summary request as data grows | Medium | Share one read, then re-measure |
| D5 | The latency guard TEST-21b-3 does not fail for a table entry whose route left the registry | A stale benchmark entry is skipped without notice | Low | Check both directions |
| D6 | Existing categories longer than 30 characters in the deployed database were not checked | AC-02e validates new input only | Low | One count query at a deploy check |
| D7 | README layout note said `system/` and `performance/` tests are "planned" | Misled a new reader | Low | Corrected in PR #177 (README layout line); the rest of the README was not re-read |

## 4. Blockers

None for the release itself: `final-v1.0.0` is tagged and deployed. Open on 11 December, with owners: #154 (PDF, Onsinee) and #155 (video, both); the UAT record (#152) and the final documents (#153) are merged. Plan 1.4.0 releases `final-v1.0.1` on 11 December, even without code fixes, so that these documents are inside the submitted tag. They describe `final-v1.0.0`; the code of `final-v1.0.1` is meant to be the same, which anyone can check with `git diff final-v1.0.0 final-v1.0.1 -- . ':!docs' ':!README.md'` (no output = no code change).
