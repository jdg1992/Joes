import { TaskForm } from '@/components/TaskForm'
import { updateTask } from '@/lib/actions'
import { requireManager } from '@/lib/auth'
import { getTemplate, loadTeam } from '@/lib/queries'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const template = await getTemplate(id)
  return { title: template ? `Edit ${template.name}` : 'Edit task' }
}

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireManager()
  const template = await getTemplate(id)
  const people = await loadTeam()
  if (!template) notFound()
  return (
    <div className="space-y-5">
      <Link href="/tasks" className="inline-flex min-h-11 items-center text-sm font-semibold text-caramel">
        All tasks
      </Link>
      <h1 className="font-display text-4xl tracking-tight">Edit task</h1>
      <TaskForm
        action={updateTask}
        people={people}
        submitLabel="Save task"
        initial={{
          id: template.id,
          name: template.name,
          area: template.area,
          instructions: template.instructions,
          frequency: template.frequency,
          weekday: template.weekday,
          assigneeId: template.assigneeId,
          active: template.active === 1,
        }}
      />
    </div>
  )
}
