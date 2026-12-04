import { cn } from '@/lib/cn'

const STYLES = {
  pending: 'bg-[#F3E6D4] text-[#6B4E2E]',
  submitted: 'bg-tide-soft text-tide',
  approved: 'bg-moss-soft text-moss',
  rejected: 'bg-clay-soft text-clay',
  overdue: 'bg-clay text-white',
} as const

const LABELS = {
  pending: 'To do',
  submitted: 'Pending review',
  approved: 'Approved',
  rejected: 'Needs redo',
  overdue: 'Overdue',
} as const

export function StatusPill({ status }: { status: keyof typeof LABELS }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold', STYLES[status])}>
      {LABELS[status]}
    </span>
  )
}
