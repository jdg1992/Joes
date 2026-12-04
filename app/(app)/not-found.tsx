import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="rounded-3xl border border-line bg-card p-5 shadow-card">
      <h1 className="font-display text-3xl">That task is not on the list.</h1>
      <Link href="/today" className="mt-4 inline-flex min-h-14 items-center font-semibold text-caramel">
        Back to today
      </Link>
    </div>
  )
}
