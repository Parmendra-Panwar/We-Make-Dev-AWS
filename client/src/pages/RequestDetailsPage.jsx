import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatCard from '../components/common/StatCard'
import StatusBadge from '../components/common/StatusBadge'
import { fetchRequestById } from '../features/requests/requestsSlice'
import {
  clearReservationsError,
  clearReservationsSuccess,
  fetchReservationsByRequest,
  fulfillReservation,
  releaseReservation,
} from '../features/reservations/reservationsSlice'
import { formatCoordinates, formatDateTime } from '../utils/formatters'

export default function RequestDetailsPage() {
  const { id } = useParams()
  const dispatch = useDispatch()

  const { items, currentRequest, loading, error } = useSelector((state) => state.requests)
  const {
    items: reservations,
    loading: reservationsLoading,
    actionLoadingId,
    error: reservationsError,
    successMessage: reservationsSuccess,
  } = useSelector((state) => state.reservations)

  useEffect(() => {
    if (id) {
      dispatch(fetchRequestById(id))
      dispatch(fetchReservationsByRequest(id))
    }
  }, [dispatch, id])

  const request =
    (currentRequest && currentRequest.requestId === id ? currentRequest : null) ||
    items.find((r) => r.requestId === id)

  const handleFulfill = async (reservationId) => {
    const res = await dispatch(fulfillReservation(reservationId))
    if (fulfillReservation.fulfilled.match(res) && id) {
      dispatch(fetchRequestById(id))
    }
  }

  const handleRelease = async (reservationId) => {
    const res = await dispatch(releaseReservation(reservationId))
    if (releaseReservation.fulfilled.match(res) && id) {
      dispatch(fetchRequestById(id))
    }
  }

  if (loading && !request) {
    return <LoadingSpinner label="Loading request details..." />
  }

  if (!request) {
    return (
      <div className="space-y-4">
        {error && <AlertBanner type="error" message={error} />}
        <EmptyState
          title="Request not found"
          description="We could not find details for this relief request."
          action={
            <Link
              to="/requests"
              className="inline-block rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              Back to Relief Requests
            </Link>
          }
        />
      </div>
    )
  }

  const requestedQty = Number(request.requestedQuantity) || 0
  const fulfilledQty = Number(request.fulfilledQuantity) || 0
  const reservedQty = Number(request.reservedQuantity) || 0
  const progressPercent =
    requestedQty > 0
      ? Math.min(100, Math.round(((fulfilledQty + reservedQty) / requestedQty) * 100))
      : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <Link to="/requests" className="text-xs font-medium text-sky-700 hover:text-sky-800">
            ← Back to Relief Requests
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
              Request Details
            </h1>
            <span className="rounded border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] text-zinc-500">
              {request.requestId}
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            Created {formatDateTime(request.createdAt)} • Updated {formatDateTime(request.updatedAt)}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      {reservationsSuccess && (
        <AlertBanner
          type="success"
          message={reservationsSuccess}
          onClose={() => dispatch(clearReservationsSuccess())}
        />
      )}
      {reservationsError && (
        <AlertBanner
          type="error"
          message={reservationsError}
          onClose={() => dispatch(clearReservationsError())}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Requested" value={requestedQty} subtext="Total units needed" />
        <StatCard label="Reserved" value={reservedQty} tone="amber" subtext="Held at source nodes" />
        <StatCard label="Fulfilled" value={fulfilledQty} tone="emerald" subtext="Units delivered" />
        <StatCard
          label="Search Radius"
          value={`${request.maxDistanceKm} km`}
          tone="sky"
          subtext={<span className="font-mono">{formatCoordinates(request.location)}</span>}
        />
      </div>

      <Card title="Allocation Progress">
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-zinc-500">
            <span>Combined Reserved &amp; Fulfilled Coverage</span>
            <span className="font-mono font-semibold text-zinc-900 tabular-nums">
              {progressPercent}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-sm bg-zinc-100">
            <div
              className="h-full bg-sky-600 transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </Card>

      <Card
        title="Linked Reservations"
        subtitle="Supplies reserved from nearby collection centres and temporary listings."
        noPadding
      >
        {reservationsLoading ? (
          <LoadingSpinner label="Loading reservations..." />
        ) : reservations.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No reservations linked yet"
              description="Reservations appear here once nearby supplies are allocated to this request."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">Reservation ID</th>
                  <th className="px-4 py-2.5">Source Type</th>
                  <th className="px-4 py-2.5">Quantity</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {reservations.map((res) => (
                  <tr key={res.reservationId} className="hover:bg-zinc-50/70">
                    <td className="px-5 py-3 font-mono text-[11px] font-medium text-zinc-900">
                      {res.reservationId}
                    </td>
                    <td className="px-4 py-3 capitalize text-zinc-600">
                      {res.inventoryType || 'unknown'}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-zinc-900 tabular-nums">
                      {res.quantity} units
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={res.status} label={res.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      {res.status === 'reserved' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={actionLoadingId === res.reservationId}
                            onClick={() => handleFulfill(res.reservationId)}
                            className="rounded bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50"
                          >
                            Fulfill
                          </button>
                          <button
                            type="button"
                            disabled={actionLoadingId === res.reservationId}
                            onClick={() => handleRelease(res.reservationId)}
                            className="rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50"
                          >
                            Release
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-zinc-400">No actions</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
