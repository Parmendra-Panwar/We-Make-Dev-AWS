import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'
import { PlusCircleIcon, RefreshIcon, SearchIcon } from '../components/common/Icons'
import { clearRequestsError, fetchMyRequests } from '../features/requests/requestsSlice'
import { formatCoordinates, formatDateTime } from '../utils/formatters'

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'searching', label: 'Searching' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'partially_reserved', label: 'Partial' },
  { value: 'fulfilled', label: 'Fulfilled' },
  { value: 'unfulfilled', label: 'Unfulfilled' },
]

export default function RequestsPage() {
  const dispatch = useDispatch()
  const { items: requests, loading, error } = useSelector((state) => state.requests)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    dispatch(fetchMyRequests())
  }, [dispatch])

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return requests.filter((req) => {
      if (statusFilter !== 'all' && req.status !== statusFilter) {
        return false
      }
      if (!q) return true
      const idMatch = String(req.requestId || '').toLowerCase().includes(q)
      const coordMatch = formatCoordinates(req.location).toLowerCase().includes(q)
      return idMatch || coordMatch
    })
  }, [requests, searchQuery, statusFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
            Relief Requests
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Monitor all submitted supply requests, allocation status, and fulfillment progress.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch(fetchMyRequests())}
            className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <Link
            to="/requests/new"
            className="inline-flex items-center gap-1.5 rounded bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <PlusCircleIcon className="h-3.5 w-3.5" />
            <span>New Request</span>
          </Link>
        </div>
      </div>

      {error && (
        <AlertBanner
          type="error"
          message={error}
          onClose={() => dispatch(clearRequestsError())}
        />
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded border border-zinc-200 bg-white p-1">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                statusFilter === filter.value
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
            placeholder="Filter by Request ID or coords..."
            className="w-full rounded border border-zinc-200 bg-white py-1.5 pr-3 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
          />
        </div>
      </div>

      <Card noPadding>
        {loading ? (
          <LoadingSpinner label="Loading your requests..." />
        ) : filteredRequests.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title={requests.length === 0 ? 'No relief requests found' : 'No matching requests'}
              description={
                requests.length === 0
                  ? 'You have not submitted any winter relief requests yet.'
                  : 'Try clearing your search query or changing the status filter.'
              }
              action={
                requests.length === 0 && (
                  <Link
                    to="/requests/new"
                    className="inline-block rounded bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
                  >
                    Create Relief Request
                  </Link>
                )
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">Request ID</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Requested</th>
                  <th className="px-4 py-2.5">Reserved / Fulfilled</th>
                  <th className="px-4 py-2.5">Location &amp; Radius</th>
                  <th className="px-4 py-2.5">Created</th>
                  <th className="px-5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {filteredRequests.map((req) => {
                  const requested = Number(req.requestedQuantity) || 0
                  const reserved = Number(req.reservedQuantity) || 0
                  const fulfilled = Number(req.fulfilledQuantity) || 0
                  const pct =
                    requested > 0
                      ? Math.min(100, Math.round(((reserved + fulfilled) / requested) * 100))
                      : 0

                  return (
                    <tr key={req.requestId} className="hover:bg-zinc-50/70">
                      <td className="px-5 py-3 font-mono text-[11px] font-medium text-zinc-900">
                        {req.requestId}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-zinc-900 tabular-nums">
                        {requested} units
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-zinc-700 tabular-nums">
                            {reserved} / {fulfilled}
                          </span>
                          <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100 md:block">
                            <div
                              className="h-full bg-sky-600"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-[11px] text-zinc-700">
                          {formatCoordinates(req.location)}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Radius: {req.maxDistanceKm} km
                        </div>
                      </td>
                      <td className="px-4 py-3 text-zinc-500 tabular-nums">
                        {formatDateTime(req.createdAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          to={`/requests/${req.requestId}`}
                          className="rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
