import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import reservationsService from '../../services/reservationsService'
import { extractApiErrorMessage } from '../../utils/apiError'

export const fetchIncomingReservations = createAsyncThunk(
  'reservations/fetchIncoming',
  async (_, { rejectWithValue }) => {
    try {
      return await reservationsService.getIncomingReservations()
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to load incoming reservations.'))
    }
  }
)

export const fetchReservationsByRequest = createAsyncThunk(
  'reservations/fetchByRequest',
  async (requestId, { rejectWithValue }) => {
    try {
      const response = await reservationsService.getReservationsByRequest(requestId)
      return { requestId, ...response }
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to load reservations.'))
    }
  }
)

export const fulfillReservation = createAsyncThunk(
  'reservations/fulfill',
  async (reservationId, { rejectWithValue }) => {
    try {
      return await reservationsService.fulfillReservation(reservationId)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to fulfill reservation.'))
    }
  }
)

export const releaseReservation = createAsyncThunk(
  'reservations/release',
  async (reservationId, { rejectWithValue }) => {
    try {
      return await reservationsService.releaseReservation(reservationId)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to release reservation.'))
    }
  }
)

const initialState = {
  items: [],
  count: 0,
  activeRequestId: null,
  lastActionResult: null,
  loading: false,
  actionLoadingId: null,
  error: null,
  successMessage: null,
}

const reservationsSlice = createSlice({
  name: 'reservations',
  initialState,
  reducers: {
    clearReservationsError(state) {
      state.error = null
    },
    clearReservationsSuccess(state) {
      state.successMessage = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch incoming reservations
      .addCase(fetchIncomingReservations.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchIncomingReservations.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload?.reservations || []
        state.count = action.payload?.count ?? state.items.length
        state.activeRequestId = null
      })
      .addCase(fetchIncomingReservations.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch by request
      .addCase(fetchReservationsByRequest.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchReservationsByRequest.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload?.reservations || []
        state.count = action.payload?.count ?? state.items.length
        state.activeRequestId = action.payload?.requestId || null
      })
      .addCase(fetchReservationsByRequest.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fulfill reservation
      .addCase(fulfillReservation.pending, (state, action) => {
        state.actionLoadingId = action.meta.arg
        state.error = null
        state.successMessage = null
      })
      .addCase(fulfillReservation.fulfilled, (state, action) => {
        const { reservationId, message } = action.payload
        state.actionLoadingId = null
        const index = state.items.findIndex(
          (item) => item.reservationId === reservationId
        )
        if (index !== -1) {
          state.items[index] = {
            ...state.items[index],
            status: 'fulfilled',
          }
        }
        state.lastActionResult = action.payload
        state.successMessage = message || 'Reservation fulfilled successfully.'
      })
      .addCase(fulfillReservation.rejected, (state, action) => {
        state.actionLoadingId = null
        state.error = action.payload
      })
      // Release reservation
      .addCase(releaseReservation.pending, (state, action) => {
        state.actionLoadingId = action.meta.arg
        state.error = null
        state.successMessage = null
      })
      .addCase(releaseReservation.fulfilled, (state, action) => {
        const { reservationId, message } = action.payload
        state.actionLoadingId = null
        const index = state.items.findIndex(
          (item) => item.reservationId === reservationId
        )
        if (index !== -1) {
          state.items[index] = {
            ...state.items[index],
            status: 'released',
          }
        }
        state.lastActionResult = action.payload
        state.successMessage = message || 'Reservation released successfully.'
      })
      .addCase(releaseReservation.rejected, (state, action) => {
        state.actionLoadingId = null
        state.error = action.payload
      })
  },
})

export const { clearReservationsError, clearReservationsSuccess } = reservationsSlice.actions

export default reservationsSlice.reducer
