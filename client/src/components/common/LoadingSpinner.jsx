export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-8 text-sm text-slate-600">
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-sky-600"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  )
}
