import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { BarChart3, BriefcaseBusiness, Kanban, LayoutDashboard, LogOut, Plus } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { authToken } from '../lib/auth'

interface AppShellProps {
  title: string
  subtitle?: string
  onAddApplication?: () => void
  actions?: ReactNode
  children: ReactNode
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/pipeline', label: 'Pipeline', icon: Kanban },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
]

export function AppShell({
  title,
  subtitle,
  onAddApplication,
  actions,
  children,
}: AppShellProps) {
  const navigate = useNavigate()

  function handleLogout() {
    authToken.clear()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-canvas text-ink transition-colors duration-200">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -top-44 -left-24 h-96 w-96 rounded-full opacity-15 blur-[96px]"
          style={{ background: '#e35336' }}
        />
        <div
          className="absolute -right-28 -bottom-44 h-96 w-96 rounded-full opacity-15 blur-[96px]"
          style={{ background: '#f4a460' }}
        />
      </div>

      <header className="sticky top-0 z-30 border-b border-line bg-canvas/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <NavLink
              to="/dashboard"
              className="inline-flex items-center gap-2.5 font-[Manrope] text-lg font-bold tracking-[-0.045em] text-ink no-underline"
            >
              <span
                className="grid h-8 w-8 place-items-center rounded-[10px_10px_10px_3px] bg-[#e35336] text-base font-bold text-white shadow-[0_6px_14px_-8px_rgba(227,83,54,0.75)]"
                aria-hidden="true"
              >
                A
              </span>
              <span>
                ApplyArc<span className="text-coral">.</span>
              </span>
            </NavLink>

            <nav className="hidden items-center gap-1 rounded-xl border border-line bg-paper/80 p-1 md:flex" aria-label="Primary">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors no-underline ${
                      isActive
                        ? 'bg-ink text-paper shadow-xs'
                        : 'text-muted hover:bg-soft hover:text-ink'
                    }`
                  }
                >
                  <Icon size={15} />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {onAddApplication && (
              <button
                type="button"
                onClick={onAddApplication}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#e35336] px-3.5 py-2 text-sm font-semibold text-white shadow-[0_10px_20px_-10px_rgba(227,83,54,0.8)] transition hover:bg-[#d1472c] active:scale-[0.98] cursor-pointer"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Add application</span>
                <span className="sm:hidden">Add</span>
              </button>
            )}

            <ThemeToggle />

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-2 text-sm font-medium text-muted transition hover:text-ink cursor-pointer"
              title="Sign out"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 border-t border-line/70 px-4 py-2 md:hidden">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors no-underline ${
                  isActive
                    ? 'bg-ink text-paper'
                    : 'text-muted hover:bg-soft hover:text-ink'
                }`
              }
            >
              <Icon size={14} />
              {label}
            </NavLink>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-[Manrope] text-2xl font-bold tracking-[-0.04em] text-ink sm:text-3xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm text-muted">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>

        {children}
      </main>
    </div>
  )
}
