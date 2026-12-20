import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatCard from '../components/common/StatCard'
import { RefreshIcon, SearchIcon } from '../components/common/Icons'
import {
  clearInventoryError,
  fetchInventoryTransactions,
} from '../features/inventory/inventorySlice'
import { TRANSACTION_TYPES, TRANSACTION_TYPE_STYLES } from '../constants/statusLabels'
import { formatDateTime, formatTransactionType } from '../utils/formatters'

const TYPE_FILTERS = [
  { value: 'all', label: 'All Events' },
  { value: TRANSACTION_TYPES.STOCK_ADDED, label: 'Added' },
  { value: TRANSACTION_TYPES.STOCK_REMOVED, label: 'Removed' },
  { value: TRANSACTION_TYPES.STOCK_RESERVED, label: 'Reserved' },
  { value: TRANSACTION_TYPES.STOCK_FULFILLED, label: 'Fulfilled' },
]

export default function TransactionsPage() {
  const dispatch = useDispatch()
  const { transactions, loading, error } = useSelector((state) => state.inventory)

  const [typeFilter, setTypeFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    dispatch(fetchInventoryTransactions())
  }, [dispatch])

  const summary = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        const qty = Number(tx.quantity) || 0
        if (tx.transactionType === TRANSACTION_TYPES.STOCK_ADDED) acc.added += qty
        if (tx.transactionType === TRANSACTION_TYPES.STOCK_REMOVED) acc.removed += qty
        if (tx.transactionType === TRANSACTION_TYPES.STOCK_RESERVED) acc.reserved += qty
        if (tx.transactionType === TRANSACTION_TYPES.STOCK_FULFILLED) acc.fulfilled += qty
        return acc
      },
      { added: 0, removed: 0, reserved: 0, fulfilled: 0 }
    )
  }, [transactions])

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.transactionType !== typeFilter) return false
      if (!q) return true
      const reqMatch = String(tx.requestId || '').toLowerCase().includes(q)
      const txMatch = String(tx.transactionId || '').toLowerCase().includes(q)
      return reqMatch || txMatch
    })
  }, [transactions, typeFilter, searchQuery])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
            Inventory Transaction Ledger
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Auditable record of all stock additions, removals, reservations, and fulfillments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(fetchInventoryTransactions())}
          className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
        >
          <RefreshIcon className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <AlertBanner
          type="error"
          message={error}
          onClose={() => dispatch(clearInventoryError())}
        />
      )}

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Events" value={transactions.length} subtext="Recorded ledger entries" />
        <StatCard label="Units Added" value={`+${summary.added}`} tone="emerald" subtext="Inbound restock" />
        <StatCard label="Units Removed" value={`-${summary.removed}`} tone="rose" subtext="Manual removals" />
        <StatCard
          label="Units Fulfilled"
          value={summary.fulfilled}
          tone="sky"
          subtext={`${summary.reserved} reserved across events`}
        />
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded border border-zinc-200 bg-white p-1">
          {TYPE_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setTypeFilter(filter.value)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                typeFilter === filter.value
                  ? 'bg-zinc-950 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Request ID..."
            className="w-full rounded border border-zinc-200 bg-white py-1.5 pr-3 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
          />
        </div>
      </div>

      <Card noPadding>
        {loading ? (
          <LoadingSpinner label="Loading transaction history..." />
        ) : filteredTransactions.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title={
                transactions.length === 0
                  ? 'No transactions recorded'
                  : 'No matching transactions'
              }
              description={
                transactions.length === 0
                  ? 'Stock additions, removals, reservations, and fulfillments will appear here.'
                  : 'Try clearing your search query or changing the event filter.'
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">Transaction Type</th>
                  <th className="px-4 py-2.5">Quantity</th>
                  <th className="px-4 py-2.5">Request ID</th>
                  <th className="px-5 py-2.5 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {filteredTransactions.map((tx, idx) => (
                  <tr
                    key={tx.transactionId || `${tx.transactionType}-${idx}`}
                    className="hover:bg-zinc-50/70"
                  >
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${
                          TRANSACTION_TYPE_STYLES[tx.transactionType] ||
                          'border-zinc-200 bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {formatTransactionType(tx.transactionType)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-zinc-900 tabular-nums">
                      {tx.quantity} units
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-zinc-500">
                      {tx.requestId || '—'}
                    </td>
                    <td className="px-5 py-3 text-right text-zinc-500 tabular-nums">
                      {formatDateTime(tx.timestamp)}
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
