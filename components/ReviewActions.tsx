'use client'

import { dangerButtonClass, labelClass, primaryButtonClass, textAreaClass } from '@/components/styles'
import { approveItem, rejectItem } from '@/lib/actions'
import { useActionState } from 'react'

export function ReviewActions({ id }: { id: string }) {
  const [approveState, approveAction, approvePending] = useActionState(approveItem, {})
  const [rejectState, rejectAction, rejectPending] = useActionState(rejectItem, {})
  const pending = approvePending || rejectPending
  const error = approveState.error || rejectState.error

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="rounded-2xl bg-clay-soft px-4 py-3 text-sm font-semibold text-clay">
          {error}
        </p>
      )}
      <form action={approveAction}>
        <input type="hidden" name="id" value={id} />
        <button type="submit" disabled={pending} className={`${primaryButtonClass} bg-moss`}>
          {approvePending ? 'Saving…' : 'Approve'}
        </button>
      </form>
      <form action={rejectAction} className="space-y-3">
        <input type="hidden" name="id" value={id} />
        <label className="block">
          <span className={labelClass}>Comment for the crew</span>
          <textarea
            name="comment"
            required
            minLength={3}
            maxLength={500}
            rows={2}
            placeholder="What should they fix?"
            className={textAreaClass}
          />
        </label>
        <button type="submit" disabled={pending} className={dangerButtonClass}>
          {rejectPending ? 'Sending…' : 'Send back'}
        </button>
      </form>
    </div>
  )
}
