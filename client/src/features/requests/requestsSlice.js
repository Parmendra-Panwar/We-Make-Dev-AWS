import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import requestsService from '../../services/requestsService'
import { extractApiErrorMessage } from '../../utils/apiError'

export const createReliefRequest = createAsyncThunk(
  'requests/create',
  async (payload, { rejectWithValue }) => {
    try {
      return await requestsService.createRequest(payload)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to submit relief request.'))
    }
  }
)

export const fetchMyRequests = createAsyncThunk(
  'requests/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      return await requestsService.getMyRequests()
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to load your requests.'))
    }
  }
)

export const fetchRequestById = createAsyncThunk(
  'requests/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return await requestsService.getRequestById(id)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to load request details.'))
    }
  }
)

const initialState = {
  items: [],
  count: 0,
  currentRequest: null,
  lastAllocation: null,
  loading: false,
  error: null,
}

const requestsSlice = createSlice({
  name: 'requests',
  initialState,
  reducers: {
    clearRequestsError(state) {
      state.error = null
    },
    clearLastAllocation(state) {
      state.lastAllocation = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Create request
      .addCase(createReliefRequest.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createReliefRequest.fulfilled, (state, action) => {
        const { request, allocation, reservations, message } = action.payload
        state.loading = false
        if (request) {
          state.items.unshift(request)
          state.count = state.items.length
          state.currentRequest = request
        }
        state.lastAllocation = {
          request,
          allocation: allocation || null,
          reservations: reservations || [],
          message: message || 'Request processed successfully.',
        }
      })
      .addCase(createReliefRequest.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch my requests
      .addCase(fetchMyRequests.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchMyRequests.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload?.requests || []
        state.count = action.payload?.count ?? state.items.length
      })
      .addCase(fetchMyRequests.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch request by ID
      .addCase(fetchRequestById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchRequestById.fulfilled, (state, action) => {
        state.loading = false
        state.currentRequest = action.payload?.request || null
      })
      .addCase(fetchRequestById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearRequestsError, clearLastAllocation } = requestsSlice.actions

export default requestsSlice.reducer
