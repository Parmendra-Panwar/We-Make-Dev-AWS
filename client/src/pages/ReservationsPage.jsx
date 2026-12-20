import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'
import {
  clearReservationsError,
  clearReservationsSuccess,
  fetchReservationsByRequest,
  fulfillReservation,
  releaseReservation,
} from '../features/reservations/reservationsSlice'
import { fetchMyRequests } from '../features/requests/requestsSlice'
import { USER_ROLES } from '../constants/statusLabels'

export default function ReservationsPage() {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const { items: requests } = useSelector((state) => state.requests)
  const {
    items: reservations,
    activeRequestId,
    loading,
    actionLoadingId,
    error,
    successMessage,
  } = useSelector((state) => state.reservations)

  const [requestIdInput, setRequestIdInput] = useState(activeRequestId || '')
  const isVolunteer = user?.accountType === USER_ROLES.VOLUNTEER

  useEffect(() => {
    if (isVolunteer && requests.length === 0) {
      dispatch(fetchMyRequests())
    }
  }, [dispatch, isVolunteer, requests.length])

  const handleLookup = (e) => {
    e.preventDefault()
    const trimmed = requestIdInput.trim()
    if (!trimmed) return
    dispatch(fetchReservationsByRequest(trimmed))
  }

  const handleSelectRequest = (id) => {
    setRequestIdInput(id)
    if (id) {
      dispatch(fetchReservationsByRequest(id))
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reservations</h1>
        <p className="mt-1 text-sm text-slate-600">
          Look up reservations by Request ID and fulfill or release reserved supplies.
        </p>
      </div>

      {successMessage && (
        <AlertBanner
          type="success"
          message={successMessage}
          onClose={() => dispatch(clearReservationsSuccess())}
        />
      )}

      {error && (
        <AlertBanner
          type="error"
          message={error}
          onClose={() => dispatch(clearReservationsError())}
        />
      )}

      <Card title="Find Reservations by Request ID">
        <div className="space-y-3">
          {isVolunteer && requests.length > 0 && (
            <div>
              <label htmlFor="select-request" className="block text-xs font-medium text-slate-500">
                Or select one of your requests
              </label>
              <select
                id="select-request"
                value={requestIdInput}
                onChange={(e) => handleSelectRequest(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              >
                <option value="">-- Select a request --</option>
                {requests.map((req) => (
                  <option key={req.requestId} value={req.requestId}>
                    {req.requestId} — Qty: {req.requestedQuantity} ({req.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          <form onSubmit={handleLookup} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={requestIdInput}
              onChange={(e) => setRequestIdInput(e.target.value)}
              placeholder="Enter Request ID"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !requestIdInput.trim()}
              className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Load Reservations'}
            </button>
          </form>
        </div>
      </Card>

      <Card
        title="Reservation List"
        subtitle={activeRequestId ? `Showing reservations for request ${activeRequestId}` : undefined}
      >
        {loading ? (
          <LoadingSpinner label="Loading reservations..." />
        ) : reservations.length === 0 ? (
          <EmptyState
            title="No reservations loaded"
            description="Enter or select a Request ID above to view its reservations."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {reservations.map((res) => (
              <li
                key={res.reservationId}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-slate-900">
                      Quantity: {res.quantity}
                    </span>
                    <StatusBadge status={res.status} label={res.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Inventory type: {res.inventoryType || 'unknown'} • Reservation ID:{' '}
                    <span className="font-mono">{res.reservationId}</span>
                  </p>
                </div>

                {res.status === 'reserved' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={actionLoadingId === res.reservationId}
                      onClick={() => dispatch(fulfillReservation(res.reservationId))}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Fulfill
                    </button>
                    <button
                      type="button"
                      disabled={actionLoadingId === res.reservationId}
                      onClick={() => dispatch(releaseReservation(res.reservationId))}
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
