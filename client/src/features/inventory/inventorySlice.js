import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  centre: null,
  transactions: [],
  pendingVolunteers: [],
  loading: false,
  error: null,
}

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    setInventoryLoading(state, action) {
      state.loading = action.payload
      if (action.payload) {
        state.error = null
      }
    },
    setInventoryCentre(state, action) {
      state.centre = action.payload
      state.loading = false
      state.error = null
    },
    setTransactions(state, action) {
      state.transactions = action.payload
      state.loading = false
      state.error = null
    },
    setPendingVolunteers(state, action) {
      state.pendingVolunteers = action.payload
      state.loading = false
      state.error = null
    },
    setInventoryError(state, action) {
      state.loading = false
      state.error = action.payload
    },
    clearInventoryError(state) {
      state.error = null
    },
  },
})

export const {
  setInventoryLoading,
  setInventoryCentre,
  setTransactions,
  setPendingVolunteers,
  setInventoryError,
  clearInventoryError,
} = inventorySlice.actions

export default inventorySlice.reducer
