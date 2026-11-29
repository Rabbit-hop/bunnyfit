import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { ErrorNotice } from '../components/ErrorNotice'
import { describeProfileError, parseWeight, profileApi, type Profile } from '../lib/profile'

/*
 * The four round buttons on the arc under the avatar (issue #124) choose what the panel under them shows, one
 * section at a time: Profile information (weight, email, the edit form, and placeholders for data the app does not
 * have yet), Copy name (copies the user's own display name to the clipboard), Achievements (a "coming in a future
 * update" note) and Settings (the Settings / Help & FAQ / About menu). Controls with no feature behind them yet
 * (Achievements and the menu rows) show a short pop-up saying the feature comes in a future update.
 */
const ICONS = {
  info: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6.5 16c.6-1.3 1.5-2 2.5-2s1.9.7 2.5 2M14 10h4M14 13.5h4" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4" />
    </>
  ),
  settings: (
    <>
      {/* Gear: 8 teeth around a ring, with the axle hole in the middle */}
      <path d="M19.27 9.78 L21.82 10.09 L21.82 13.91 L19.27 14.22 L18.71 15.57 L20.29 17.59 L17.59 20.29 L15.57 18.71 L14.22 19.27 L13.91 21.82 L10.09 21.82 L9.78 19.27 L8.43 18.71 L6.41 20.29 L3.71 17.59 L5.29 15.57 L4.73 14.22 L2.18 13.91 L2.18 10.09 L4.73 9.78 L5.29 8.43 L3.71 6.41 L6.41 3.71 L8.43 5.29 L9.78 4.73 L10.09 2.18 L13.91 2.18 L14.22 4.73 L15.57 5.29 L17.59 3.71 L20.29 6.41 L18.71 8.43Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.6v.7M12 17h.01" />
    </>
  ),
  about: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5h.01" />
    </>
  ),
  chevron: <path d="M9 6l6 6-6 6" />,
  pen: (
    <>
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" />
      <path d="M13.5 6.5l4 4" />
    </>
  ),
} as const

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="profile-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

const ROUND_ACTIONS = [
  { id: 'info', label: 'Profile information', icon: 'info' },
  { id: 'copy-name', label: 'Copy name', icon: 'copy' },
  { id: 'achievements', label: 'Achievements', icon: 'trophy' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
] as const

// Places on a circle around the avatar: slot 0 = bottom centre (the chosen item, shown as the pill); slots 1, 2
// and 3 climb the lower right of the avatar on a slanted curve, as in the design reference. Angles in degrees,
// 90 = straight down from the avatar centre, 0 = straight right. The CSS turns the angle into a position.
const ARC_ANGLES = [90, 40, 12, -16]

// The four keep their cyclic order (information -> copy name -> achievements -> settings -> information): the
// chosen one takes slot 0 and the ones after it fill slots 1, 2, 3. Every move only goes forward around the circle
// (the angle only grows), so the circles flow along the curve towards the pill and the old pill travels on around
// the avatar to the top of the line instead of jumping back.
function slotOf(index: number, active: number) {
  return (index - active + ROUND_ACTIONS.length) % ROUND_ACTIONS.length
}

function nextAngles(current: number[], active: number) {
  return current.map((angle, index) => {
    let target = ARC_ANGLES[slotOf(index, active)]
    while (target < angle) target += 360
    return target
  })
}

const MENU_ROWS = [
  { id: 'menu-settings', label: 'Settings', icon: 'settings' },
  { id: 'menu-help', label: 'Help & FAQ', icon: 'help' },
  { id: 'menu-about', label: 'About BunnyFit', icon: 'about' },
] as const

type LoadState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; profile: Profile }

/**
 * S-07 Profile (ui-spec.md, F-04 §4.5): email and display name (read-only), the current weight with its date,
 * and the "Body weight (kg)" form. Each save appends a new weight record on the server; a 400 is shown
 * inline under the field and the typed value stays (UI spec §3.4).
 */
