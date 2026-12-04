export type Summary = {
  total: number
  done: number
  pendingReview: number
  approved: number
  overdue: number
  needsRedo: number
  stillOpen: number
}

export function summarize(items: { status: string; overdue: boolean }[]): Summary {
  const summary: Summary = {
    total: items.length,
    done: 0,
    pendingReview: 0,
    approved: 0,
    overdue: 0,
    needsRedo: 0,
    stillOpen: 0,
  }
  for (const item of items) {
    if (item.status === 'approved') summary.approved += 1
    else if (item.status === 'submitted') summary.pendingReview += 1
    else {
      if (item.status === 'rejected') summary.needsRedo += 1
      if (item.overdue) summary.overdue += 1
      else summary.stillOpen += 1
    }
  }
  summary.done = summary.approved + summary.pendingReview
  return summary
}

function rank(item: { status: string; overdue: boolean }) {
  if (item.status === 'rejected' && item.overdue) return 0
  if (item.status === 'rejected') return 1
  if (item.status === 'pending' && item.overdue) return 2
  if (item.status === 'pending') return 3
  if (item.status === 'submitted') return 4
  if (item.status === 'approved') return 5
  return 9
}

const FREQUENCY_RANK: Record<string, number> = {
  opening: 0,
  daily: 1,
  weekly: 2,
  closing: 3,
}

export function sortChecklist<T extends { status: string; overdue: boolean; frequency: string; name: string }>(items: T[]) {
  return [...items].sort((a, b) => {
    const byStatus = rank(a) - rank(b)
    if (byStatus !== 0) return byStatus
    const byFrequency = (FREQUENCY_RANK[a.frequency] ?? 9) - (FREQUENCY_RANK[b.frequency] ?? 9)
    if (byFrequency !== 0) return byFrequency
    return a.name.localeCompare(b.name)
  })
}
