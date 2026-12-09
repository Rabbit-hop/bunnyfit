import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import { signToken, type Role } from '../../server/domain/token.js';
import { isoDaysToMask } from '../../server/domain/planValidation.js';
import type { Clock } from '../../server/domain/clock.js';
import type { RoutePolicy } from '../../server/routes/registry.js';
import { TEST_SECRET } from '../helpers/integrationApp.js';

/**
 * AC-21b benchmark table (SYS-01 §3.1): hand-written and keyed by registry route
 * (`METHOD path`). A registry cannot generate valid bodies or ids, so every route needs
 * its own entry; TEST-21b-3 fails while one is missing.
 *
 * The entries run in the order written: reads, writes, deletes, logout. Reads are called
 * as one Participant of the seeded dataset (or the Manager). Write and consuming routes
 * prepare their own rows, one per request (warm-up included), before the timed run.
 */

/** Prefix of every catalog row and the e-mail prefix of every user made here (cleanup). */
export const CATALOG_PREFIX = 'p21b-';
const SLOT_EMAIL_PREFIX = 'perf-slot-';
const ITEMS_PER_SLOT_USER = 8;

export interface BenchmarkContext {
  prisma: PrismaClient;
  clock: Clock;
  today: string;
  /** First day of the seeded history; prepared plan items are effective from it. */
  firstDay: string;
  passwordHash: string;
  /** A Participant of the seeded dataset. */
  readerId: string;
  managerId: string;
}

export interface Call {
  path: string;
  token: string;
  body?: unknown;
}

export interface BenchmarkRoute {
  /** The success status every timed request must return. */
  status: number;
  /** Creates what `count` requests need and returns the request for index 0 … count-1. */
  prepare: (context: BenchmarkContext, count: number) => Promise<(index: number) => Call>;
}

export type BenchmarkTable = Record<string, BenchmarkRoute>;

export const routeKey = (route: Pick<RoutePolicy, 'method' | 'path'>): string => `${route.method} ${route.path}`;

/** Not in the table: health is not protected (SYS-01 §3.1); login is measured on its own (TEST-21b-2). */
const MEASURED_ELSEWHERE: ReadonlySet<string> = new Set(['GET /api/health', 'POST /api/auth/login']);

/** Registry routes that no table entry measures. */
export function missingBenchmarkRoutes(policies: readonly RoutePolicy[], table: BenchmarkTable): string[] {
  return policies.map(routeKey).filter((key) => !MEASURED_ELSEWHERE.has(key) && !Object.hasOwn(table, key));
}

const day = (value: string): Date => new Date(`${value}T00:00:00.000Z`);
const range = (count: number): number[] => Array.from({ length: count }, (_, i) => i);
const at = <T>(list: readonly T[], index: number): T => {
  const value = list[index % list.length];
  if (value === undefined) throw new Error('benchmark fixture is empty');
  return value;
};

const token = async (context: BenchmarkContext, sub: string, role: Role): Promise<string> =>
  (await signToken({ sub, role }, { secret: TEST_SECRET, clock: context.clock, expiresInSeconds: 3600 })).token;
const readerToken = (c: BenchmarkContext) => token(c, c.readerId, 'PARTICIPANT');
const managerToken = (c: BenchmarkContext) => token(c, c.managerId, 'MANAGER');

/** One planned exercise of a benchmark user: the target of exactly one request. */
interface Slot {
  userId: string;
  token: string;
  userExerciseId: string;
  planItemId: string;
}

/** `count` planned CARDIO_TIME exercises, 8 per new Participant (as a dataset Participant has), no history. */
async function slots(c: BenchmarkContext, count: number): Promise<Slot[]> {
  const run = randomUUID().slice(0, 8);
  const users = await Promise.all(
    range(Math.ceil(count / ITEMS_PER_SLOT_USER)).map(async (n) => {
      const id = randomUUID();
      return { id, email: `${SLOT_EMAIL_PREFIX}${run}-${n}@exercise.test`, token: await token(c, id, 'PARTICIPANT') };
    }),
  );
  await c.prisma.user.createMany({
    data: users.map((u) => ({ id: u.id, email: u.email, passwordHash: c.passwordHash, role: 'PARTICIPANT' as const, displayName: 'perf-slot' })),
  });
  const made = range(count).map((i) => {
    const user = at(users, Math.floor(i / ITEMS_PER_SLOT_USER));
    return { userId: user.id, token: user.token, userExerciseId: randomUUID(), planItemId: randomUUID() };
  });
  await c.prisma.userExercise.createMany({
    data: made.map((s, i) => ({
      id: s.userExerciseId,
      userId: s.userId,
      isCustom: true,
      name: `Perf Walk ${i}`,
      targetBodyPart: 'Legs',
      unit: 'seconds',
      trackingMode: 'CARDIO_TIME' as const,
      metValue: 3.5,
      rangeMin: 1,
      rangeMax: 10800,
    })),
  });
  await c.prisma.planItem.createMany({
    data: made.map((s) => ({
      id: s.planItemId,
      userId: s.userId,
      userExerciseId: s.userExerciseId,
      priorityWeight: 1,
      effectiveFrom: day(c.firstDay),
      repeatDays: isoDaysToMask([1, 2, 3, 4, 5, 6, 7]),
      targetDurationSec: 600,
    })),
  });
  return made;
}

