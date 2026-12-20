import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import StatusBadge from '../components/common/StatusBadge'
import {
  addRequest,
  clearRequestsError,
  setRequestsError,
} from '../features/requests/requestsSlice'

export default function CreateRequestPage() {
  const [quantity, setQuantity] = useState('')
  const [location, setLocation] = useState('')
  const [maxDistance, setMaxDistance] = useState('10')
  const [submittedRequest, setSubmittedRequest] = useState(null)

  const { loading, error } = useSelector((state) => state.requests)
  const dispatch = useDispatch()

  const handleSubmit = (e) => {
    e.preventDefault()
    const qty = Number(quantity)
    const dist = Number(maxDistance)

    if (!qty || qty <= 0 || !location.trim() || !dist || dist <= 0) {
      dispatch(
        setRequestsError('Please enter a valid quantity, location, and maximum search distance.')
      )
      return
    }

    // Base UI placeholder until API integration is wired
    const newReq = {
      id: `req-${Date.now()}`,
      quantity: qty,
      reserved_quantity: 0,
      fulfilled_quantity: 0,
      location: location.trim(),
      max_distance: dist,
      status: 'searching',
      created_at: new Date().toISOString(),
    }

    dispatch(addRequest(newReq))
    setSubmittedRequest(newReq)
    setQuantity('')
    setLocation('')
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create Relief Request</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter the quantity needed, your location, and how far to search for nearby supplies.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <AlertBanner
              type="error"
              message={error}
              onClose={() => dispatch(clearRequestsError())}
            />
          )}

          <div>
            <label htmlFor="req-quantity" className="block text-sm font-medium text-slate-700">
              Quantity Needed
            </label>
            <input
              id="req-quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 25"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="req-location" className="block text-sm font-medium text-slate-700">
              Your Location
            </label>
            <input
              id="req-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Address, neighbourhood, or coordinates"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="req-distance" className="block text-sm font-medium text-slate-700">
              Maximum Search Distance (km)
            </label>
            <input
              id="req-distance"
              type="number"
              min="1"
              value={maxDistance}
              onChange={(e) => setMaxDistance(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
            <Link
              to="/requests"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
          </div>
        </form>
      </Card>

      {submittedRequest && (
        <Card
          title="Request Submitted"
          action={<StatusBadge status={submittedRequest.status} />}
        >
          <div className="space-y-2 text-sm text-slate-700">
            <p>
              <span className="font-medium">Requested Quantity:</span> {submittedRequest.quantity}
            </p>
            <p>
              <span className="font-medium">Reserved / Fulfilled:</span>{' '}
              {submittedRequest.reserved_quantity} reserved, {submittedRequest.fulfilled_quantity}{' '}
              fulfilled
            </p>
            <p>
              <span className="font-medium">Location:</span> {submittedRequest.location} (within{' '}
              {submittedRequest.max_distance} km)
            </p>
            <div className="pt-2">
              <Link
                to={`/requests/${submittedRequest.id}`}
                className="text-sm font-semibold text-sky-700 hover:text-sky-800"
              >
                View Request Details →
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
