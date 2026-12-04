import { StatusPill } from '@/components/StatusPill'
import { areaLabel, frequencyLabel } from '@/lib/catalog'
import { formatClock } from '@/lib/schedule'
import type { DecoratedItem } from '@/lib/types'
import Link from 'next/link'

export function ChecklistCard({ item }: { item: DecoratedItem }) {
  return (
    <Link
      href={`/items/${item.id}`}
      className="block rounded-3xl border border-line bg-card p-4 shadow-card active:bg-[#FBF6EF]"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted">
          {frequencyLabel(item.frequency)} · {areaLabel(item.area)}
        </p>
        <span className="flex shrink-0 flex-wrap justify-end gap-2">
          {item.status === 'rejected' && <StatusPill status="rejected" />}
          {item.overdue && <StatusPill status="overdue" />}
          {item.status !== 'rejected' && !item.overdue && <StatusPill status={item.status} />}
        </span>
      </div>
      <h2 className="mt-1 text-lg font-semibold leading-snug">{item.name}</h2>
      <p className={item.overdue ? 'mt-2 text-sm font-semibold text-clay' : 'mt-2 text-sm text-muted'}>
        {item.overdue ? `Overdue · due ${formatClock(item.frequency)}` : `Due ${formatClock(item.frequency)}`}
        {item.assigneeName ? ` · ${item.assigneeName.split(' ')[0]}` : ''}
      </p>
      {item.status === 'rejected' && item.reviewComment && (
        <p className="mt-3 rounded-2xl bg-clay-soft px-3 py-2 text-sm text-clay">Sent back: {item.reviewComment}</p>
      )}
    </Link>
  )
}
