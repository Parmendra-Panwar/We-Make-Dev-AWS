export default function StatCard({ label, value, subtext, tone = 'default', icon }) {
  const valueTone = {
    default: 'text-zinc-950',
    emerald: 'text-emerald-700',
    amber: 'text-amber-700',
    sky: 'text-sky-700',
    rose: 'text-rose-700',
  }

  return (
    <div className="rounded-md border border-zinc-200 bg-white px-4 py-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
          {label}
        </span>
        {icon && <span className="text-zinc-400">{icon}</span>}
      </div>
      <p className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${valueTone[tone] || valueTone.default}`}>
        {value}
      </p>
      {subtext && <div className="mt-1 text-xs text-zinc-500">{subtext}</div>}
    </div>
  )
}
