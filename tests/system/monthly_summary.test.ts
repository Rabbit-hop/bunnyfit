import type { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { env } from '../../server/config/env.js';
import { createHistoricalEntry } from '../helpers/historicalEntry.js';
import { createHistoricalPlanItem } from '../helpers/historicalPlan.js';
import { buildIntegrationApp, databaseUrl, MutableClock, newPrisma } from '../helpers/integrationApp.js';

// F-10 STS §8 (docs/sprints/sprint-3/F-10-monthly-summary.md): AC-26a-c against a real PostgreSQL test
// database. Clock fixed at Mon 9 Nov 2026 10:00 Asia/Bangkok. Carol and the other Participants are created
// by the suite; the only seeded user that gets rows is Bob, and they are removed again.
if (!databaseUrl && process.env.CI === 'true') {
  throw new Error('DATABASE_URL_TEST is required in CI (AC-26).');
}
const describeWithDatabase = databaseUrl ? describe : describe.skip;

const NOW = new Date('2026-11-09T03:00:00.000Z');
const PASSWORD = 'summary-suite-password';
const EMAIL_PREFIX = 'summary-';
const WEEKDAYS = [1, 2, 3, 4, 5];

interface Summary {
  month: string;
  from: string | null;
  to: string;
  targetedDays: number;
  restDaysExcluded: number;
  daysAtOrAbove70: number;
  averagePercent: number | null;
  currentStreak: number;
  totalKcal: number | null;
  kcalDaysSkipped: number;
  exercises: Array<{ userExerciseId: string; name: string; trackingMode: string; unit: string; total: number; kcal: number | null }>;
}

describeWithDatabase('F-10 monthly summary (real PostgreSQL)', () => {
  let prisma: PrismaClient;
  let app: ReturnType<typeof buildIntegrationApp>;
  let bobId: string;

  const login = async (email: string, password: string): Promise<string> =>
    (await request(app).post('/api/auth/login').send({ email, password })).body.token as string;
  const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

  const removeRows = async (userIds: string[]) => {
    const where = { userId: { in: userIds } };
    await prisma.ledgerEntry.deleteMany({ where });
    await prisma.planItem.deleteMany({ where });
    await prisma.userExercise.deleteMany({ where });
  };
  const cleanup = async () => {
    const mine = await prisma.user.findMany({ where: { email: { startsWith: EMAIL_PREFIX } }, select: { id: true } });
    const ids = mine.map((u) => u.id);
    // Bob is seeded without plan, entries or weight; only the rows this suite gives him exist.
    await removeRows([...ids, bobId]);
    await prisma.weightLog.deleteMany({ where: { userId: { in: ids } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
  };

  const participant = async (label: string) => {
    const email = `${EMAIL_PREFIX}${label}@exercise.test`;
    const user = await prisma.user.create({
      data: { email, passwordHash: bcrypt.hashSync(PASSWORD, 4), role: 'PARTICIPANT', displayName: label },
    });
    return { id: user.id, token: await login(email, PASSWORD) };
  };
  type Participant = Awaited<ReturnType<typeof participant>>;

  const weight = (userId: string, weightKg: number, effectiveDate: string) =>
    prisma.weightLog.create({ data: { userId, weightKg, effectiveDate: new Date(`${effectiveDate}T00:00:00.000Z`) } });

  /** A UserExercise snapshot of a seeded template, without any plan item. */
  const exercise = async (userId: string, name: string): Promise<string> => {
    const t = await prisma.exerciseTemplate.findFirstOrThrow({ where: { name } });
    const row = await prisma.userExercise.create({
      data: {
        userId, sourceTemplateId: t.id, name: t.name, targetBodyPart: t.targetBodyPart, unit: t.unit,
        trackingMode: t.trackingMode, cardioCategory: t.cardioCategory, metValue: t.metValue,
        rangeMin: t.rangeMin, rangeMax: t.rangeMax,
      },
    });
    return row.id;
  };
  const squatPlan = (userId: string, effectiveFrom = '2026-11-02', repeatDays = WEEKDAYS) =>
    createHistoricalPlanItem(prisma, { userId, effectiveFrom, repeatDays, priorityWeight: 3 });
  const plankPlan = (userId: string, effectiveFrom = '2026-11-02', targetDurationSec = 120) =>
    createHistoricalPlanItem(prisma, {
      userId, effectiveFrom, repeatDays: WEEKDAYS, priorityWeight: 2, templateName: 'Plank', target: { targetDurationSec },
    });
  const squat = (userId: string, userExerciseId: string, logDate: string, sets: number) =>
    createHistoricalEntry(prisma, { userId, userExerciseId, logDate, sets, totalReps: sets * 10 });
  const timed = (userId: string, userExerciseId: string, logDate: string, durationSec: number) =>
    createHistoricalEntry(prisma, { userId, userExerciseId, logDate, durationSec });

  /** The seed month of §5. */
  const seedMonth = async () => {
    const carol = await participant('carol');
    await weight(carol.id, 70, '2026-11-01');
    const s = (await squatPlan(carol.id)).userExerciseId;
    const p = (await plankPlan(carol.id)).userExerciseId;
    for (const [date, sets] of [['2026-11-02', 4], ['2026-11-03', 2], ['2026-11-05', 4], ['2026-11-06', 4]] as const) {
      await squat(carol.id, s, date, sets);
    }
    for (const [date, seconds] of [['2026-11-02', 120], ['2026-11-03', 60], ['2026-11-05', 60], ['2026-11-06', 30], ['2026-11-07', 600]] as const) {
      await timed(carol.id, p, date, seconds);
    }
    return { ...carol, squatId: s, plankId: p };
  };

  const get = (who: { token: string }, path: string) => request(app).get(path).set(bearer(who.token));
  const summary = async (who: { token: string }, month = '2026-11'): Promise<Summary> => {
    const res = await get(who, `/api/summary?month=${month}`);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    return res.body as Summary;
  };
  const streakOf = async (who: { token: string }) => (await get(who, '/api/streak')).body.streak as number;
  const monthlyAverage = async (who: { token: string }, month: string) => {
    const res = await get(who, `/api/progress/monthly?month=${month}`);
    expect(res.status).toBe(200);
    return res.body.averagePercent as number | null;
  };
  const rows = (s: Summary) => s.exercises.map(({ name, unit, total, kcal }) => ({ name, unit, total, kcal }));
  const percentFields = (s: Summary) => ({
    from: s.from, to: s.to, targetedDays: s.targetedDays, restDaysExcluded: s.restDaysExcluded,
    daysAtOrAbove70: s.daysAtOrAbove70, averagePercent: s.averagePercent, currentStreak: s.currentStreak,
  });

  beforeAll(async () => {
    prisma = newPrisma();
    app = buildIntegrationApp(prisma, new MutableClock(NOW));
    bobId = (await prisma.user.findUniqueOrThrow({ where: { email: 'bob@exercise.test' } })).id;
  });
  beforeEach(async () => cleanup());
  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  describe('AC-26a the summary of a month with known values', () => {
    it('TEST-26a-1: seed month: window, targeted and Rest Days, days at 70% or more, average', async () => {
      const body = await summary(await seedMonth());
      expect(body).toMatchObject({
        month: '2026-11', from: '2026-11-02', to: '2026-11-09',
        targetedDays: 6, restDaysExcluded: 2, daysAtOrAbove70: 3, averagePercent: 50,
      });
    });

    it('TEST-26a-2: seed month: current streak, total kcal and per-exercise totals', async () => {
      const carol = await seedMonth();
      const body = await summary(carol);
      expect(body.currentStreak).toBe(2);
      expect(await streakOf(carol)).toBe(2);
      expect(body.totalKcal).toBe(150);
      expect(body.kcalDaysSkipped).toBe(0);
      expect(body.exercises).toEqual([
        { userExerciseId: carol.squatId, name: 'Barbell Squat', trackingMode: 'WEIGHT', unit: 'reps', total: 140, kcal: 85.8 },
        { userExerciseId: carol.plankId, name: 'Plank', trackingMode: 'BODYWEIGHT_TIME', unit: 'seconds', total: 870, kcal: 64.3 },
      ]);
    });

    it('TEST-26a-3: a day of exactly 70% counts and a day of 69.99% does not', async () => {
      expect((await summary(await seedMonth())).daysAtOrAbove70).toBe(3);
      const erin = await participant('erin');
      const p = (await plankPlan(erin.id, '2026-11-02', 10_000)).userExerciseId;
      await timed(erin.id, p, '2026-11-02', 7000);
      await timed(erin.id, p, '2026-11-03', 6999);
      expect((await summary(erin)).daysAtOrAbove70).toBe(1);
    });

    it('TEST-26a-4: no plan and no entries; and a month before the first effectiveFrom', async () => {
      const empty = {
        targetedDays: 0, restDaysExcluded: 0, daysAtOrAbove70: 0, averagePercent: null,
        exercises: [], totalKcal: 0, kcalDaysSkipped: 0,
      };
      expect(await summary(await participant('noplan'))).toMatchObject({ ...empty, from: null, currentStreak: 0 });
      const carol = await seedMonth();
      const october = await summary(carol, '2026-10');
      expect(october).toMatchObject({ ...empty, from: '2026-11-02', to: '2026-10-31' });
      expect(october.currentStreak).toBe(await streakOf(carol));
    });

    it('TEST-26a-5: an unplanned exercise on a targeted day counts in kcal and totals, not in the average', async () => {
      const carol = await seedMonth();
      const pushUp = await exercise(carol.id, 'Push-up');
      await squat(carol.id, pushUp, '2026-11-02', 2);
      const body = await summary(carol);
      expect(body.averagePercent).toBe(50);
      expect(body.totalKcal).toBe(163.3);
      expect(rows(body)).toEqual([
        { name: 'Barbell Squat', unit: 'reps', total: 140, kcal: 85.8 },
        { name: 'Plank', unit: 'seconds', total: 870, kcal: 64.3 },
        { name: 'Push-up', unit: 'reps', total: 20, kcal: 13.3 },
      ]);
    });

    it('TEST-26a-6: kcal is rounded once for the month, not per day', async () => {
      const user = await participant('rounding');
      await weight(user.id, 70, '2026-11-02');
      await weight(user.id, 60, '2026-11-03');
      const s = await exercise(user.id, 'Barbell Squat');
      await squat(user.id, s, '2026-11-02', 3); // 18.375
      await squat(user.id, s, '2026-11-03', 1); // 5.25
      expect((await summary(user)).totalKcal).toBe(23.6);
    });

    it('TEST-26a-7: days before the first weight are skipped; the other fields do not change', async () => {
      const dana = await participant('dana');
      const s = (await squatPlan(dana.id, '2026-11-02', [4, 5])).userExerciseId;
      await squat(dana.id, s, '2026-11-03', 2); // Tuesday: a Rest Day for this plan
      await squat(dana.id, s, '2026-11-05', 3);
      await squat(dana.id, s, '2026-11-06', 1);
      await weight(dana.id, 70, '2026-11-05');
      const late = await summary(dana);
      expect(late.kcalDaysSkipped).toBe(1);
      expect(late.totalKcal).toBe(24.5);
      expect(rows(late)).toEqual([{ name: 'Barbell Squat', unit: 'reps', total: 60, kcal: 24.5 }]);
      await weight(dana.id, 70, '2026-11-01');
      const early = await summary(dana);
      expect(early.kcalDaysSkipped).toBe(0);
      expect(percentFields(late)).toEqual(percentFields(early));
    });

    it('TEST-26a-8: no weight at all: kcal is null, totals stay', async () => {
      const bob = { token: await login('bob@exercise.test', env.seedParticipantPassword) };
      const s = await exercise(bobId, 'Barbell Squat');
      for (const date of ['2026-11-02', '2026-11-03', '2026-11-04']) await squat(bobId, s, date, 1);
      const body = await summary(bob);
      expect(body.totalKcal).toBeNull();
      expect(body.kcalDaysSkipped).toBe(3);
      expect(rows(body)).toEqual([{ name: 'Barbell Squat', unit: 'reps', total: 30, kcal: null }]);
    });

    it('TEST-26a-9: each day uses the latest weight on or before it', async () => {
      const dana = await participant('dana');
      await weight(dana.id, 70, '2026-11-05');
      await weight(dana.id, 80, '2026-11-07');
      const s = await exercise(dana.id, 'Barbell Squat');
      await squat(dana.id, s, '2026-11-04', 2); // skipped
      await squat(dana.id, s, '2026-11-05', 3); // 3.5 x 70 x 4.5 / 60 = 18.375
      await squat(dana.id, s, '2026-11-07', 2); // 3.5 x 80 x 3 / 60 = 14
      const body = await summary(dana);
      expect(body.kcalDaysSkipped).toBe(1);
      expect(body.totalKcal).toBe(32.4);
    });

    it('TEST-26a-10: the streak of a past month is the streak as of today', async () => {
      const carol = await seedMonth();
      expect((await summary(carol, '2026-10')).currentStreak).toBe(await streakOf(carol));
      expect(await streakOf(carol)).toBe(2);
    });

    it('TEST-26a-11: an entry before the first effectiveFrom counts in the activity fields only', async () => {
      const carol = await seedMonth();
      const before = await summary(carol);
      await timed(carol.id, carol.plankId, '2026-11-01', 300);
      const after = await summary(carol);
      expect(percentFields(after)).toEqual(percentFields(before));
      expect(after.from).toBe('2026-11-02');
      expect(rows(after)[1]).toEqual({ name: 'Plank', unit: 'seconds', total: 1170, kcal: 86.5 });
      expect(after.totalKcal).toBe(172.2);
    });

    it('TEST-26a-12: an exercise with an entry but no plan item', async () => {
      const user = await participant('free');
      await weight(user.id, 70, '2026-11-01');
      await squat(user.id, await exercise(user.id, 'Barbell Squat'), '2026-11-03', 3);
      const body = await summary(user);
      expect(body).toMatchObject({ from: null, targetedDays: 0, restDaysExcluded: 0, daysAtOrAbove70: 0, averagePercent: null });
      expect(rows(body)).toEqual([{ name: 'Barbell Squat', unit: 'reps', total: 30, kcal: 18.4 }]);
      expect(body.totalKcal).toBe(18.4);
    });
  });

  describe('AC-26b the average equals GET /api/progress/monthly', () => {
    const both = async (who: Participant, month: string) => [(await summary(who, month)).averagePercent, await monthlyAverage(who, month)];

    it('TEST-26b-1: seed month', async () => {
      expect(await both(await seedMonth(), '2026-11')).toEqual([50, 50]);
    });

    it('TEST-26b-2: a past month', async () => {
      const user = await participant('october');
      const s = (await squatPlan(user.id, '2026-10-01')).userExerciseId;
      await squat(user.id, s, '2026-10-01', 4);
      await squat(user.id, s, '2026-10-02', 1);
      const [fromSummary, fromProgress] = await both(user, '2026-10');
      expect(fromSummary).toBeGreaterThan(0);
      expect(fromSummary).toBe(fromProgress);
    });

    it('TEST-26b-3: a free-form Rest Day entry changes neither', async () => {
      const carol = await seedMonth();
      await timed(carol.id, carol.plankId, '2026-11-08', 600);
      expect(await both(carol, '2026-11')).toEqual([50, 50]);
    });
  });

  describe('AC-26c access and validation', () => {
    it('TEST-26c-1: another user id is 403 with no data of that user', async () => {
      const carol = await seedMonth();
      const bob = { token: await login('bob@exercise.test', env.seedParticipantPassword) };
      const res = await get(carol, `/api/summary?userId=${bobId}&month=2026-11`);
      expect(res.status).toBe(403);
      expect(res.body).toMatchObject({ code: 'FORBIDDEN' });
      expect(Object.keys(res.body).sort()).toEqual(['code', 'fields', 'message']);
      expect((await get(bob, '/api/summary?month=2026-11')).status).toBe(200);
      expect((await get(carol, `/api/summary?userId=${carol.id}&month=2026-11`)).status).toBe(200);
    });

    it('TEST-26c-2: a Manager is 403 with no Participant data; no token is 401', async () => {
      const manager = { token: await login('manager@exercise.test', env.seedManagerPassword) };
      const res = await get(manager, '/api/summary?month=2026-11');
      expect(res.status).toBe(403);
      expect(Object.keys(res.body).sort()).toEqual(['code', 'fields', 'message']);
      expect((await request(app).get('/api/summary?month=2026-11')).status).toBe(401);
    });

    it('TEST-26c-3: a bad or future month is 400 naming month, and writes nothing', async () => {
      const carol = await seedMonth();
      const count = () => Promise.all([prisma.ledgerEntry.count(), prisma.planItem.count(), prisma.weightLog.count()]);
      const before = await count();
      for (const month of ['2026-13', '2026-11-05', 'abc', '2026-12']) {
        const res = await get(carol, `/api/summary?month=${month}`);
        expect(res.status, month).toBe(400);
        expect(res.body.code, month).toBe('VALIDATION_ERROR');
        expect(JSON.stringify(res.body.fields), month).toContain('month');
      }
      expect((await get(carol, '/api/summary')).body.month).toBe('2026-11');
      expect(await count()).toEqual(before);
    });
  });
});
