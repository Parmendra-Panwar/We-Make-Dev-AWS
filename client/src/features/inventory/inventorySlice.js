import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import inventoryService from '../../services/inventoryService'
import { extractApiErrorMessage } from '../../utils/apiError'

export const fetchMyInventory = createAsyncThunk(
  'inventory/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      return await inventoryService.getMyInventory()
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to load inventory details.'))
    }
  }
)

export const updateInventoryStock = createAsyncThunk(
  'inventory/updateStock',
  async (payload, { rejectWithValue }) => {
    try {
      return await inventoryService.updateStock(payload)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to update stock.'))
    }
  }
)

export const verifyVolunteer = createAsyncThunk(
  'inventory/verifyVolunteer',
  async ({ volunteerId, status = 'verified' }, { rejectWithValue }) => {
    try {
      return await inventoryService.verifyVolunteer(volunteerId, status)
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to verify volunteer.'))
    }
  }
)

export const fetchInventoryTransactions = createAsyncThunk(
  'inventory/fetchTransactions',
  async (_, { rejectWithValue }) => {
    try {
      return await inventoryService.getTransactions()
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Unable to load transactions.'))
    }
  }
)

const initialState = {
  centre: null,
  transactions: [],
  transactionsCount: 0,
  verifiedVolunteers: [],
  loading: false,
  actionLoading: false,
  error: null,
  successMessage: null,
}

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    clearInventoryError(state) {
      state.error = null
    },
    clearInventorySuccess(state) {
      state.successMessage = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch my inventory
      .addCase(fetchMyInventory.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchMyInventory.fulfilled, (state, action) => {
        state.loading = false
        state.centre = action.payload?.inventory || null
      })
      .addCase(fetchMyInventory.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Update stock
      .addCase(updateInventoryStock.pending, (state) => {
        state.actionLoading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(updateInventoryStock.fulfilled, (state, action) => {
        const { inventory, transaction, message } = action.payload
        state.actionLoading = false
        if (inventory) {
          state.centre = state.centre ? { ...state.centre, ...inventory } : inventory
        }
        if (transaction) {
          state.transactions.unshift(transaction)
          state.transactionsCount = state.transactions.length
        }
        state.successMessage = message || 'Inventory stock updated successfully.'
      })
      .addCase(updateInventoryStock.rejected, (state, action) => {
        state.actionLoading = false
        state.error = action.payload
      })
      // Verify volunteer
      .addCase(verifyVolunteer.pending, (state) => {
        state.actionLoading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(verifyVolunteer.fulfilled, (state, action) => {
        const { volunteer, message } = action.payload
        state.actionLoading = false
        if (volunteer) {
          const exists = state.verifiedVolunteers.some(
            (v) => v.volunteerId === volunteer.volunteerId
          )
          if (!exists) {
            state.verifiedVolunteers.unshift(volunteer)
          }
        }
        state.successMessage = message || 'Volunteer verified successfully.'
      })
      .addCase(verifyVolunteer.rejected, (state, action) => {
        state.actionLoading = false
        state.error = action.payload
      })
      // Fetch transactions
      .addCase(fetchInventoryTransactions.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchInventoryTransactions.fulfilled, (state, action) => {
        state.loading = false
        state.transactions = action.payload?.transactions || []
        state.transactionsCount = action.payload?.count ?? state.transactions.length
      })
      .addCase(fetchInventoryTransactions.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearInventoryError, clearInventorySuccess } = inventorySlice.actions

export default inventorySlice.reducer
