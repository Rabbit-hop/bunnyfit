import type { Clock } from '../domain/clock.js';
import { appError } from '../domain/errors.js';
import { monthlySummary } from '../domain/summaryService.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import type { EntryRepository } from '../repositories/entryRepository.js';
import type { PlanRepository } from '../repositories/planRepository.js';
import type { ProfileRepository } from '../repositories/profileRepository.js';
import { parseMonth } from './progress.js';
import type { RouteRegistrar } from './register.js';
import { findRoutePolicy, type RoutePolicy } from './registry.js';

/**
 * F-10 §4.1 `GET /api/summary?month=YYYY-MM` (Participant, self-scoped, read-only). Role and
 * `?userId=` ownership are enforced by the registry policy before validation (R1).
 */
export function registerSummaryRoutes(
  registrar: RouteRegistrar,
  policies: readonly RoutePolicy[],
  deps: { entries: EntryRepository; plans: PlanRepository; weights: Pick<ProfileRepository, 'listWeightHistory'>; clock: Clock },
): void {
  const policy = findRoutePolicy('GET', '/api/summary', policies);
  if (!policy) throw new Error('GET /api/summary has no route policy');

  registrar.register(
    policy,
    asyncHandler(async (req, res) => {
      if (!req.auth) throw appError('UNAUTHENTICATED', 'Authentication required.');
      const today = deps.clock.today();
      const month = parseMonth(req.query['month'], today);
      res.status(200).json(await monthlySummary(deps, req.auth.userId, month, today));
    }),
  );
}
