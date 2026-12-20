import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatCard from '../components/common/StatCard'
import StatusBadge from '../components/common/StatusBadge'
import {
  ArrowRightIcon,
  HistoryIcon,
  LayersIcon,
  MapPinIcon,
  PackageIcon,
  RefreshIcon,
  ShieldCheckIcon,
} from '../components/common/Icons'
import {
  clearInventoryError,
  clearInventorySuccess,
  fetchInventoryTransactions,
  fetchMyInventory,
  updateInventoryStock,
  verifyVolunteer,
} from '../features/inventory/inventorySlice'
import { TRANSACTION_TYPES, TRANSACTION_TYPE_STYLES } from '../constants/statusLabels'
import { formatCoordinates, formatDateTime, formatTransactionType } from '../utils/formatters'

export default function OwnerDashboardPage() {
  const dispatch = useDispatch()
  const { centre, transactions, verifiedVolunteers, loading, actionLoading, error, successMessage } =
    useSelector((state) => state.inventory)

  const [stockMode, setStockMode] = useState(TRANSACTION_TYPES.STOCK_ADDED)
  const [stockDelta, setStockDelta] = useState('')
  const [volunteerIdInput, setVolunteerIdInput] = useState('')
  const [localError, setLocalError] = useState('')

  const loadData = () => {
    dispatch(fetchMyInventory())
    dispatch(fetchInventoryTransactions())
  }

  useEffect(() => {
    dispatch(fetchMyInventory())
    dispatch(fetchInventoryTransactions())
  }, [dispatch])

  const totalStock = centre?.totalStock ?? 0
  const availableStock = centre?.availableStock ?? 0
  const reservedStock = centre?.reservedStock ?? 0

  const fulfilledUnits = useMemo(() => {
    return transactions
      .filter((tx) => tx.transactionType === TRANSACTION_TYPES.STOCK_FULFILLED)
      .reduce((sum, tx) => sum + (Number(tx.quantity) || 0), 0)
  }, [transactions])

  const availablePct = totalStock > 0 ? Math.round((availableStock / totalStock) * 100) : 0
  const reservedPct = totalStock > 0 ? Math.round((reservedStock / totalStock) * 100) : 0
  const isLowStock = centre && availableStock <= 10

  const handleStockSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')
    const quantity = Number(stockDelta)

    if (!quantity || quantity <= 0) {
      setLocalError('Please enter a positive stock quantity.')
      return
    }

    if (
      stockMode === TRANSACTION_TYPES.STOCK_REMOVED &&
      centre?.availableStock !== undefined &&
      quantity > centre.availableStock
    ) {
      setLocalError('Cannot remove more than the currently available stock.')
      return
    }

    const resultAction = await dispatch(
      updateInventoryStock({ quantity, transactionType: stockMode })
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
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
              {centre?.name || 'Collection Centre Operations'}
            </h1>
            {centre?.inventoryId && (
              <span className="rounded border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] text-zinc-500">
                {centre.inventoryId}
              </span>
            )}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
            <MapPinIcon className="h-3.5 w-3.5 text-zinc-400" />
            <span className="font-mono">{formatCoordinates(centre?.location)}</span>
            <span className="text-zinc-300">•</span>
            <span>Real-time stock control, volunteer verification, and reservation dispatch</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            <HistoryIcon className="h-3.5 w-3.5" />
            <span>Ledger</span>
          </Link>
          <Link
            to="/reservations"
            className="inline-flex items-center gap-1.5 rounded bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <LayersIcon className="h-3.5 w-3.5" />
            <span>Manage Reservations</span>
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
          {/* KPI Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Stock"
              value={totalStock}
              icon={<PackageIcon className="h-4 w-4" />}
              subtext="Total units registered at centre"
            />
            <StatCard
              label="Available Stock"
              value={availableStock}
              tone={isLowStock ? 'rose' : 'emerald'}
              icon={<ShieldCheckIcon className="h-4 w-4" />}
              subtext={
                isLowStock ? (
                  <span className="font-medium text-rose-600">
                    Low stock threshold ({availablePct}% free)
                  </span>
                ) : (
                  <span>{availablePct}% of total stock ready</span>
                )
              }
            />
            <StatCard
              label="Reserved Stock"
              value={reservedStock}
              tone="amber"
              icon={<LayersIcon className="h-4 w-4" />}
              subtext={
                <span>
                  {reservedPct}% allocated to active requests
                </span>
              }
            />
            <StatCard
              label="Distributed Units"
              value={fulfilledUnits}
              tone="sky"
              icon={<HistoryIcon className="h-4 w-4" />}
              subtext={`Across ${transactions.length} ledger events`}
            />
          </div>

          {/* Operational Insights Row */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card
              title="Stock Allocation & Availability"
              subtitle="Distribution of current centre inventory capacity"
              className="lg:col-span-2"
            >
              <div className="space-y-4">
                <div className="flex h-3 w-full overflow-hidden rounded-sm bg-zinc-100">
                  <div
                    className="bg-emerald-600 transition-all"
                    style={{ width: `${availablePct}%` }}
                    title={`Available: ${availableStock}`}
                  />
                  <div
                    className="bg-amber-500 transition-all"
                    style={{ width: `${reservedPct}%` }}
                    title={`Reserved: ${reservedStock}`}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-zinc-100 pt-3 text-xs">
                  <div>
                    <div className="flex items-center gap-1.5 text-zinc-500">
                      <span className="h-2 w-2 rounded-xs bg-emerald-600" />
                      <span>Available</span>
                    </div>
                    <p className="mt-1 font-mono text-sm font-semibold text-zinc-950 tabular-nums">
                      {availableStock} ({availablePct}%)
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-zinc-500">
                      <span className="h-2 w-2 rounded-xs bg-amber-500" />
                      <span>Reserved</span>
                    </div>
                    <p className="mt-1 font-mono text-sm font-semibold text-zinc-950 tabular-nums">
                      {reservedStock} ({reservedPct}%)
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-zinc-500">
                      <span className="h-2 w-2 rounded-xs bg-zinc-300" />
                      <span>Status</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-zinc-950">
                      {availableStock === 0
                        ? 'Depleted'
                        : isLowStock
                          ? 'Low Reserve'
                          : 'Operational'}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card
              title="Geolocation Node"
              subtitle="Centre coordinates for proximity matching"
            >
              <div className="space-y-3 text-xs">
                <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-zinc-500 uppercase">
                      Latitude
                    </span>
                    <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                      {centre?.location?.lat !== undefined
                        ? Number(centre.location.lat).toFixed(4)
                        : '—'}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-zinc-200 pt-2">
                    <span className="text-[11px] font-medium text-zinc-500 uppercase">
                      Longitude
                    </span>
                    <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                      {centre?.location?.lon !== undefined
                        ? Number(centre.location.lon).toFixed(4)
                        : '—'}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-zinc-500">
                  Nearby volunteer relief requests automatically match against this node
                  when available stock is greater than zero.
                </p>
              </div>
            </Card>
          </div>

          {/* Stock Control & Volunteer Verification */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card
              title="Stock Adjustment"
              subtitle="Record incoming supply deliveries or manual stock removals."
            >
              <form onSubmit={handleStockSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-1.5 rounded border border-zinc-200 bg-zinc-50 p-1">
                  <button
                    type="button"
                    onClick={() => setStockMode(TRANSACTION_TYPES.STOCK_ADDED)}
                    className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      stockMode === TRANSACTION_TYPES.STOCK_ADDED
                        ? 'bg-white text-emerald-700 shadow-2xs ring-1 ring-zinc-200'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    + Add Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockMode(TRANSACTION_TYPES.STOCK_REMOVED)}
                    className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      stockMode === TRANSACTION_TYPES.STOCK_REMOVED
                        ? 'bg-white text-rose-700 shadow-2xs ring-1 ring-zinc-200'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    − Remove Stock
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="stock-qty" className="block text-xs font-medium text-zinc-700">
                      Quantity (Units)
                    </label>
                    <div className="flex items-center gap-1">
                      {[10, 25, 50].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setStockDelta(String(preset))}
                          className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-600 hover:bg-zinc-100"
                        >
                          +{preset}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="stock-qty"
                    type="number"
                    min="1"
                    value={stockDelta}
                    onChange={(e) => setStockDelta(e.target.value)}
                    placeholder="Enter unit quantity"
                    className="mt-1.5 w-full rounded border border-zinc-300 bg-white px-3 py-2 font-mono text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className={`w-full rounded px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
                    stockMode === TRANSACTION_TYPES.STOCK_ADDED
                      ? 'bg-emerald-700 hover:bg-emerald-800'
                      : 'bg-rose-700 hover:bg-rose-800'
                  }`}
                >
                  {actionLoading
                    ? 'Updating...'
                    : stockMode === TRANSACTION_TYPES.STOCK_ADDED
                      ? 'Confirm Stock Addition'
                      : 'Confirm Stock Removal'}
                </button>
              </form>
            </Card>

            <Card
              title="Volunteer Verification"
              subtitle="Approve volunteer IDs to authorize community supply sharing."
            >
              <form onSubmit={handleVerifySubmit} className="flex gap-2">
                <input
                  type="text"
                  value={volunteerIdInput}
                  onChange={(e) => setVolunteerIdInput(e.target.value)}
                  placeholder="Enter Volunteer ID (e.g. vol_...)"
                  className="flex-1 rounded border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
                >
                  Verify
                </button>
              </form>

              <div className="mt-4">
                {verifiedVolunteers.length === 0 ? (
                  <EmptyState
                    title="No volunteers verified in this session"
                    description="Enter a Volunteer ID above to verify their account and record it here."
                  />
                ) : (
                  <div className="overflow-x-auto rounded border border-zinc-200">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 uppercase">
                        <tr>
                          <th className="px-3 py-2">Volunteer</th>
                          <th className="px-3 py-2">ID</th>
                          <th className="px-3 py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 bg-white">
                        {verifiedVolunteers.map((vol) => (
                          <tr key={vol.volunteerId}>
                            <td className="px-3 py-2 font-medium text-zinc-900">
                              <div>{vol.name || vol.email}</div>
                              <div className="text-[11px] text-zinc-400">
                                {formatDateTime(vol.verifiedAt)}
                              </div>
                            </td>
                            <td className="px-3 py-2 font-mono text-[11px] text-zinc-600">
                              {vol.volunteerId}
                            </td>
                            <td className="px-3 py-2">
                              <StatusBadge
                                status={vol.verificationStatus || 'verified'}
                                label={vol.verificationStatus || 'verified'}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Recent Transactions Table */}
          <Card
            title="Recent Inventory Transactions"
            subtitle="Latest stock additions, removals, reservations, and fulfillments."
            noPadding
            action={
              <Link
                to="/transactions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800"
              >
                <span>View full ledger</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            }
          >
            {transactions.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  title="No transactions recorded yet"
                  description="Stock updates and reservation events will appear in this ledger."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 uppercase">
                    <tr>
                      <th className="px-5 py-2.5">Type</th>
                      <th className="px-4 py-2.5">Quantity</th>
                      <th className="px-4 py-2.5">Request ID</th>
                      <th className="px-5 py-2.5 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 bg-white">
                    {transactions.slice(0, 6).map((tx, idx) => (
                      <tr
                        key={tx.transactionId || `${tx.transactionType}-${idx}`}
                        className="hover:bg-zinc-50/70"
                      >
                        <td className="px-5 py-2.5">
                          <span
                            className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${
                              TRANSACTION_TYPE_STYLES[tx.transactionType] ||
                              'border-zinc-200 bg-zinc-100 text-zinc-700'
                            }`}
                          >
                            {formatTransactionType(tx.transactionType)}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-mono font-semibold text-zinc-900 tabular-nums">
                          {tx.quantity}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-500">
                          {tx.requestId || '—'}
                        </td>
                        <td className="px-5 py-2.5 text-right text-zinc-500 tabular-nums">
                          {formatDateTime(tx.timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
