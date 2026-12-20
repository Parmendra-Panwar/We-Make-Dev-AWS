import axios from 'axios'
import { getToken, clearAuthStorage } from '../utils/storage'
import { isTokenExpired } from '../utils/jwt'

let onUnauthorizedCallback = null

export function setUnauthorizedHandler(callback) {
  onUnauthorizedCallback = callback
}

const axiosClient = axios.create({
  baseURL: 'https://warmgridlink.duckdns.org/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

axiosClient.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    if (isTokenExpired(token)) {
      clearAuthStorage()
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback()
      }
      return Promise.reject(new Error('Session expired. Please log in again.'))
    }
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthStorage()
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback()
      }
    }
    return Promise.reject(error)
  }
)

export default axiosClient
