import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Navbar from './Navbar'
import Footer from './Footer'
import Sidebar from './Sidebar'
import { MenuIcon, PlusCircleIcon } from '../common/Icons'
import { USER_ROLES } from '../../constants/statusLabels'

const ROUTE_TITLES = {
  '/owner': 'Operations Overview',
  '/volunteer': 'Field Overview',
  '/requests': 'Relief Requests',
  '/requests/new': 'New Relief Request',
  '/share-items': 'Share Extra Items',
  '/reservations': 'Reservations',
  '/transactions': 'Transaction Ledger',
  '/profile': 'Profile & Settings',
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const location = useLocation()

  const isPublicPage =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/signup'

  if (!isAuthenticated || isPublicPage) {
    return (
      <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-950">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
        <Footer />
      </div>
    )
  }

  const pageTitle =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/requests/') ? 'Request Details' : 'Workspace')
  const isVolunteer = user?.accountType === USER_ROLES.VOLUNTEER

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-950">
      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Operational Bar */}
        <header className="sticky top-0 z-30 flex h-13 items-center justify-between border-b border-zinc-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 lg:hidden"
              aria-label="Open navigation menu"
            >
              <MenuIcon className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span className="hidden text-zinc-400 sm:inline">WarmGridLink</span>
              <span className="hidden text-zinc-300 sm:inline">/</span>
              <span className="font-semibold text-zinc-900">{pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isVolunteer && location.pathname !== '/requests/new' && (
              <Link
                to="/requests/new"
                className="inline-flex items-center gap-1.5 rounded bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                <PlusCircleIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Request</span>
                <span className="sm:hidden">Request</span>
              </Link>
            )}
            <Link
              to="/profile"
              className="hidden items-center gap-2 rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 sm:inline-flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="max-w-[140px] truncate">{user?.name || user?.email}</span>
            </Link>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
