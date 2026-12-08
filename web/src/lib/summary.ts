import { apiFetch } from './api'
import type { Unit } from './today'

// F-10 §4.1. Every value is computed by the server; the screen only formats it.
export type SummaryExercise = {
  userExerciseId: string
  name: string
  unit: Unit
  total: number
  kcal: number | null
}

export type MonthlySummary = {
  month: string
  targetedDays: number
  restDaysExcluded: number
  daysAtOrAbove70: number
  averagePercent: number | null
  currentStreak: number
  totalKcal: number | null
  kcalDaysSkipped: number
  exercises: SummaryExercise[]
}

export const getSummary = async (month: string): Promise<MonthlySummary> =>
  (await apiFetch<MonthlySummary>(`/api/summary?month=${encodeURIComponent(month)}`))!
