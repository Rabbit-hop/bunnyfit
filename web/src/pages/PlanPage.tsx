import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AddExerciseDialog } from '../components/AddExerciseDialog'
import { CalendarCard, type CalendarMode } from '../components/CalendarCard'
import { EditPlanItemDialog, EndPlanItemDialog } from '../components/EditPlanItemDialog'
import { ErrorNotice } from '../components/ErrorNotice'
import { formatLongDay, isoWeekday } from '../lib/dates'
import { MODE_LABEL } from '../lib/library'
import {
  WEEKDAYS,
  editState,
  formatDateRange,
  formatTarget,
  getPlan,
  itemsOn,
  latestVersionOf,
  listPlanItems,
  type PlanEntry,
} from '../lib/plan'

type LoadState = 'loading' | 'ready' | 'error'

export function PlanPage() {
  const [today, setToday] = useState('')
  const [selected, setSelected] = useState('')
  const [mode, setMode] = useState<CalendarMode>('month')
  const [all, setAll] = useState<PlanEntry[]>([])
  const [state, setState] = useState<LoadState>('loading')
  const [reloadKey, setReloadKey] = useState(0)
  const [addOpen, setAddOpen] = useState(false)
  // F-07: Edit and End always act on the latest version of the item, not on the version shown for the selected day.
  const [editing, setEditing] = useState<PlanEntry | null>(null)
  const [ending, setEnding] = useState<PlanEntry | null>(null)
  // Plan cards are collapsed rows; the details open like a dropdown (issue #124). Ids of the open cards.
  const [openCards, setOpenCards] = useState<ReadonlySet<string>>(() => new Set())
  const toggleCard = (id: string) =>
    setOpenCards((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const [toast, setToast] = useState('')
  const [params, setParams] = useSearchParams()
  const loadSeq = useRef(0)

  // The bottom bar's "+" links to /plan?add=1.
  useEffect(() => {
    if (params.get('add') === '1') {
      setAddOpen(true)
      setParams({}, { replace: true })
    }
  }, [params, setParams])

  // "Today" is the server's (GET /api/plan without a date); the UI never reads the browser clock.
  // The whole plan comes from one GET /api/plan-items, so a month can be drawn without a request per day.
  useEffect(() => {
    // Only the latest request may update the page; an older, slower response is ignored.
    const seq = ++loadSeq.current
    setState('loading')
    Promise.all([getPlan(), listPlanItems()])
      .then(([plan, items]) => {
        if (seq !== loadSeq.current) return
        if (!plan) throw new Error('empty plan response')
        setToday(plan.date)
        setSelected((current) => current || plan.date)
        setAll(items)
        setState('ready')
      })
      .catch(() => {
        if (seq !== loadSeq.current) return
        setState('error')
      })
  }, [reloadKey])

  // A tab left open past Asia/Bangkok midnight: when it becomes visible again ask the server for today.
  // If the user was still looking at the old "today", follow it to the new one; otherwise keep their choice.
  const todayRef = useRef('')
  todayRef.current = today
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || todayRef.current === '') return
      const previous = todayRef.current
      getPlan()
        .then((plan) => {
          if (!plan || plan.date === previous) return
          setToday(plan.date)
          setSelected((current) => (current === previous ? plan.date : current))
          setReloadKey((k) => k + 1)
        })
        .catch(() => {
          // Keep what is on screen; the next visibility change tries again.
        })
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  // Toasts dismiss themselves.
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const closeAdd = useCallback(() => setAddOpen(false), [])

  function onSaved(name: string, effectiveFrom?: string) {
    setAddOpen(false)
    setToast(`"${name}" added to your plan.`)
    // Show the day the new item starts on; the reload also covers the same-day case.
    if (effectiveFrom) setSelected(effectiveFrom)
    setReloadKey((k) => k + 1)
  }

  function onChanged(message: string) {
    setEditing(null)
    setEnding(null)
    setToast(message)
    // The selected day stays; refetching shows the version resolved for it (a past day keeps its old goal).
    setReloadKey((k) => k + 1)
  }

  // The calendar asks about up to 42 dates per render; answer each date once per plan load.
  const hasPlan = useMemo(() => {
    const cache = new Map<string, boolean>()
    return (iso: string) => {
      let planned = cache.get(iso)
      if (planned === undefined) {
        planned = itemsOn(all, iso, isoWeekday(iso)).length > 0
        cache.set(iso, planned)
      }
      return planned
    }
  }, [all])
  const entries = selected ? itemsOn(all, selected, isoWeekday(selected)) : []
  const ready = state === 'ready' && selected !== ''

  return (
    <section className="plan-page" data-testid="plan-page">
      <header className="page-holder">
        <h2>My Plan</h2>
      </header>

      {selected && (
        <CalendarCard
          mode={mode}
          selected={selected}
          today={today}
          hasPlan={hasPlan}
          onModeChange={setMode}
          onSelect={setSelected}
        />
      )}

      <div className="day-summary" data-testid="day-summary">
        <div>
          <p className="day-summary-date" data-testid="day-summary-date">
            {selected ? formatLongDay(selected) : ' '}
          </p>
          <p className="day-summary-count" data-testid="day-summary-count">
            {ready ? (entries.length === 0 ? 'Rest Day' : `${entries.length} ${entries.length === 1 ? 'exercise' : 'exercises'} planned`) : ' '}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)} data-testid="plan-add">
          Add exercise
        </button>
      </div>

      {toast && (
        <p className="toast" role="status" data-testid="plan-toast">
          {toast}
        </p>
      )}

      <div className="day-panel">
        <div className="day-panel-actions">
          <Link to="/schedule" className="btn btn-secondary" data-testid="plan-schedule-link">
            Schedule &amp; reminders
          </Link>
        </div>
        {state === 'loading' && (
          <div className="skeleton-rows" data-testid="plan-loading" aria-busy="true">
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
        )}

        {state === 'error' && (
          <ErrorNotice>
            Something went wrong. Please try again.{' '}
            <button type="button" className="btn btn-secondary" onClick={() => setReloadKey((k) => k + 1)} data-testid="plan-retry">
              Retry
            </button>
          </ErrorNotice>
        )}

        {ready && entries.length === 0 && (
          <div className="empty-state" data-testid="plan-empty">
            <img className="plan-empty-mascot" src="/character/full_character.png" alt="" aria-hidden="true" />
            <p>
              {all.length === 0
                ? 'No exercises in your plan yet. Add your first one'
                : 'Rest Day: nothing is planned for this date.'}
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)} data-testid="plan-add-first">
              {all.length === 0 ? 'Add your first one' : 'Add exercise'}
            </button>
          </div>
        )}

        {ready && entries.length > 0 && (
          <ul className="plan-list" data-testid="plan-list">
            {entries.map(({ planItem, userExercise }) => (
              <li
                key={planItem.id}
                className={openCards.has(planItem.id) ? 'plan-card plan-card-open' : 'plan-card'}
                data-testid={`plan-item-${planItem.id}`}
              >
                <div className="plan-card-head">
                  <div className="plan-card-title">
                    <h3>{userExercise.name}</h3>
                    <p className="plan-target" data-testid={`plan-target-${planItem.id}`}>
                      {formatTarget(planItem)}
                    </p>
                  </div>
                  <span className="plan-priority" data-testid={`plan-priority-${planItem.id}`}>
                    Priority {planItem.priorityWeight}
                  </span>
                  <button
                    type="button"
                    className="plan-card-toggle"
                    aria-expanded={openCards.has(planItem.id)}
                    aria-controls={`plan-details-${planItem.id}`}
                    aria-label={`${openCards.has(planItem.id) ? 'Hide' : 'Show'} details of ${userExercise.name}`}
                    onClick={() => toggleCard(planItem.id)}
                    data-testid="plan-item-toggle"
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                </div>
                {/* Details stay in the page while closed (hidden), so their text is still part of the card */}
                <div className="plan-card-details" id={`plan-details-${planItem.id}`} hidden={!openCards.has(planItem.id)}>
                  <p className="plan-meta">
                    {MODE_LABEL[userExercise.trackingMode]} · {userExercise.targetBodyPart}
                  </p>
                  <ul className="day-chips" aria-label="Repeat days">
                    {WEEKDAYS.map(({ day, short }) => (
                      <li
                        key={day}
                        className={planItem.repeatDays.includes(day) ? 'day-chip day-chip-on' : 'day-chip'}
                        aria-label={`${short} ${planItem.repeatDays.includes(day) ? 'on' : 'off'}`}
                      >
                        {short}
                      </li>
                    ))}
                  </ul>
                  <p className="plan-meta">{formatDateRange(planItem)}</p>
                  {(() => {
                    // Buttons only for an item whose LATEST version can still be changed (F-07 R10).
                    const latest = latestVersionOf(all, planItem.planKey)
                    if (!latest || today === '' || editState(latest.planItem, today) !== 'editable') return null
                    return (
                      <div className="row-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => setEditing(latest)} data-testid="plan-item-edit">
                          Edit
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={() => setEnding(latest)} data-testid="plan-item-end">
                          End
                        </button>
                      </div>
                    )
                  })()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {addOpen && <AddExerciseDialog onClose={closeAdd} onSaved={onSaved} />}
      {editing && <EditPlanItemDialog entry={editing} today={today} onClose={() => setEditing(null)} onSaved={onChanged} />}
      {ending && <EndPlanItemDialog entry={ending} today={today} onClose={() => setEnding(null)} onSaved={onChanged} />}
    </section>
  )
}