/** Today's entry on each slot, for the routes that edit or delete one. */
async function entrySlots(c: BenchmarkContext, count: number): Promise<Array<Slot & { entryId: string }>> {
  const made = (await slots(c, count)).map((s) => ({ ...s, entryId: randomUUID() }));
  await c.prisma.ledgerEntry.createMany({
    data: made.map((s) => ({ id: s.entryId, userId: s.userId, userExerciseId: s.userExerciseId, logDate: day(c.today), kind: 'MANUAL' as const, durationSec: 1 })),
  });
  return made;
}

/** One reminder per slot, for the routes that change or delete one. */
async function reminderSlots(c: BenchmarkContext, count: number): Promise<Array<Slot & { reminderId: string }>> {
  const made = (await slots(c, count)).map((s) => ({ ...s, reminderId: randomUUID() }));
  await c.prisma.reminderSetting.createMany({
    data: made.map((s) => ({ id: s.reminderId, userId: s.userId, timeOfDay: '07:00', label: 'perf' })),
  });
  return made;
}

async function categories(c: BenchmarkContext, tag: string, count: number): Promise<string[]> {
  const ids = range(count).map(() => randomUUID());
  await c.prisma.category.createMany({ data: ids.map((id, i) => ({ id, name: `${CATALOG_PREFIX}${tag}-${i}` })) });
  return ids;
}

const templateBody = (categoryId: string, name: string) => ({
  categoryId,
  name,
  targetBodyPart: 'Legs',
  trackingMode: 'BODYWEIGHT_REPS' as const,
  metValue: 3.5,
  rangeMin: 1,
  rangeMax: 100,
});

async function templates(c: BenchmarkContext, tag: string, count: number): Promise<{ categoryId: string; ids: string[] }> {
  const [categoryId = ''] = await categories(c, tag, 1);
  const ids = range(count).map(() => randomUUID());
  await c.prisma.exerciseTemplate.createMany({
    data: ids.map((id, i) => ({ id, ...templateBody(categoryId, `${CATALOG_PREFIX}${i}`), unit: 'reps', createdById: c.managerId })),
  });
  return { categoryId, ids };
}

/** A GET as the dataset Participant; `path` may look up a row of that Participant first. */
const read = (path: string | ((c: BenchmarkContext) => Promise<string>), as = readerToken): BenchmarkRoute => ({
  status: 200,
  prepare: async (c) => {
    const call = { path: typeof path === 'string' ? path : await path(c), token: await as(c) };
    return () => call;
  },
});

