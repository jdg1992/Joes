'use client'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="rounded-3xl border border-line bg-card p-5 shadow-card">
      <h1 className="font-display text-3xl">Something went wrong</h1>
      <p className="mt-2 text-muted">{error.message || 'Try that again.'}</p>
      <button type="button" onClick={reset} className="mt-4 min-h-14 w-full rounded-2xl bg-caramel font-semibold text-white">
        Try again
      </button>
    </div>
  )
}
