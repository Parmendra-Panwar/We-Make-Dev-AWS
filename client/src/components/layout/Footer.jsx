export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-zinc-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-zinc-800">WarmGridLink</span>
          <span className="text-zinc-300">/</span>
          <span>Humanitarian Inventory &amp; Resource Distribution Network</span>
        </div>
        <p className="font-mono text-[11px] text-zinc-400">
          Geospatial Allocation &amp; Relief Operations
        </p>
      </div>
    </footer>
  )
}
