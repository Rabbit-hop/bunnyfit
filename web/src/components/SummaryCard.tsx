import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../lib/api'
import { formatMonthYear } from '../lib/dates'
import { getSummary, type MonthlySummary } from '../lib/summary'
import { describeError, formatPercent, formatQuantity } from '../lib/today'
import { ErrorNotice } from './ErrorNotice'

type State =
  | { status: 'loading' }
  | { status: 'error'; month: string; message: string }
  | { status: 'invalid'; month: string; message: string }
  | { status: 'ready'; month: string; summary: MonthlySummary }

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

/**
 * F-10 §6 summary card under the calendar card of S-06. It follows the page's month switcher, so it never
 * asks for a future month. `today` is the server date; a new day loads the card again. 401 and 403 are
 * handled for every screen by `apiFetch`.
 */
export function SummaryCard({ month, today, isCurrentMonth }: { month: string; today: string; isCurrentMonth: boolean }) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    // An answer for a month that is no longer shown is ignored.
    let live = true
    setState({ status: 'loading' })
    getSummary(month)
      .then((summary) => {
        if (live) setState({ status: 'ready', month, summary })
      })
      .catch((error: unknown) => {
        if (!live) return
        const monthField = error instanceof ApiError && error.status === 400 && error.fields.some((f) => f.field === 'month')
        setState({ status: monthField ? 'invalid' : 'error', month, message: describeError(error).message })
      })
    return () => {
      live = false
    }
  }, [month, today, attempt])

  // Until the effect for a new month has run, the state still belongs to the old one.
  const view: State = state.status !== 'loading' && state.month !== month ? { status: 'loading' } : state

  return (
    <section className="summary-card" data-testid="summary-card" aria-labelledby="summary-title">
      <h3 id="summary-title">Summary: {formatMonthYear(`${month}-01`)}</h3>
      {view.status === 'loading' && (
        <div className="skeleton-rows" data-testid="summary-loading" aria-busy="true">
          <div className="skeleton skeleton-tall" />
        </div>
      )}
      {view.status === 'invalid' && (
        <p className="field-error" role="alert" data-testid="summary-month-error">
          {view.message}
        </p>
      )}
      {view.status === 'error' && (
        <>
          <ErrorNotice>{view.message}</ErrorNotice>
          <button type="button" className="btn btn-secondary" data-testid="summary-retry" onClick={() => setAttempt((n) => n + 1)}>
            Retry
          </button>
        </>
      )}
      {view.status === 'ready' && <SummaryBody summary={view.summary} isCurrentMonth={isCurrentMonth} />}
    </section>
  )
}

function SummaryBody({ summary, isCurrentMonth }: { summary: MonthlySummary; isCurrentMonth: boolean }) {
  return (
    <>
      <dl className="summary-lines">
        <div>
          <dt>Targeted days</dt>
          <dd data-testid="summary-targeted">{summary.targetedDays}</dd>
        </div>
        <div>
          <dt>Rest days</dt>
          <dd data-testid="summary-rest">{summary.restDaysExcluded}</dd>
        </div>
        <div>
          <dt>Days at 70% or more</dt>
          <dd data-testid="summary-70">{summary.daysAtOrAbove70}</dd>
        </div>
        <div>
          <dt>Monthly average (targeted days only)</dt>
          <dd data-testid="summary-average">
            {summary.averagePercent === null ? 'No targeted days in this month' : formatPercent(summary.averagePercent)}
          </dd>
        </div>
        <div>
          <dt data-testid="summary-streak-label">{isCurrentMonth ? 'Current streak' : 'Current streak (as of today)'}</dt>
          <dd data-testid="summary-streak">{days(summary.currentStreak)}</dd>
        </div>
        <div>
          <dt>Estimated calories (kcal)</dt>
          <dd data-testid="summary-kcal">
            {summary.totalKcal === null ? (
              <Link to="/profile" data-testid="summary-weight-link">
                Set your body weight to see calories
              </Link>
            ) : (
              summary.totalKcal.toFixed(1)
            )}
          </dd>
        </div>
      </dl>
      {summary.kcalDaysSkipped > 0 && (
        <p className="muted" data-testid="summary-skipped">
          {days(summary.kcalDaysSkipped)} not counted: no body weight
        </p>
      )}
      {summary.exercises.length > 0 && (
        <ul className="summary-exercises">
          {summary.exercises.map((e) => (
            <li key={e.userExerciseId} data-testid={`summary-exercise-${e.userExerciseId}`}>
              <strong>{e.name}</strong>
              <span>
                {formatQuantity(e.total, e.unit)} · {e.kcal === null ? 'no kcal' : `${e.kcal.toFixed(1)} kcal`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
