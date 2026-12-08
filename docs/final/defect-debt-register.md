# BunnyFit: Defect and Technical Debt Register (Final Delivery)

Issue #146. **Draft**, state of 9 December 2026 on `staging/sprint-3` `5d2c81f`. The final release is not tagged yet; every "PENDING" below is filled in after #145 and #152.

## 1. Defects

Severity of #122 is the reporter's. The other severities were proposed in this draft and accepted by Nakagamon on 9 December; Onsinee confirms in the review.

| ID | Found by | Affected behavior | Severity | Fix | Re-test / version | Status |
| --- | --- | --- | --- | --- | --- | --- |
| #122 | Partner UAT (Habitarc), 26 Nov, `sprint1-v1.0.0` | Signed-out visitors and Log out opened `/welcome` instead of `/login`; no protected data shown | Minor | PR #126 (`sprint-1`), port PR #132 (`sprint-2`) | Partner re-test PASS on `sprint1-v1.0.2` (`add83b8`), 28 Nov | Closed |
| #108 | AC-21a benchmark (#75) | Login p95 about 4.1 s (target < 1,000 ms); monthly progress and Quick Complete over 500 ms | Major | PRs #111, #128 | AC-21a re-run PASS, RTM 1.1.29 (PR #133); `sprint2-v1.0.0` | Closed |
| #159 | Early AC-21b run (#144), Sprint 3 code | `GET /api/history` p95 722.4 ms, `GET /api/streak` 680.0 ms (target < 500 ms) | Major | PR #160 | RTM §3.1.1: on mains power 272.8-335.3 ms and 142.4-170 ms at `bc0d2d6`; release PENDING | Closed (not yet released) |
| #166 | AC-21b runs on battery power (#144) | Four of six runs had a route over target: `history`, `summary`, `progress/daily`, login | Minor | None | Not reproduced on mains power; cause not confirmed | **Open** |
| UAT findings of #152 | Partner re-test of the final release | PENDING | PENDING | PENDING | PENDING | PENDING |

## 2. Known limitations

| # | Limitation | Effect | Next action |
| --- | --- | --- | --- |
| L1 | Latency was measured on development machines with client, server and database together, not on Cloud Run | The NFR-01 figures do not show deployed response times | Measure the deployed service |
| L2 | `GET /api/summary` is benchmarked for the current month only (5 days of data at the test clock); a reviewer run with a past month reached p95 497.4 ms | A past month may be close to or over 500 ms | #166: add the past month to the benchmark |
| L3 | The Sprint 1 partner acceptance covers `sprint1-v1.0.2` only | Later features have no independent acceptance until #152 | Record #152 for the final release |
| L4 | The monthly summary screen has no committed test for loading, 401, 403, the Manager case or the reload after midnight, and was not tried on a real phone | A regression there would not be caught by tests | Add Playwright cases |

## 3. Technical debt

Compromises in design or process that make later work harder. Unfinished required features are not listed here.

| # | Debt | Impact | Priority | Next action |
| --- | --- | --- | --- | --- |
| D1 | CI runs Playwright only for pull requests into `main` (`.github/workflows/ci.yml:119`); staging PRs rely on local runs | Browser regressions are found late (as with #122) | High | Run e2e on `staging/**` pull requests; revise SDS §9.3 |
| D2 | No workflow runs the performance suite | A latency regression is seen only when someone runs `pnpm run test:perf` | Medium | Run it on the release PR |
| D3 | The category name limit 30 is written three times (`server/domain/libraryValidation.ts:17`, twice in `web/src/pages/LibraryPage.tsx`) | A later limit change can miss one place | Medium | One shared constant or a drift test |
| D4 | `monthlySummary` reads plan items and entries itself and `streak()` reads them again | More database work per summary request as data grows | Medium | Share one read, then re-measure |
| D5 | The latency guard TEST-21b-3 does not fail for a table entry whose route left the registry | A stale benchmark entry is skipped without notice | Low | Check both directions |
| D6 | Existing categories longer than 30 characters in the deployed database were not checked | AC-02e validates new input only | Low | One count query at a deploy check |
| D7 | README layout note still says `system/` and `performance/` tests are "planned" | Misleads a new reader | Low | Correct with #153 or the release PR |

## 4. Blockers

At the date of this draft the release (#145) waits for #148 (restart persistence) and #149 (AC-23 cases, PR #168 open). Independent acceptance of the final release (#152) waits for the release.
