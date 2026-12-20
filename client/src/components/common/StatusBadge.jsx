import { REQUEST_STATUS_STYLES, getRequestStatusLabel } from '../../constants/statusLabels'

const GENERIC_STYLES = {
  verified: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  available: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  active: 'bg-sky-100 text-sky-800 border-sky-200',
  released: 'bg-slate-100 text-slate-700 border-slate-200',
  fulfilled: 'bg-emerald-100 text-emerald-800 border-emerald-200',
}

export default function StatusBadge({ status, label }) {
  const normalized = String(status || '').toLowerCase()
  const styleClass =
    REQUEST_STATUS_STYLES[normalized] ||
    GENERIC_STYLES[normalized] ||
    'bg-slate-100 text-slate-700 border-slate-200'

  const displayText = label || getRequestStatusLabel(normalized)

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styleClass}`}
    >
      {displayText}
    </span>
  )
}
