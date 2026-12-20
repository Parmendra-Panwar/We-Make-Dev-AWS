export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-8 text-xs font-medium text-zinc-500">
      <span
        className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-sky-600"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  )
}
