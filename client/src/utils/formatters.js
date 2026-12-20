import { TRANSACTION_TYPE_LABELS } from '../constants/statusLabels'

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString()
}

export function formatDateInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

export function toIsoEndOfDay(dateStr) {
  if (!dateStr) return ''
  const date = new Date(`${dateStr}T23:59:59.000Z`)
  return Number.isNaN(date.getTime()) ? dateStr : date.toISOString()
}

export function formatCoordinates(location) {
  if (!location || location.lat === undefined || location.lon === undefined) {
    return 'Location not set'
  }
  return `${Number(location.lat).toFixed(4)}, ${Number(location.lon).toFixed(4)}`
}

export function formatTransactionType(type) {
  return TRANSACTION_TYPE_LABELS[type] || type || 'Unknown'
}
