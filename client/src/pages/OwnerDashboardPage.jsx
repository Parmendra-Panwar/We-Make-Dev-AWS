import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'
import {
  clearInventoryError,
  clearInventorySuccess,
  fetchMyInventory,
  updateInventoryStock,
  verifyVolunteer,
} from '../features/inventory/inventorySlice'
import { TRANSACTION_TYPES } from '../constants/statusLabels'
import { formatCoordinates, formatDateTime } from '../utils/formatters'

export default function OwnerDashboardPage() {
  const dispatch = useDispatch()
  const { centre, verifiedVolunteers, loading, actionLoading, error, successMessage } =
    useSelector((state) => state.inventory)

  const [stockDelta, setStockDelta] = useState('')
  const [volunteerIdInput, setVolunteerIdInput] = useState('')
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    dispatch(fetchMyInventory())
  }, [dispatch])

  const handleStockAdjust = async (transactionType) => {
    setLocalError('')
    const quantity = Number(stockDelta)

    if (!quantity || quantity <= 0) {
      setLocalError('Please enter a positive stock quantity.')
      return
    }

    if (
      transactionType === TRANSACTION_TYPES.STOCK_REMOVED &&
      centre?.availableStock !== undefined &&
      quantity > centre.availableStock
    ) {
      setLocalError('Cannot remove more than the currently available stock.')
      return
    }

    const resultAction = await dispatch(
      updateInventoryStock({ quantity, transactionType })
    )
    if (updateInventoryStock.fulfilled.match(resultAction)) {
      setStockDelta('')
    }
  }

  const handleVerifySubmit = async (e) => {
    e.preventDefault()
    setLocalError('')

    const trimmedId = volunteerIdInput.trim()
    if (!trimmedId) {
      setLocalError('Please enter a Volunteer ID to verify.')
      return
    }

    const resultAction = await dispatch(
      verifyVolunteer({ volunteerId: trimmedId, status: 'verified' })
    )
    if (verifyVolunteer.fulfilled.match(resultAction)) {
      setVolunteerIdInput('')
    }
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
          <button
            type="button"
            onClick={() => dispatch(fetchMyInventory())}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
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

      {successMessage && (
        <AlertBanner
          type="success"
          message={successMessage}
          onClose={() => dispatch(clearInventorySuccess())}
        />
      )}

      {(localError || error) && (
        <AlertBanner
          type="error"
          message={localError || error}
          onClose={() => {
            setLocalError('')
            dispatch(clearInventoryError())
          }}
        />
      )}

      {loading && !centre ? (
        <LoadingSpinner label="Loading collection centre inventory..." />
      ) : (
        <>
          {/* Collection Centre Summary */}
          <div className="grid gap-6 md:grid-cols-4">
            <Card title="Collection Centre" className="md:col-span-1">
              <p className="text-base font-semibold text-slate-900">
                {centre?.name || 'Collection Centre'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {formatCoordinates(centre?.location)}
              </p>
              {centre?.inventoryId && (
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  ID: {centre.inventoryId}
                </p>
              )}
            </Card>

            <Card title="Total Stock">
              <p className="text-3xl font-bold text-slate-900">{centre?.totalStock ?? 0}</p>
              <p className="mt-1 text-xs text-slate-500">All units on record</p>
            </Card>

            <Card title="Available Stock">
              <p className="text-3xl font-bold text-emerald-700">
                {centre?.availableStock ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-500">Ready for new requests</p>
            </Card>

            <Card title="Reserved Stock">
              <p className="text-3xl font-bold text-amber-700">
                {centre?.reservedStock ?? 0}
              </p>
              <Link
                to="/reservations"
                className="mt-1 inline-block text-xs font-semibold text-sky-700 hover:text-sky-800"
              >
                Manage reservations →
              </Link>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Adjust Stock */}
            <Card
              title="Update Stock"
              subtitle="Add incoming supplies or remove distributed stock."
            >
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
                    disabled={actionLoading}
                    onClick={() => handleStockAdjust(TRANSACTION_TYPES.STOCK_ADDED)}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Add Stock
                  </button>
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleStockAdjust(TRANSACTION_TYPES.STOCK_REMOVED)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Remove Stock
                  </button>
                </div>
              </div>
            </Card>

            {/* Verify Volunteers */}
            <Card
              title="Verify Volunteer"
              subtitle="Enter a volunteer ID to approve their registration for sharing items."
            >
              <form onSubmit={handleVerifySubmit} className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={volunteerIdInput}
                    onChange={(e) => setVolunteerIdInput(e.target.value)}
                    placeholder="Enter volunteer ID"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
                  >
                    Verify
                  </button>
                </div>
              </form>

              <div className="mt-4">
                {verifiedVolunteers.length === 0 ? (
                  <EmptyState
                    title="No volunteers verified in this session"
                    description="Verified volunteer records returned by the API will appear here."
                  />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {verifiedVolunteers.map((vol) => (
                      <li
                        key={vol.volunteerId}
                        className="flex items-center justify-between gap-3 py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">{vol.name || vol.email}</p>
                          <p className="text-xs text-slate-500">
                            ID: <span className="font-mono">{vol.volunteerId}</span> • Verified:{' '}
                            {formatDateTime(vol.verifiedAt)}
                          </p>
                        </div>
                        <StatusBadge
                          status={vol.verificationStatus || 'verified'}
                          label={vol.verificationStatus || 'verified'}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
