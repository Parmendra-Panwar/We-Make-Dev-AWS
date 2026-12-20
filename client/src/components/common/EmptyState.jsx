export default function EmptyState({ title, description, action, icon }) {
  return (
    <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-9 text-center">
      {icon && (
        <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-400">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-medium text-zinc-900">{title}</h3>
      {description && (
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-zinc-500">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
