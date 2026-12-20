import { AlertTriangleIcon, CheckCircleIcon, XIcon } from './Icons'

export default function AlertBanner({ type = 'info', message, onClose }) {
  if (!message) return null

  const styles = {
    info: 'border-sky-200 bg-sky-50/80 text-sky-900',
    success: 'border-emerald-200 bg-emerald-50/80 text-emerald-900',
    warning: 'border-amber-200 bg-amber-50/80 text-amber-900',
    error: 'border-rose-200 bg-rose-50/80 text-rose-900',
  }

  const iconColor = {
    info: 'text-sky-600',
    success: 'text-emerald-600',
    warning: 'text-amber-600',
    error: 'text-rose-600',
  }

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-md border px-3.5 py-2.5 text-sm ${styles[type] || styles.info}`}
    >
      <div className="flex items-start gap-2.5">
        <span className={`mt-0.5 shrink-0 ${iconColor[type] || iconColor.info}`}>
          {type === 'success' ? (
            <CheckCircleIcon className="h-4 w-4" />
          ) : (
            <AlertTriangleIcon className="h-4 w-4" />
          )}
        </span>
        <span className="leading-snug">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded p-0.5 opacity-60 transition-opacity hover:opacity-100"
          aria-label="Dismiss message"
        >
          <XIcon className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
