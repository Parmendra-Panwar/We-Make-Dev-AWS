import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  items: [],
  loading: false,
  error: null,
}

const reservationsSlice = createSlice({
  name: 'reservations',
  initialState,
  reducers: {
    setReservationsLoading(state, action) {
      state.loading = action.payload
      if (action.payload) {
        state.error = null
      }
    },
    setReservations(state, action) {
      state.items = action.payload
      state.loading = false
      state.error = null
    },
    updateReservationInState(state, action) {
      const index = state.items.findIndex((item) => item.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...action.payload }
      }
    },
    setReservationsError(state, action) {
      state.loading = false
      state.error = action.payload
    },
    clearReservationsError(state) {
      state.error = null
    },
  },
})

export const {
  setReservationsLoading,
  setReservations,
  updateReservationInState,
  setReservationsError,
  clearReservationsError,
} = reservationsSlice.actions

export default reservationsSlice.reducer
