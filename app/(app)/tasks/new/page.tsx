import { TaskForm } from '@/components/TaskForm'
import { createTask } from '@/lib/actions'
import { requireManager } from '@/lib/auth'
import { loadTeam } from '@/lib/queries'
import Link from 'next/link'

export const metadata = { title: 'New task' }

export default async function NewTaskPage() {
  await requireManager()
  const people = await loadTeam()
  return (
    <div className="space-y-5">
      <Link href="/tasks" className="inline-flex min-h-11 items-center text-sm font-semibold text-caramel">
        All tasks
      </Link>
      <h1 className="font-display text-4xl tracking-tight">New task</h1>
      <TaskForm action={createTask} people={people} submitLabel="Add task" />
    </div>
  )
}
