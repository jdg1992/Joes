import { ChecklistCard } from '@/components/ChecklistCard'
import { ProgressBar } from '@/components/ProgressBar'
import { requireUser } from '@/lib/auth'
import { AREAS } from '@/lib/catalog'
import { cn } from '@/lib/cn'
import { loadDay } from '@/lib/queries'
import { formatDay, todayISO } from '@/lib/schedule'
import Link from 'next/link'

export const metadata = { title: 'Today' }

export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<{ done?: string; area?: string }>
}) {
  const { done, area } = await searchParams
  const user = await requireUser()
  const today = todayISO()
  const { items, stats } = await loadDay(today)
  const activeArea = AREAS.some((item) => item.id === area) ? area : 'all'
  const visible = activeArea === 'all' ? items : items.filter((item) => item.area === activeArea)
  const areasToday = AREAS.filter((item) => items.some((task) => task.area === item.id))
  const first = user.name.split(' ')[0] || user.name

  return (
    <div className="space-y-5">
      {done === '1' && (
        <p role="status" className="rounded-2xl bg-moss-soft px-4 py-3 text-sm font-semibold text-moss">
          Marked done. A manager will check the photo.
        </p>
      )}
      <header>
        <p className="text-sm font-semibold text-caramel">Hi {first}</p>
        <h1 className="font-display text-4xl tracking-tight">Today</h1>
        <p className="mt-1 text-muted">{formatDay(today)}</p>
      </header>
      <ProgressBar value={stats.done} max={stats.total} label={`${stats.done} of ${stats.total} finished`} />
      {stats.overdue > 0 && (
        <p className="text-sm font-semibold text-clay">
          {stats.overdue} overdue. Opening is due by 10:30 AM, daily and weekly by 5:00 PM, closing by 9:30 PM.
        </p>
      )}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <AreaChip href="/today" label="All" active={activeArea === 'all'} />
        {areasToday.map((item) => (
          <AreaChip key={item.id} href={`/today?area=${item.id}`} label={item.short} active={activeArea === item.id} />
        ))}
      </div>
      {stats.total > 0 && stats.approved === stats.total && (
        <p className="rounded-2xl bg-moss-soft px-4 py-3 text-sm font-semibold text-moss">
          Everything on today&apos;s list is approved.
        </p>
      )}
      <ul className="space-y-3">
        {visible.map((item) => (
          <li key={item.id}>
            <ChecklistCard item={item} />
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p className="text-muted">Nothing in this area today.</p>}
    </div>
  )
}

function AreaChip({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold',
        active ? 'bg-espresso text-paper' : 'border border-line bg-card text-ink',
      )}
    >
      {label}
    </Link>
  )
}
