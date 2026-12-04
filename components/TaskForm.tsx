'use client'

import { labelClass, primaryButtonClass, textAreaClass, textInputClass } from '@/components/styles'
import { AREAS, FREQUENCIES } from '@/lib/catalog'
import type { ActionState } from '@/lib/types'
import { frequencyHint, weekdayName } from '@/lib/schedule'
import { useActionState, useState } from 'react'

type Person = { id: string; name: string }

export function TaskForm({
  action,
  people,
  submitLabel,
  initial,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>
  people: Person[]
  submitLabel: string
  initial?: {
    id?: string
    name: string
    area: string
    instructions: string
    frequency: string
    weekday: number | null
    assigneeId: string | null
    active: boolean
  }
}) {
  const [state, formAction, pending] = useActionState(action, {})
  const [frequency, setFrequency] = useState(initial?.frequency ?? 'daily')

  return (
    <form action={formAction} className="space-y-4">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      {state.error && (
        <p role="alert" className="rounded-2xl bg-clay-soft px-4 py-3 text-sm font-semibold text-clay">
          {state.error}
        </p>
      )}
      <label className="block">
        <span className={labelClass}>Task name</span>
        <input name="name" required maxLength={80} defaultValue={initial?.name ?? ''} className={textInputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>Area</span>
        <select name="area" defaultValue={initial?.area ?? AREAS[0]?.id ?? ''} className={textInputClass}>
          {AREAS.map((area) => (
            <option key={area.id} value={area.id}>
              {area.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={labelClass}>How often</span>
        <select
          name="frequency"
          value={frequency}
          onChange={(event) => setFrequency(event.target.value)}
          className={textInputClass}
        >
          {FREQUENCIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <span className="mt-2 block text-sm text-muted">{frequencyHint(frequency)}</span>
      </label>
      {frequency === 'weekly' && (
        <label className="block">
          <span className={labelClass}>Weekday</span>
          <select name="weekday" defaultValue={String(initial?.weekday ?? 1)} className={textInputClass}>
            {Array.from({ length: 7 }, (_, index) => (
              <option key={index} value={index}>
                {weekdayName(index)}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="block">
        <span className={labelClass}>Assignee</span>
        <select name="assigneeId" defaultValue={initial?.assigneeId ?? ''} className={textInputClass}>
          <option value="">Anyone on shift</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={labelClass}>Instructions</span>
        <textarea
          name="instructions"
          required
          maxLength={2000}
          rows={5}
          defaultValue={initial?.instructions ?? ''}
          className={textAreaClass}
        />
      </label>
      <label className="flex min-h-14 items-center gap-3 rounded-2xl border border-line bg-white px-4">
        <input
          type="checkbox"
          name="active"
          defaultChecked={initial?.active ?? true}
          className="h-6 w-6 accent-caramel"
        />
        <span>
          <span className="block font-semibold">Include on checklists</span>
          <span className="block text-sm text-muted">Turn this off to keep history but stop future days.</span>
        </span>
      </label>
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
