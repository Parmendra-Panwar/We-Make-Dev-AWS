import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AlertBanner from '../components/common/AlertBanner'
import Card from '../components/common/Card'
import { clearAuthError, loginUser } from '../features/auth/authSlice'
import { USER_ROLES } from '../constants/statusLabels'

export default function LoginPage() {
  const [accountType, setAccountType] = useState(USER_ROLES.VOLUNTEER)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [localError, setLocalError] = useState('')

  const { loading, error } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')

    if (!email.trim() || !password.trim()) {
      setLocalError('Please enter both your email and password.')
      return
    }

    const resultAction = await dispatch(
      loginUser({
        accountType,
        email: email.trim(),
        password,
      })
    )

    if (loginUser.fulfilled.match(resultAction)) {
      const role = resultAction.payload?.user?.accountType || accountType
      navigate(role === USER_ROLES.INVENTORY ? '/owner' : '/volunteer')
    }
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="mb-5">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
          Sign in to WarmGridLink
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          Access your volunteer field workspace or collection centre console.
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
            <span className="block text-xs font-medium text-zinc-700">Account Type</span>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded border border-zinc-200 bg-zinc-50 p-1">
              <button
                type="button"
                onClick={() => setAccountType(USER_ROLES.VOLUNTEER)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  accountType === USER_ROLES.VOLUNTEER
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
                  accountType === USER_ROLES.INVENTORY
                    ? 'bg-white text-zinc-950 shadow-2xs ring-1 ring-zinc-200'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Inventory Owner
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-zinc-700">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@warmgridlink.org"
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-zinc-700">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <p className="border-t border-zinc-100 pt-3 text-center text-xs text-zinc-500">
            Need an account?{' '}
            <Link to="/signup" className="font-semibold text-sky-700 hover:text-sky-800">
              Create an account
            </Link>
          </p>
        </form>
      </Card>
    </div>
  )
}
