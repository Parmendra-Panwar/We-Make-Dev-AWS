import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../features/auth/authSlice'
import { USER_ROLES, VERIFICATION_STATUS } from '../../constants/statusLabels'
import {
  ClipboardListIcon,
  HistoryIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PlusCircleIcon,
  ShareIcon,
  UserIcon,
  XIcon,
} from '../common/Icons'

const navLinkClass = ({ isActive }) =>
  `group flex items-center gap-2.5 rounded px-2.5 py-2 text-[13px] font-medium transition-colors ${
    isActive
      ? 'bg-zinc-900 text-white'
      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
  }`

export default function Sidebar({ mobileOpen, onClose }) {
  const { user } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const role = user?.accountType
  const isOwner = role === USER_ROLES.INVENTORY
  const isVerified = user?.verificationStatus === VERIFICATION_STATUS.VERIFIED

  const handleLogout = () => {
    dispatch(logout())
    onClose?.()
    navigate('/login')
  }

  const primaryLinks = isOwner
    ? [
        { to: '/owner', label: 'Operations Overview', icon: LayoutDashboardIcon },
        { to: '/reservations', label: 'Reservations', icon: LayersIcon },
        { to: '/transactions', label: 'Transaction Ledger', icon: HistoryIcon },
      ]
    : [
        { to: '/volunteer', label: 'Field Overview', icon: LayoutDashboardIcon },
        { to: '/requests/new', label: 'New Relief Request', icon: PlusCircleIcon },
        { to: '/requests', label: 'Relief Requests', icon: ClipboardListIcon },
        { to: '/share-items', label: 'Share Extra Items', icon: ShareIcon },
        { to: '/reservations', label: 'Reservations', icon: LayersIcon },
      ]

  const accountLinks = [{ to: '/profile', label: 'Profile & Settings', icon: UserIcon }]

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-zinc-200 bg-white">
      {/* Brand Header */}
      <div className="flex h-13 items-center justify-between border-b border-zinc-200 px-4">
        <Link to="/" onClick={onClose} className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-zinc-950 font-mono text-xs font-semibold tracking-tight text-white">
            WG
          </span>
          <div className="leading-none">
            <span className="block text-sm font-semibold tracking-tight text-zinc-950">
              WarmGridLink
            </span>
            <span className="mt-0.5 block text-[10px] font-medium tracking-wider text-zinc-500 uppercase">
              {isOwner ? 'Centre Control' : 'Field Ops'}
            </span>
          </div>
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 lg:hidden"
            aria-label="Close navigation"
          >
            <XIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div>
          <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
            Workspace
          </p>
          <nav className="space-y-0.5" aria-label="Workspace Navigation">
            {primaryLinks.map((item) => {
              const IconComp = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/requests'}
                  onClick={onClose}
                  className={navLinkClass}
                >
                  <IconComp className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div>
          <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
            Account
          </p>
          <nav className="space-y-0.5" aria-label="Account Navigation">
            {accountLinks.map((item) => {
              const IconComp = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={navLinkClass}
                >
                  <IconComp className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>
      </div>

      {/* User Footer */}
      <div className="border-t border-zinc-200 p-3">
        <div className="rounded border border-zinc-200 bg-zinc-50 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-zinc-900">
              {user?.name || user?.email || 'Operator'}
            </span>
            <span className="shrink-0 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 uppercase">
              {isOwner ? 'Owner' : 'Volunteer'}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-zinc-500">{user?.email}</p>
          {!isOwner && (
            <div className="mt-2 flex items-center gap-1.5 text-[11px]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isVerified ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className={isVerified ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                {isVerified ? 'Verified Volunteer' : 'Pending Verification'}
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950"
        >
          <LogOutIcon className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-60 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">{sidebarContent}</aside>

      {/* Mobile / Tablet Slide-over */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-950/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  )
}
