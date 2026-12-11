# Lab 5 — Deployment and release (bunnyfit)

| | |
| --- | --- |
| Lab | CPE 334 Lab 5 (CI/CD, Docker, GCP), issue #22 |
| Status of this file | **Updated through issue #50 (22 Nov 2026); §7.4 and the revision history updated on 11 Dec 2026 (issue #145).** Each section says what was run and what was not; nothing below is claimed as done unless it says so, and the limits of each check are stated next to its result. |
| Contract sources | `docs/system-sds.md` §8 (configuration), §9 (delivery and deployment plan) |

## 1. Stack and differences from the reference

| Layer | Choice | Status |
| --- | --- | --- |
| Application | One TypeScript Node/Express process serving the API and the built React SPA (one origin) | In the repository |
| Database | PostgreSQL via Prisma; migrations committed under `prisma/migrations/` | In the repository |
| Image | Multi-stage `Dockerfile` (targets `build`, `migrate`, `prod-deps`, `runtime`; `runtime` is the default) | In the repository (commit `beebd91`) |
| CI | GitHub Actions `.github/workflows/ci.yml` | In the repository. Pull-request run on PR #42, head `005136a` (run 43706494746): `test` and `docker-build` passed, `e2e` skipped because the PR targets staging. Manual `workflow_dispatch` run on the same head (run 43706506031): `test` (27 files, 393 tests), `docker-build` and `e2e` (Playwright, 40 tests) all passed |
| Registry, runtime, database, secrets (SDS §9.4) | Artifact Registry, Cloud Run, Cloud SQL for PostgreSQL, Secret Manager | Created by the course portal (see §5); first manual deployment done 20 Nov 2026 (§5.1) |
| Deploy pipeline | `.github/workflows/deploy.yml` on push to `main` | Written (issue #49, PR #62), ran once on 22 Nov 2026 (run 45003687814, push to `main`, all steps `success`); results in §6 and §7 |

Differences from the Student Guide reference stack: GCP access changed after the handout (course update, 20 Nov 2026). The team does not create its own GCP Free Trial project, billing account or budget (Guide Episode 1); the course portal provides a shared project and a team prefix, and creates the Cloud SQL instance, Artifact Registry repository, Cloud Run service, migration job and Secret Manager secrets. The team still builds, migrates and deploys the application itself. Record any further difference here when a choice differs.

## 2. Environment variables

All settings are read from the environment through `server/config/env.ts`. `.env.example` lists every name with a placeholder. No real value is committed; real values live in the untracked `.env` locally and in the cloud secret store when deployed.

| Variable | Purpose | Secret? | Where the value comes from |
| --- | --- | --- | --- |
| `NODE_ENV` | Mode (`development`, `test`, `production`); the image sets `production` | No | Image default / environment |
| `PORT` | HTTP port (default 8080) | No | Image default / environment |
| `LOG_LEVEL` | Logging verbosity | No | Environment |
| `DATABASE_URL` | PostgreSQL connection string for the app and for `prisma migrate deploy` | **Yes** | Local `.env`; in the cloud, Secret Manager secret `s27d6b925-database-url` (created by the course portal and attached to the Cloud Run service and the migration job) |
| `DATABASE_URL_TEST` | Separate database used by integration and E2E tests; must differ from `DATABASE_URL` | **Yes** | Local `.env`; CI sets a throwaway value for its service container |
| `JWT_SECRET` | Token signing key, at least 32 bytes; the API refuses to start otherwise | **Yes** | Local `.env` (`openssl rand -base64 48`); in the cloud, Secret Manager slot `s27d6b925-app-secret-1` (the team account cannot create new secrets); the CI E2E job generates one per run |
| `JWT_EXPIRES_IN_SECONDS` | Token lifetime (default 3600) | No | Environment |
| `BCRYPT_COST` | Password hash cost, 4–31 (default 10) | No | Environment |
| `APP_TIMEZONE` | Business-date timezone (default `Asia/Bangkok`) | No | Environment |
| `SEED_MANAGER_PASSWORD`, `SEED_PARTICIPANT_PASSWORD` | Passwords for the seeded demo accounts | **Yes** | Local `.env`; in the cloud, mapped at seed time from the portal secrets `s27d6b925-admin-password` (manager) and `s27d6b925-demo-password` (participants); handed to testers privately; never printed or committed |

Compose-only variables (used by `docker-compose.yml`, not read by the application): `POSTGRES_PORT` (host port of the dev database, default 5432) and `APP_PORT` (host port of the app container, default 8080).

The CI workflow contains throwaway values (`ci-throwaway-db`, `ci-Manager-Pass-1`, `ci-Participant-Pass-1`) for its own disposable Postgres service container. They protect nothing and are not used outside CI.

### Cloud-readiness audit (issue #46, 17 Nov 2026)

Checked on `staging/sprint-1` at `6425e68`:

- **Settings:** the only `process.env` reads in `server/` are in `server/config/env.ts`; every name in the table above is read there. `JWT_SECRET` is validated at startup (missing or under 32 bytes → the API refuses to start).
- **Repository:** the only tracked env file is `.env.example` (placeholders). A `git grep -nEi "postgres(ql)?://[^:@/ ]+:[^@ ]+@|AKIA[0-9A-Z]{16}|BEGIN (RSA |EC )?PRIVATE KEY" -- . ':!docs/local'` (connection strings with a password, AWS-style keys, private-key headers) matched only placeholders and the CI throwaway values described above: `.env.example`, `docker-compose.yml` (`user:password@db`), `.github/workflows/ci.yml` (`ci-throwaway-db`) and the `user:***@` examples in `docs/system-sds.md`. No real credential was found by this pattern. It is a pattern search, not a full secret scan.
- **State outside the container:** sessions are JWTs with the `RevokedToken` denylist in PostgreSQL; the server code has no upload handling and writes no files. Nothing the app needs is kept only in the container.
- **Seed accounts:** `prisma/seed.ts` takes both passwords from `SEED_MANAGER_PASSWORD` / `SEED_PARTICIPANT_PASSWORD` and refuses to run when either is empty, so the values can come from Secret Manager without a code change.
- **Seed from Secret Manager (cloud, 20 Nov 2026):** the seed ran once as a Cloud Run job execution (`pnpm run db:seed`) with `SEED_MANAGER_PASSWORD` and `SEED_PARTICIPANT_PASSWORD` mapped from the two portal secrets above, and the execution completed. No password is in the repository, the image or the command line. Sign-in with a seeded account was reported as working by the team member who ran the deployment (evidence on issue #47); it was not re-checked here. Details of the deployment are recorded in issue #47.
- **Logs with the database unreachable:** the API was started against an unreachable database whose URL contained a test password; a login request returned `500 INTERNAL_ERROR` with the generic message, and the server log held the Prisma "Can't reach database server at host:port" error plus a stack trace but not the password or the connection string. Only this failure was tried; other error paths were not.

**Readiness decision (#46): no `/api/ready` endpoint.** The contract defines one public deployment check, `GET /api/health` (SDS §5.2, api-spec SYS-01), which does not touch the database. The deploy smoke check in SDS §9 is `/api/health` + login + one persisted read; login and the read go through the database, so the smoke check after each deploy does verify the database connection. The trade-off: `/api/health` stays `200` when the database is down, so it is a liveness check only and must not be read as readiness. Adding `/api/ready` later would be a contract change (SDS, api-spec, route registry, AC-12c/AC-22c matrix, RTM) and is not part of Sprint 1.

## 3. Commands

Prerequisites: Node ≥ 22.12, pnpm (version pinned by `package.json`), Docker with Compose.

| Task | Command |
| --- | --- |
| Install | `pnpm install` |
| Type-check | `pnpm run typecheck` |
| Build (API to `dist/`, SPA to `dist/web/`) | `pnpm run build` |
| Unit and API/DB integration tests | `pnpm test` (needs `DATABASE_URL_TEST`; migrates and seeds that database itself) |
| End-to-end tests | `pnpm run test:e2e` (needs a migrated and seeded `DATABASE_URL_TEST` and a free port 8080) |
| Migrate | `pnpm run db:migrate` (applies committed migrations to `DATABASE_URL`) |
| Seed | `pnpm run db:seed` |
| Run the compiled app | `pnpm start` (needs `DATABASE_URL`, `JWT_SECRET`) |

### Docker

```bash
cp .env.example .env              # then fill in JWT_SECRET (>= 32 bytes) and the SEED_* passwords
docker build -t bunnyfit .        # runtime image (default target)
docker compose --profile app up -d --build   # db + one-shot migrate + app on http://127.0.0.1:8080
docker compose --profile app run --rm migrate pnpm run db:seed   # seed on demand
```

`docker compose up -d` without `--profile app` starts only the dev database, as before. The `migrate` service applies the committed migrations and exits; the `app` service starts after it completes successfully. The runtime image runs as the non-root user `node`, exposes `PORT`, has a health check on `GET /api/health`, and contains no `.env` or secret (`.dockerignore` excludes them).

What was checked so far (14 Nov 2026, local machine, image built from commit `beebd91`): the image builds; migrate and seed succeed against a fresh Postgres 17 container; the app container reports `healthy` and runs as `node`; after `docker compose restart app` it is healthy again and the seeded users are still in the database. A clean-clone run from `.env.example` values only (check C-03) has **not** been done yet.

## 4. Continuous integration

`.github/workflows/ci.yml`:

| Trigger | Job | What it runs |
| --- | --- | --- |
| Pull request into `staging/**` or `main` | `test` | install (frozen lockfile), type-check, build, Vitest against a Postgres 17 service container (JUnit result uploaded, counts in the run summary) |
| Pull request into `staging/**` or `main` | `docker-build` | builds the runtime and migrate images (does not start them) |
| Pull request into `main` only | `e2e` | migrate and seed the test database, install Chromium, run Playwright |

Branch protection is a GitHub setting, not a file. Read through `gh api` on 20 Nov 2026, two repository rulesets are `active`, with no bypass actors (`bypass_actors` empty, `current_user_can_bypass` = `never` for the checking account):

| Ruleset | Target | Required status checks (GitHub Actions) | Other rules |
| --- | --- | --- | --- |
| `protect-main` | default branch | `test`, `docker-build`, `e2e` | 1 approving review; blocks deletion and non-fast-forward; "require branches to be up to date" is off |
| `protect-staging` | `staging/**` | `test`, `docker-build` | 1 approving review; blocks deletion and non-fast-forward; "up to date" is off |

The required names match the job names in `ci.yml` (`test`, `docker-build`, `e2e`). The course Student Guide names a single check `test-and-docker`; this repository splits it into `test` and `docker-build`. "Require branches to be up to date" is off in both rulesets at the time of writing (21 Nov 2026); no document records a reason for this setting.

**Failing-check demonstration (C-02, issue #48).** Pull request [#60](https://github.com/Rabbit-hop/bunnyfit/pull/60) (`test/48-prove-gate` into `staging/sprint-1`, one commit adding a test that fails on purpose): `test` failed (run 44774204694), `docker-build` passed, `e2e` was skipped (base is staging), and GitHub reported the merge state as `BLOCKED`. The PR was closed without merging on 20 Nov 2026 (16:38 UTC) and its branch deleted. The screenshot is attached to the [issue #48 comment](https://github.com/Rabbit-hop/bunnyfit/issues/48#issuecomment-7045093845) and is not part of this repository. Limits: the demonstration is on `staging/sprint-1`, not `main` (`ci.yml` is not on `main` yet, so a PR into `main` would run no checks), so the `e2e` gate was not exercised; the PR also lacked an approving review. The screenshot (as read by the PR reviewer, 21 Nov 2026) shows the banner "Required checks failing" (1 required failing) and also "Approvals: 1 still required", so it shows that a required check is failing and flagged as blocking; it does not isolate the failing check as the only cause of the block, because the missing approval blocks the merge as well.

### 4.1 GitHub to GCP sign-in (issue #48)

Difference from the Student Guide (Episode 6): the team did not create the deployer service account or the Workload Identity Federation (WIF) pool itself. On 21 Nov 2026 the team account was denied `iam.serviceAccounts.list`, `iam.workloadIdentityPools.list` and `getIamPolicy` on the shared course project, and the Project Kit README says changing IAM or creating a service account is done by the TA or the portal. Instead:

- The course portal lists the deployer service account `s27d6b925-deployer@cpe-se-course-2026.iam.gserviceaccount.com` (portal text before connecting: "not linked to GitHub Actions").
- A team member used the portal tab "Lab 5 · Repository review" to connect `Rabbit-hop/bunnyfit` ("Connect GitHub Actions (WIF)"; the portal reported success). The portal then showed the GitHub variables below and a `deploy.yml` to download. Per the portal, it does not write to the repository.
- GitHub Environment `demo`, created by the team and read back through `gh api` on 21 Nov 2026: deployment branches limited to the single rule `main`; four variables `GCP_PROJECT_ID` (`cpe-se-course-2026`), `GCP_REGION` (`asia-southeast1`), `WIF_PROVIDER` (`projects/670075229477/locations/global/workloadIdentityPools/s27d6b925-pool/providers/s27d6b925-provider`), `WIF_SERVICE_ACCOUNT` (the deployer above). The values of these four equal those pasted from the portal's Team resources tab; none of the four is a secret. No required reviewers. Added later and read back by name through `gh api` (values not read): the variable `SMOKE_EMAIL` and the secret `SMOKE_PASSWORD`, used by the smoke check in `deploy.yml` (§6).

Not verified: the roles the deployer service account actually holds and the attribute condition of the provider (the team account cannot read IAM), so this document does not claim least privilege; the sign-in from GitHub Actions was run by `deploy.yml` on 22 Nov 2026 (run 45003687814, step "Sign in to Google Cloud (no key file)" concluded `success`, read with `gh run view`); the workflow only works from `main`; the portal's own connection step was reported by the team member, not re-run.

Actions are pinned to full commit SHAs.

## 5. GCP resources

The values below come from the course portal: project, region and prefix from "Activate & status", the rest from the "Team resources" tab (portal status "Resources ready, 6/6 steps", 20 Nov 2026). The tab states it is recorded system output, not a live Google Cloud check. On 20 Nov 2026 the team member ran read-only `gcloud run services describe` and `gcloud run jobs describe` in Cloud Shell; they showed the Cloud Run service and the migration job, the Cloud SQL connection and the `DATABASE_URL` / `ADMIN_PASSWORD` secrets attached to both, and the images were then pushed to the registry repository (§5.1). The raw output is not attached anywhere; a summary is in the [issue #47 comment](https://github.com/Rabbit-hop/bunnyfit/issues/47#issuecomment-7021400384). The Cloud SQL instance itself was not inspected directly. Only secret reference names are listed; no secret value is recorded.

| Item | Value |
| --- | --- |
| GCP project ID | `cpe-se-course-2026` (shared course project; not a secret) |
| Region | `asia-southeast1` |
| Team prefix | `s27d6b925` (every team resource name starts with it) |
| Artifact Registry repository | `s27d6b925`; image URI `asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s27d6b925/s27d6b925` (append a tag) |
| Cloud Run service | `s27d6b925` |
| Migration job | `s27d6b925-migrate` |
| Cloud SQL instance / database | instance `s27d6b925-pg` (tier `db-f1-micro`), database `s27d6b925`, user `s27d6b925`, connection name `cpe-se-course-2026:asia-southeast1:s27d6b925-pg` |
| Runtime service account | `s27d6b925-runner@cpe-se-course-2026.iam.gserviceaccount.com` |
| Secret Manager secrets (names only) | `s27d6b925-database-url` (DATABASE_URL), `s27d6b925-admin-password`, `s27d6b925-demo-password` (demo seeding). The portal lists no `JWT_SECRET` secret and the deploying account cannot create secrets, so `JWT_SECRET` is stored in the portal slot `s27d6b925-app-secret-1` (added with the Project Kit, `kit.sh secrets add 1`; the kit is the zip `cpe334-project-kit-s27d6b925.zip` downloaded from the course portal and is not in this repository). |
| Public URL | `https://s27d6b925-4d7hbszvwq-as.a.run.app` (as printed by `gcloud run services describe`) |

Cost controls to apply (Lab 5 §5): alerts-only budget before any resource, Cloud Run minimum instances 0 and maximum 3 or fewer, smallest Cloud SQL tier, tear down or pause when idle.

### 5.1 First manual deployment (20 Nov 2026, issue #47)

Run in Cloud Shell by one team member (the course project allows one account). Source: `staging/sprint-1` at `6425e684d937bcb2613288b4f6580f2b95d17b4d` (merge of PR #42). The pipeline in §6 is not used yet.

1. Built and pushed two images to `$BASE` (`asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s27d6b925/s27d6b925`): `:<SHA>` (target `runtime`) and `:migrate-<SHA>` (target `migrate`).
2. Migration job: the portal job held a placeholder image and a `python` placeholder command, so it was updated with `--image …:migrate-<SHA> --command pnpm --args run,db:migrate`; execution `s27d6b925-migrate-swtqn` completed.
3. `JWT_SECRET`: `gcloud secrets create` was denied for the team account; the value was added to slot `s27d6b925-app-secret-1` with `kit.sh secrets add 1 --from-stdin` (value never displayed).
4. Seed (once): the same job was updated to `--command pnpm --args run,db:seed` with `SEED_MANAGER_PASSWORD` mapped to `s27d6b925-admin-password` and `SEED_PARTICIPANT_PASSWORD` mapped to `s27d6b925-demo-password`; execution `s27d6b925-migrate-8kmf5` completed. The job was then set back to `pnpm run db:migrate`.
5. Service: `gcloud run services update s27d6b925 --image …:<SHA> --update-env-vars NODE_ENV=production,APP_TIMEZONE=Asia/Bangkok,LOG_LEVEL=info,BCRYPT_COST=10,JWT_EXPIRES_IN_SECONDS=3600 --update-secrets JWT_SECRET=s27d6b925-app-secret-1:latest --min-instances 0`; revision `s27d6b925-00002-xsz` serves 100% of traffic. `DATABASE_URL` and the Cloud SQL connection were already attached by the portal; maximum instances stay at the portal value of 1.
6. Checks: `curl <URL>/api/health` returned `{"status":"ok"}`. Sign-in with a seeded account in the browser was reported as working by the team member who ran the deployment; the login and Today-page screenshots are attached to the [issue #47 comment](https://github.com/Rabbit-hop/bunnyfit/issues/47#issuecomment-7021400384) and are not part of this repository. Only sign-in was shown; no main action or rejected action was recorded.

Not done / known gaps: the deploy workflow (`deploy.yml`, issue #49) was not written at the time of this deployment; the `e2e` suite was not run against the cloud URL; the seed ran as a one-off command and re-running it resets the seeded passwords to the secret values.

## 6. Release procedure

**Status: `.github/workflows/deploy.yml` (issue #49) ran for the first time on 22 Nov 2026 (run 45003687814, push to `main`, commit `ed240087fdde9c97d4ad6c6b77a8e406ffd81c0f`): every step concluded `success` (sign-in, build and push, migration, deploy, smoke check; the smoke log shows `health: ok` and `login and persisted read: ok`), read with `gh run view`. Running image checked in Cloud Shell at 2026-11-22T08:47:26Z (`date -u`): revision `s27d6b925-00003-kwf`, image tag `ed240087fdde9c97d4ad6c6b77a8e406ffd81c0f`.** It only works from `main`: the portal's WIF rule is bound to the file name `deploy.yml` on `main` and to the GitHub Environment `demo` (§4.1). Steps 1 to 7 of the flow below ran once, in the run above; the rollback and roll forward (step 5 of the flow) were run by hand and are recorded in §7.3.

Flow (SDS §9.3, §9.5, Lab 5 R-07 and R-08):

1. Issue → feature branch from `staging/sprint-N` → pull request into staging, reviewed by the teammate (not the author); `test` and `docker-build` must pass (ruleset `protect-staging`).
2. Release pull request `staging/sprint-N` → `main`, reviewed (1 approving review); `test`, `docker-build` and `e2e` must pass (ruleset `protect-main`).
3. Merge to `main` triggers `deploy.yml` (also runnable by hand with `workflow_dispatch`, still only on `main`). Its job runs in the Environment `demo` and, in order:
   1. checks the four GitHub variables and the Dockerfile;
   2. signs in to Google Cloud through Workload Identity Federation (no key file);
   3. builds and pushes two images to the team repository: the runtime image tagged with the full commit SHA (`:<SHA>`) and the migrate image from the Dockerfile target `migrate` (`:migrate-<SHA>`), because the runtime image has no Prisma CLI;
   4. points the Cloud Run job `s27d6b925-migrate` at the migrate image and runs `pnpm run db:migrate` (`prisma migrate deploy`) and waits; if it fails the deploy does not happen;
   5. deploys the runtime image to the Cloud Run service `s27d6b925` (`gcloud run deploy --image`, so the settings and secrets already on the service are expected to stay; after the first run the smoke login passed, which shows that the database connection and `JWT_SECRET` worked, but the other variables were not read back);
   6. smoke check: `GET /api/health` must return `{"status":"ok"}`; when the variable `SMOKE_EMAIL` and the environment secret `SMOKE_PASSWORD` are both set it also logs in and reads `GET /api/categories` (seeded data in the database), which must be a non-empty array. If neither is set the login and read part is skipped and the run log says so; the smoke check then proves only health, not a persisted read; The environment `demo` now has the variable `SMOKE_EMAIL` (the seeded Participant `alice@exercise.test`) and the secret `SMOKE_PASSWORD` (names read back with `gh api` on 21 Nov 2026; the secret value cannot be read). Result of the first run on `main` (22 Nov 2026): the smoke log shows `health: ok` and `login and persisted read: ok`, so the password was correct and login and the read passed;
   7. writes commit, image, migrate image and URL to the run summary.
4. Tag the accepted release (for example `sprint1-v1.0.0`); a submitted tag is never moved.
5. Roll back by redeploying an earlier image tag (`gcloud run deploy s27d6b925 --region asia-southeast1 --image <earlier :SHA>`), then roll forward by merging the fix. Procedure and results in §7 (issue #50); the rollback and roll forward were run on 22 Nov 2026, results in §7.3.

Not verified: that the deployer service account holds every permission these steps need (its roles cannot be read, §4.1); that `gcloud run deploy` keeps every environment variable and secret set in §5.1 (not read back after the first run, the rollback or the roll forward; only the smoke login and the health check passed).

**Finding the commit that is running:** `GET /api/health` returns only `{"status":"ok"}` and does not report a commit. The intended answer is the image tag (the full commit SHA) of the active Cloud Run revision. Exact command (read-only):

```
gcloud run services describe s27d6b925 --region asia-southeast1 --format='value(spec.template.spec.containers[0].image)'
```

The tag after the last colon is the full commit SHA of the running image. For the 20 Nov 2026 deployment it is `6425e684d937bcb2613288b4f6580f2b95d17b4d`. Confirmed with the command above on 20 Nov 2026: the active image is `asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s27d6b925/s27d6b925:6425e684d937bcb2613288b4f6580f2b95d17b4d`.

## 7. Persistence, rollback and roll forward (issue #50)

**Status: 7.1, 7.2 and 7.3 were all run on 22 Nov 2026 (results below, each with its limits).** Run in Cloud Shell by the team member with the course account; screenshots are taken by a teammate in the browser. Only read-only `gcloud` commands are used, except the rollback and roll-forward deploys in 7.3.

### 7.1 Data survives an instance restart (C-05)

The service has minimum instances 0 (§5.1), so an idle instance is shut down and the next request starts a new container. The check does not change any configuration or revision.

1. Note the active revision and image tag (command in §6). Sign in on the public URL with a seeded Participant and add one entry with a distinctive value (write the value, the time and the date down). Screenshot "before": the entry visible, with the URL and the time.
2. Do not call the URL for about 20 minutes.
3. Read the startup lines of the service: `gcloud logging read 'resource.type="cloud_run_revision" AND resource.labels.service_name="s27d6b925" AND textPayload:"bunnyfit API listening"' --freshness=2h --limit=10 --format='value(timestamp,resource.labels.revision_name,textPayload)'`. A line with a timestamp **after** the "before" screenshot proves a new container started. If there is none, the restart is not shown and must not be claimed.
4. Sign in again in a new browser window and open the same day. Screenshot "after": the same entry. Re-run the command in §6: revision and tag must be unchanged.

| Item | Result |
| --- | --- |
| Record used | Plan item "Jump Rope" (Cardio time, target 13:13, priority 4, 22 Nov to 30 Nov) on the seeded Participant account. A plan item, not a Daily Log entry. The team member states it was saved before the "before" screenshot; the screenshot itself shows an unsaved Add-exercise form (Bench Press), not the saved Jump Rope. |
| Revision and image tag before | `s27d6b925-00002-xsz`, tag `6425e684d937bcb2613288b4f6580f2b95d17b4d` (`gcloud run services describe`, 22 Nov 2026) |
| New startup line after the "before" time | Yes: `bunnyfit API listening on port 8080 (production)` at 2026-11-21T19:01:21Z (02:01:21 in Bangkok, 22 Nov), revision `s27d6b925-00002-xsz`. The previous startup line was at 18:24:23Z (01:24 Bangkok). The "before" screenshot file was saved at 01:40:49 and the "after" file at 02:02:13 (Bangkok), so the 19:01:21Z start lies between them. The times of the screenshots are the save times of the image files, not times shown in the images. |
| Record visible after the restart | Yes: the "after" screenshot (My Plan, Sunday 22 November, "1 exercise planned") shows Jump Rope 13:13, priority 4, 22 Nov to 30 Nov. |
| Revision and image tag after | `gcloud run services describe` at 2026-11-21T19:17:23Z (`date -u` in Cloud Shell; 02:17 Bangkok, 22 Nov), after the 19:01:21Z start: revision `s27d6b925-00002-xsz`, tag `6425e684d937bcb2613288b4f6580f2b95d17b4d`, unchanged. |

Limits: the "before" screenshot does not show the saved record, so the "before" side rests on the team member's statement; the idle period before the restart was not timed; the screenshots are held by the team and not in this repository.

### 7.2 Data survives a redeploy

Done with the first run of `deploy.yml` from `main` (issue #49), which pushes a new image and creates a new revision. Before the run: note the entry from 7.1 and the revision. After the run: the revision and tag differ (§6 command) and the same entry is still returned. The smoke check in the workflow reads `GET /api/categories`; it does not prove this entry, so the entry is checked by hand.

| Item | Result |
| --- | --- |
| Revision / tag before and after the run | Before: `s27d6b925-00002-xsz`, tag `6425e684…` (§7.1). After: `s27d6b925-00003-kwf`, tag `ed240087fdde9c97d4ad6c6b77a8e406ffd81c0f` (`gcloud run services describe`, 2026-11-22T08:47:26Z). The registry holds both tags and both `migrate-` tags. No migration was added between the two commits (`git diff 6425e68 ed24008 -- prisma` is empty; only `0001_init` exists). |
| Entry from 7.1 visible after the redeploy | Yes, by the team member's screenshot of the Today page on the public URL (22 Nov 2026, 16:16 Bangkok, taskbar clock): plan item "Jump Rope", Cardio time, target 13:13, P4, listed. That is about 29 minutes after the revision was read; the screenshot does not show a revision. A second plan item "Sun Salutation" (Yoga, target 12:54, P3, 22 Nov – 6 Dec) was added after the redeploy (form screenshot, 15:48 Bangkok) and is also listed; it serves as the marker for §7.3. The screenshots are held locally, not in the repository. |

### 7.3 Rollback and roll forward by image tag

Needs two tags in the registry (the first manual deployment tag `6425e684d937bcb2613288b4f6580f2b95d17b4d` and the tag deployed by the pipeline). Before rolling back, check that no migration was added between the two commits: on 22 Nov 2026 the repository has one migration, `0001_init` (`git ls-tree -r --name-only <commit> prisma/migrations`). If the newer commit added one, rolling back the image does not roll back the schema, and the rollback is not safe to run unchecked.

1. List tags: `gcloud artifacts docker images list asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s27d6b925/s27d6b925 --include-tags --format='value(tags,version)'`.
2. Roll back: `gcloud run deploy s27d6b925 --region asia-southeast1 --image asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s27d6b925/s27d6b925:<earlier SHA>`. Check with the §6 command that the running tag is the earlier SHA, that `/api/health` is ok and that the entry from 7.1 is still visible.
3. Roll forward: the same command with the newer SHA (or re-run the workflow with `workflow_dispatch`). Check the tag and the entry again.

| Item | Result |
| --- | --- |
| Tags in the registry | `gcloud artifacts docker images list … --include-tags` (22 Nov 2026) shows `6425e684d937bcb2613288b4f6580f2b95d17b4d`, `migrate-6425e684…`, `ed240087fdde9c97d4ad6c6b77a8e406ffd81c0f` and `migrate-ed240087…`, plus untagged digests. |
| Running tag after rollback; health; entry | Rollback by hand in Cloud Shell with the §7.3 command, no migration involved: new revision `s27d6b925-00004-4zf`, serving 100% of traffic, image tag `6425e684d937bcb2613288b4f6580f2b95d17b4d`; `curl /api/health` returned `{"status":"ok"}` at 2026-11-22T09:20:21Z (`date -u`). Today page screenshot at 16:20 Bangkok (taskbar clock; 09:20Z): "Jump Rope" and "Sun Salutation" both listed. |
| Running tag after roll forward; health; entry | Same command with the newer tag: new revision `s27d6b925-00005-wz9` (a new revision, not a return to `-00003-kwf`), 100% of traffic, image tag `ed240087fdde9c97d4ad6c6b77a8e406ffd81c0f`; `/api/health` `{"status":"ok"}` at 2026-11-22T09:21:52Z. Today page screenshot at 16:22 Bangkok: both items still listed. |

Limits: the screenshots do not show a revision; the revisions come from the command output. The first lines of the roll-forward command were cut off in the pasted output, but the result shows the tag and revision above. The rollback was done by hand with `gcloud`, not through the workflow. Environment variables and secrets were not read after each deploy: health and a page with data are the only evidence that the service kept its configuration. Screenshots are held locally, not in the repository.

### 7.4 Marker check across a redeploy (AC-24b, issue #150)

Method: SYS-01 contract §3.2.1. `scripts/post-deploy-marker.mjs` writes one disabled reminder as a synthetic Participant before a deployment and checks after it that the same reminder is returned unchanged. It needs Node 22.12 or later and no `pnpm install`.

Settings (environment variables; never put the password in a file or in the repository): `MARKER_BASE_URL` (public URL, §5), `MARKER_EMAIL` (a synthetic Participant, preferably not `SMOKE_EMAIL`), `MARKER_PASSWORD`, optional `MARKER_FILE` (default `post-deploy-marker.json`, git-ignored). In a bash shell:

```bash
export MARKER_BASE_URL=https://s27d6b925-4d7hbszvwq-as.a.run.app MARKER_EMAIL=<participant e-mail>
read -rs MARKER_PASSWORD && export MARKER_PASSWORD
```

1. Note the latest ready revision and the image tag:

   ```bash
   gcloud run services describe s27d6b925 --region asia-southeast1 --format='value(status.latestReadyRevisionName,spec.template.spec.containers[0].image)'
   ```

2. **Before the deployment:** `node scripts/post-deploy-marker.mjs write`. Keep the record file: `read` needs it.
3. Deploy (release pull request merged to `main`, §6; or, for a dry run of the current release, deploy the running image again with the §7.3 command, which creates a new revision).
4. **After the deployment:** run the command of step 1 again (the revision name must differ, also when the tag is the same), then `node scripts/post-deploy-marker.mjs read`. It prints `PASS` and exits 0, or prints `FAIL` and exits 1.
5. Save the output of steps 1, 2 and 4 as evidence (run date, tag, commit). Then `node scripts/post-deploy-marker.mjs remove`.

Do not reset or reseed the deployed database between `write` and `read`. The script does not check that a deployment happened: the revision of steps 1 and 4 shows it. The revision names of the 10 Dec run below are those recorded in the comment of issue #145 on that run; this file does not say which command printed them. `remove` also succeeds when the marker is already gone, and says so.

| Dry run | Result |
| --- | --- |
| Local, server process restarted between `write` and `read` (4 Dec 2026, test database in Docker) | `write`, `PASS` on `read`, `remove`. This is a restart of a local process, not a redeploy |
| Deployed service, 10 Dec 2026 | See the next table |

Deployed service, release `final-v1.0.0` (`41f3a46`), 10 Dec 2026 (issue #145; times UTC; source: the #145 comments and the author's session record):

| Item | Result |
| --- | --- |
| Deploy run | `deploy.yml` run 48415323529. Attempt 1 failed at "Run database migration": Cloud SQL `s27d6b925-pg` was stopped (state STOPPED, started again from the portal); not a code or workflow defect. Attempt 2: all steps `success`, smoke `health: ok`, `login and persisted read: ok`. Attempt 3 (re-run): all steps `success` |
| `write` | 00:35:01Z, after attempt 2 and before attempt 3. Marker id `6b11ad62-e557-4846-b273-eb5a09fdf91f`, owner a synthetic seeded Participant (not the smoke account) |
| Revision before and after attempt 3 | `s27d6b925-00012-g77` then `s27d6b925-00013-7mv`; image tag `41f3a46edb0111683293ca7ce42ce0e9386a7828` both times |
| `read` | 01:12:32Z: `PASS`, returned unchanged |
| `remove` | 11 Dec 2026, 07:59:55Z: the record file was removed; the marker was already gone (HTTP 404). When it was deleted was not checked |

Limits: `write` was made after the first successful deploy of this release, so the check covers a redeploy of the same image (attempt 3), not the first deployment of `final-v1.0.0`. The database was not reset between `write` and `read`. One marker, one account. RTM 1.1.39 records AC-24b as PASS with this condition.

## Revision history

| Date | Change |
| --- | --- |
| 11 Dec 2026 | §7.4: the run of 10 Dec 2026 on `final-v1.0.0` (deploy run 48415323529, `write` 00:35:01Z, `read` 01:12:32Z PASS, revisions `00012-g77` to `00013-7mv`, `remove` on 11 Dec with the marker already gone), with its limits; "not run yet" removed (issue #145). |
| 8 Dec 2026 | §7.4: a command that prints the revision as well as the image (the §6 command prints only the image); note on `remove` when the marker is already gone (review of PR #161). The new command has not been run. |
| 4 Dec 2026 | New §7.4: the AC-24b marker check across a redeploy with `scripts/post-deploy-marker.mjs` (issue #150); one local dry run recorded, the deployed run is not done. |
| 22 Nov 2026 | Corrected statements that were no longer true after PR #62: §1 row "Deploy pipeline" (written, not run), §4.1 (environment `demo` now has `SMOKE_EMAIL` and `SMOKE_PASSWORD`; `deploy.yml` is in the repository). Requested in the review of PR #63. |
| 22 Nov 2026 | §6 status and "not verified" text rewritten to match the first `deploy.yml` run (run 45003687814); new §7 (restart, redeploy, rollback and roll forward, issue #50) with its results and limits; §1 row "Deploy pipeline" and §4.1 sign-in sentence updated because the workflow has now run (PR #98, review of fahsai-02). |
| 22 Nov 2026 | Header status of this file changed from "Draft" to the final wording for the Lab 5 submission (issue #51). |
