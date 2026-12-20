export const USER_ROLES = {
  VOLUNTEER: 'volunteer',
  OWNER: 'inventory_owner',
}

export const REQUEST_STATUS_LABELS = {
  searching: 'Finding nearby supplies',
  reserved: 'Supplies reserved',
  partially_reserved: 'Some supplies reserved',
  partially_fulfilled: 'Request partially fulfilled',
  fulfilled: 'Request fulfilled',
  unfulfilled: 'Unable to find enough supplies',
}

export const REQUEST_STATUS_STYLES = {
  searching: 'bg-sky-100 text-sky-800 border-sky-200',
  reserved: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  partially_reserved: 'bg-amber-100 text-amber-800 border-amber-200',
  partially_fulfilled: 'bg-teal-100 text-teal-800 border-teal-200',
  fulfilled: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  unfulfilled: 'bg-rose-100 text-rose-800 border-rose-200',
}

export function getRequestStatusLabel(status) {
  return REQUEST_STATUS_LABELS[status] || status || 'Unknown status'
}
