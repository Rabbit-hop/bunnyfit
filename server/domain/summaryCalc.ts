/**
 * Monthly summary (F-10 §3.1, §4.2). Pure: no storage, no Clock. The monthly values come from F-06
 * `calcMonthly`, the streak from F-08 and each exercise-day's unrounded kcal from F-11; nothing is
 * recomputed with a second formula here.
 */
import { roundKcal, sumExact, type Exact } from './calorieCalc.js';
import type { DailyResult, MonthlyResult } from './progressCalc.js';

/** One exercise on one day with activity; `kcal` is unrounded, or null when no weight applies that day (R11). */
export interface ExerciseDayKcal {
  userExerciseId: string;
  name: string;
  trackingMode: string;
  unit: string;
  date: string;
  /** The day's value in `unit` (F-06 `actualOf`). */
  total: number;
  kcal: Exact | null;
}

export interface SummaryExercise {
  userExerciseId: string;
  name: string;
  trackingMode: string;
  unit: string;
  total: number;
  kcal: number | null;
}

export interface MonthlySummary extends MonthlyResult {
  month: string;
  from: string | null;
  to: string;
  daysAtOrAbove70: number;
  currentStreak: number;
  totalKcal: number | null;
  kcalDaysSkipped: number;
  exercises: SummaryExercise[];
}

/** R7, R12: the counted days summed and rounded once; null only when there is activity and none is counted. */
function kcalOf(days: readonly ExerciseDayKcal[]): number | null {
  const counted = days.flatMap((d) => (d.kcal ? [d.kcal] : []));
  return days.length > 0 && counted.length === 0 ? null : roundKcal(sumExact(counted));
}

export function buildSummary(input: {
  month: string;
  from: string | null;
  to: string;
  monthly: MonthlyResult;
  days: readonly DailyResult[];
  exerciseDays: readonly ExerciseDayKcal[];
  streak: number;
}): MonthlySummary {
  const byExercise = new Map<string, ExerciseDayKcal[]>();
  for (const day of input.exerciseDays) {
    const list = byExercise.get(day.userExerciseId);
    if (list) list.push(day);
    else byExercise.set(day.userExerciseId, [day]);
  }
  const exercises = [...byExercise.values()]
    .map((list): SummaryExercise => {
      const { userExerciseId, name, trackingMode, unit } = list[0] as ExerciseDayKcal;
      // Hundredths keep summed kilometres exact (F-04 R4: at most 2 decimals).
      const total = list.reduce((sum, d) => sum + Math.round(d.total * 100), 0) / 100;
      return { userExerciseId, name, trackingMode, unit, total, kcal: kcalOf(list) };
    })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.userExerciseId < b.userExerciseId ? -1 : 1));

  return {
    month: input.month,
    from: input.from,
    to: input.to,
    targetedDays: input.monthly.targetedDays,
    restDaysExcluded: input.monthly.restDaysExcluded,
    // R4: compared unrounded.
    daysAtOrAbove70: input.days.filter((d) => d.overallPercent !== null && d.overallPercent >= 70).length,
    averagePercent: input.monthly.averagePercent,
    currentStreak: input.streak,
    totalKcal: kcalOf(input.exerciseDays),
    kcalDaysSkipped: new Set(input.exerciseDays.filter((d) => d.kcal === null).map((d) => d.date)).size,
    exercises,
  };
}
