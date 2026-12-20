import { useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function TransactionsPage() {
  const { transactions, loading, error } = useSelector((state) => state.inventory)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Inventory Transaction History</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review recent stock additions, removals, and reservation activity.
        </p>
      </div>

      {error && <AlertBanner type="error" message={error} />}

      <Card>
        {loading ? (
          <LoadingSpinner label="Loading transaction history..." />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="No transactions recorded"
            description="Stock additions, removals, and fulfillment updates will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="py-3 pr-4">Transaction Type</th>
                  <th className="py-3 pr-4">Quantity</th>
                  <th className="py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {tx.type}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{tx.quantity}</td>
                    <td className="py-3 text-slate-500">
                      {tx.timestamp ? new Date(tx.timestamp).toLocaleString() : '—'}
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
