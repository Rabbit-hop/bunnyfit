import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Express } from 'express';
import { env } from './config/env.js';
import type { AuthService } from './domain/authService.js';
import type { Clock } from './domain/clock.js';
import { createAuthenticate, type AuthenticateDeps } from './middleware/auth.js';
import type { OwnerLookup } from './middleware/authorize.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import type { LibraryRepository } from './repositories/libraryRepository.js';
import type { PlanRepository } from './repositories/planRepository.js';
import { registerAuthRoutes } from './routes/auth.js';
import { healthHandler } from './routes/health.js';
import { registerLibraryRoutes } from './routes/library.js';
import { registerEntryRoutes } from './routes/entries.js';
import type { EntryRepository } from './repositories/entryRepository.js';
import { registerPlanRoutes } from './routes/plan.js';
import { registerProfileRoutes } from './routes/profile.js';
import type { ProfileRepository } from './repositories/profileRepository.js';
import { registerHistoryRoutes } from './routes/history.js';
import { registerProgressRoutes } from './routes/progress.js';
import { registerProbeRoutes } from './routes/probe.js';
import { registerReminderRoutes } from './routes/reminders.js';
import { registerScheduleRoutes } from './routes/schedule.js';
import { registerSummaryRoutes } from './routes/summary.js';
import type { ReminderRepository } from './repositories/reminderRepository.js';
import { createRouteRegistrar } from './routes/register.js';
import { activePolicies, findRoutePolicy } from './routes/registry.js';

export interface AppOptions {
  /** Defaults to NODE_ENV; probe routes are mounted only when it is `test`. */
  nodeEnv?: string;
  /** Authentication dependencies; without them only public routes are mounted. */
  auth?: AuthenticateDeps;
  /** Login/me/logout use cases; the routes are mounted only when provided. */
  authService?: AuthService;
  /** Exercise library storage (F-02); its routes are mounted only when provided. */
  library?: LibraryRepository;
  /** Plan storage (F-03); the plan routes are mounted only when provided together with `library` and `clock`. */
  plans?: PlanRepository;
  /** Entry storage (F-04); entry routes are mounted only when provided with `plans` and `clock`. */
  entries?: EntryRepository;
  /** Profile and body weight storage (F-04, Sprint 2); its routes are mounted only when provided with `clock`. Required whenever `entries`, `plans` and `clock` are given (F-11 daily progress reads WeightLog). */
  profiles?: ProfileRepository;
  /** Reminder settings storage (F-09, Sprint 3); its routes are mounted only when provided. */
  reminders?: ReminderRepository;
  /** Source of business "today" for the plan routes. */
  clock?: Clock;
  /** Owner lookup for the `/__test/owned/:id` probes (test env only). */
  probeOwnerLookup?: OwnerLookup;
}

/** Built SPA output (`pnpm run build:web`). Resolved from this module, not the cwd. */
const webDist = fileURLToPath(new URL('../dist/web', import.meta.url));
const serveWeb = express.static(webDist);

/**
 * Client-route fallback: any non-`/api` GET. It serves the SPA shell, not an API
 * endpoint, so it is the one route the registry-completeness check (TEST-22c-2)
 * tolerates without a policy.
 */
export const SPA_FALLBACK_ROUTE = /^(?!\/api(?:\/|$)).*/i;

function isApiPath(path: string): boolean {
  const lower = path.toLowerCase();
  return lower === '/api' || lower.startsWith('/api/');
}

/**
 * Application factory — builds the Express app without listening on a port,
 * so Supertest can drive it directly in tests.
 *
 * The API also serves the built React SPA (SDS §2.1: one origin, no CORS).
 * When `dist/web` has not been built yet (dev/tests), requests fall through to
 * the JSON 404 envelope instead of failing.
 */
export function createApp(options: AppOptions = {}): Express {
  const nodeEnv = options.nodeEnv ?? env.nodeEnv;
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  // Every route is mounted through the registrar, so it must have a policy (R11).
  const policies = activePolicies(nodeEnv);
  const registrar = createRouteRegistrar(
    app,
    policies,
    options.auth ? createAuthenticate(options.auth) : undefined,
  );

  const health = findRoutePolicy('GET', '/api/health', policies);
  if (!health) throw new Error('GET /api/health has no route policy');
  registrar.register(health, healthHandler);

  if (options.authService) registerAuthRoutes(registrar, policies, options.authService);
  if (options.library) registerLibraryRoutes(registrar, policies, options.library);
  if (options.plans && options.library && options.clock) {
    registerPlanRoutes(registrar, policies, { plans: options.plans, library: options.library, clock: options.clock });
    registerScheduleRoutes(registrar, policies, { plans: options.plans, clock: options.clock });
  }

  if (options.entries && options.plans && options.clock) {
    // GET /api/progress/daily carries the F-11 calorie fields, which read WeightLog, so
    // entry storage without profile storage is a wiring error: fail at startup instead
    // of silently leaving the route unmounted (404).
    if (!options.profiles) {
      throw new Error('createApp: `profiles` is required when `entries`, `plans` and `clock` are given (GET /api/progress/daily, F-11)');
    }
    registerEntryRoutes(registrar, policies, { entries: options.entries, plans: options.plans, clock: options.clock });
    registerProgressRoutes(registrar, policies, {
      entries: options.entries,
      plans: options.plans,
      weights: options.profiles,
      clock: options.clock,
    });
    registerHistoryRoutes(registrar, policies, { entries: options.entries, plans: options.plans, clock: options.clock });
    registerSummaryRoutes(registrar, policies, {
      entries: options.entries,
      plans: options.plans,
      weights: options.profiles,
      clock: options.clock,
    });
  }

  if (options.profiles && options.clock) {
    registerProfileRoutes(registrar, policies, { profiles: options.profiles, clock: options.clock });
  }

  if (options.reminders) {
    registerReminderRoutes(registrar, policies, { reminders: options.reminders });
  }

  if (nodeEnv === 'test' && options.auth && options.probeOwnerLookup) {
    registerProbeRoutes(registrar, options.probeOwnerLookup);
  }

  // Static assets and the SPA entry point, but never shadow `/api/*`.
  app.use((req, res, next) => {
    if (isApiPath(req.path)) {
      next();
      return;
    }
    serveWeb(req, res, next);
  });

  // Client-side routes (`/today`, `/manager/library`, …) resolve to index.html
  // so React Router can render them. A path with a file extension is an asset
  // request, not a client route: it keeps the JSON 404 instead of receiving
  // HTML with 200 (a stale cached index.html must not mask a missing bundle).
  // Non-GET requests and `/api/*` (case-insensitively) keep the 404 envelope
  // from `notFoundHandler`.
  app.get(SPA_FALLBACK_ROUTE, (req, res, next) => {
    if (extname(req.path) !== '') {
      next();
      return;
    }
    res.sendFile('index.html', { root: webDist }, (err) => {
      if (!err) {
        return;
      }
      // No build present → let the 404 handler answer as usual.
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        next();
        return;
      }
      next(err);
    });
  });

  // Order matters: unknown route → 404 envelope, then the global error handler.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
