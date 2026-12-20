import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import ConfirmModal from '../components/common/ConfirmModal'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import {
  addListing,
  clearListingsError,
  removeListingFromState,
  setListingsError,
  updateListingInState,
} from '../features/listings/listingsSlice'

export default function ShareItemsPage() {
  const { user } = useSelector((state) => state.auth)
  const { items: listings, loading, error } = useSelector((state) => state.listings)
  const dispatch = useDispatch()

  const isVerified = Boolean(user?.is_verified)

  const [quantity, setQuantity] = useState('')
  const [location, setLocation] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [successMsg, setSuccessMsg] = useState('')

  const resetForm = () => {
    setQuantity('')
    setLocation('')
    setExpiryDate('')
    setEditingId(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSuccessMsg('')
    const qty = Number(quantity)

    if (!qty || qty <= 0 || !location.trim() || !expiryDate) {
      dispatch(setListingsError('Please provide a valid quantity, location, and expiry date.'))
      return
    }

    if (editingId) {
      dispatch(
        updateListingInState({
          id: editingId,
          quantity: qty,
          location: location.trim(),
          expiry_date: expiryDate,
        })
      )
      setSuccessMsg('Temporary listing updated.')
      resetForm()
      return
    }

    dispatch(
      addListing({
        id: `listing-${Date.now()}`,
        quantity: qty,
        location: location.trim(),
        expiry_date: expiryDate,
        status: 'active',
      })
    )
    setSuccessMsg('Temporary listing created.')
    resetForm()
  }

  const startEditing = (item) => {
    setEditingId(item.id)
    setQuantity(String(item.quantity))
    setLocation(item.location)
    setExpiryDate(item.expiry_date)
    setSuccessMsg('')
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    dispatch(removeListingFromState(deleteTarget.id))
    if (editingId === deleteTarget.id) {
      resetForm()
    }
    setDeleteTarget(null)
    setSuccessMsg('Temporary listing removed.')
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
          message="Your volunteer registration is pending verification by an inventory owner. Some sharing features may be restricted until verified."
        />
      )}

      {successMsg && (
        <AlertBanner type="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      )}

      {error && (
        <AlertBanner
          type="error"
          message={error}
          onClose={() => dispatch(clearListingsError())}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card title={editingId ? 'Update Listing' : 'Create Temporary Listing'}>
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
                  placeholder="e.g. 15"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="share-location" className="block text-sm font-medium text-slate-700">
                  Pickup Location
                </label>
                <input
                  id="share-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Address or pickup point"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="share-expiry" className="block text-sm font-medium text-slate-700">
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

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
                >
                  {editingId ? 'Save Changes' : 'Create Listing'}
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
          <Card title="Your Temporary Listings">
            {loading ? (
              <LoadingSpinner label="Loading listings..." />
            ) : listings.length === 0 ? (
              <EmptyState
                title="No temporary listings"
                description="Use the form to offer extra winter relief supplies."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {listings.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Quantity: {item.quantity}
                      </p>
                      <p className="text-xs text-slate-500">
                        Location: {item.location} • Expires: {item.expiry_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditing(item)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Edit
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
