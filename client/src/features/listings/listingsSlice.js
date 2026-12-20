import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import temporaryInventoryService from '../../services/temporaryInventoryService'
import { extractApiErrorMessage } from '../../utils/apiError'

export const createTemporaryListing = createAsyncThunk(
  'listings/create',
  async (payload, { rejectWithValue }) => {
    try {
      return await temporaryInventoryService.createListing(payload)
    } catch (error) {
      return rejectWithValue(
        extractApiErrorMessage(error, 'Unable to create temporary listing.')
      )
    }
  }
)

export const updateTemporaryListing = createAsyncThunk(
  'listings/update',
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await temporaryInventoryService.updateListing(id, payload)
    } catch (error) {
      return rejectWithValue(
        extractApiErrorMessage(error, 'Unable to update temporary listing.')
      )
    }
  }
)

export const deleteTemporaryListing = createAsyncThunk(
  'listings/delete',
  async (id, { rejectWithValue }) => {
    try {
      const response = await temporaryInventoryService.deleteListing(id)
      return { id, ...response }
    } catch (error) {
      return rejectWithValue(
        extractApiErrorMessage(error, 'Unable to delete temporary listing.')
      )
    }
  }
)

const initialState = {
  items: [],
  loading: false,
  error: null,
  successMessage: null,
}

const listingsSlice = createSlice({
  name: 'listings',
  initialState,
  reducers: {
    clearListingsError(state) {
      state.error = null
    },
    clearListingsSuccess(state) {
      state.successMessage = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Create listing
      .addCase(createTemporaryListing.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(createTemporaryListing.fulfilled, (state, action) => {
        const { listing, message } = action.payload
        state.loading = false
        if (listing) {
          state.items.unshift(listing)
        }
        state.successMessage = message || 'Temporary inventory listed successfully.'
      })
      .addCase(createTemporaryListing.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Update listing
      .addCase(updateTemporaryListing.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(updateTemporaryListing.fulfilled, (state, action) => {
        const { listing, message } = action.payload
        state.loading = false
        if (listing) {
          const listingId = listing.temporaryInventoryId
          const index = state.items.findIndex(
            (item) => item.temporaryInventoryId === listingId
          )
          if (index !== -1) {
            state.items[index] = listing
          } else {
            state.items.unshift(listing)
          }
        }
        state.successMessage = message || 'Temporary inventory updated.'
      })
      .addCase(updateTemporaryListing.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Delete listing
      .addCase(deleteTemporaryListing.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(deleteTemporaryListing.fulfilled, (state, action) => {
        const { id, message } = action.payload
        state.loading = false
        state.items = state.items.filter(
          (item) => item.temporaryInventoryId !== id
        )
        state.successMessage = message || 'Temporary inventory deleted successfully.'
      })
      .addCase(deleteTemporaryListing.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearListingsError, clearListingsSuccess } = listingsSlice.actions

export default listingsSlice.reducer
