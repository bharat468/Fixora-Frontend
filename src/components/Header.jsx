import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import logo from '../assets/Fixora.png'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Providers', to: '/providers' },
  { label: 'Bookings', to: '/bookings' },
  { label: 'Dashboard', to: '/dashboard' },
]

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const toast = useToast()

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Fixora" className="h-11 w-11 rounded-2xl object-contain shadow-md shadow-sky-200/70" />
          <div>
            <p className="text-lg font-semibold tracking-wide text-slate-900">Fixora</p>
            <p className="text-xs uppercase tracking-[0.35em] text-sky-600">Local services, instantly</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                [
                  'rounded-full px-4 py-2 text-sm font-medium transition',
                  isActive ? 'bg-sky-100 text-sky-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">
                {user?.name || 'Account'}
              </div>
              <button
                type="button"
                onClick={() => {
                  logout()
                  toast.info('Logged out', 'Your session has been cleared.')
                }}
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                Login
              </Link>
              <Link to="/auth" className="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-600">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-full border border-slate-200 p-2 text-slate-700 lg:hidden"
          onClick={() => setMenuOpen((value) => !value)}
          aria-label="Toggle navigation menu"
        >
          <span className="block h-0.5 w-5 bg-current mb-1.5" />
          <span className="block h-0.5 w-5 bg-current mb-1.5" />
          <span className="block h-0.5 w-5 bg-current" />
        </button>
      </div>

      {menuOpen ? (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 sm:px-6 lg:px-8">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  [
                    'rounded-2xl px-4 py-3 text-sm font-medium transition',
                    isActive ? 'bg-sky-100 text-sky-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex items-center gap-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    setMenuOpen(false)
                    toast.info('Logged out', 'Your session has been cleared.')
                  }}
                  className="flex-1 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
                >
                  Logout
                </button>
              ) : (
                <Link to="/auth" onClick={() => setMenuOpen(false)} className="flex-1 rounded-full bg-sky-500 px-4 py-3 text-center text-sm font-semibold text-white">
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
