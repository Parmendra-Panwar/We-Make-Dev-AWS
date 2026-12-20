import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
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
              className="inline-block rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
            >
              Back to My Requests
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/requests" className="text-sm font-medium text-sky-700 hover:text-sky-800">
            ← Back to My Requests
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Request Details</h1>
          <p className="font-mono text-xs text-slate-500">ID: {request.requestId}</p>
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
                {formatCoordinates(request.location)} ({request.maxDistanceKm} km)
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

          <p className="text-xs text-slate-500">
            Created: {formatDateTime(request.createdAt)} • Last updated:{' '}
            {formatDateTime(request.updatedAt)}
          </p>
        </div>
      </Card>

      <Card title="Related Reservations" subtitle="Supplies reserved for this request.">
        {reservationsLoading ? (
          <LoadingSpinner label="Loading reservations..." />
        ) : reservations.length === 0 ? (
          <EmptyState
            title="No reservations linked yet"
            description="Reservations appear here once nearby supplies are allocated to this request."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {reservations.map((res) => (
              <li
                key={res.reservationId}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      Quantity: {res.quantity}
                    </span>
                    <StatusBadge status={res.status} label={res.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Source type: {res.inventoryType || 'unknown'} • Reservation ID:{' '}
                    <span className="font-mono">{res.reservationId}</span>
                  </p>
                </div>

                {res.status === 'reserved' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={actionLoadingId === res.reservationId}
                      onClick={() => handleFulfill(res.reservationId)}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Fulfill
                    </button>
                    <button
                      type="button"
                      disabled={actionLoadingId === res.reservationId}
                      onClick={() => handleRelease(res.reservationId)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Release
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
