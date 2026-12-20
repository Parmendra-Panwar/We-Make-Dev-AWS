import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { USER_ROLES } from '../constants/statusLabels'

export default function LandingPage() {
  const { isAuthenticated, user } = useSelector((state) => state.auth)

  const dashboardPath =
    user?.role === USER_ROLES.OWNER ? '/owner' : '/volunteer'

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-4">
          <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold tracking-wide text-sky-700 uppercase">
            Winter Relief Distribution Network
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Coordinate winter relief supplies quickly and reliably.
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            WarmGridLink connects volunteers who need winter relief supplies,
            verified volunteers who can share extra items, and collection centres
            managing local inventory.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800"
                >
                  Get Started as a Volunteer
                </Link>
                <Link
                  to="/login"
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Log In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Role Entry Points */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-semibold text-slate-900">For Volunteers</h2>
          <p className="mt-1 text-sm text-slate-600">
            Request winter supplies nearby, track reservation progress, and share
            extra items with your community once verified.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            <li>• Submit relief requests with quantity, location, and search distance</li>
            <li>• Track real-time request and reservation status</li>
            <li>• Create and manage temporary extra item listings</li>
          </ul>
          <div className="mt-5">
            <Link
              to={isAuthenticated ? '/volunteer' : '/signup?role=volunteer'}
              className="text-sm font-semibold text-sky-700 hover:text-sky-800"
            >
              {isAuthenticated ? 'Open Volunteer Dashboard →' : 'Create Volunteer Account →'}
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-semibold text-slate-900">For Inventory Owners</h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage collection centre stock, verify volunteer registrations, and
            fulfill or release supply reservations.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            <li>• Add or remove collection centre stock</li>
            <li>• Review transaction history and current stock levels</li>
            <li>• Verify volunteers and manage incoming reservations</li>
          </ul>
          <div className="mt-5">
            <Link
              to={isAuthenticated ? '/owner' : '/login'}
              className="text-sm font-semibold text-sky-700 hover:text-sky-800"
            >
              {isAuthenticated ? 'Open Owner Dashboard →' : 'Log In as Inventory Owner →'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
