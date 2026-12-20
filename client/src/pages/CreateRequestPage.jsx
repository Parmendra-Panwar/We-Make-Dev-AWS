import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import LocationInputs from '../components/common/LocationInputs'
import StatusBadge from '../components/common/StatusBadge'
import { ArrowRightIcon, MapPinIcon } from '../components/common/Icons'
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
    <div className="space-y-6">
      <div className="border-b border-zinc-200 pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
          Create Relief Request
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          Submit supply requirements and coordinates to automatically allocate nearby stock.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card title="Request Parameters" subtitle="Specify quantity, delivery coordinates, and search radius.">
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
                <label htmlFor="req-quantity" className="block text-xs font-medium text-zinc-700">
                  Quantity Needed (Units)
                </label>
                <input
                  id="req-quantity"
                  type="number"
                  min="1"
                  value={requestedQuantity}
                  onChange={(e) => setRequestedQuantity(e.target.value)}
                  placeholder="e.g. 25"
                  className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 font-mono text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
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
                <div className="flex items-center justify-between">
                  <label htmlFor="req-distance" className="block text-xs font-medium text-zinc-700">
                    Maximum Search Distance (km)
                  </label>
                  <div className="flex items-center gap-1">
                    {[5, 15, 30, 50].map((km) => (
                      <button
                        key={km}
                        type="button"
                        onClick={() => setMaxDistanceKm(String(km))}
                        className={`rounded border px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                          maxDistanceKm === String(km)
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                        }`}
                      >
                        {km}km
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="req-distance"
                  type="number"
                  min="1"
                  value={maxDistanceKm}
                  onChange={(e) => setMaxDistanceKm(e.target.value)}
                  className="mt-1.5 w-full rounded border border-zinc-300 bg-white px-3 py-2 font-mono text-sm text-zinc-900 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                  required
                />
              </div>

              <div className="flex items-center gap-2.5 border-t border-zinc-100 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
                >
                  {loading ? 'Allocating Supplies...' : 'Submit Relief Request'}
                </button>
                <Link
                  to="/requests"
                  className="rounded border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-5">
          {submittedRequest ? (
            <Card
              title="Allocation Result"
              subtitle={lastAllocation?.message}
              action={<StatusBadge status={submittedRequest.status} />}
            >
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 rounded border border-zinc-200 bg-zinc-50 p-3">
                  <div>
                    <span className="block text-[10px] font-medium text-zinc-500 uppercase">
                      Requested
                    </span>
                    <span className="mt-1 block font-mono text-lg font-semibold text-zinc-950 tabular-nums">
                      {allocation?.requestedQuantity ?? submittedRequest.requestedQuantity}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-medium text-zinc-500 uppercase">
                      Reserved
                    </span>
                    <span className="mt-1 block font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                      {allocation?.reservedQuantity ?? submittedRequest.reservedQuantity ?? 0}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-medium text-zinc-500 uppercase">
                      Remaining
                    </span>
                    <span className="mt-1 block font-mono text-lg font-semibold text-amber-700 tabular-nums">
                      {allocation?.remainingQuantity ??
                        Math.max(
                          0,
                          (submittedRequest.requestedQuantity || 0) -
                            (submittedRequest.reservedQuantity || 0)
                        )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <MapPinIcon className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="font-mono">{formatCoordinates(submittedRequest.location)}</span>
                  <span className="text-zinc-300">•</span>
                  <span>{submittedRequest.maxDistanceKm} km radius</span>
                </div>

                <div className="border-t border-zinc-100 pt-3">
                  <Link
                    to={`/requests/${submittedRequest.requestId}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800"
                  >
                    <span>Inspect Request &amp; Reservations</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Card>
          ) : (
            <Card
              title="Geospatial Matching"
              subtitle="How WarmGridLink allocates relief supplies"
            >
              <div className="space-y-3 text-xs leading-relaxed text-zinc-600">
                <p>
                  Upon submission, the allocation engine searches within your specified
                  radius for available stock from:
                </p>
                <ul className="space-y-2 rounded border border-zinc-200 bg-zinc-50 p-3 text-zinc-700">
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
                    <span>Permanent collection centres with available stock</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                    <span>Verified volunteer temporary supply listings</span>
                  </li>
                </ul>
                <p className="text-[11px] text-zinc-500">
                  Reservations are created automatically for matched units and can be
                  fulfilled or released from the request detail view.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
