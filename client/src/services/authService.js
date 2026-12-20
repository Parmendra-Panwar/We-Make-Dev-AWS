import axiosClient from '../api/axiosClient'

const authService = {
  async healthCheck() {
    const { data } = await axiosClient.get('/')
    return data
  },

  async signup(payload) {
    const { data } = await axiosClient.post('/api/v1/auth/signup', payload)
    return data
  },

  async login(payload) {
    const { data } = await axiosClient.post('/api/v1/auth/login', payload)
    return data
  },

  async updateProfile(payload) {
    const { data } = await axiosClient.put('/api/v1/auth/profile', payload)
    return data
  },

  async updatePassword(payload) {
    const { data } = await axiosClient.put('/api/v1/auth/password', payload)
    return data
  },
}

export default authService
