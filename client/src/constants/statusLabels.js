export const USER_ROLES = {
  VOLUNTEER: 'volunteer',
  INVENTORY: 'inventory',
}

export const VERIFICATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
}

export const TRANSACTION_TYPES = {
  STOCK_ADDED: 'STOCK_ADDED',
  STOCK_REMOVED: 'STOCK_REMOVED',
  STOCK_RESERVED: 'STOCK_RESERVED',
  STOCK_FULFILLED: 'STOCK_FULFILLED',
}

export const TRANSACTION_TYPE_LABELS = {
  STOCK_ADDED: 'Stock Added',
  STOCK_REMOVED: 'Stock Removed',
  STOCK_RESERVED: 'Stock Reserved',
  STOCK_FULFILLED: 'Stock Fulfilled',
}

export const TRANSACTION_TYPE_STYLES = {
  STOCK_ADDED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  STOCK_REMOVED: 'bg-rose-50 text-rose-700 border-rose-200',
  STOCK_RESERVED: 'bg-amber-50 text-amber-700 border-amber-200',
  STOCK_FULFILLED: 'bg-sky-50 text-sky-700 border-sky-200',
}

export const REQUEST_STATUS_LABELS = {
  searching: 'Searching',
  reserved: 'Reserved',
  partially_reserved: 'Partial Reserve',
  partially_fulfilled: 'Partial Fulfill',
  fulfilled: 'Fulfilled',
  unfulfilled: 'Unfulfilled',
}

export const REQUEST_STATUS_STYLES = {
  searching: 'bg-sky-50 text-sky-700 border-sky-200',
  reserved: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  partially_reserved: 'bg-amber-50 text-amber-700 border-amber-200',
  partially_fulfilled: 'bg-teal-50 text-teal-700 border-teal-200',
  fulfilled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  unfulfilled: 'bg-rose-50 text-rose-700 border-rose-200',
}

export function getRequestStatusLabel(status) {
  return REQUEST_STATUS_LABELS[status] || status || 'Unknown'
}
