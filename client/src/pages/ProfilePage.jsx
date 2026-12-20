import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import LocationInputs from '../components/common/LocationInputs'
import StatusBadge from '../components/common/StatusBadge'
import {
  clearAuthError,
  clearAuthSuccessMessage,
  updatePassword,
  updateProfile,
} from '../features/auth/authSlice'
import { USER_ROLES, VERIFICATION_STATUS } from '../constants/statusLabels'

export default function ProfilePage() {
  const dispatch = useDispatch()
  const { user, loading, error, successMessage } = useSelector((state) => state.auth)

  const [name, setName] = useState(user?.name || '')
  const [contact, setContact] = useState(user?.contact || '')
  const [lat, setLat] = useState(user?.location?.lat ? String(user.location.lat) : '')
  const [lon, setLon] = useState(user?.location?.lon ? String(user.location.lon) : '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [localError, setLocalError] = useState('')

  const isVolunteer = user?.accountType === USER_ROLES.VOLUNTEER
  const verificationStatus = user?.verificationStatus || VERIFICATION_STATUS.PENDING

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setLocalError('')

    const payload = {}
    if (name.trim()) payload.name = name.trim()
    if (isVolunteer && contact.trim()) payload.contact = contact.trim()

    if (lat !== '' || lon !== '') {
      const parsedLat = Number(lat)
      const parsedLon = Number(lon)
      if (Number.isNaN(parsedLat) || Number.isNaN(parsedLon) || lat === '' || lon === '') {
        setLocalError('Please enter both latitude and longitude coordinates.')
        return
      }
      payload.location = { lat: parsedLat, lon: parsedLon }
    }

    if (Object.keys(payload).length === 0) {
      setLocalError('Please update at least one profile field.')
      return
    }

    await dispatch(updateProfile(payload))
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setLocalError('')

    if (!currentPassword || newPassword.length < 6) {
      setLocalError('Enter your current password and a new password of at least 6 characters.')
      return
    }

    const resultAction = await dispatch(
      updatePassword({
        currentPassword,
        newPassword,
      })
    )

    if (updatePassword.fulfilled.match(resultAction)) {
      setCurrentPassword('')
      setNewPassword('')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
            Profile &amp; Account Settings
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Manage operator details, default coordinates, and account security.
          </p>
        </div>
        {isVolunteer && (
          <StatusBadge
            status={verificationStatus}
            label={
              verificationStatus === VERIFICATION_STATUS.VERIFIED
                ? 'Verified Volunteer'
                : 'Verification Pending'
            }
          />
        )}
      </div>

      {successMessage && (
        <AlertBanner
          type="success"
          message={successMessage}
          onClose={() => dispatch(clearAuthSuccessMessage())}
        />
      )}

      {(localError || error) && (
        <AlertBanner
          type="error"
          message={localError || error}
          onClose={() => {
            setLocalError('')
            dispatch(clearAuthError())
          }}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card title="Profile Information" subtitle={`Signed in as ${user?.email || '—'}`}>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label htmlFor="profile-name" className="block text-xs font-medium text-zinc-700">
                  {isVolunteer ? 'Full Name' : 'Collection Centre Name'}
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                />
              </div>

              {isVolunteer && (
                <div>
                  <label htmlFor="profile-contact" className="block text-xs font-medium text-zinc-700">
                    Contact Number
                  </label>
                  <input
                    id="profile-contact"
                    type="tel"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+91-9826011111"
                    className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                  />
                </div>
              )}

              <LocationInputs
                lat={lat}
                lon={lon}
                onLatChange={setLat}
                onLonChange={setLon}
                required={false}
              />

              <div className="border-t border-zinc-100 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card title="Account Metadata">
            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                <dt className="text-zinc-500">Account Role</dt>
                <dd className="font-mono font-medium text-zinc-900 uppercase">
                  {user?.accountType || '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-500">Account ID</dt>
                <dd className="font-mono text-[11px] font-medium text-zinc-900">
                  {user?.id || user?.volunteerId || user?.inventoryId || '—'}
                </dd>
              </div>
            </dl>
          </Card>

          <Card title="Change Password">
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label htmlFor="current-password" className="block text-xs font-medium text-zinc-700">
                  Current Password
                </label>
                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="new-password" className="block text-xs font-medium text-zinc-700">
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}
