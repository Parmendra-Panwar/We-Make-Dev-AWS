import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  items: [],
  loading: false,
  error: null,
}

const listingsSlice = createSlice({
  name: 'listings',
  initialState,
  reducers: {
    setListingsLoading(state, action) {
      state.loading = action.payload
      if (action.payload) {
        state.error = null
      }
    },
    setListings(state, action) {
      state.items = action.payload
      state.loading = false
      state.error = null
    },
    addListing(state, action) {
      state.items.unshift(action.payload)
      state.loading = false
      state.error = null
    },
    updateListingInState(state, action) {
      const index = state.items.findIndex((item) => item.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...action.payload }
      }
    },
    removeListingFromState(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    setListingsError(state, action) {
      state.loading = false
      state.error = action.payload
    },
    clearListingsError(state) {
      state.error = null
    },
  },
})

export const {
  setListingsLoading,
  setListings,
  addListing,
  updateListingInState,
  removeListingFromState,
  setListingsError,
  clearListingsError,
} = listingsSlice.actions

export default listingsSlice.reducer
