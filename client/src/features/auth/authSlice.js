import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import authService from '../../services/authService'
import { extractApiErrorMessage } from '../../utils/apiError'
import { isTokenExpired } from '../../utils/jwt'
import {
  clearAuthStorage,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from '../../utils/storage'

const storedToken = getToken()
const validInitialToken = storedToken && !isTokenExpired(storedToken) ? storedToken : null
if (storedToken && !validInitialToken) {
  clearAuthStorage()
}
const storedUser = validInitialToken ? getStoredUser() : null

export const signupUser = createAsyncThunk(
  'auth/signup',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.signup(payload)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to create account.'))
    }
  }
)

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.login(payload)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Invalid credentials.'))
    }
  }
)

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.updateProfile(payload)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to update profile.'))
    }
  }
)

export const updatePassword = createAsyncThunk(
  'auth/updatePassword',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.updatePassword(payload)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to update password.'))
    }
  }
)

const initialState = {
  user: storedUser,
  token: validInitialToken,
  isAuthenticated: Boolean(validInitialToken && storedUser),
  loading: false,
  error: null,
  successMessage: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null
    },
    clearAuthSuccessMessage(state) {
      state.successMessage = null
    },
    logout(state) {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.loading = false
      state.error = null
      state.successMessage = null
      clearAuthStorage()
    },
  },
  extraReducers: (builder) => {
    builder
      // Signup
      .addCase(signupUser.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        const { token, user, message } = action.payload
        state.loading = false
        state.token = token || null
        state.user = user || null
        state.isAuthenticated = Boolean(token)
        state.successMessage = message || 'Account created successfully.'
        if (token) setToken(token)
        if (user) setStoredUser(user)
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const { token, user } = action.payload
        state.loading = false
        state.token = token || null
        state.user = user || null
        state.isAuthenticated = Boolean(token)
        if (token) setToken(token)
        if (user) setStoredUser(user)
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Update profile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        const { user, message } = action.payload
        state.loading = false
        state.user = state.user ? { ...state.user, ...user } : user
        state.successMessage = message || 'Profile updated.'
        if (state.user) setStoredUser(state.user)
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Update password
      .addCase(updatePassword.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(updatePassword.fulfilled, (state, action) => {
        state.loading = false
        state.successMessage = action.payload?.message || 'Password updated successfully.'
      })
      .addCase(updatePassword.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearAuthError, clearAuthSuccessMessage, logout } = authSlice.actions

export default authSlice.reducer
