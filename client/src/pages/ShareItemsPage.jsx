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
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Share Extra Items</h1>
        <p className="mt-1 text-sm text-slate-600">
          Create and manage temporary inventory listings for extra winter supplies.
        </p>
      </div>

      {!isVerified && (
        <AlertBanner
          type="warning"
          message="Your volunteer registration is currently pending verification by an inventory owner. Verified status is required before listing temporary inventory."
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

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card
            title={editingId ? 'Update Listing Quantity' : 'Create Temporary Listing'}
            subtitle={
              editingId
                ? 'Update the quantity for this temporary listing.'
                : undefined
            }
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="share-qty" className="block text-sm font-medium text-slate-700">
                  Item Quantity
                </label>
                <input
                  id="share-qty"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 8"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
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
                      className="block text-sm font-medium text-slate-700"
                    >
                      Expiry Date
                    </label>
                    <input
                      id="share-expiry"
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                      required
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : editingId ? 'Save Quantity' : 'Create Listing'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Card title="Temporary Listings (Current Session)">
            {loading && listings.length === 0 ? (
              <LoadingSpinner label="Loading listings..." />
            ) : listings.length === 0 ? (
              <EmptyState
                title="No temporary listings created yet"
                description="Use the form to offer extra winter relief supplies."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {listings.map((item) => (
                  <li
                    key={item.temporaryInventoryId}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          Quantity: {item.quantity}
                        </p>
                        <StatusBadge
                          status={item.status || 'available'}
                          label={item.status || 'available'}
                        />
                      </div>
                      <p className="text-xs text-slate-500">
                        Available: {item.availableStock ?? item.quantity} • Reserved:{' '}
                        {item.reservedStock ?? 0}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatCoordinates(item.location)} • Expires:{' '}
                        {formatDateTime(item.expiryDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditing(item)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Edit Qty
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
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
