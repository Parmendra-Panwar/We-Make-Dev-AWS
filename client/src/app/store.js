import { configureStore } from '@reduxjs/toolkit'
import authReducer, { logout } from '../features/auth/authSlice'
import requestsReducer from '../features/requests/requestsSlice'
import inventoryReducer from '../features/inventory/inventorySlice'
import listingsReducer from '../features/listings/listingsSlice'
import reservationsReducer from '../features/reservations/reservationsSlice'
import { setUnauthorizedHandler } from '../api/axiosClient'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    requests: requestsReducer,
    inventory: inventoryReducer,
    listings: listingsReducer,
    reservations: reservationsReducer,
  },
})

setUnauthorizedHandler(() => {
  store.dispatch(logout())
})
