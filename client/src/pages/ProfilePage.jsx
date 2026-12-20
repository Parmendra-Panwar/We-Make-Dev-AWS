import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import StatusBadge from '../components/common/StatusBadge'
import { updateUserProfile } from '../features/auth/authSlice'
import { USER_ROLES } from '../constants/statusLabels'

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth)
  const dispatch = useDispatch()

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleProfileSave = (e) => {
    e.preventDefault()
    setErrorMessage('')
    if (!name.trim() || !email.trim()) {
      setErrorMessage('Name and email are required.')
      return
    }
    dispatch(updateUserProfile({ name: name.trim(), email: email.trim() }))
    setStatusMessage('Profile details updated.')
  }

  const handlePasswordChange = (e) => {
    e.preventDefault()
    setErrorMessage('')
    if (!currentPassword || newPassword.length < 6) {
      setErrorMessage('Enter your current password and a new password of at least 6 characters.')
      return
    }
    setCurrentPassword('')
    setNewPassword('')
    setStatusMessage('Password updated.')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Profile & Settings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Update your account details and password.
          </p>
        </div>
        {user?.role === USER_ROLES.VOLUNTEER && (
          <StatusBadge
            status={user?.is_verified ? 'verified' : 'pending'}
            label={user?.is_verified ? 'Verified Volunteer' : 'Verification Pending'}
          />
        )}
      </div>

      {statusMessage && (
        <AlertBanner
          type="success"
          message={statusMessage}
          onClose={() => setStatusMessage('')}
        />
      )}

      {errorMessage && (
        <AlertBanner
          type="error"
          message={errorMessage}
          onClose={() => setErrorMessage('')}
        />
      )}

      <Card title="Profile Information">
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
          >
            Save Profile
          </button>
        </form>
      </Card>

      <Card title="Change Password">
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label htmlFor="current-password" className="block text-sm font-medium text-slate-700">
              Current Password
            </label>
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="new-password" className="block text-sm font-medium text-slate-700">
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Update Password
          </button>
        </form>
      </Card>
    </div>
  )
}
