import type { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPrismaEntryRepository, toEntryRecord, type EntryRepository } from '../../server/repositories/entryRepository.js';
import { databaseUrl, newPrisma } from '../helpers/integrationApp.js';

// Defect #159 (NFR-01): the two range reads behind GET /api/history and GET /api/streak, against a
// real PostgreSQL test database.
if (!databaseUrl && process.env.CI === 'true') {
  throw new Error('DATABASE_URL_TEST is required in CI (#159).');
}
const describeWithDatabase = databaseUrl ? describe : describe.skip;

const EMAILS = ['range-reads-1@exercise.test', 'range-reads-2@exercise.test'];
const day = (value: string): Date => new Date(`${value}T00:00:00.000Z`);

describeWithDatabase('entry range reads (#159, real PostgreSQL)', () => {
  let prisma: PrismaClient;
  let entries: EntryRepository;
  let userId = '';
  let squat = '';
  let run = '';

  const cleanup = async () => {
    const where = { user: { email: { in: EMAILS } } };
    await prisma.ledgerEntry.deleteMany({ where });
    await prisma.userExercise.deleteMany({ where });
    await prisma.user.deleteMany({ where: { email: { in: EMAILS } } });
  };

  const exercise = async (owner: string, name: string, trackingMode: 'WEIGHT' | 'CARDIO_DISTANCE') =>
    (
      await prisma.userExercise.create({
        data: {
          userId: owner,
          isCustom: true,
          name,
          targetBodyPart: 'Legs',
          unit: trackingMode === 'WEIGHT' ? 'reps' : 'km',
          trackingMode,
          ...(trackingMode === 'CARDIO_DISTANCE' ? { cardioCategory: 'RUNNING' as const } : {}),
          metValue: 3.5,
          rangeMin: 0.01,
          rangeMax: 100,
        },
      })
    ).id;

  const add = (owner: string, userExerciseId: string, logDate: string, at: string, values: { sets?: number; totalReps?: number; distanceKm?: number; kind?: 'QUICK_COMPLETE' }) =>
    prisma.ledgerEntry.create({
      data: { userId: owner, userExerciseId, logDate: day(logDate), createdAt: new Date(at), kind: 'MANUAL', ...values },
    });

  beforeAll(async () => {
    prisma = newPrisma();
    entries = createPrismaEntryRepository(prisma);
    await cleanup();
    const [owner, other] = await Promise.all(
      EMAILS.map((email) => prisma.user.create({ data: { email, passwordHash: 'unused', role: 'PARTICIPANT', displayName: 'range reads' } })),
    );
    userId = owner!.id;
    squat = await exercise(userId, 'Range Squat', 'WEIGHT');
    run = await exercise(userId, 'Range Run', 'CARDIO_DISTANCE');
    // Inserted out of order on purpose; the days outside 2026-11-02 … 2026-11-04 must not be read.
    await add(userId, squat, '2026-11-04', '2026-11-04T05:00:00.123Z', { sets: 1, totalReps: 12, kind: 'QUICK_COMPLETE' });
    await add(userId, squat, '2026-11-02', '2026-11-02T09:00:00.000Z', { sets: 2, totalReps: 20 });
    await add(userId, squat, '2026-11-02', '2026-11-02T02:00:00.000Z', { sets: 1, totalReps: 10 });
    await add(userId, run, '2026-11-02', '2026-11-02T03:00:00.000Z', { distanceKm: 0.1 });
    await add(userId, run, '2026-11-02', '2026-11-02T04:00:00.000Z', { distanceKm: 0.2 });
    await add(userId, squat, '2026-11-01', '2026-11-01T05:00:00.000Z', { sets: 1, totalReps: 99 });
    await add(userId, squat, '2026-11-05', '2026-11-05T05:00:00.000Z', { sets: 1, totalReps: 99 });
    const foreign = await exercise(other!.id, 'Range Squat', 'WEIGHT');
    await add(other!.id, foreign, '2026-11-02', '2026-11-02T05:00:00.000Z', { sets: 1, totalReps: 77 });
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it('TEST-159-1: listEntriesBetween returns the full records of the own range, by date then creation time', async () => {
    const expected = (
      await prisma.ledgerEntry.findMany({
        where: { userId, logDate: { gte: day('2026-11-02'), lte: day('2026-11-04') } },
        orderBy: [{ logDate: 'asc' }, { createdAt: 'asc' }],
      })
    ).map(toEntryRecord);
    const actual = await entries.listEntriesBetween(userId, '2026-11-02', '2026-11-04');
    expect(actual).toStrictEqual(expected);
    expect(actual.map((e) => [e.logDate, e.totalReps, e.distanceKm, e.kind])).toStrictEqual([
      ['2026-11-02', 10, null, 'MANUAL'],
      ['2026-11-02', null, 0.1, 'MANUAL'],
      ['2026-11-02', null, 0.2, 'MANUAL'],
      ['2026-11-02', 20, null, 'MANUAL'],
      ['2026-11-04', 12, null, 'QUICK_COMPLETE'],
    ]);
    expect(actual[4]!.createdAt).toBe('2026-11-04T05:00:00.123Z');
  });

  it('TEST-159-2: listCumulativeEntriesBetween returns one summed row per exercise and date', async () => {
    const rows = await entries.listCumulativeEntriesBetween(userId, '2026-11-02', '2026-11-04');
    const sorted = [...rows].sort((a, b) => a.logDate.localeCompare(b.logDate) || (a.userExerciseId === squat ? -1 : b.userExerciseId === squat ? 1 : 0));
    expect(sorted).toStrictEqual([
      { userExerciseId: squat, logDate: '2026-11-02', sets: 3, totalReps: 30, durationSec: null, distanceKm: null },
      { userExerciseId: run, logDate: '2026-11-02', sets: null, totalReps: null, durationSec: null, distanceKm: 0.3 },
      { userExerciseId: squat, logDate: '2026-11-04', sets: 1, totalReps: 12, durationSec: null, distanceKm: null },
    ]);
  });
});
