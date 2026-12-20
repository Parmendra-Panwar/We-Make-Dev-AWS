import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  items: [],
  currentRequest: null,
  loading: false,
  error: null,
}

const requestsSlice = createSlice({
  name: 'requests',
  initialState,
  reducers: {
    setRequestsLoading(state, action) {
      state.loading = action.payload
      if (action.payload) {
        state.error = null
      }
    },
    setRequests(state, action) {
      state.items = action.payload
      state.loading = false
      state.error = null
    },
    setCurrentRequest(state, action) {
      state.currentRequest = action.payload
      state.loading = false
      state.error = null
    },
    addRequest(state, action) {
      state.items.unshift(action.payload)
      state.currentRequest = action.payload
      state.loading = false
      state.error = null
    },
    setRequestsError(state, action) {
      state.loading = false
      state.error = action.payload
    },
    clearRequestsError(state) {
      state.error = null
    },
  },
})

export const {
  setRequestsLoading,
  setRequests,
  setCurrentRequest,
  addRequest,
  setRequestsError,
  clearRequestsError,
} = requestsSlice.actions

export default requestsSlice.reducer
