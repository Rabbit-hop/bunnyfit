import type { EntryRepository } from '../repositories/entryRepository.js';
import type { PlanRepository } from '../repositories/planRepository.js';
import type { ProfileRepository } from '../repositories/profileRepository.js';
import { calcCalories, estimateMinutes, pickBodyWeight } from './calorieCalc.js';
import { cumulativeFor, type CumulativeEntry } from './entryCalc.js';
import { streak } from './historyService.js';
import { resolveItems } from './planResolution.js';
import { actualOf, calcDaily, calcMonthly } from './progressCalc.js';
import { datesBetween, monthEnd } from './progressService.js';
import { buildSummary, type ExerciseDayKcal, type MonthlySummary } from './summaryCalc.js';

/**
 * F-10 §4.2: loads the data, the pure functions calculate. Read-only (R10); `today` is a parameter.
 * The percentage window `[from, to]` starts at the later of the month start and the first
 * `effectiveFrom` (null without a plan item); the activity window starts on the 1st (R2). The streak
 * is the F-08 service over its own window, the same value as `GET /api/streak` (R6).
 */
export async function monthlySummary(
  deps: { plans: PlanRepository; entries: EntryRepository; weights: Pick<ProfileRepository, 'listWeightHistory'> },
  userId: string,
  month: string,
  today: string,
): Promise<MonthlySummary> {
  const monthStart = `${month}-01`;
  const to = month === today.slice(0, 7) ? today : monthEnd(month);
  const [items, exercises, entries, weights, currentStreak] = await Promise.all([
    deps.plans.listPlanItems(userId),
    deps.plans.listUserExercises(userId),
    deps.entries.listCumulativeEntriesBetween(userId, monthStart, to),
    deps.weights.listWeightHistory(userId, to),
    streak(deps, userId, today),
  ]);

  const byDate = new Map<string, CumulativeEntry[]>();
  for (const entry of entries) {
    const list = byDate.get(entry.logDate);
    if (list) list.push(entry);
    else byDate.set(entry.logDate, [entry]);
  }

  const firstEffective = items.reduce<string | null>(
    (first, item) => (first === null || item.planItem.effectiveFrom < first ? item.planItem.effectiveFrom : first),
    null,
  );
  const from = firstEffective === null ? null : firstEffective > monthStart ? firstEffective : monthStart;
  const days = (from === null ? [] : datesBetween(from, to)).map((date) => {
    const plan = resolveItems(items, date);
    return calcDaily(plan, plan.map((p) => cumulativeFor(byDate.get(date) ?? [], p.userExercise.id, date)));
  });

  const snapshots = new Map(exercises.map((e) => [e.id, e]));
  const exerciseDays: ExerciseDayKcal[] = [];
  for (const [date, dayEntries] of byDate) {
    const weightKg = pickBodyWeight(weights, date);
    for (const id of new Set(dayEntries.map((e) => e.userExerciseId))) {
      const exercise = snapshots.get(id);
      if (!exercise) throw new Error(`entry for unknown exercise ${id}`);
      const totals = cumulativeFor(dayEntries, id, date);
      const { trackingMode, cardioCategory, metValue, name, unit } = exercise;
      const minutes = estimateMinutes({ ...totals, trackingMode, cardioCategory });
      exerciseDays.push({
        userExerciseId: id,
        name,
        trackingMode,
        unit,
        date,
        total: actualOf(trackingMode, totals),
        kcal: weightKg === null ? null : calcCalories(metValue, weightKg, minutes),
      });
    }
  }

  return buildSummary({ month, from, to, monthly: calcMonthly(days), days, exerciseDays, streak: currentStreak.streak });
}
