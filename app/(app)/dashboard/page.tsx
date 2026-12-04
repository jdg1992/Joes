import { requireManager } from '@/lib/auth'
import { loadDay } from '@/lib/queries'
import { formatDay, todayISO } from '@/lib/schedule'
import Link from 'next/link'

export const metadata = { title: "Today's board" }

export default async function DashboardPage() {
  await requireManager()
  const today = todayISO()
  const { items, stats } = await loadDay(today)
  const overdue = items.filter((item) => item.overdue)
  const needsRedo = items.filter((item) => item.status === 'rejected' && !item.overdue)
  const pct = stats.total === 0 ? 0 : Math.round((stats.approved / stats.total) * 100)

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-4xl tracking-tight">Today&apos;s board</h1>
        <p className="mt-1 text-muted">{formatDay(today)}</p>
      </header>
      <div className="grid grid-cols-2 gap-3">
        <Stat href="/today" label="Done" value={stats.done} hint="Finished by staff" />
        <Stat href="/review" label="Pending review" value={stats.pendingReview} hint="Waiting on you" />
        <Stat href={`/history?date=${today}`} label="Approved" value={stats.approved} hint="Signed off" />
        <Stat href="/today" label="Overdue" value={stats.overdue} hint="Past the due time" alert={stats.overdue > 0} />
      </div>
      <p className="text-sm text-muted">
        Done counts every task the crew has finished, including ones you already approved. Overdue is still open,
        including tasks sent back after their due time.
      </p>
      <section className="rounded-3xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">
            {stats.approved} of {stats.total} approved
          </h2>
          <p className="text-sm tabular-nums text-muted">{pct}%</p>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#E7DCCE]">
          <div className="h-full rounded-full bg-moss" style={{ width: `${pct}%` }} />
        </div>
      </section>
      <TaskGroup title="Overdue" empty="Nothing is past due." items={overdue} />
      <TaskGroup title="Needs redo" empty="Nothing was sent back." items={needsRedo} />
      <div className="grid grid-cols-2 gap-3">
        <Link href="/today" className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-espresso px-3 text-center text-sm font-semibold text-paper">
          Open checklist
        </Link>
        <Link href="/review" className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-line bg-card px-3 text-center text-sm font-semibold">
          Review photos
        </Link>
      </div>
    </div>
  )
}

function Stat({
  href,
  label,
  value,
  hint,
  alert = false,
}: {
  href: string
  label: string
  value: number
  hint: string
  alert?: boolean
}) {
  return (
    <Link
      href={href}
      className={`block min-h-28 rounded-3xl border bg-card p-4 shadow-card ${alert ? 'border-[#E7C8C4]' : 'border-line'}`}
    >
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className={`mt-1 font-display text-4xl tabular-nums ${alert ? 'text-clay' : ''}`}>{value}</p>
      <p className="mt-1 text-sm text-muted">{hint}</p>
    </Link>
  )
}

function TaskGroup({
  title,
  empty,
  items,
}: {
  title: string
  empty: string
  items: { id: string; name: string; reviewComment: string | null }[]
}) {
  return (
    <section>
      <h2 className="text-sm font-semibold text-muted">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={`/items/${item.id}`} className="block min-h-14 rounded-2xl border border-line bg-card px-4 py-3">
                <span className="font-semibold">{item.name}</span>
                {item.reviewComment && <span className="mt-1 block text-sm text-clay">{item.reviewComment}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
