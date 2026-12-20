import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  user: null,
  token: localStorage.getItem('warmgrid_token') || null,
  isAuthenticated: Boolean(localStorage.getItem('warmgrid_token')),
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthLoading(state, action) {
      state.loading = action.payload
      if (action.payload) {
        state.error = null
      }
    },
    setAuthSuccess(state, action) {
      const { user, token } = action.payload
      state.user = user
      state.token = token || state.token
      state.isAuthenticated = true
      state.loading = false
      state.error = null
      if (token) {
        localStorage.setItem('warmgrid_token', token)
      }
    },
    updateUserProfile(state, action) {
      state.user = state.user ? { ...state.user, ...action.payload } : action.payload
    },
    setAuthError(state, action) {
      state.loading = false
      state.error = action.payload
    },
    clearAuthError(state) {
      state.error = null
    },
    logout(state) {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.loading = false
      state.error = null
      localStorage.removeItem('warmgrid_token')
    },
  },
})

export const {
  setAuthLoading,
  setAuthSuccess,
  updateUserProfile,
  setAuthError,
  clearAuthError,
  logout,
} = authSlice.actions

export default authSlice.reducer
