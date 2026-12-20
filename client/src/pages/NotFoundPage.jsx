import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="font-mono text-xs font-semibold tracking-wider text-zinc-400 uppercase">
        404 / Not Found
      </p>
      <h1 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">
        Route not found
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
        The requested workspace or resource does not exist or may have moved.
      </p>
      <div className="mt-6">
        <Link
          to="/"
          className="inline-block rounded bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
        >
          Return to Platform
        </Link>
      </div>
    </div>
  )
}
