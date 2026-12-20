import axiosClient from '../api/axiosClient'

const inventoryService = {
  async getMyInventory() {
    const { data } = await axiosClient.get('/api/v1/inventory/me')
    return data
  },

  async updateStock({ quantity, transactionType }) {
    const { data } = await axiosClient.patch('/api/v1/inventory/stock', {
      quantity,
      transactionType,
    })
    return data
  },

  async verifyVolunteer(volunteerId, status = 'verified') {
    const { data } = await axiosClient.patch(
      `/api/v1/inventory/verify-volunteer/${encodeURIComponent(volunteerId)}`,
      { status }
    )
    return data
  },

  async getTransactions() {
    const { data } = await axiosClient.get('/api/v1/inventory-transaction')
    return data
  },
}

export default inventoryService
