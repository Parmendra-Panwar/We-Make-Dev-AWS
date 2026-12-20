import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatCard from '../components/common/StatCard'
import StatusBadge from '../components/common/StatusBadge'
import {
  ArrowRightIcon,
  ClipboardListIcon,
  LayersIcon,
  MapPinIcon,
  PlusCircleIcon,
  ShareIcon,
  ShieldCheckIcon,
} from '../components/common/Icons'
import { fetchMyRequests } from '../features/requests/requestsSlice'
import { formatCoordinates, formatDateTime } from '../utils/formatters'
import { VERIFICATION_STATUS } from '../constants/statusLabels'

export default function VolunteerDashboardPage() {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const { items: requests, loading: requestsLoading } = useSelector((state) => state.requests)
  const { items: listings, loading: listingsLoading } = useSelector((state) => state.listings)

  useEffect(() => {
    dispatch(fetchMyRequests())
  }, [dispatch])

  const verificationStatus = user?.verificationStatus || VERIFICATION_STATUS.PENDING
  const isVerified = verificationStatus === VERIFICATION_STATUS.VERIFIED

  const stats = useMemo(() => {
    const totalRequested = requests.reduce((sum, r) => sum + (Number(r.requestedQuantity) || 0), 0)
    const totalSecured = requests.reduce(
      (sum, r) => sum + (Number(r.reservedQuantity) || 0) + (Number(r.fulfilledQuantity) || 0),
      0
    )
    const activeRequests = requests.filter(
      (r) => r.status !== 'fulfilled' && r.status !== 'unfulfilled'
    ).length
    const sharedAvailable = listings.reduce(
      (sum, l) => sum + (Number(l.availableStock ?? l.quantity) || 0),
      0
    )
    return { totalRequested, totalSecured, activeRequests, sharedAvailable }
  }, [requests, listings])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
              Volunteer Field Operations
            </h1>
            <StatusBadge
              status={verificationStatus}
              label={isVerified ? 'Verified Volunteer' : 'Pending Verification'}
            />
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
            <MapPinIcon className="h-3.5 w-3.5 text-zinc-400" />
            <span className="font-mono">{formatCoordinates(user?.location)}</span>
            <span className="text-zinc-300">•</span>
            <span>Coordinate relief requests, track reservations, and share extra stock</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/share-items"
            className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            <ShareIcon className="h-3.5 w-3.5" />
            <span>Share Extra Items</span>
          </Link>
          <Link
            to="/requests/new"
            className="inline-flex items-center gap-1.5 rounded bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <PlusCircleIcon className="h-3.5 w-3.5" />
            <span>New Relief Request</span>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Relief Requests"
          value={requests.length}
          icon={<ClipboardListIcon className="h-4 w-4" />}
          subtext={`${stats.activeRequests} active in pipeline`}
        />
        <StatCard
          label="Units Requested"
          value={stats.totalRequested}
          tone="sky"
          icon={<LayersIcon className="h-4 w-4" />}
          subtext="Cumulative units requested"
        />
        <StatCard
          label="Reserved & Fulfilled"
          value={stats.totalSecured}
          tone="emerald"
          icon={<ShieldCheckIcon className="h-4 w-4" />}
          subtext="Units allocated or delivered"
        />
        <StatCard
          label="Shared Stock"
          value={stats.sharedAvailable}
          tone={isVerified ? 'default' : 'amber'}
          icon={<ShareIcon className="h-4 w-4" />}
          subtext={`${listings.length} active session listings`}
        />
      </div>

      {/* Relief Requests Table */}
      <Card
        title="Recent Relief Requests"
        subtitle="Track requested quantities, reserved allocations, and fulfillment progress."
        noPadding
        action={
          <Link
            to="/requests"
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800"
          >
            <span>View all requests</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        }
      >
        {requestsLoading ? (
          <LoadingSpinner label="Loading relief requests..." />
        ) : requests.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No relief requests yet"
              description="Submit a relief request when you need winter supplies nearby."
              action={
                <Link
                  to="/requests/new"
                  className="inline-block rounded bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
                >
                  Create Relief Request
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">Request ID</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Allocation (Req / Res / Ful)</th>
                  <th className="px-4 py-2.5">Coordinates</th>
                  <th className="px-4 py-2.5">Created</th>
                  <th className="px-5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {requests.slice(0, 6).map((req) => {
                  const requested = Number(req.requestedQuantity) || 0
                  const reserved = Number(req.reservedQuantity) || 0
                  const fulfilled = Number(req.fulfilledQuantity) || 0
                  const pct =
                    requested > 0
                      ? Math.min(100, Math.round(((reserved + fulfilled) / requested) * 100))
                      : 0

                  return (
                    <tr key={req.requestId} className="hover:bg-zinc-50/70">
                      <td className="px-5 py-3 font-mono text-[11px] font-medium text-zinc-900">
                        {req.requestId}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono font-medium text-zinc-900 tabular-nums">
                            {requested} / {reserved} / {fulfilled}
                          </span>
                          <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100 sm:block">
                            <div
                              className="h-full bg-sky-600"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-zinc-500">
                        {formatCoordinates(req.location)}
                      </td>
                      <td className="px-4 py-3 text-zinc-500 tabular-nums">
                        {formatDateTime(req.createdAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          to={`/requests/${req.requestId}`}
                          className="font-semibold text-sky-700 hover:text-sky-800"
                        >
                          Inspect →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Bottom Row: Shared Listings & Volunteer Verification */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card
          title="My Shared Item Listings"
          subtitle="Temporary extra supplies listed in this session."
          className="lg:col-span-2"
          noPadding
          action={
            <Link
              to="/share-items"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800"
            >
              <span>Manage listings</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {listingsLoading ? (
            <LoadingSpinner label="Loading shared listings..." />
          ) : listings.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No shared listings in this session"
                description="Verified volunteers can list extra supplies with quantity, coordinates, and expiry date."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 uppercase">
                  <tr>
                    <th className="px-5 py-2.5">Quantity</th>
                    <th className="px-4 py-2.5">Available</th>
                    <th className="px-4 py-2.5">Expires</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white">
                  {listings.slice(0, 5).map((item) => (
                    <tr key={item.temporaryInventoryId} className="hover:bg-zinc-50/70">
                      <td className="px-5 py-2.5 font-mono font-semibold text-zinc-900 tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-zinc-600 tabular-nums">
                        {item.availableStock ?? item.quantity}
                      </td>
                      <td className="px-4 py-2.5 text-zinc-500 tabular-nums">
                        {formatDateTime(item.expiryDate)}
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        <StatusBadge
                          status={item.status || 'available'}
                          label={item.status || 'available'}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card
          title="Field Identity & Access"
          subtitle="Share your Volunteer ID with an inventory owner for verification."
        >
          <div className="space-y-3 text-xs">
            <div className="rounded border border-zinc-200 bg-zinc-50 p-3 space-y-2">
              <div>
                <span className="block text-[10px] font-medium text-zinc-400 uppercase">
                  Volunteer ID
                </span>
                <span className="mt-0.5 block font-mono text-[11px] font-semibold text-zinc-900 break-all">
                  {user?.id || user?.volunteerId || '—'}
                </span>
              </div>
              <div className="border-t border-zinc-200 pt-2">
                <span className="block text-[10px] font-medium text-zinc-400 uppercase">
                  Email
                </span>
                <span className="mt-0.5 block font-medium text-zinc-800">
                  {user?.email || '—'}
                </span>
              </div>
              <div className="border-t border-zinc-200 pt-2">
                <span className="block text-[10px] font-medium text-zinc-400 uppercase">
                  Sharing Access
                </span>
                <span className="mt-0.5 block font-medium text-zinc-800">
                  {isVerified
                    ? 'Authorized to publish temporary stock'
                    : 'Pending owner verification'}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
