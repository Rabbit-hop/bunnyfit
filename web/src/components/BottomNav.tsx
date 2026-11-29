import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

type Item = { to: string; label: string; testId: string; icon: ReactNode; center?: boolean }

// Icons are the SVG files in web/public/icon, drawn as a mask so they take the button's text colour.
const icon = (file: string) => (
  <span
    className="bottom-nav-icon"
    style={{ WebkitMaskImage: `url(/icon/${file})`, maskImage: `url(/icon/${file})` }}
    aria-hidden="true"
  />
)

const TODAY = icon('home-heart.svg')
const PROGRESS = icon('stats.svg')
const PLAN = icon('calendar.svg')
const PROFILE = icon('user.svg')
const ADD = icon('add.svg')

const PARTICIPANT_ITEMS: Item[] = [
  { to: '/today', label: 'Today', testId: 'nav-today', icon: TODAY },
  { to: '/progress', label: 'Progress', testId: 'nav-progress', icon: PROGRESS },
  // Opens the Add Exercise dialog on the plan page (PlanPage reads ?add=1).
  { to: '/plan?add=1', label: 'Add exercise', testId: 'nav-add', icon: ADD, center: true },
  { to: '/plan', label: 'My Plan', testId: 'nav-plan', icon: PLAN },
  { to: '/profile', label: 'Profile', testId: 'nav-profile', icon: PROFILE },
]

/**
 * The bar has a round notch cut out under the chosen tab, so the lifted tab floats apart from the bar with a gap
 * around it, and the notch slides along the bar when another tab is chosen (issue #124, design reference: an
 * animated bottom navigation with a floating circle). It is drawn by the bar's background only; the tabs stay
 * plain links. Add itself is never the chosen tab (a plain Link, not a NavLink), but it opens `/plan?add=1`,
 * which is the My Plan page, so the My Plan tab becomes the chosen one and the notch moves under it (wanted: the
 * dialog opens over My Plan). There is no notch on screens that are not a tab (e.g. History).
 */
function useFollow(navRef: React.RefObject<HTMLElement | null>) {
  const location = useLocation()
  const [follow, setFollow] = useState<{ x: number; shown: boolean; animate: boolean }>({ x: 0, shown: false, animate: false })

  useLayoutEffect(() => {
    const measure = (animate: boolean) => {
      const nav = navRef.current
      const active = nav?.querySelector<HTMLElement>('.bottom-nav-item.active:not(.is-center)')
      if (!nav || !active) {
        setFollow((f) => ({ ...f, shown: false }))
        return
      }
      const x = active.offsetLeft + active.offsetWidth / 2
      // The first placement (and a resize) jumps straight there; only a change of tab slides
      setFollow((f) => ({ x, shown: true, animate: animate && f.shown }))
    }
    measure(true)
    const onResize = () => measure(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [location.pathname, location.search, navRef])

  return follow
}

export function BottomNav() {
  const { user } = useAuth()
  const navRef = useRef<HTMLElement>(null)
  const follow = useFollow(navRef)

  // The Manager's only Sprint 1 screen is the Library, so there is nothing to switch to.
  if (user?.role !== 'PARTICIPANT') return null
  const items = PARTICIPANT_ITEMS

  return (
    <nav
      className={`bottom-nav${follow.shown ? ' is-notched' : ''}${follow.animate ? ' is-animated' : ''}`}
      style={{ '--notch-x': `${follow.x}px` } as React.CSSProperties}
      aria-label="Main"
      ref={navRef}
    >
      {items.map((item) =>
        item.center ? (
          <Link
            key={item.to}
            to={item.to}
            aria-label={item.label}
            title={item.label}
            data-testid={item.testId}
            className="bottom-nav-item is-center"
          >
            {item.icon}
          </Link>
        ) : (
        <NavLink
          key={item.to}
          to={item.to}
          aria-label={item.label}
          title={item.label}
          data-testid={item.testId}
          className="bottom-nav-item"
        >
          {item.icon}
          <span className="bottom-nav-label">{item.label}</span>
        </NavLink>
        ),
      )}
    </nav>
  )
}
