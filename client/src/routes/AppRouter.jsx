import { Route, Routes } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import ProtectedRoute from './ProtectedRoute'
import { USER_ROLES } from '../constants/statusLabels'

import LandingPage from '../pages/LandingPage'
import LoginPage from '../pages/LoginPage'
import SignupPage from '../pages/SignupPage'
import VolunteerDashboardPage from '../pages/VolunteerDashboardPage'
import CreateRequestPage from '../pages/CreateRequestPage'
import RequestsPage from '../pages/RequestsPage'
import RequestDetailsPage from '../pages/RequestDetailsPage'
import ShareItemsPage from '../pages/ShareItemsPage'
import OwnerDashboardPage from '../pages/OwnerDashboardPage'
import ReservationsPage from '../pages/ReservationsPage'
import TransactionsPage from '../pages/TransactionsPage'
import ProfilePage from '../pages/ProfilePage'
import NotFoundPage from '../pages/NotFoundPage'

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Volunteer Routes */}
        <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.VOLUNTEER]} />}>
          <Route path="/volunteer" element={<VolunteerDashboardPage />} />
          <Route path="/requests/new" element={<CreateRequestPage />} />
          <Route path="/requests" element={<RequestsPage />} />
          <Route path="/requests/:id" element={<RequestDetailsPage />} />
          <Route path="/share-items" element={<ShareItemsPage />} />
        </Route>

        {/* Inventory Owner Routes */}
        <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.INVENTORY]} />}>
          <Route path="/owner" element={<OwnerDashboardPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
        </Route>

        {/* Shared Authenticated Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={[USER_ROLES.VOLUNTEER, USER_ROLES.INVENTORY]} />
          }
        >
          <Route path="/reservations" element={<ReservationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
