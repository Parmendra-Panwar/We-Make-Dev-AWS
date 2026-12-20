import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Volunteer Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your winter relief requests and shared extra items.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/requests/new"
            className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
          >
            New Relief Request
          </Link>
          <Link
            to="/share-items"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Share Extra Items
          </Link>
        </div>
      </div>

      {/* Profile & Verification Status */}
      <Card
        title="Volunteer Profile & Verification"
        action={
          <StatusBadge
            status={verificationStatus}
            label={isVerified ? 'Verified Volunteer' : 'Verification Pending'}
          />
        }
      >
        <div className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <span className="block text-xs font-medium text-slate-500">Email</span>
            <span className="font-medium text-slate-900">{user?.email || '—'}</span>
          </div>
          <div>
            <span className="block text-xs font-medium text-slate-500">Volunteer ID</span>
            <span className="font-mono text-xs font-medium text-slate-900">
              {user?.id || user?.volunteerId || '—'}
            </span>
          </div>
          <div>
            <span className="block text-xs font-medium text-slate-500">Sharing Access</span>
            <span className="font-medium text-slate-900">
              {isVerified
                ? 'Enabled'
                : 'Available after verification by an inventory owner'}
            </span>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Relief Requests */}
        <Card
          title="My Relief Requests"
          subtitle="Track requested quantities and reservation progress."
          action={
            <Link to="/requests" className="text-sm font-medium text-sky-700 hover:text-sky-800">
              View all
            </Link>
          }
        >
          {requestsLoading ? (
            <LoadingSpinner label="Loading requests..." />
          ) : requests.length === 0 ? (
            <EmptyState
              title="No relief requests yet"
              description="Submit a relief request when you need winter supplies nearby."
              action={
                <Link
                  to="/requests/new"
                  className="inline-block rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800"
                >
                  Create Request
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {requests.slice(0, 4).map((req) => (
                <li key={req.requestId} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <Link
                      to={`/requests/${req.requestId}`}
                      className="text-sm font-semibold text-slate-900 hover:text-sky-700"
                    >
                      Requested: {req.requestedQuantity} units
                    </Link>
                    <p className="text-xs text-slate-500">
                      Reserved: {req.reservedQuantity ?? 0} • Fulfilled: {req.fulfilledQuantity ?? 0} •{' '}
                      {formatCoordinates(req.location)}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Temporary Item Listings */}
        <Card
          title="My Shared Item Listings"
          subtitle="Temporary extra supplies listed in this session."
          action={
            <Link to="/share-items" className="text-sm font-medium text-sky-700 hover:text-sky-800">
              Manage
            </Link>
          }
        >
          {listingsLoading ? (
            <LoadingSpinner label="Loading shared listings..." />
          ) : listings.length === 0 ? (
            <EmptyState
              title="No shared listings yet"
              description="Verified volunteers can list extra supplies with a quantity, location, and expiry date."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {listings.slice(0, 4).map((item) => (
                <li
                  key={item.temporaryInventoryId}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Quantity: {item.quantity} (Available: {item.availableStock ?? item.quantity})
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatCoordinates(item.location)} • Expires: {formatDateTime(item.expiryDate)}
                    </p>
                  </div>
                  <StatusBadge status={item.status || 'available'} label={item.status || 'available'} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
