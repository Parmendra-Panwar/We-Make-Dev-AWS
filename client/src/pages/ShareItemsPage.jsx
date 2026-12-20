import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import ConfirmModal from '../components/common/ConfirmModal'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import LocationInputs from '../components/common/LocationInputs'
import StatusBadge from '../components/common/StatusBadge'
import {
  clearListingsError,
  clearListingsSuccess,
  createTemporaryListing,
  deleteTemporaryListing,
  updateTemporaryListing,
} from '../features/listings/listingsSlice'
import {
  formatCoordinates,
  formatDateInput,
  formatDateTime,
  toIsoEndOfDay,
} from '../utils/formatters'
import { VERIFICATION_STATUS } from '../constants/statusLabels'

export default function ShareItemsPage() {
  const { user } = useSelector((state) => state.auth)
  const { items: listings, loading, error, successMessage } = useSelector(
    (state) => state.listings
  )
  const dispatch = useDispatch()

  const isVerified = user?.verificationStatus === VERIFICATION_STATUS.VERIFIED

  const [quantity, setQuantity] = useState('')
  const [lat, setLat] = useState(user?.location?.lat ? String(user.location.lat) : '')
  const [lon, setLon] = useState(user?.location?.lon ? String(user.location.lon) : '')
  const [expiryDate, setExpiryDate] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [localError, setLocalError] = useState('')

  const resetForm = () => {
    setQuantity('')
    setExpiryDate('')
    setEditingId(null)
    setLocalError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')
    const qty = Number(quantity)

    if (!qty || qty <= 0) {
      setLocalError('Please enter a positive quantity.')
      return
    }

    if (editingId) {
      const resultAction = await dispatch(
        updateTemporaryListing({
          id: editingId,
          payload: { quantity: qty },
        })
      )
      if (updateTemporaryListing.fulfilled.match(resultAction)) {
        resetForm()
      }
      return
    }

    const parsedLat = Number(lat)
    const parsedLon = Number(lon)
    if (lat === '' || lon === '' || Number.isNaN(parsedLat) || Number.isNaN(parsedLon)) {
      setLocalError('Please enter valid latitude and longitude coordinates.')
      return
    }

    if (!expiryDate) {
      setLocalError('Please select an expiry date.')
      return
    }

    const resultAction = await dispatch(
      createTemporaryListing({
        quantity: qty,
        location: { lat: parsedLat, lon: parsedLon },
        expiryDate: toIsoEndOfDay(expiryDate),
      })
    )

    if (createTemporaryListing.fulfilled.match(resultAction)) {
      resetForm()
    }
  }

  const startEditing = (item) => {
    setEditingId(item.temporaryInventoryId)
    setQuantity(String(item.quantity))
    if (item.location) {
      setLat(String(item.location.lat))
      setLon(String(item.location.lon))
    }
    setExpiryDate(formatDateInput(item.expiryDate))
    setLocalError('')
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    const targetId = deleteTarget.temporaryInventoryId
    setDeleteTarget(null)
    const resultAction = await dispatch(deleteTemporaryListing(targetId))
    if (deleteTemporaryListing.fulfilled.match(resultAction) && editingId === targetId) {
      resetForm()
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-200 pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
          Share Extra Items
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          Publish and manage temporary inventory listings for surplus winter supplies.
        </p>
      </div>

      {!isVerified && (
        <AlertBanner
          type="warning"
          message="Your volunteer account is currently pending verification by an inventory owner. Verified status is required before publishing temporary inventory."
        />
      )}

      {successMessage && (
        <AlertBanner
          type="success"
          message={successMessage}
          onClose={() => dispatch(clearListingsSuccess())}
        />
      )}

      {(localError || error) && (
        <AlertBanner
          type="error"
          message={localError || error}
          onClose={() => {
            setLocalError('')
            dispatch(clearListingsError())
          }}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Card
            title={editingId ? 'Update Listing Quantity' : 'Create Temporary Listing'}
            subtitle={
              editingId
                ? 'Adjust available quantity for the selected listing.'
                : 'Specify unit count, pickup coordinates, and expiry date.'
            }
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="share-qty" className="block text-xs font-medium text-zinc-700">
                  Item Quantity (Units)
                </label>
                <input
                  id="share-qty"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 8"
                  className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 font-mono text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                  required
                />
              </div>

              {!editingId && (
                <>
                  <LocationInputs
                    lat={lat}
                    lon={lon}
                    onLatChange={setLat}
                    onLonChange={setLon}
                    label="Pickup Coordinates"
                  />

                  <div>
                    <label
                      htmlFor="share-expiry"
                      className="block text-xs font-medium text-zinc-700"
                    >
                      Expiry Date
                    </label>
                    <input
                      id="share-expiry"
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                      required
                    />
                  </div>
                </>
              )}

              <div className="flex items-center gap-2 border-t border-zinc-100 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : editingId ? 'Save Quantity' : 'Publish Listing'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card
            title="Temporary Listings"
            subtitle="Active temporary supply nodes created in this session."
            noPadding
          >
            {loading && listings.length === 0 ? (
              <LoadingSpinner label="Loading listings..." />
            ) : listings.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  title="No temporary listings created yet"
                  description="Use the form to offer extra winter relief supplies to nearby requests."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 uppercase">
                    <tr>
                      <th className="px-5 py-2.5">Qty (Avail / Res)</th>
                      <th className="px-4 py-2.5">Coordinates</th>
                      <th className="px-4 py-2.5">Expires</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-5 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 bg-white">
                    {listings.map((item) => (
                      <tr key={item.temporaryInventoryId} className="hover:bg-zinc-50/70">
                        <td className="px-5 py-3">
                          <div className="font-mono font-semibold text-zinc-900 tabular-nums">
                            {item.quantity} units
                          </div>
                          <div className="text-[11px] text-zinc-400 tabular-nums">
                            {item.availableStock ?? item.quantity} avail / {item.reservedStock ?? 0} res
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-zinc-600">
                          {formatCoordinates(item.location)}
                        </td>
                        <td className="px-4 py-3 text-zinc-500 tabular-nums">
                          {formatDateTime(item.expiryDate)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge
                            status={item.status || 'available'}
                            label={item.status || 'available'}
                          />
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditing(item)}
                              className="rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Temporary Listing"
        message="Are you sure you want to remove this temporary supply listing? This action cannot be undone."
        confirmLabel="Delete Listing"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
