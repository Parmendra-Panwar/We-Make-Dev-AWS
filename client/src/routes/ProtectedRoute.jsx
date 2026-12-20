import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { USER_ROLES } from '../constants/statusLabels'

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const accountType = user?.accountType

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(accountType)) {
    const fallback =
      accountType === USER_ROLES.INVENTORY ? '/owner' : '/volunteer'
    return <Navigate to={fallback} replace />
  }

  return <Outlet />
}
