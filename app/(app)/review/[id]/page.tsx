import { ReviewActions } from '@/components/ReviewActions'
import { requireManager } from '@/lib/auth'
import { areaLabel, frequencyLabel } from '@/lib/catalog'
import { loadItem } from '@/lib/queries'
import { formatStamp } from '@/lib/schedule'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const loaded = await loadItem(id)
  return { title: loaded ? `Review ${loaded.item.name}` : 'Review' }
}

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireManager()
  const loaded = await loadItem(id)
  if (!loaded) notFound()
  const { item } = loaded

  return (
    <div className="space-y-5">
      <Link href="/review" className="inline-flex min-h-11 items-center text-sm font-semibold text-caramel">
        All reviews
      </Link>
      <header>
        <p className="text-sm text-muted">
          {frequencyLabel(item.frequency)} · {areaLabel(item.area)}
        </p>
        <h1 className="mt-1 font-display text-4xl leading-tight tracking-tight">{item.name}</h1>
      </header>
      {item.status !== 'submitted' ? (
        <p className="rounded-3xl border border-line bg-card p-4">
          This task is {item.status === 'approved' ? 'already approved' : 'not waiting for review'}.
        </p>
      ) : (
        <>
          {item.photoSrc ? (
            <img src={item.photoSrc} alt={`Photo for ${item.name}`} className="aspect-[4/3] w-full rounded-3xl object-cover" />
          ) : (
            <p className="rounded-3xl bg-[#E7DCCE] px-4 py-10 text-center text-sm">No photo attached.</p>
          )}
          <section className="rounded-3xl border border-line bg-card p-4 shadow-card">
            <p className="whitespace-pre-wrap">{item.instructions}</p>
            <p className="mt-3 text-sm text-muted">
              {item.completedByName ?? 'Someone'}
              {item.completedAt ? ` · ${formatStamp(item.completedAt)}` : ''}
            </p>
            {item.note && <p className="mt-2 whitespace-pre-wrap text-sm">Note: {item.note}</p>}
          </section>
          <ReviewActions id={item.id} />
        </>
      )}
    </div>
  )
}
