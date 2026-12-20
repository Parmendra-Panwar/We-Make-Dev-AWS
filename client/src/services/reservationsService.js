import axiosClient from '../api/axiosClient'

const reservationsService = {
  async getReservationsByRequest(requestId) {
    const { data } = await axiosClient.get(
      `/api/v1/reservations/request/${encodeURIComponent(requestId)}`
    )
    return data
  },

  async fulfillReservation(reservationId) {
    const { data } = await axiosClient.patch(
      `/api/v1/reservations/${encodeURIComponent(reservationId)}/fulfill`
    )
    return data
  },

  async releaseReservation(reservationId) {
    const { data } = await axiosClient.patch(
      `/api/v1/reservations/${encodeURIComponent(reservationId)}/release`
    )
    return data
  },
}

export default reservationsService