export const BENCHMARK_ROUTES: BenchmarkTable = {
  // Reads
  'GET /api/auth/me': read('/api/auth/me'),
  'GET /api/categories': read('/api/categories'),
  'GET /api/templates': read('/api/templates'),
  'GET /api/templates/:id': read(async (c) => `/api/templates/${(await c.prisma.exerciseTemplate.findFirstOrThrow({ orderBy: { name: 'asc' } })).id}`),
  'GET /api/plan-items': read('/api/plan-items'),
  'GET /api/plan-items/:id': read(async (c) => `/api/plan-items/${(await c.prisma.planItem.findFirstOrThrow({ where: { userId: c.readerId } })).id}`),
  'GET /api/user-exercises': read('/api/user-exercises'),
  'GET /api/plan': read('/api/plan'),
  'GET /api/entries': read('/api/entries'),
  'GET /api/entries/:id': read(async (c) => `/api/entries/${(await c.prisma.ledgerEntry.findFirstOrThrow({ where: { userId: c.readerId, logDate: day(c.today) } })).id}`),
  'GET /api/profile': read('/api/profile'),
  'GET /api/progress/daily': read('/api/progress/daily'),
  'GET /api/progress/monthly': read(async (c) => `/api/progress/monthly?month=${c.today.slice(0, 7)}`),
  'GET /api/history': read('/api/history'),
  'GET /api/streak': read('/api/streak'),
  'GET /api/summary': read(async (c) => `/api/summary?month=${c.today.slice(0, 7)}`),
  'GET /api/schedule': read('/api/schedule?view=month'),
  'GET /api/reminders': read('/api/reminders'),

  // Writes
  'POST /api/categories': {
    status: 201,
    prepare: async (c) => {
      const manager = await managerToken(c);
      return (i) => ({ path: '/api/categories', token: manager, body: { name: `${CATALOG_PREFIX}new-${i}` } });
    },
  },
  'PUT /api/categories/:id': {
    status: 200,
    prepare: async (c, count) => {
      const manager = await managerToken(c);
      const ids = await categories(c, 'put', count);
      return (i) => ({ path: `/api/categories/${at(ids, i)}`, token: manager, body: { name: `${CATALOG_PREFIX}renamed-${i}` } });
    },
  },
  'POST /api/templates': {
    status: 201,
    prepare: async (c) => {
      const manager = await managerToken(c);
      const [categoryId = ''] = await categories(c, 'tpl-post', 1);
      return (i) => ({ path: '/api/templates', token: manager, body: templateBody(categoryId, `${CATALOG_PREFIX}${i}`) });
    },
  },
  'PUT /api/templates/:id': {
    status: 200,
    prepare: async (c, count) => {
      const manager = await managerToken(c);
      const { categoryId, ids } = await templates(c, 'tpl-put', count);
      return (i) => ({ path: `/api/templates/${at(ids, i)}`, token: manager, body: templateBody(categoryId, `${CATALOG_PREFIX}renamed-${i}`) });
    },
  },
  'POST /api/plan-items': {
    status: 201,
    prepare: async (c, count) => {
      const made = await slots(c, count);
      const template = await c.prisma.exerciseTemplate.findFirstOrThrow({ where: { trackingMode: 'BODYWEIGHT_REPS' }, orderBy: { name: 'asc' } });
      const body = { source: 'TEMPLATE', templateId: template.id, priorityWeight: 3, targetSets: 3, targetRepsPerSet: 10 };
      return (i) => ({ path: '/api/plan-items', token: at(made, i).token, body });
    },
  },
  'PUT /api/plan-items/:id': {
    status: 200,
    prepare: async (c, count) => {
      const made = await slots(c, count);
      return (i) => ({ path: `/api/plan-items/${at(made, i).planItemId}`, token: at(made, i).token, body: { priorityWeight: 4 } });
    },
  },
  'POST /api/entries': {
    status: 201,
    prepare: async (c, count) => {
      const made = await slots(c, count);
      return (i) => ({ path: '/api/entries', token: at(made, i).token, body: { userExerciseId: at(made, i).userExerciseId, durationSec: 1 } });
    },
  },
  'POST /api/entries/quick-complete': {
    status: 201,
    prepare: async (c, count) => {
      const made = await slots(c, count);
      return (i) => ({ path: '/api/entries/quick-complete', token: at(made, i).token, body: { userExerciseId: at(made, i).userExerciseId } });
    },
  },
  'PUT /api/entries/:id': {
    status: 200,
    prepare: async (c, count) => {
      const made = await entrySlots(c, count);
      return (i) => ({ path: `/api/entries/${at(made, i).entryId}`, token: at(made, i).token, body: { durationSec: 2 } });
    },
  },
  'PUT /api/profile': {
    status: 200,
    prepare: async (c, count) => {
      const made = await slots(c, count);
      return (i) => ({ path: '/api/profile', token: at(made, i).token, body: { weightKg: 70 } });
    },
  },
  'POST /api/reminders': {
    status: 201,
    prepare: async (c, count) => {
      const made = await slots(c, count);
      return (i) => ({ path: '/api/reminders', token: at(made, i).token, body: { timeOfDay: '07:00', label: 'perf' } });
    },
  },
  'PUT /api/reminders/:id': {
    status: 200,
    prepare: async (c, count) => {
      const made = await reminderSlots(c, count);
      return (i) => ({ path: `/api/reminders/${at(made, i).reminderId}`, token: at(made, i).token, body: { enabled: false } });
    },
  },

  // Deletes: one prepared row per request
  'DELETE /api/categories/:id': {
    status: 204,
    prepare: async (c, count) => {
      const manager = await managerToken(c);
      const ids = await categories(c, 'del', count);
      return (i) => ({ path: `/api/categories/${at(ids, i)}`, token: manager });
    },
  },
  'DELETE /api/templates/:id': {
    status: 204,
    prepare: async (c, count) => {
      const manager = await managerToken(c);
      const { ids } = await templates(c, 'tpl-del', count);
      return (i) => ({ path: `/api/templates/${at(ids, i)}`, token: manager });
    },
  },
  'DELETE /api/entries/:id': {
    status: 204,
    prepare: async (c, count) => {
      const made = await entrySlots(c, count);
      return (i) => ({ path: `/api/entries/${at(made, i).entryId}`, token: at(made, i).token });
    },
  },
  'DELETE /api/reminders/:id': {
    status: 204,
    prepare: async (c, count) => {
      const made = await reminderSlots(c, count);
      return (i) => ({ path: `/api/reminders/${at(made, i).reminderId}`, token: at(made, i).token });
    },
  },

  // Logout consumes its token: one per request
  'POST /api/auth/logout': {
    status: 204,
    prepare: async (c, count) => {
      const tokens = await Promise.all(range(count).map(() => readerToken(c)));
      return (i) => ({ path: '/api/auth/logout', token: at(tokens, i) });
    },
  },
};
