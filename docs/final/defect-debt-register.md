# BunnyFit: Defect and Technical Debt Register (Final Delivery)

Issue #146. State of 11 December 2026. Release: tag `final-v1.0.0` on `main` `41f3a46` (release PR #173, deployed 10 December). Still open on this date: the partner UAT record for #152 is not committed to the repository yet, and RTM updates for AC-24b are in #153 (Onsinee).

## 1. Defects

Severity of #122 is the reporter's. The severities of #108, #159 and #166 were proposed in the first draft; Nakagamon confirmed them on 11 December (#122 Minor, #108 Major, #159 Major, #166 Minor). Onsinee confirms in the review of the PR.

| ID | Found by | Affected behavior | Severity | Fix | Re-test / version | Status |
| --- | --- | --- | --- | --- | --- | --- |
| #122 | Partner UAT (Habitarc), 26 Nov, `sprint1-v1.0.0` | Signed-out visitors and Log out opened `/welcome` instead of `/login`; no protected data shown | Minor | PR #126 (`sprint-1`), port PR #132 (`sprint-2`) | Partner re-test PASS on `sprint1-v1.0.2` (`add83b8`), 28 Nov | Closed |
| #108 | AC-21a benchmark (#75) | Login p95 about 4.1 s (target < 1,000 ms); monthly progress and Quick Complete over 500 ms | Major | PRs #111, #128 | AC-21a re-run PASS, RTM 1.1.29 (PR #133); `sprint2-v1.0.0` | Closed |
| #159 | Early AC-21b run (#144), Sprint 3 code | `GET /api/history` p95 722.4 ms, `GET /api/streak` 680.0 ms (target < 500 ms) | Major | PR #160 | RTM §3.1.1: on mains power 272.8-335.3 ms and 142.4-170 ms at `bc0d2d6`; released in `final-v1.0.0`; partner UAT item 8 (history) PASS on 10 Dec | Closed |
| #166 | AC-21b runs on battery power (#144) | Four of six runs had a route over target: `history`, `summary`, `progress/daily`, login | Minor | None (see L1b) | PR #172 added the past month of `GET /api/summary` to the benchmark. Local run of `final-v1.0.0` (`41f3a46`): on battery 41 passed, 2 failed (`/api/summary` p95 593.4 ms, `?month=2026-10` 664.4 ms); on the charger three runs 43 of 43 | Closed as a **known limitation** (issue closed, target still exceeded on battery) |
| UAT findings of #152 | Partner re-test of `final-v1.0.0`, 10 Dec | None: Habitarc reported PASS for all 10 items | - | - | - | No defect. The results file and screenshots are in `docs/uat/` of the author's working copy and are not committed yet (#152) |

## 2. Known limitations

| # | Limitation | Effect | Next action |
| --- | --- | --- | --- |
| L1 | Latency was measured on development machines with client, server and database together, not on Cloud Run | The NFR-01 figures do not show deployed response times | Measure the deployed service |
| L1b | On battery power the local latency run of `final-v1.0.0` missed the 500 ms target for `GET /api/summary` (593.4 ms) and `?month=2026-10` (664.4 ms); on the charger all 43 checks passed in three runs. The power source was read before and after the charger runs, not during them, and other containers were running | NFR-01 holds on mains power only; a single run does not settle it | Declared as the #166 known limitation; measure on the deployed service (L1) |
| L2 | The first benchmark of `GET /api/summary` covered the current month only; since PR #172 a past month is included | Closed by #166's change; the limit above remains for battery power | None beyond L1b |
| L3 | Independent acceptance covers `sprint1-v1.0.2` (9 of 9 PASS, 28 Nov) and `final-v1.0.0` (10 of 10 PASS, 10 Dec). Both were run by the same partner team | No acceptance by a third party | None planned |
| L4 | The monthly summary screen has Playwright tests for the values of a past month and for the no-weight case (`tests/e2e/progress_ui.spec.ts`, from line 255). No test was found for loading, 401, 403, the Manager case or the reload after midnight (searched by keyword, not exhaustive); not tried on a real phone | A regression in those cases would not be caught by tests | Add Playwright cases |
| L5 | AC-24b (data intact after redeployment) was checked with one marker written at 00:35Z and read at 01:12Z on 10 Dec, across a redeploy of the same release image (revision `s27d6b925-00012-g77` to `00013-7mv`), not across the first deploy of this release. The RTM row still reads INCOMPLETE until #153 | The evidence covers a redeploy, not the first deployment | State this wording in Part D; Onsinee updates the RTM in #153 |
| L6 | The Cloud SQL instance can be stopped from the portal. On 10 Dec the first deploy failed at the migration step for that reason (instance `STOPPED`, started again from the portal); not a code defect | A stopped database makes the service and a grading visit fail | Check the instance state before UAT, the video and grading |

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
| D7 | README layout note still says `system/` and `performance/` tests are "planned" | Misleads a new reader | Low | Correct with #153 or the release PR |

## 4. Blockers

None for the release itself: `final-v1.0.0` is tagged and deployed. Open on 11 December, with owners: #152 (UAT record into the repository, Onsinee), #153 (final SRS, SDS and RTM, Onsinee), #154 (PDF, Onsinee) and #155 (video, both). Documents changed after the tag describe a release that has already been submitted for review; they must say so and not replace the tagged versions.
