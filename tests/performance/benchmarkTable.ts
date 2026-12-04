import type { RoutePolicy } from '../../server/routes/registry.js';

/**
 * AC-21b benchmark table (SYS-01 §3.1): hand-written and keyed by registry route
 * (`METHOD path`). A registry cannot generate valid bodies or ids, so every route needs
 * its own entry; TEST-21b-3 fails while one is missing.
 */
export type BenchmarkTable = Record<string, unknown>;

export const routeKey = (route: Pick<RoutePolicy, 'method' | 'path'>): string => `${route.method} ${route.path}`;

/** Not in the table: health is not protected (SYS-01 §3.1); login is measured on its own (TEST-21b-2). */
const MEASURED_ELSEWHERE: ReadonlySet<string> = new Set(['GET /api/health', 'POST /api/auth/login']);

/** Registry routes that no table entry measures. */
export function missingBenchmarkRoutes(policies: readonly RoutePolicy[], table: BenchmarkTable): string[] {
  return policies.map(routeKey).filter((key) => !MEASURED_ELSEWHERE.has(key) && !Object.hasOwn(table, key));
}

export const BENCHMARK_ROUTES: BenchmarkTable = {};
