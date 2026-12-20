import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'
import {
  clearInventoryError,
  setInventoryCentre,
  setInventoryError,
  setPendingVolunteers,
  setTransactions,
} from '../features/inventory/inventorySlice'

export default function OwnerDashboardPage() {
  const { centre, pendingVolunteers, transactions, loading, error } = useSelector(
    (state) => state.inventory
  )
  const { items: reservations } = useSelector((state) => state.reservations)
  const dispatch = useDispatch()

  const [stockDelta, setStockDelta] = useState('')
  const [feedback, setFeedback] = useState('')

  const currentStock = centre?.stock ?? 0

  const handleStockAdjust = (mode) => {
    setFeedback('')
    const amount = Number(stockDelta)
    if (!amount || amount <= 0) {
      dispatch(setInventoryError('Please enter a positive stock quantity.'))
      return
    }

    if (mode === 'remove' && amount > currentStock) {
      dispatch(setInventoryError('Cannot remove more stock than is currently available.'))
      return
    }

    const updatedStock = mode === 'add' ? currentStock + amount : currentStock - amount
    dispatch(
      setInventoryCentre({
        name: centre?.name || 'Collection Centre',
        location: centre?.location || 'Location not set',
        ...centre,
        stock: updatedStock,
      })
    )

    dispatch(
      setTransactions([
        {
          id: `tx-${Date.now()}`,
          type: mode === 'add' ? 'stock_added' : 'stock_removed',
          quantity: amount,
          timestamp: new Date().toISOString(),
        },
        ...transactions,
      ])
    )

    setStockDelta('')
    setFeedback(
      mode === 'add' ? `Added ${amount} units to stock.` : `Removed ${amount} units from stock.`
    )
  }

  const handleVerifyVolunteer = (volunteerId) => {
    dispatch(
      setPendingVolunteers(pendingVolunteers.filter((vol) => vol.id !== volunteerId))
    )
    setFeedback('Volunteer registration verified.')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory Owner Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage collection centre stock, verify volunteers, and review reservations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/reservations"
            className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
          >
            Manage Reservations
          </Link>
          <Link
            to="/transactions"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Transaction History
          </Link>
        </div>
      </div>

      {feedback && (
        <AlertBanner type="success" message={feedback} onClose={() => setFeedback('')} />
      )}
      {error && (
        <AlertBanner
          type="error"
          message={error}
          onClose={() => dispatch(clearInventoryError())}
        />
      )}

      {/* Collection Centre Summary */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card title="Collection Centre">
          <p className="text-base font-semibold text-slate-900">
            {centre?.name || 'Collection Centre'}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {centre?.location || 'Connect API to load centre details'}
          </p>
        </Card>

        <Card title="Current Stock">
          <p className="text-3xl font-bold text-slate-900">{currentStock}</p>
          <p className="mt-1 text-xs text-slate-500">Available units in inventory</p>
        </Card>

        <Card title="Active Reservations">
          <p className="text-3xl font-bold text-slate-900">{reservations.length}</p>
          <Link
            to="/reservations"
            className="mt-1 inline-block text-xs font-semibold text-sky-700 hover:text-sky-800"
          >
            View reservations →
          </Link>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Adjust Stock */}
        <Card title="Update Stock" subtitle="Add incoming donations or remove distributed stock.">
          <div className="space-y-4">
            <div>
              <label htmlFor="stock-qty" className="block text-sm font-medium text-slate-700">
                Quantity
              </label>
              <input
                id="stock-qty"
                type="number"
                min="1"
                value={stockDelta}
                onChange={(e) => setStockDelta(e.target.value)}
                placeholder="Enter quantity"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStockAdjust('add')}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Add Stock
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStockAdjust('remove')}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Remove Stock
              </button>
            </div>
          </div>
        </Card>

        {/* Verify Volunteers */}
        <Card
          title="Volunteer Verification"
          subtitle="Approve volunteer registrations so they can share extra items."
        >
          {loading ? (
            <LoadingSpinner label="Loading pending volunteers..." />
          ) : pendingVolunteers.length === 0 ? (
            <EmptyState
              title="No pending verifications"
              description="Volunteer registrations awaiting verification will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {pendingVolunteers.map((vol) => (
                <li key={vol.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{vol.name}</p>
                    <p className="text-xs text-slate-500">{vol.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status="pending" label="Pending" />
                    <button
                      type="button"
                      onClick={() => handleVerifyVolunteer(vol.id)}
                      className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
                    >
                      Verify
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
