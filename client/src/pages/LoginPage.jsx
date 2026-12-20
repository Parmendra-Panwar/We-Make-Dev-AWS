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
    <div className="mx-auto max-w-md py-4">
      <Card
        title="Log In to WarmGridLink"
        subtitle="Access your volunteer or inventory owner workspace."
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
            <label htmlFor="login-role" className="block text-sm font-medium text-slate-700">
              Account Type
            </label>
            <select
              id="login-role"
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
            >
              <option value={USER_ROLES.VOLUNTEER}>Volunteer</option>
              <option value={USER_ROLES.INVENTORY}>Inventory Owner</option>
            </select>
          </div>

          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.org"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>

          <p className="text-center text-sm text-slate-600">
            Need an account?{' '}
            <Link to="/signup" className="font-semibold text-sky-700 hover:text-sky-800">
              Sign up
            </Link>
          </p>
        </form>
      </Card>
    </div>
  )
}
