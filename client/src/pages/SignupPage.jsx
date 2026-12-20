import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import {
  clearAuthError,
  setAuthError,
  setAuthLoading,
  setAuthSuccess,
} from '../features/auth/authSlice'
import { USER_ROLES } from '../constants/statusLabels'

export default function SignupPage() {
  const [searchParams] = useSearchParams()
  const initialRole =
    searchParams.get('role') === USER_ROLES.OWNER
      ? USER_ROLES.OWNER
      : USER_ROLES.VOLUNTEER

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(initialRole)

  const { loading, error } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || password.length < 6) {
      dispatch(
        setAuthError(
          'Please enter your name, a valid email, and a password of at least 6 characters.'
        )
      )
      return
    }

    dispatch(setAuthLoading(true))

    // Base UI placeholder until API integration is wired
    dispatch(
      setAuthSuccess({
        user: {
          name: name.trim(),
          email: email.trim(),
          role,
          is_verified: role === USER_ROLES.OWNER,
        },
        token: 'placeholder-session-token',
      })
    )

    navigate(role === USER_ROLES.OWNER ? '/owner' : '/volunteer')
  }

  return (
    <div className="mx-auto max-w-md py-4">
      <Card
        title="Create an Account"
        subtitle="Join WarmGridLink to coordinate winter relief supplies."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <AlertBanner
              type="error"
              message={error}
              onClose={() => dispatch(clearAuthError())}
            />
          )}

          <div>
            <label htmlFor="signup-name" className="block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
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

          <div>
            <label htmlFor="signup-role" className="block text-sm font-medium text-slate-700">
              Register As
            </label>
            <select
              id="signup-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
            >
              <option value={USER_ROLES.VOLUNTEER}>Volunteer</option>
              <option value={USER_ROLES.OWNER}>Inventory Owner</option>
            </select>
            {role === USER_ROLES.VOLUNTEER && (
              <p className="mt-1 text-xs text-slate-500">
                Note: Volunteer registrations may require verification by an inventory owner before sharing extra items.
              </p>
            )}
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
