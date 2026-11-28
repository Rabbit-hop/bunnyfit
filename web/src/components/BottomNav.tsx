import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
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

export function BottomNav() {
  const { user } = useAuth()

  // The Manager's only Sprint 1 screen is the Library, so there is nothing to switch to.
  if (user?.role !== 'PARTICIPANT') return null
  const items = PARTICIPANT_ITEMS

  return (
    <nav className="bottom-nav" aria-label="Main">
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
