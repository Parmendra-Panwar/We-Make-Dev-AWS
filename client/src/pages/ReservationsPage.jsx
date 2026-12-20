import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'
import { SearchIcon } from '../components/common/Icons'
import {
  clearReservationsError,
  clearReservationsSuccess,
  fetchIncomingReservations,
  fetchReservationsByRequest,
  fulfillReservation,
  releaseReservation,
} from '../features/reservations/reservationsSlice'
import { fetchMyRequests } from '../features/requests/requestsSlice'
import { USER_ROLES } from '../constants/statusLabels'

const STATUS_FILTERS = ['all', 'reserved', 'fulfilled', 'released']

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
  const [statusFilter, setStatusFilter] = useState('all')
  const isVolunteer = user?.accountType === USER_ROLES.VOLUNTEER
  const isInventory = user?.accountType === USER_ROLES.INVENTORY
  const [viewMode, setViewMode] = useState(activeRequestId ? 'byRequest' : 'incoming')

  useEffect(() => {
    if (isInventory) {
      dispatch(fetchIncomingReservations())
    } else if (isVolunteer) {
      if (requests.length === 0) {
        dispatch(fetchMyRequests())
      }
      if (viewMode === 'incoming') {
        dispatch(fetchIncomingReservations())
      }
    }
  }, [dispatch, isInventory, isVolunteer, requests.length, viewMode])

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

  const filteredReservations = useMemo(() => {
    if (statusFilter === 'all') return reservations
    return reservations.filter((r) => String(r.status || '').toLowerCase() === statusFilter)
  }, [reservations, statusFilter])

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-200 pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
          Reservations &amp; Allocation
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          Look up supply reservations by Request ID to fulfill or release allocated units.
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

      {isVolunteer && (
        <div className="flex items-center gap-2 border-b border-zinc-200 pb-3">
          <button
            type="button"
            onClick={() => setViewMode('incoming')}
            className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'incoming'
                ? 'bg-zinc-950 text-white'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            Incoming (Temporary Inventory)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('byRequest')}
            className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'byRequest'
                ? 'bg-zinc-950 text-white'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            Lookup by Request ID
          </button>
        </div>
      )}

      {isVolunteer && viewMode === 'byRequest' && (
        <Card
          title="Lookup Reservations"
          subtitle="Enter a Request ID or select from your active relief requests."
        >
        <div className="space-y-3">
          {isVolunteer && requests.length > 0 && (
            <div>
              <label htmlFor="select-request" className="block text-xs font-medium text-zinc-700">
                Quick Select Request
              </label>
              <select
                id="select-request"
                value={requestIdInput}
                onChange={(e) => handleSelectRequest(e.target.value)}
                className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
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
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={requestIdInput}
                onChange={(e) => setRequestIdInput(e.target.value)}
                placeholder="Enter Request ID (e.g. req_...)"
                className="w-full rounded border border-zinc-300 bg-white py-2 pr-3 pl-8 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !requestIdInput.trim()}
              className="rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Load Reservations'}
            </button>
          </form>
        </div>
      </Card>
      )}

      <Card
        title={
          isInventory || viewMode === 'incoming'
            ? 'Incoming Reservation Requests'
            : 'Reservation Ledger'
        }
        subtitle={
          activeRequestId
            ? `Showing reservations for request ${activeRequestId}`
            : isInventory
              ? 'Reservations placed against your inventory. Fulfill to confirm handover or release to return stock.'
              : viewMode === 'incoming'
                ? 'Reservations placed against your shared temporary inventory.'
                : undefined
        }
        noPadding
        action={
          reservations.length > 0 && (
            <div className="flex items-center gap-1 rounded border border-zinc-200 bg-zinc-50 p-0.5">
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded px-2 py-1 text-[11px] font-medium capitalize transition-colors ${
                    statusFilter === status
                      ? 'bg-white text-zinc-950 shadow-2xs ring-1 ring-zinc-200'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          )
        }
      >
        {loading ? (
          <LoadingSpinner label="Loading reservations..." />
        ) : filteredReservations.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title={reservations.length === 0 ? 'No reservations found' : 'No matching reservations'}
              description={
                reservations.length === 0
                  ? isInventory || viewMode === 'incoming'
                    ? 'There are no reservation requests for your inventory yet.'
                    : 'Enter or select a Request ID above to view its reservations.'
                  : 'Try changing the status filter above.'
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">Reservation ID</th>
                  <th className="px-4 py-2.5">Inventory Source</th>
                  <th className="px-4 py-2.5">Quantity</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {filteredReservations.map((res) => (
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
                            onClick={() => dispatch(fulfillReservation(res.reservationId))}
                            className="rounded bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50"
                          >
                            Fulfill
                          </button>
                          <button
                            type="button"
                            disabled={actionLoadingId === res.reservationId}
                            onClick={() => dispatch(releaseReservation(res.reservationId))}
                            className="rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50"
                          >
                            Release
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-zinc-400">Completed</span>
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
