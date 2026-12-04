import { CompleteForm } from '@/components/CompleteForm'
import { StatusPill } from '@/components/StatusPill'
import { requireUser } from '@/lib/auth'
import { areaLabel, frequencyLabel } from '@/lib/catalog'
import { loadItem } from '@/lib/queries'
import { formatClock, formatDay, formatStamp, todayISO } from '@/lib/schedule'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const loaded = await loadItem(id)
  return { title: loaded?.item.name ?? 'Task' }
}

function actionLabel(action: string) {
  if (action === 'submitted') return 'marked this done'
  if (action === 'approved') return 'approved it'
  if (action === 'rejected') return 'sent it back'
  return action
}

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser()
  const loaded = await loadItem(id)
  if (!loaded) notFound()
  const { item, events } = loaded
  const open = item.status === 'pending' || item.status === 'rejected'
  const backHref = item.serviceDate === todayISO() ? '/today' : `/history?date=${item.serviceDate}`

  return (
    <div className="space-y-5">
      <Link href={backHref} className="inline-flex min-h-11 items-center text-sm font-semibold text-caramel">
        Back
      </Link>
      <header>
        <p className="text-sm text-muted">
          {frequencyLabel(item.frequency)} · {areaLabel(item.area)} · {formatDay(item.serviceDate)}
        </p>
        <h1 className="mt-1 font-display text-4xl leading-tight tracking-tight">{item.name}</h1>
        <div className="mt-3 flex flex-wrap gap-2">
          {item.status === 'rejected' && <StatusPill status="rejected" />}
          {item.overdue && <StatusPill status="overdue" />}
          {item.status !== 'rejected' && !item.overdue && <StatusPill status={item.status} />}
        </div>
      </header>
      <section className="rounded-3xl border border-line bg-card p-4 shadow-card">
        <h2 className="text-sm font-semibold text-muted">How to do it</h2>
        <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed">{item.instructions}</p>
        {item.assigneeName && (
          <p className="mt-3 text-sm text-muted">Assigned to {item.assigneeName}. Anyone on shift can finish it.</p>
        )}
        <p className={item.overdue ? 'mt-2 text-sm font-semibold text-clay' : 'mt-2 text-sm text-muted'}>
          {item.overdue ? `Overdue · due ${formatClock(item.frequency)}` : `Due ${formatClock(item.frequency)}`}
        </p>
      </section>
      {item.status === 'rejected' && item.reviewComment && (
        <section className="rounded-3xl bg-clay-soft p-4 text-clay">
          <h2 className="font-semibold">Sent back{item.reviewedByName ? ` by ${item.reviewedByName}` : ''}</h2>
          <p className="mt-1 whitespace-pre-wrap">{item.reviewComment}</p>
        </section>
      )}
      {item.photoSrc && (
        <figure>
          <img
            src={item.photoSrc}
            alt={`Photo for ${item.name}`}
            className="aspect-[4/3] w-full rounded-3xl object-cover"
          />
          {open && <figcaption className="mt-2 text-sm text-muted">Last photo. Take a new one to turn it in again.</figcaption>}
        </figure>
      )}
      {!open && (
        <section className="rounded-3xl border border-line bg-card p-4 shadow-card">
          <p>
            Finished by {item.completedByName ?? 'someone'}
            {item.completedAt ? ` · ${formatStamp(item.completedAt)}` : ''}
          </p>
          {item.note && <p className="mt-2 whitespace-pre-wrap text-muted">Note: {item.note}</p>}
          {item.status === 'approved' && (
            <p className="mt-2 text-sm text-moss">
              Approved{item.reviewedByName ? ` by ${item.reviewedByName}` : ''}
              {item.reviewedAt ? ` · ${formatStamp(item.reviewedAt)}` : ''}
            </p>
          )}
          {item.status === 'submitted' && user.role === 'manager' && (
            <Link href={`/review/${item.id}`} className="mt-4 inline-flex min-h-14 items-center font-semibold text-caramel">
              Review this photo
            </Link>
          )}
          {item.status === 'submitted' && user.role !== 'manager' && (
            <p className="mt-2 text-sm text-tide">Waiting for a manager to check the photo.</p>
          )}
        </section>
      )}
      {open && <CompleteForm id={item.id} />}
      {events.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-muted">What happened</h2>
          <ol className="mt-3 space-y-3">
            {events.map((event) => (
              <li key={event.id} className="rounded-2xl bg-white/70 px-4 py-3 text-sm">
                <p>
                  <span className="font-semibold">{event.actorName}</span> {actionLabel(event.action)} ·{' '}
                  {formatStamp(event.createdAt)}
                </p>
                {event.comment && <p className="mt-1 whitespace-pre-wrap text-muted">{event.comment}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}
