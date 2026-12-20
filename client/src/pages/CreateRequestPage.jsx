import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import LocationInputs from '../components/common/LocationInputs'
import StatusBadge from '../components/common/StatusBadge'
import {
  clearLastAllocation,
  clearRequestsError,
  createReliefRequest,
} from '../features/requests/requestsSlice'
import { formatCoordinates } from '../utils/formatters'

export default function CreateRequestPage() {
  const { user } = useSelector((state) => state.auth)
  const { loading, error, lastAllocation } = useSelector((state) => state.requests)
  const dispatch = useDispatch()

  const [requestedQuantity, setRequestedQuantity] = useState('')
  const [lat, setLat] = useState(user?.location?.lat ? String(user.location.lat) : '')
  const [lon, setLon] = useState(user?.location?.lon ? String(user.location.lon) : '')
  const [maxDistanceKm, setMaxDistanceKm] = useState('15')
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    return () => {
      dispatch(clearLastAllocation())
    }
  }, [dispatch])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')

    const qty = Number(requestedQuantity)
    const parsedLat = Number(lat)
    const parsedLon = Number(lon)
    const dist = Number(maxDistanceKm)

    if (!qty || qty <= 0 || !dist || dist <= 0) {
      setLocalError('Please enter a positive quantity and maximum search distance.')
      return
    }

    if (lat === '' || lon === '' || Number.isNaN(parsedLat) || Number.isNaN(parsedLon)) {
      setLocalError('Please enter valid latitude and longitude coordinates.')
      return
    }

    const resultAction = await dispatch(
      createReliefRequest({
        requestedQuantity: qty,
        location: { lat: parsedLat, lon: parsedLon },
        maxDistanceKm: dist,
      })
    )

    if (createReliefRequest.fulfilled.match(resultAction)) {
      setRequestedQuantity('')
    }
  }

  const submittedRequest = lastAllocation?.request
  const allocation = lastAllocation?.allocation

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create Relief Request</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter the quantity needed, your coordinates, and the maximum search distance.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {(localError || error) && (
            <AlertBanner
              type="error"
              message={localError || error}
              onClose={() => {
                setLocalError('')
                dispatch(clearRequestsError())
              }}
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
              value={requestedQuantity}
              onChange={(e) => setRequestedQuantity(e.target.value)}
              placeholder="e.g. 25"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <LocationInputs
            lat={lat}
            lon={lon}
            onLatChange={setLat}
            onLonChange={setLon}
            label="Delivery / Pickup Location"
          />

          <div>
            <label htmlFor="req-distance" className="block text-sm font-medium text-slate-700">
              Maximum Search Distance (km)
            </label>
            <input
              id="req-distance"
              type="number"
              min="1"
              value={maxDistanceKm}
              onChange={(e) => setMaxDistanceKm(e.target.value)}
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
          title="Request Allocation Result"
          subtitle={lastAllocation?.message}
          action={<StatusBadge status={submittedRequest.status} />}
        >
          <div className="space-y-2 text-sm text-slate-700">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <span className="block text-xs text-slate-500">Requested</span>
                <span className="font-semibold text-slate-900">
                  {allocation?.requestedQuantity ?? submittedRequest.requestedQuantity}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-500">Reserved</span>
                <span className="font-semibold text-slate-900">
                  {allocation?.reservedQuantity ?? submittedRequest.reservedQuantity ?? 0}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-500">Remaining</span>
                <span className="font-semibold text-slate-900">
                  {allocation?.remainingQuantity ??
                    Math.max(
                      0,
                      (submittedRequest.requestedQuantity || 0) -
                        (submittedRequest.reservedQuantity || 0)
                    )}
                </span>
              </div>
            </div>

            <p className="pt-1 text-xs text-slate-500">
              Location: {formatCoordinates(submittedRequest.location)} • Max distance:{' '}
              {submittedRequest.maxDistanceKm} km
            </p>

            <div className="pt-2">
              <Link
                to={`/requests/${submittedRequest.requestId}`}
                className="text-sm font-semibold text-sky-700 hover:text-sky-800"
              >
                View Request Details & Reservations →
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
