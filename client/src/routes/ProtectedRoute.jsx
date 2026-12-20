import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { USER_ROLES } from '../constants/statusLabels'

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const fallback =
      user?.role === USER_ROLES.OWNER ? '/owner' : '/volunteer'
    return <Navigate to={fallback} replace />
  }

  return <Outlet />
}
