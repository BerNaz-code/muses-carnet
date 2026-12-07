import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useSide } from '../contexts/SideContext'
import { IconGallery, IconGrid, IconLogout } from './Icons'
import { cn } from '../lib/utils'
import { haptic } from '../lib/haptics'

export function TopBar() {
  const { user, signOut } = useAuth()
  const { side } = useSide()
  const location = useLocation()

  const initial = (user?.user_metadata?.full_name || user?.email || '?')
    .toString()
    .trim()
    .charAt(0)
    .toUpperCase()

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        background: 'color-mix(in srgb, var(--bg) 82%, transparent)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" onClick={() => haptic('light')} className="group flex items-baseline gap-2">
          <span
            className="font-serif text-3xl leading-none tracking-tight sm:text-[34px]"
            style={{ color: 'var(--fg)' }}
          >
            Muses
          </span>
          <span
            className="hidden text-[10px] uppercase tracking-[0.28em] sm:inline"
            style={{ color: 'var(--muted)' }}
          >
            carnet visuel
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <NavLink
            to="/"
            end
            onClick={() => haptic('light')}
            className={({ isActive }) =>
              cn(
                'inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm transition-all duration-200 active:scale-[0.96]',
                isActive ? 'font-medium text-[var(--fg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'
              )
            }
            style={({ isActive }) => (isActive ? { background: 'var(--accent-soft)' } : undefined)}
          >
            {({ isActive }) => (
              <>
                <IconGrid size={17} filled={isActive} />
                <span className="hidden sm:inline">Carnet</span>
              </>
            )}
          </NavLink>
          <NavLink
            to="/galerie"
            onClick={() => haptic('light')}
            className={({ isActive }) =>
              cn(
                'inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm transition-all duration-200 active:scale-[0.96]',
                isActive ? 'font-medium text-[var(--fg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'
              )
            }
            style={({ isActive }) => (isActive ? { background: 'var(--accent-soft)' } : undefined)}
          >
            {({ isActive }) => (
              <>
                <IconGallery size={17} filled={isActive} />
                <span className="hidden sm:inline">Galerie</span>
              </>
            )}
          </NavLink>

          <div className="mx-1 hidden h-5 w-px sm:block" style={{ background: 'var(--border)' }} />

          <div className="flex items-center gap-2 pl-1">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
              title={user?.email || ''}
            >
              {user?.user_metadata?.avatar_url ? (
                <img
                  src={user.user_metadata.avatar_url}
                  alt=""
                  className="h-8 w-8 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                initial
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                haptic('light')
                signOut()
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/5 active:scale-[0.95]"
              style={{ color: 'var(--muted)' }}
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <IconLogout size={18} />
            </button>
          </div>
        </nav>
      </div>
      {/* subtle side indicator line */}
      <div
        className="h-px w-full origin-left transition-all duration-500"
        style={{
          background:
            side === 'femme'
              ? 'linear-gradient(90deg, #e8b4c0 0%, transparent 40%)'
              : 'linear-gradient(90deg, #9bb8d6 0%, transparent 40%)',
          opacity: 0.7,
        }}
      />
      <span className="sr-only">{location.pathname}</span>
    </header>
  )
}
