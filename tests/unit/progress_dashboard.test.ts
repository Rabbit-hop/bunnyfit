import { describe, expect, it } from 'vitest'
import { dashboardView, formatChange } from '../../web/src/lib/dashboard.js'
import type { MonthlyProgress } from '../../web/src/lib/monthGrid.js'

// Supplementary unit coverage for the S-06 Progress dashboard cards (issue #124). Not RTM evidence for any AC:
// the daily percentages come from the server; these tests pin how the cards pick and combine them.

const october: MonthlyProgress = {
  month: '2026-10',
  from: '2026-10-01',
  to: '2026-10-31',
  targetedDays: 2,
  restDaysExcluded: 0,
  averagePercent: 40,
  days: [
    { date: '2026-10-30', isRestDay: false, overallPercent: 40 },
    { date: '2026-10-31', isRestDay: false, overallPercent: 40 },
  ],
}

// Today = Wed 4 Nov 2026; the week is Mon 2 Nov .. Sun 8 Nov, the week before is Mon 26 Oct .. Sun 1 Nov.
const november: MonthlyProgress = {
  month: '2026-11',
  from: '2026-11-01',
  to: '2026-11-04',
  targetedDays: 3,
  restDaysExcluded: 1,
  averagePercent: 60,
  days: [
    { date: '2026-11-01', isRestDay: false, overallPercent: 70 },
    { date: '2026-11-02', isRestDay: false, overallPercent: 50 },
    { date: '2026-11-03', isRestDay: true, overallPercent: null },
    { date: '2026-11-04', isRestDay: false, overallPercent: 60 },
  ],
}

describe('dashboardView, This Week', () => {
  const view = dashboardView('week', '2026-11-04', november, october)

  it('lists Monday to Sunday with the targeted days percentages and null for rest and future days', () => {
    expect(view.points.map((p) => [p.label, p.percent])).toEqual([
      ['Mon', 50],
      ['Tue', null],
      ['Wed', 60],
      ['Thu', null],
      ['Fri', null],
      ['Sat', null],
      ['Sun', null],
    ])
  })

  it('averages the targeted days so far and compares with the week before, which starts in the previous month', () => {
    expect(view.average).toBe(55)
    expect(view.change).toBe(5) // week before: 30 Oct 40, 31 Oct 40, 1 Nov 70 -> 50
  })

  it('has no change when the week before had no targeted day', () => {
    const fromMonday = { ...november, days: november.days.filter((d) => d.date >= '2026-11-02') }
    expect(dashboardView('week', '2026-11-04', fromMonday, null).change).toBeNull()
  })
})

describe('dashboardView, This Month', () => {
  it('uses the server month averages and lists every day of the month', () => {
    const view = dashboardView('month', '2026-11-04', november, october)
    expect(view.points).toHaveLength(30)
    expect(view.points[0]).toEqual({ date: '2026-11-01', label: '1', percent: 70 })
    expect(view.average).toBe(60)
    expect(view.change).toBe(20)
  })

  it('has no average and no change before the first targeted day', () => {
    const empty = { ...november, targetedDays: 0, averagePercent: null, days: [] }
    const view = dashboardView('month', '2026-11-04', empty, october)
    expect(view.average).toBeNull()
    expect(view.change).toBeNull()
  })
})

describe('formatChange', () => {
  it('signs and rounds to one decimal', () => {
    expect(formatChange(5)).toBe('+5.0')
    expect(formatChange(-2.46)).toBe('-2.5')
    expect(formatChange(0)).toBe('0.0')
  })
})
