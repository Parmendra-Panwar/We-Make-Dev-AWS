import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../features/auth/authSlice'
import { USER_ROLES } from '../../constants/statusLabels'
import { MenuIcon, XIcon } from '../common/Icons'

const linkClass = ({ isActive }) =>
  `rounded px-3 py-1.5 text-xs font-medium transition-colors ${
    isActive
      ? 'bg-zinc-900 text-white'
      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
  }`

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const role = user?.accountType
  const dashboardPath = role === USER_ROLES.INVENTORY ? '/owner' : '/volunteer'

  const handleLogout = () => {
    dispatch(logout())
    setMenuOpen(false)
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-zinc-950 font-mono text-xs font-semibold tracking-tight text-white">
            WG
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-tight text-zinc-950">
              WarmGridLink
            </span>
            <span className="hidden text-[11px] font-medium text-zinc-400 sm:inline">
              Humanitarian Logistics
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary">
          {!isAuthenticated ? (
            <>
              <NavLink to="/login" className={linkClass}>
                Sign In
              </NavLink>
              <Link
                to="/signup"
                className="ml-1 rounded bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                Create Account
              </Link>
            </>
          ) : (
            <>
              <Link
                to={dashboardPath}
                className="rounded bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                Open Console
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Sign Out
              </button>
            </>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center rounded border border-zinc-200 p-1.5 text-zinc-700 md:hidden"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <XIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav
          className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden"
          aria-label="Mobile Primary"
        >
          <div className="flex flex-col gap-1.5">
            {!isAuthenticated ? (
              <>
                <NavLink to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>
                  Sign In
                </NavLink>
                <NavLink to="/signup" className={linkClass} onClick={() => setMenuOpen(false)}>
                  Create Account
                </NavLink>
              </>
            ) : (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMenuOpen(false)}
                  className="rounded bg-zinc-950 px-3 py-2 text-xs font-semibold text-white"
                >
                  Open Console
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded border border-zinc-200 px-3 py-2 text-left text-xs font-medium text-zinc-700"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
