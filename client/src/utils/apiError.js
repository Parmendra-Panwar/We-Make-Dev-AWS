export function extractApiErrorMessage(error, fallbackMessage = 'Something went wrong. Please try again.') {
  if (!error) return fallbackMessage

  const data = error.response?.data
  if (typeof data === 'string' && data.trim()) {
    return data
  }

  if (data?.message) {
    return data.message
  }

  if (data?.error) {
    return typeof data.error === 'string' ? data.error : fallbackMessage
  }

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((err) => err.message || err.msg || String(err)).join(', ')
  }

  if (error.message === 'Network Error') {
    return 'Unable to reach the server. Please check your connection and API URL.'
  }

  return error.message || fallbackMessage
}
