import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'

export default function RequestDetailsPage() {
  const { id } = useParams()
  const { items, currentRequest, loading } = useSelector((state) => state.requests)
  const { items: reservations } = useSelector((state) => state.reservations)

  const request =
    items.find((r) => String(r.id) === String(id)) ||
    (currentRequest && String(currentRequest.id) === String(id) ? currentRequest : null)

  const relatedReservations = reservations.filter(
    (res) => String(res.request_id) === String(id)
  )

  if (loading) {
    return <LoadingSpinner label="Loading request details..." />
  }

  if (!request) {
    return (
      <EmptyState
        title="Request not found"
        description="We could not find details for this relief request."
        action={
          <Link
            to="/requests"
            className="inline-block rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
          >
            Back to My Requests
          </Link>
        }
      />
    )
  }

  const requestedQty = Number(request.quantity) || 0
  const fulfilledQty = Number(request.fulfilled_quantity) || 0
  const reservedQty = Number(request.reserved_quantity) || 0
  const progressPercent =
    requestedQty > 0
      ? Math.min(100, Math.round(((fulfilledQty + reservedQty) / requestedQty) * 100))
      : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/requests" className="text-sm font-medium text-sky-700 hover:text-sky-800">
            ← Back to My Requests
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Request Details</h1>
        </div>
        <StatusBadge status={request.status} />
      </div>

      <Card title="Progress Summary">
        <div className="space-y-4">
          <div className="grid gap-4 text-sm sm:grid-cols-4">
            <div>
              <span className="block text-xs text-slate-500">Requested</span>
              <span className="text-lg font-semibold text-slate-900">{requestedQty}</span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Reserved</span>
              <span className="text-lg font-semibold text-slate-900">{reservedQty}</span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Fulfilled</span>
              <span className="text-lg font-semibold text-slate-900">{fulfilledQty}</span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Search Area</span>
              <span className="font-medium text-slate-900">
                {request.location} ({request.max_distance} km)
              </span>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs text-slate-500">
              <span>Reserved / Fulfilled Progress</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-sky-600 transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      <Card title="Related Reservations" subtitle="Supplies reserved for this request.">
        {relatedReservations.length === 0 ? (
          <EmptyState
            title="No reservations linked yet"
            description="Reservations appear here once nearby supplies are matched to this request."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {relatedReservations.map((res) => (
              <li key={res.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">Quantity: {res.quantity}</p>
                  <p className="text-xs text-slate-500">
                    Source: {res.source_name || 'Collection Centre'}
                  </p>
                </div>
                <StatusBadge status={res.status} label={res.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
