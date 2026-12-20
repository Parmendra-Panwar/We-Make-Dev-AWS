import axiosClient from '../api/axiosClient'

const requestsService = {
  async createRequest({ requestedQuantity, location, maxDistanceKm }) {
    const { data } = await axiosClient.post('/api/v1/requests', {
      requestedQuantity,
      location,
      maxDistanceKm,
    })
    return data
  },

  async getMyRequests() {
    const { data } = await axiosClient.get('/api/v1/requests/me')
    return data
  },

  async getRequestById(id) {
    const { data } = await axiosClient.get(`/api/v1/requests/${encodeURIComponent(id)}`)
    return data
  },
}

export default requestsService
