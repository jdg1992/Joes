'use client'

import { labelClass, primaryButtonClass, textInputClass } from '@/components/styles'
import { changePassword } from '@/lib/actions'
import { useActionState } from 'react'

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {})
  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <p role="alert" className="rounded-2xl bg-clay-soft px-4 py-3 text-sm font-semibold text-clay">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="rounded-2xl bg-moss-soft px-4 py-3 text-sm font-semibold text-moss">
          {state.message}
        </p>
      )}
      <label className="block">
        <span className={labelClass}>Current password</span>
        <input name="current" type="password" autoComplete="current-password" required className={textInputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>New password</span>
        <input name="next" type="password" autoComplete="new-password" required minLength={8} className={textInputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>Confirm new password</span>
        <input name="confirm" type="password" autoComplete="new-password" required minLength={8} className={textInputClass} />
      </label>
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? 'Saving…' : 'Update password'}
      </button>
    </form>
  )
}
