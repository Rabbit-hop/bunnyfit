import { useEffect, useState } from 'react'
import { dashboardView, formatChange, type DashboardPeriod, type DashboardPoint } from '../lib/dashboard'
import { formatLongDate } from '../lib/today'
import { progressApi, shiftMonth, type MonthlyProgress } from '../lib/progress'

type Previous = { month: string; progress: MonthlyProgress | null }

const pct = (n: number) => `${n.toFixed(1)}%`

/**
 * S-06 Progress dashboard (issue #124, design reference "Dashboard (Stat)"): a This Week / This Month switch,
 * the period's progress with the change against the period before and a bar per day, an Exercise Breakdown
 * placeholder (no per-exercise data in the API yet) and an Activity Trend line of the daily percentages.
 * The page passes in its own `GET /api/progress/monthly` answer for the current month (`current`, null while it
 * loads), so the dashboard does not ask for that month again; it requests only the month before. The month
 * calendar below it is unchanged. The page leaves the dashboard out when its first load fails.
 */
export function ProgressDashboard({ current }: { current: MonthlyProgress | null }) {
  const [period, setPeriod] = useState<DashboardPeriod>('week')
  const [previous, setPrevious] = useState<Previous | null>(null)
  const wantedPrevious = current === null ? null : shiftMonth(current.month, -1)

  useEffect(() => {
    if (wantedPrevious === null) return
    let live = true
    // The month before is only needed for the change and a week that starts in it; without it the cards still show.
    progressApi
      .getMonthly(wantedPrevious)
      .catch(() => null)
      .then((progress) => {
        if (live) setPrevious({ month: wantedPrevious, progress })
      })
    return () => {
      live = false
    }
  }, [wantedPrevious])

  const ready = current !== null && previous !== null && previous.month === wantedPrevious
  const view = ready ? dashboardView(period, current.to, current, previous.progress) : null
  const periodName = period === 'week' ? 'Weekly' : 'Monthly'
  const before = period === 'week' ? 'last week' : 'last month'

  return (
    <div className="dashboard" data-testid="progress-dashboard">
      <div className="cal-toggle dashboard-toggle" role="group" aria-label="Dashboard period">
        {(['week', 'month'] as const).map((p) => (
          <button
            key={p}
            type="button"
            className={period === p ? 'cal-toggle-on' : undefined}
            aria-pressed={period === p}
            onClick={() => setPeriod(p)}
            data-testid={`dashboard-${p}`}
          >
            {p === 'week' ? 'This Week' : 'This Month'}
          </button>
        ))}
      </div>

      <section className="dashboard-card dashboard-progress" aria-labelledby="dashboard-progress-title">
        <h3 id="dashboard-progress-title">{periodName} Progress</h3>
        {view === null ? (
          <div className="skeleton skeleton-tall" aria-busy="true" />
        ) : (
          <>
            <p className="dashboard-figure">
              {view.average === null ? (
                <span className="muted dashboard-empty" data-testid="dashboard-average">
                  No targeted days yet
                </span>
              ) : (
                <>
                  <span className="dashboard-average" data-testid="dashboard-average">
                    {view.average.toFixed(1)}
                    <small>%</small>
                  </span>
                  {view.change !== null && (
                    <span className="dashboard-change" data-testid="dashboard-change">
                      <span aria-hidden="true">{view.change > 0 ? '↑' : view.change < 0 ? '↓' : '→'}</span> {formatChange(view.change)} pts
                      <span className="sr-only"> compared with {before}</span>
                    </span>
                  )}
                </>
              )}
            </p>
            <p className="dashboard-note muted">Average of the targeted days so far; rest days are not counted.</p>
            <div className="dashboard-bars-wrap">
              <Bars points={view.points} />
              <img className="dashboard-mascot" src="/character/emoji2.png" alt="" />
            </div>
          </>
        )}
      </section>

      <section className="dashboard-card" aria-labelledby="dashboard-breakdown-title" data-testid="dashboard-breakdown">
        <h3 id="dashboard-breakdown-title">Exercise Breakdown</h3>
        <div className="dashboard-breakdown">
          <span className="dashboard-donut" aria-hidden="true" />
          <p className="muted">Progress per exercise is coming in a future update.</p>
        </div>
      </section>

      <section className="dashboard-card" aria-labelledby="dashboard-trend-title">
        <h3 id="dashboard-trend-title">Activity Trend</h3>
        {view === null ? <div className="skeleton skeleton-tall" aria-busy="true" /> : <Trend points={view.points} period={period} />}
      </section>

      {view !== null && <DataTable points={view.points} title={`${periodName} daily progress`} />}
    </div>
  )
}

