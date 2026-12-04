import { requireManager } from '@/lib/auth'
import { areaLabel, frequencyLabel } from '@/lib/catalog'
import { loadTemplates } from '@/lib/queries'
import { weekdayPlural } from '@/lib/schedule'
import Link from 'next/link'

export const metadata = { title: 'Tasks' }

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireManager()
  const { saved } = await searchParams
  const { templates } = await loadTemplates()
  const active = templates.filter((template) => template.active === 1)
  const archived = templates.filter((template) => template.active !== 1)

  return (
    <div className="space-y-5">
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl tracking-tight">Tasks</h1>
          <p className="mt-1 text-muted">These repeat onto each day&apos;s checklist.</p>
        </div>
      </header>
      {saved === '1' && (
        <p role="status" className="rounded-2xl bg-moss-soft px-4 py-3 text-sm font-semibold text-moss">
          Task saved.
        </p>
      )}
      <Link href="/tasks/new" className="flex min-h-14 items-center justify-center rounded-2xl bg-caramel font-semibold text-white">
        Add a task
      </Link>
      <TemplateList title="On the checklist" templates={active} />
      {archived.length > 0 && <TemplateList title="Archived" templates={archived} />}
    </div>
  )
}

function TemplateList({
  title,
  templates,
}: {
  title: string
  templates: {
    id: string
    name: string
    area: string
    frequency: string
    weekday: number | null
    assigneeName: string | null
    instructions: string
  }[]
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-muted">{title}</h2>
      {templates.length === 0 && <p className="text-sm text-muted">None yet.</p>}
      {templates.map((template) => (
        <Link
          key={template.id}
          href={`/tasks/${template.id}/edit`}
          className="block rounded-3xl border border-line bg-card p-4 shadow-card"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-muted">
              {frequencyLabel(template.frequency)}
              {template.frequency === 'weekly' && template.weekday !== null ? ` · ${weekdayPlural(template.weekday)}` : ''} ·{' '}
              {areaLabel(template.area)}
            </p>
            <span className="text-sm font-semibold text-caramel">Edit</span>
          </div>
          <h3 className="mt-1 text-lg font-semibold leading-snug">{template.name}</h3>
          <p className="mt-1 text-sm text-muted">{template.assigneeName ? `Assigned to ${template.assigneeName}` : 'Anyone on shift'}</p>
          <p className="mt-2 line-clamp-2 text-sm text-muted">{template.instructions}</p>
        </Link>
      ))}
    </section>
  )
}
