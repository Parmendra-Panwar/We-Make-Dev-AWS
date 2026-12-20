import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import LocationInputs from '../components/common/LocationInputs'
import { clearAuthError, signupUser } from '../features/auth/authSlice'
import { USER_ROLES } from '../constants/statusLabels'

export default function SignupPage() {
  const [searchParams] = useSearchParams()
  const initialRole =
    searchParams.get('role') === USER_ROLES.INVENTORY
      ? USER_ROLES.INVENTORY
      : USER_ROLES.VOLUNTEER

  const [accountType, setAccountType] = useState(initialRole)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [contact, setContact] = useState('')
  const [totalStock, setTotalStock] = useState('0')
  const [lat, setLat] = useState('')
  const [lon, setLon] = useState('')
  const [password, setPassword] = useState('')
  const [localError, setLocalError] = useState('')

  const { loading, error } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const isInventory = accountType === USER_ROLES.INVENTORY

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')

    const parsedLat = Number(lat)
    const parsedLon = Number(lon)

    if (!name.trim() || !email.trim() || password.length < 6) {
      setLocalError(
        'Please enter a name, a valid email, and a password of at least 6 characters.'
      )
      return
    }

    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLon) || lat === '' || lon === '') {
      setLocalError('Please enter valid latitude and longitude coordinates.')
      return
    }

    if (!isInventory && !contact.trim()) {
      setLocalError('Please enter a contact number for your volunteer account.')
      return
    }

    const payload = isInventory
      ? {
          accountType: USER_ROLES.INVENTORY,
          name: name.trim(),
          email: email.trim(),
          password,
          location: { lat: parsedLat, lon: parsedLon },
          totalStock: Math.max(0, Number(totalStock) || 0),
        }
      : {
          accountType: USER_ROLES.VOLUNTEER,
          name: name.trim(),
          email: email.trim(),
          contact: contact.trim(),
          password,
          location: { lat: parsedLat, lon: parsedLon },
        }

    const resultAction = await dispatch(signupUser(payload))
    if (signupUser.fulfilled.match(resultAction)) {
      const role = resultAction.payload?.user?.accountType || accountType
      navigate(role === USER_ROLES.INVENTORY ? '/owner' : '/volunteer')
    }
  }

  return (
    <div className="mx-auto max-w-lg py-4">
      <Card
        title="Create an Account"
        subtitle="Join WarmGridLink to coordinate winter relief supplies."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div>
            <label htmlFor="signup-role" className="block text-sm font-medium text-slate-700">
              Register As
            </label>
            <select
              id="signup-role"
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
            >
              <option value={USER_ROLES.VOLUNTEER}>Volunteer</option>
              <option value={USER_ROLES.INVENTORY}>Inventory Owner (Collection Centre)</option>
            </select>
            {!isInventory && (
              <p className="mt-1 text-xs text-slate-500">
                Volunteer registrations start as pending until verified by an inventory owner.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="signup-name" className="block text-sm font-medium text-slate-700">
              {isInventory ? 'Collection Centre Name' : 'Full Name'}
            </label>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isInventory ? 'Bhopal MP Nagar Relief Centre' : 'Aarav Sharma'}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.org"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          {!isInventory ? (
            <div>
              <label htmlFor="signup-contact" className="block text-sm font-medium text-slate-700">
                Contact Number
              </label>
              <input
                id="signup-contact"
                type="tel"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+91-9826011111"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                required
              />
            </div>
          ) : (
            <div>
              <label htmlFor="signup-stock" className="block text-sm font-medium text-slate-700">
                Initial Total Stock
              </label>
              <input
                id="signup-stock"
                type="number"
                min="0"
                value={totalStock}
                onChange={(e) => setTotalStock(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                required
              />
            </div>
          )}

          <LocationInputs
            lat={lat}
            lon={lon}
            onLatChange={setLat}
            onLonChange={setLon}
          />

          <div>
            <label htmlFor="signup-password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <p className="text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-sky-700 hover:text-sky-800">
              Log in
            </Link>
          </p>
        </form>
      </Card>
    </div>
  )
}
