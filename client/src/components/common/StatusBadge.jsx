import { REQUEST_STATUS_STYLES, getRequestStatusLabel } from '../../constants/statusLabels'

const GENERIC_STYLES = {
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  active: 'bg-sky-50 text-sky-700 border-sky-200',
  released: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  fulfilled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

const DOT_STYLES = {
  verified: 'bg-emerald-500',
  pending: 'bg-amber-500',
  available: 'bg-emerald-500',
  active: 'bg-sky-500',
  released: 'bg-zinc-400',
  fulfilled: 'bg-emerald-500',
  searching: 'bg-sky-500',
  reserved: 'bg-indigo-500',
  partially_reserved: 'bg-amber-500',
  partially_fulfilled: 'bg-teal-500',
  unfulfilled: 'bg-rose-500',
}

export default function StatusBadge({ status, label }) {
  const normalized = String(status || '').toLowerCase()
  const styleClass =
    REQUEST_STATUS_STYLES[normalized] ||
    GENERIC_STYLES[normalized] ||
    'bg-zinc-100 text-zinc-700 border-zinc-200'
  const dotClass = DOT_STYLES[normalized] || 'bg-zinc-400'

  const displayText = label || getRequestStatusLabel(normalized)

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${styleClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      {displayText}
    </span>
  )
}
