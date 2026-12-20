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
      <div className="mb-5">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
          Create WarmGridLink Account
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          Register as a field volunteer or a collection centre inventory owner.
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
                dispatch(clearAuthError())
              }}
            />
          )}

          <div>
            <span className="block text-xs font-medium text-zinc-700">Register As</span>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded border border-zinc-200 bg-zinc-50 p-1">
              <button
                type="button"
                onClick={() => setAccountType(USER_ROLES.VOLUNTEER)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  !isInventory
                    ? 'bg-white text-zinc-950 shadow-2xs ring-1 ring-zinc-200'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Volunteer
              </button>
              <button
                type="button"
                onClick={() => setAccountType(USER_ROLES.INVENTORY)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  isInventory
                    ? 'bg-white text-zinc-950 shadow-2xs ring-1 ring-zinc-200'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Collection Centre
              </button>
            </div>
            {!isInventory && (
              <p className="mt-1.5 text-[11px] text-zinc-500">
                Volunteer accounts start as pending until verified by an inventory owner.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="signup-name" className="block text-xs font-medium text-zinc-700">
                {isInventory ? 'Collection Centre Name' : 'Full Name'}
              </label>
              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isInventory ? 'MP Nagar Relief Centre' : 'Aarav Sharma'}
                className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-medium text-zinc-700">
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.org"
                className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                required
              />
            </div>
          </div>

          {!isInventory ? (
            <div>
              <label htmlFor="signup-contact" className="block text-xs font-medium text-zinc-700">
                Contact Number
              </label>
              <input
                id="signup-contact"
                type="tel"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+91-9826011111"
                className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
                required
              />
            </div>
          ) : (
            <div>
              <label htmlFor="signup-stock" className="block text-xs font-medium text-zinc-700">
                Initial Total Stock (Units)
              </label>
              <input
                id="signup-stock"
                type="number"
                min="0"
                value={totalStock}
                onChange={(e) => setTotalStock(e.target.value)}
                className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-1.5 tabular-nums text-sm text-zinc-900 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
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
            <label htmlFor="signup-password" className="block text-xs font-medium text-zinc-700">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <p className="border-t border-zinc-100 pt-3 text-center text-xs text-zinc-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-sky-700 hover:text-sky-800">
              Sign in
            </Link>
          </p>
        </form>
      </Card>
    </div>
  )
}
