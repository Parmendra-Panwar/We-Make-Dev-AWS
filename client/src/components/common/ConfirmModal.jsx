import { AlertTriangleIcon } from './Icons'

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  isDestructive = false,
}) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-md border border-zinc-200 bg-white p-5 shadow-lg">
        <div className="flex items-start gap-3">
          {isDestructive && (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-rose-200 bg-rose-50 text-rose-600">
              <AlertTriangleIcon className="h-4 w-4" />
            </div>
          )}
          <div>
            <h3 id="confirm-modal-title" className="text-sm font-semibold text-zinc-950">
              {title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{message}</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
              isDestructive
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-zinc-900 hover:bg-zinc-800'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
