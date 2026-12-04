import { ReviewActions } from '@/components/ReviewActions'
import { requireManager } from '@/lib/auth'
import { areaLabel, frequencyLabel } from '@/lib/catalog'
import { loadSubmitted } from '@/lib/queries'
import { formatDay, formatStamp } from '@/lib/schedule'
import Link from 'next/link'

export const metadata = { title: 'Review' }

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  await requireManager()
  const { done } = await searchParams
  const items = await loadSubmitted()
  const groups: { date: string; items: typeof items }[] = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (!last || last.date !== item.serviceDate) groups.push({ date: item.serviceDate, items: [item] })
    else last.items.push(item)
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-4xl tracking-tight">Review</h1>
        <p className="mt-1 text-muted">Check the photo, then approve it or send it back.</p>
      </header>
      {done === 'approved' && (
        <p role="status" className="rounded-2xl bg-moss-soft px-4 py-3 text-sm font-semibold text-moss">
          Approved.
        </p>
      )}
      {done === 'rejected' && (
        <p role="status" className="rounded-2xl bg-honey-soft px-4 py-3 text-sm font-semibold text-honey">
          Sent back. The crew can redo it with a new photo.
        </p>
      )}
      {items.length === 0 && (
        <div className="rounded-3xl border border-dashed border-line bg-card px-5 py-10 text-center">
          <h2 className="font-display text-3xl">Nothing to review</h2>
          <p className="mt-2 text-muted">When someone marks a task done and adds a photo, it shows up here.</p>
        </div>
      )}
      {groups.map((group) => (
        <section key={group.date} className="space-y-4">
          <h2 className="text-sm font-semibold text-muted">{formatDay(group.date)}</h2>
          {group.items.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-3xl border border-line bg-card shadow-card">
              {item.photoSrc ? (
                <img src={item.photoSrc} alt={`Photo for ${item.name}`} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <p className="bg-[#E7DCCE] px-4 py-10 text-center text-sm text-muted">No photo attached.</p>
              )}
              <div className="space-y-4 p-4">
                <div>
                  <p className="text-sm text-muted">
                    {frequencyLabel(item.frequency)} · {areaLabel(item.area)}
                  </p>
                  <h3 className="text-xl font-semibold leading-snug">
                    <Link href={`/review/${item.id}`} className="underline decoration-line underline-offset-4">
                      {item.name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    {item.completedByName ?? 'Someone'}
                    {item.completedAt ? ` · ${formatStamp(item.completedAt)}` : ''}
                  </p>
                  {item.note && <p className="mt-2 whitespace-pre-wrap text-sm">Note: {item.note}</p>}
                </div>
                <ReviewActions id={item.id} />
              </div>
            </article>
          ))}
        </section>
      ))}
    </div>
  )
}