const describePoint = (p: DashboardPoint) => `${formatLongDate(p.date)}: ${p.percent === null ? 'no score' : pct(p.percent)}`

/** One bar per day, height = the day's percentage; days without a score show a short pale stub. */
function Bars({ points }: { points: DashboardPoint[] }) {
  const w = 300
  const h = 90
  const slot = w / points.length
  const bar = Math.max(2, Math.min(28, slot - 2)) // a 2 px gap between neighbours
  return (
    <svg className="dashboard-bars" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Daily percentages as bars; the table below lists them">
      {points.map((p, i) => {
        const height = p.percent === null ? 4 : Math.max(4, (p.percent / 100) * (h - 4))
        const x = i * slot + (slot - bar) / 2
        return (
          <rect key={p.date} x={x} y={h - height} width={bar} height={height} rx={Math.min(4, bar / 2)} className={p.percent === null ? 'bar-empty' : 'bar-value'}>
            <title>{describePoint(p)}</title>
          </rect>
        )
      })}
    </svg>
  )
}

/** Line of the daily percentages on a 0-100 axis; days without a score break the line. */
function Trend({ points, period }: { points: DashboardPoint[]; period: DashboardPeriod }) {
  const w = 320
  const h = 170
  const left = 30
  const right = 12
  const top = 14
  const bottom = 26
  const plotH = h - top - bottom
  const step = points.length > 1 ? (w - left - right) / (points.length - 1) : 0
  const x = (i: number) => left + i * step
  const y = (v: number) => top + plotH - (v / 100) * plotH

  // Split into runs of consecutive days that have a score
  const runs: { i: number; v: number }[][] = []
  points.forEach((p, i) => {
    if (p.percent === null) return
    const last = runs[runs.length - 1]
    if (last && last[last.length - 1]!.i === i - 1) last.push({ i, v: p.percent })
    else runs.push([{ i, v: p.percent }])
  })
  const scored = points.map((p, i) => ({ p, i })).filter(({ p }) => p.percent !== null)
  const latest = scored[scored.length - 1]
  const showLabel = (i: number) => period === 'week' || i === 0 || (i + 1) % 5 === 0

  return (
    <svg className="dashboard-trend" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Daily percentages as a line; the table below lists them">
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={left} x2={w - right} y1={y(v)} y2={y(v)} className="trend-grid" />
          <text x={left - 6} y={y(v) + 4} textAnchor="end" className="trend-axis">
            {v}
          </text>
        </g>
      ))}
      {points.map((p, i) =>
        showLabel(i) ? (
          <text key={p.date} x={x(i)} y={h - 6} textAnchor="middle" className="trend-axis">
            {p.label}
          </text>
        ) : null,
      )}
      {runs.map((run) => (
        <polyline key={run[0]!.i} className="trend-line" points={run.map(({ i, v }) => `${x(i)},${y(v)}`).join(' ')} />
      ))}
      {scored.map(({ p, i }) => (
        <g key={p.date}>
          {/* Hit area larger than the mark, so the hover title is easy to reach */}
          <circle cx={x(i)} cy={y(p.percent!)} r="10" className="trend-hit">
            <title>{describePoint(p)}</title>
          </circle>
          <circle cx={x(i)} cy={y(p.percent!)} r="4" className="trend-dot" />
        </g>
      ))}
      {latest && (
        <text x={Math.min(x(latest.i), w - right - 4)} y={Math.max(y(latest.p.percent!) - 10, 11)} textAnchor="end" className="trend-latest">
          {pct(latest.p.percent!)}
        </text>
      )}
    </svg>
  )
}

/** The same numbers as a table for screen readers (the charts are pictures of it). */
function DataTable({ points, title }: { points: DashboardPoint[]; title: string }) {
  return (
    <table className="sr-only" data-testid="dashboard-table">
      <caption>{title}</caption>
      <thead>
        <tr>
          <th scope="col">Day</th>
          <th scope="col">Progress</th>
        </tr>
      </thead>
      <tbody>
        {points.map((p) => (
          <tr key={p.date}>
            <th scope="row">{formatLongDate(p.date)}</th>
            <td>{p.percent === null ? 'No score' : pct(p.percent)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
