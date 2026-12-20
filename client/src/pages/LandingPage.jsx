import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { USER_ROLES } from '../constants/statusLabels'
import authService from '../services/authService'
import {
  ArrowRightIcon,
  LayersIcon,
  MapPinIcon,
  PackageIcon,
  ShieldCheckIcon,
} from '../components/common/Icons'

export default function LandingPage() {
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const [apiStatus, setApiStatus] = useState(null)

  const dashboardPath =
    user?.accountType === USER_ROLES.INVENTORY ? '/owner' : '/volunteer'

  useEffect(() => {
    let active = true
    authService
      .healthCheck()
      .then((res) => {
        if (active && res?.message) {
          setApiStatus({ ok: true, message: res.message })
        }
      })
      .catch(() => {
        if (active) {
          setApiStatus({ ok: false, message: 'Backend API currently unreachable' })
        }
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-8 py-2">
      {/* Operational Hero */}
      <section className="rounded-md border border-zinc-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
            <span className="font-mono text-zinc-900">WARMGRIDLINK</span>
            <span className="text-zinc-300">/</span>
            <span>HUMANITARIAN RESOURCE DISTRIBUTION</span>
          </div>
          {apiStatus && !apiStatus.ok && (
            <span className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
              System API Offline
            </span>
          )}
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 lg:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
              Humanitarian inventory discovery, allocation, and relief dispatch.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-600">
              WarmGridLink coordinates emergency winter relief across collection centres,
              verified field volunteers, and temporary community supply nodes with
              geospatial matching and auditable reservation ledgers.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {isAuthenticated ? (
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-2 rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                >
                  <span>Open Operations Console</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/signup?role=volunteer"
                    className="inline-flex items-center gap-2 rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                  >
                    <span>Register as Volunteer</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/signup?role=inventory"
                    className="rounded border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50"
                  >
                    Register Collection Centre
                  </Link>
                  <Link
                    to="/login"
                    className="px-3 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-950"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <div>
              <span className="block text-[11px] font-medium text-zinc-400 uppercase">
                Allocation
              </span>
              <span className="mt-1 block text-sm font-semibold text-zinc-900">
                Geospatial
              </span>
              <span className="text-xs text-zinc-500">Radius-based matching</span>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-zinc-400 uppercase">
                Audit Trail
              </span>
              <span className="mt-1 block text-sm font-semibold text-zinc-900">
                Ledger-Backed
              </span>
              <span className="text-xs text-zinc-500">Stock &amp; reservations</span>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Pipeline */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="font-mono text-[11px] font-medium">01 / DISCOVERY</span>
            <MapPinIcon className="h-4 w-4" />
          </div>
          <h2 className="mt-3 text-sm font-semibold text-zinc-950">
            Geospatial Relief Requests
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
            Field volunteers submit required quantities, coordinates, and search radius
            to locate nearby available stock across centres and shared nodes.
          </p>
        </div>

        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="font-mono text-[11px] font-medium">02 / ALLOCATION</span>
            <LayersIcon className="h-4 w-4" />
          </div>
          <h2 className="mt-3 text-sm font-semibold text-zinc-950">
            Automated Stock Reservation
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
            Supplies are reserved across permanent collection centres and verified
            temporary volunteer listings with real-time fulfillment tracking.
          </p>
        </div>

        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="font-mono text-[11px] font-medium">03 / GOVERNANCE</span>
            <ShieldCheckIcon className="h-4 w-4" />
          </div>
          <h2 className="mt-3 text-sm font-semibold text-zinc-950">
            Verified Chain of Custody
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
            Inventory owners verify field volunteers, adjust stock levels, and audit
            every addition, removal, reservation, and fulfillment event.
          </p>
        </div>
      </section>

      {/* Role Workspaces */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-md border border-zinc-200 bg-white p-5">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <MapPinIcon className="h-4 w-4 text-sky-700" />
                <h2 className="text-sm font-semibold text-zinc-950">
                  Field Volunteer Workspace
                </h2>
              </div>
              <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 uppercase">
                Role: Volunteer
              </span>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-zinc-600">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                <span>Submit relief requests with coordinates and max distance radius</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                <span>Monitor allocation progress and fulfill or release reservations</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                <span>List extra temporary supplies once verified by an inventory owner</span>
              </li>
            </ul>
          </div>
          <div className="mt-5 border-t border-zinc-100 pt-3">
            <Link
              to={isAuthenticated ? '/volunteer' : '/signup?role=volunteer'}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800"
            >
              <span>{isAuthenticated ? 'Open Volunteer Console' : 'Create Volunteer Account'}</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-md border border-zinc-200 bg-white p-5">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <PackageIcon className="h-4 w-4 text-sky-700" />
                <h2 className="text-sm font-semibold text-zinc-950">
                  Collection Centre Workspace
                </h2>
              </div>
              <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 uppercase">
                Role: Owner
              </span>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-zinc-600">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                <span>Monitor total, available, and reserved stock levels in real time</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                <span>Add incoming stock, remove dispatched units, and audit ledger entries</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                <span>Verify field volunteer accounts and manage active reservations</span>
              </li>
            </ul>
          </div>
          <div className="mt-5 border-t border-zinc-100 pt-3">
            <Link
              to={isAuthenticated ? '/owner' : '/signup?role=inventory'}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800"
            >
              <span>{isAuthenticated ? 'Open Centre Console' : 'Register Collection Centre'}</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
