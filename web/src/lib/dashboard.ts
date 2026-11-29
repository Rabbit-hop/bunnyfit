import { addDays, isoWeekday, weekOf } from './dates.js'
import type { MonthlyProgress } from './monthGrid.js'

// S-06 Progress dashboard (issue #124): display helpers for the This Week / This Month cards above the month
// calendar. Every daily percentage comes from the server (`GET /api/progress/monthly`, F-06 §4.2); the only
// values derived here are the week's mean of those daily percentages and the change against the period before.
// No browser or API import here, so the unit tests can load it under NodeNext.

export type DashboardPeriod = 'week' | 'month'

/** One day of the chosen period: `percent` is null for a rest day, a day with no plan, or a day after today. */
export type DashboardPoint = { date: string; label: string; percent: number | null }

export type DashboardView = {
  points: DashboardPoint[]
  /** Mean of the targeted days' percentages in the period so far; null when it has no targeted day yet. */
  average: number | null
  /** `average` minus the same value for the period before, in percentage points; null when either is null. */
  change: number | null
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function daysInMonth(month: string): number {
  return new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate()
}

/** Daily percentages of targeted days on or before `today`, from every month answer given. */
function percentByDate(months: MonthlyProgress[], today: string): Map<string, number> {
  const map = new Map<string, number>()
  for (const m of months)
    for (const d of m.days) if (!d.isRestDay && d.overallPercent !== null && d.date <= today) map.set(d.date, d.overallPercent)
  return map
}

function mean(values: number[]): number | null {
  return values.length === 0 ? null : values.reduce((a, b) => a + b, 0) / values.length
}

function averageOf(dates: string[], byDate: Map<string, number>): number | null {
  return mean(dates.flatMap((d) => (byDate.has(d) ? [byDate.get(d)!] : [])))
}

/**
 * The cards' data for `period`. `current` is the month that contains `today` and `previous` the month before it
 * (needed for a week that starts in the previous month and for the month-on-month change).
 * This Month uses the server's own `averagePercent` for both months; This Week takes the mean of the targeted
 * days' percentages, Monday to today, and compares it with the whole week before.
 */
export function dashboardView(period: DashboardPeriod, today: string, current: MonthlyProgress, previous: MonthlyProgress | null): DashboardView {
  const byDate = percentByDate(previous ? [previous, current] : [current], today)
  if (period === 'week') {
    const dates = weekOf(today)
    const points = dates.map((date) => ({ date, label: WEEKDAY_LABELS[isoWeekday(date) - 1]!, percent: byDate.get(date) ?? null }))
    const average = averageOf(dates, byDate)
    const before = averageOf(
      dates.map((d) => addDays(d, -7)),
      byDate,
    )
    return { points, average, change: average === null || before === null ? null : average - before }
  }
  const first = `${current.month}-01`
  const points = Array.from({ length: daysInMonth(current.month) }, (_, i) => {
    const date = addDays(first, i)
    return { date, label: String(i + 1), percent: byDate.get(date) ?? null }
  })
  const average = current.averagePercent
  const before = previous?.averagePercent ?? null
  return { points, average, change: average === null || before === null ? null : average - before }
}

/** "+5.0" / "-2.5" / "0.0" percentage points. */
export function formatChange(change: number): string {
  const rounded = Math.round(change * 10) / 10
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}`
}
