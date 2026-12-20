import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'
import {
  clearReservationsError,
  updateReservationInState,
} from '../features/reservations/reservationsSlice'
import { USER_ROLES } from '../constants/statusLabels'

export default function ReservationsPage() {
  const { user } = useSelector((state) => state.auth)
  const { items: reservations, loading, error } = useSelector((state) => state.reservations)
  const dispatch = useDispatch()
  const [actionMessage, setActionMessage] = useState('')

  const isOwner = user?.role === USER_ROLES.OWNER

  const handleStatusChange = (id, nextStatus) => {
    dispatch(updateReservationInState({ id, status: nextStatus }))
    setActionMessage(`Reservation marked as ${nextStatus}.`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reservations</h1>
        <p className="mt-1 text-sm text-slate-600">
          {isOwner
            ? 'Review reservations linked to your collection centre and fulfill or release them.'
            : 'Track reservations associated with your relief requests.'}
        </p>
      </div>

      {actionMessage && (
        <AlertBanner
          type="success"
          message={actionMessage}
          onClose={() => setActionMessage('')}
        />
      )}

      {error && (
        <AlertBanner
          type="error"
          message={error}
          onClose={() => dispatch(clearReservationsError())}
        />
      )}

      <Card>
        {loading ? (
          <LoadingSpinner label="Loading reservations..." />
        ) : reservations.length === 0 ? (
          <EmptyState
            title="No reservations found"
            description="Reservations will appear here when supplies are reserved for a request."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {reservations.map((res) => (
              <li
                key={res.id}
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
                    {res.request_id ? `Request: ${res.request_id}` : 'Relief reservation'}
                  </p>
                </div>

                {res.status === 'active' && (
                  <div className="flex items-center gap-2">
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(res.id, 'fulfilled')}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Fulfill
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleStatusChange(res.id, 'released')}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
