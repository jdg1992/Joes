import { StatusPill } from '@/components/StatusPill'
import { requireUser } from '@/lib/auth'
import { areaLabel } from '@/lib/catalog'
import { loadDay } from '@/lib/queries'
import { addDays, formatDay, formatStamp, parseISODate, todayISO } from '@/lib/schedule'
import Link from 'next/link'

export const metadata = { title: 'History' }

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  await requireUser()
  const { date: raw } = await searchParams
  const today = todayISO()
  const date = parseISODate(raw, today)
  const future = date > today
  const loaded = future ? null : await loadDay(date)
  const prev = addDays(date, -1)
  const next = addDays(date, 1)

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-4xl tracking-tight">History</h1>
        <p className="mt-1 text-muted">{formatDay(date)}</p>
      </header>
      <div className="grid grid-cols-2 gap-3">
        <Link href={`/history?date=${prev}`} className="flex min-h-14 items-center justify-center rounded-2xl border border-line bg-card font-semibold">
          Previous day
        </Link>
        {next <= today ? (
          <Link href={`/history?date=${next}`} className="flex min-h-14 items-center justify-center rounded-2xl border border-line bg-card font-semibold">
            Next day
          </Link>
        ) : (
          <span className="flex min-h-14 items-center justify-center rounded-2xl border border-line text-muted">Next day</span>
        )}
      </div>
      <form action="/history" className="flex gap-2">
        <input
          key={date}
          type="date"
          name="date"
          defaultValue={date}
          max={today}
          className="min-h-14 w-full rounded-2xl border border-line bg-white px-3 text-base"
        />
        <button type="submit" className="min-h-14 shrink-0 rounded-2xl bg-espresso px-4 font-semibold text-paper">
          Show
        </button>
      </form>
      {future && <p className="text-muted">That day has not started.</p>}
      {loaded && loaded.items.length === 0 && (
        <p className="rounded-3xl border border-dashed border-line bg-card px-4 py-8 text-center text-muted">
          No checklist was recorded for this day.
        </p>
      )}
      {loaded && loaded.items.length > 0 && (
        <p className="text-sm text-muted">
          {loaded.stats.approved} approved · {loaded.stats.pendingReview} pending review · {loaded.stats.stillOpen + loaded.stats.overdue} open
        </p>
      )}
      <ul className="space-y-4">
        {loaded?.items.map((item) => (
          <li key={item.id} className="overflow-hidden rounded-3xl border border-line bg-card shadow-card">
            {item.photoSrc ? (
              <img src={item.photoSrc} alt={`Photo for ${item.name}`} className="aspect-[16/10] w-full object-cover" />
            ) : (
              <p className="bg-[#EFE4D6] px-4 py-8 text-center text-sm text-muted">No photo</p>
            )}
            <div className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted">{areaLabel(item.area)}</p>
                  <h2 className="text-lg font-semibold leading-snug">
                    <Link href={`/items/${item.id}`}>{item.name}</Link>
                  </h2>
                </div>
                <span className="flex shrink-0 flex-wrap justify-end gap-2">
                  {item.status === 'rejected' && <StatusPill status="rejected" />}
                  {item.overdue && <StatusPill status="overdue" />}
                  {item.status !== 'rejected' && !item.overdue && <StatusPill status={item.status} />}
                </span>
              </div>
              {item.completedByName && (
                <p className="text-sm text-muted">
                  {item.completedByName}
                  {item.completedAt ? ` · ${formatStamp(item.completedAt)}` : ''}
                </p>
              )}
              {item.note && <p className="whitespace-pre-wrap text-sm">{item.note}</p>}
              {item.reviewComment && item.status === 'rejected' && (
                <p className="text-sm text-clay">Sent back: {item.reviewComment}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
