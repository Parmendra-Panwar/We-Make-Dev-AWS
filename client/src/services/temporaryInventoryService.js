import axiosClient from '../api/axiosClient'

const temporaryInventoryService = {
  async createListing({ quantity, location, expiryDate }) {
    const { data } = await axiosClient.post('/api/v1/temporary-inventory', {
      quantity,
      location,
      expiryDate,
    })
    return data
  },

  async updateListing(id, payload) {
    const { data } = await axiosClient.patch(
      `/api/v1/temporary-inventory/${encodeURIComponent(id)}`,
      payload
    )
    return data
  },

  async deleteListing(id) {
    const { data } = await axiosClient.delete(
      `/api/v1/temporary-inventory/${encodeURIComponent(id)}`
    )
    return data
  },
}

export default temporaryInventoryService