export function ProfilePage() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [weight, setWeight] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [notice, setNotice] = useState('')
  const [toast, setToast] = useState('')
  const [pending, setPending] = useState(false)
  const [activeAction, setActiveAction] = useState(0)
  const [arcAngles, setArcAngles] = useState(() => ROUND_ACTIONS.map((_, index) => ARC_ANGLES[slotOf(index, 0)]))

  // Short pop-up (copy result, or "coming in a future update" for mock-up controls); it hides itself.
  // The key restarts the timer and the entry animation when the same text is shown again.
  const [popup, setPopup] = useState({ text: '', key: 0 })
  const showPopup = (text: string) => setPopup((current) => ({ text, key: current.key + 1 }))

  useEffect(() => {
    if (!popup.text) return
    const timer = window.setTimeout(() => setPopup((current) => ({ ...current, text: '' })), 2500)
    return () => window.clearTimeout(timer)
  }, [popup])

  async function copyDisplayName() {
    if (state.status !== 'ready') return
    try {
      await navigator.clipboard.writeText(state.profile.displayName)
      showPopup('Name copied')
    } catch {
      showPopup('Could not copy the name')
    }
  }

  function chooseAction(index: number) {
    // "Copy name" is an action, not a section: it copies the user's own display name and shows a pop-up,
    // while the chosen section and the circles stay where they are
    if (ROUND_ACTIONS[index].id === 'copy-name') {
      void copyDisplayName()
      return
    }
    setActiveAction(index)
    setArcAngles((current) => nextAngles(current, index))
    if (ROUND_ACTIONS[index].id === 'achievements') showPopup('Achievements are coming in a future update')
  }
  // The weight form opens from the pen button on the My stat card (issue #124); it stays open after a rejected save
  const [editingWeight, setEditingWeight] = useState(false)
  const noticeRef = useRef<HTMLDivElement>(null)

  const load = useCallback(async () => {
    setState({ status: 'loading' })
    try {
      setState({ status: 'ready', profile: await profileApi.get() })
    } catch (error) {
      setState({ status: 'error', message: describeProfileError(error).message })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (notice) noticeRef.current?.focus()
  }, [notice])

  // Cancel closes the edit area and drops what was typed and any error, so nothing is saved
  function cancelEdit() {
    setEditingWeight(false)
    setWeight('')
    setFieldError('')
    setNotice('')
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setToast('')
    setNotice('')
    setFieldError('')
    const value = parseWeight(weight)
    if (value === null) {
      setFieldError('weightKg: enter a number, for example 68.5.')
      return
    }
    setPending(true)
    try {
      const profile = await profileApi.saveWeight(value)
      setState({ status: 'ready', profile })
      setWeight('')
      setToast('Weight saved')
      setEditingWeight(false)
    } catch (error) {
      const { fields, message } = describeProfileError(error)
      const own = fields.find((f) => f.field === 'weightKg')
      // The typed value stays in place after a rejected save.
      if (own) {
        setFieldError(`weightKg: ${own.limit ?? 'invalid value'}`)
        setNotice('Please fix the highlighted field.')
      } else {
        setNotice(message)
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="profile-page" data-testid="profile-page">
      {/* Always in the page so screen readers announce the text when it appears */}
      <p key={popup.key} className={popup.text ? 'profile-popup' : 'sr-only'} role="status" data-testid="profile-popup">
        {popup.text}
      </p>
      <header className="page-holder">
        <h2>Profile</h2>
      </header>
      {/* Hero (issue #124): the round avatar over a light-blue arc; the name is in the session bar */}
      <div className="profile-hero">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">
            <img src="/character/emoji2.png" alt="" />
          </div>
          {ROUND_ACTIONS.map((a, index) => {
            const active = index === activeAction
            const isAction = a.id === 'copy-name'
            return (
              <button
                key={a.id}
                type="button"
                className={active ? 'profile-arc-btn is-active' : 'profile-arc-btn'}
                style={{ '--arc-angle': `${arcAngles[index]}deg` } as CSSProperties}
                aria-label={a.label}
                aria-pressed={isAction ? undefined : active}
                aria-controls={isAction ? undefined : 'profile-panel'}
                title={a.label}
                onClick={() => chooseAction(index)}
                data-testid={`profile-mock-${a.id}`}
              >
                <Icon name={a.icon} />
                <span className="profile-arc-label" aria-hidden="true">
                  {a.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div id="profile-panel">
        {ROUND_ACTIONS[activeAction].id === 'info' && (
          <div className="page profile-card" data-testid="profile-panel-info">
            {state.status === 'loading' && <p data-testid="profile-loading">Loading…</p>}
            {state.status === 'error' && (
              <>
                <ErrorNotice>{state.message}</ErrorNotice>
                <button type="button" className="btn btn-secondary" data-testid="profile-retry" onClick={() => void load()}>
                  Retry
                </button>
              </>
            )}
            {state.status === 'ready' && (
              <>
                {toast && (
                  <p className="toast" role="status" data-testid="profile-toast">
                    {toast}
                  </p>
                )}
                {notice && <ErrorNotice ref={noticeRef}>{notice}</ErrorNotice>}
                <div className="profile-card-head">
                  <h3 className="profile-card-title">My stat</h3>
                  <button
                    type="button"
                    className="profile-edit-btn"
                    aria-label="Edit my information"
                    aria-expanded={editingWeight}
                    onClick={() => setEditingWeight((open) => !open)}
                    data-testid="profile-edit-weight"
                  >
                    <Icon name="pen" />
                  </button>
                </div>
                <div className="stat-grid">
                  <div className="stat-tile">
                    <span className="stat-label">Current weight</span>
                    <span className="stat-value" data-testid="profile-current-weight">
                      {state.profile.currentWeightKg === null ? (
                        <span data-testid="profile-no-weight">No weight set. Needed to estimate calories.</span>
                      ) : (
                        <>{state.profile.currentWeightKg} kg</>
                      )}
                    </span>
                  </div>
                  {state.profile.currentWeightKg !== null && (
                    <div className="stat-tile">
                      <span className="stat-label">Since</span>
                      <span className="stat-value" data-testid="profile-weight-date">
                        {state.profile.weightEffectiveDate}
                      </span>
                    </div>
                  )}
                </div>
                {/* Height, join date and the goal graph have no data in the app yet: shown as placeholders */}
                <dl className="profile-details">
                  <dt>Email</dt>
                  <dd data-testid="profile-email">{state.profile.email}</dd>
                  <dt>Height</dt>
                  <dd className="muted" data-testid="profile-height">— (coming soon)</dd>
                  <dt>Joined</dt>
                  <dd className="muted" data-testid="profile-joined">— (coming soon)</dd>
                </dl>
                <div className="profile-goal-graph" data-testid="profile-goal-graph">
                  <span className="stat-label">Goal graph</span>
                  <span className="muted">Coming soon</span>
                </div>
                {editingWeight && (
                  <div className="profile-edit-area" data-testid="profile-edit-area">
                    <form id="profile-weight-form" onSubmit={onSubmit} noValidate data-testid="profile-form">
                      <div className="field">
                        <label htmlFor="profile-weight">Body weight (kg)</label>
                        <input id="profile-weight" data-testid="profile-weight-input" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
                        {fieldError && (
                          <p className="field-error" data-testid="field-error-weightKg">
                            {fieldError}
                          </p>
                        )}
                      </div>
                    </form>
                    {/* Not supported by the API yet: shown disabled so the layout is complete */}
                    <div className="field">
                      <label htmlFor="profile-height-input">Height (cm)</label>
                      <input id="profile-height-input" disabled placeholder="Coming soon" data-testid="profile-height-input" />
                    </div>
                    <div className="field">
                      <label htmlFor="profile-password-input">New password</label>
                      <input id="profile-password-input" type="password" disabled placeholder="Coming soon" data-testid="profile-password-input" />
                    </div>
                    <div className="form-actions">
                      <button type="button" className="btn btn-secondary" onClick={cancelEdit} data-testid="profile-cancel">
                        Cancel
                      </button>
                      {/* Outside the <form> element but still its submit button (form attribute), so Enter in the field still saves */}
                      <button type="submit" form="profile-weight-form" className="btn btn-primary" data-testid="profile-save" disabled={pending}>
                        {pending ? 'Saving…' : 'Save'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {ROUND_ACTIONS[activeAction].id === 'achievements' && (
          <div className="page profile-card" data-testid="profile-panel-achievements">
            <h3 className="profile-card-title">Achievements</h3>
            <p className="muted">Achievements are coming in a future update.</p>
          </div>
        )}
        {ROUND_ACTIONS[activeAction].id === 'settings' && (
          <ul className="profile-menu" aria-label="More" data-testid="profile-panel-settings">
            {MENU_ROWS.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  className="profile-menu-row"
                  onClick={() => showPopup(`${row.label} is coming in a future update`)}
                  data-testid={`profile-mock-${row.id}`}
                >
                  <span className="profile-menu-icon">
                    <Icon name={row.icon} />
                  </span>
                  <span className="profile-menu-label">{row.label}</span>
                  <Icon name="chevron" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
