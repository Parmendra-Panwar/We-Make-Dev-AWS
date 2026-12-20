import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import {
  clearInventoryError,
  fetchInventoryTransactions,
} from '../features/inventory/inventorySlice'
import { formatDateTime, formatTransactionType } from '../utils/formatters'

export default function TransactionsPage() {
  const dispatch = useDispatch()
  const { transactions, loading, error } = useSelector((state) => state.inventory)

  useEffect(() => {
    dispatch(fetchInventoryTransactions())
  }, [dispatch])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory Transaction History</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review recent stock additions, removals, reservations, and fulfillments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(fetchInventoryTransactions())}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <AlertBanner
          type="error"
          message={error}
          onClose={() => dispatch(clearInventoryError())}
        />
      )}

      <Card>
        {loading ? (
          <LoadingSpinner label="Loading transaction history..." />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="No transactions recorded"
            description="Stock additions, removals, reservations, and fulfillments will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="py-3 pr-4">Transaction Type</th>
                  <th className="py-3 pr-4">Quantity</th>
                  <th className="py-3 pr-4">Request ID</th>
                  <th className="py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx, idx) => (
                  <tr key={tx.transactionId || `${tx.transactionType}-${idx}`}>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {formatTransactionType(tx.transactionType)}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{tx.quantity}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-500">
                      {tx.requestId || '—'}
                    </td>
                    <td className="py-3 text-slate-500">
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
