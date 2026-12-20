import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'
import { clearRequestsError, fetchMyRequests } from '../features/requests/requestsSlice'
import { formatCoordinates, formatDateTime } from '../utils/formatters'

export default function RequestsPage() {
  const dispatch = useDispatch()
  const { items: requests, loading, error } = useSelector((state) => state.requests)

  useEffect(() => {
    dispatch(fetchMyRequests())
  }, [dispatch])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Relief Requests</h1>
          <p className="mt-1 text-sm text-slate-600">
            View all submitted requests, quantities, and reservation progress.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => dispatch(fetchMyRequests())}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
          <Link
            to="/requests/new"
            className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
          >
            New Request
          </Link>
        </div>
      </div>

      {error && (
        <AlertBanner
          type="error"
          message={error}
          onClose={() => dispatch(clearRequestsError())}
        />
      )}

      {loading ? (
        <LoadingSpinner label="Loading your requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No relief requests found"
          description="You have not submitted any winter relief requests yet."
          action={
            <Link
              to="/requests/new"
              className="inline-block rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
            >
              Create Relief Request
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4">
          {requests.map((req) => (
            <Card key={req.requestId}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-base font-semibold text-slate-900">
                      Requested Quantity: {req.requestedQuantity}
                    </h2>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="text-sm text-slate-600">
                    Coordinates: {formatCoordinates(req.location)} • Max search distance:{' '}
                    {req.maxDistanceKm} km
                  </p>
                  <p className="text-xs text-slate-500">
                    Reserved: {req.reservedQuantity ?? 0} • Fulfilled: {req.fulfilledQuantity ?? 0}{' '}
                    • Created: {formatDateTime(req.createdAt)}
                  </p>
                </div>
                <Link
                  to={`/requests/${req.requestId}`}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  View Details
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
