'use client'

import { SubmitButton } from '@/components/SubmitButton'
import { labelClass, primaryButtonClass, textInputClass } from '@/components/styles'
import { signIn, signInDemo } from '@/lib/actions'
import type { LoginHint, LoginTap } from '@/lib/types'
import { useActionState } from 'react'

export function LoginForm({
  hints,
  tap,
  banner,
}: {
  hints: LoginHint[]
  tap: LoginTap[]
  banner?: string
}) {
  const [state, action, pending] = useActionState(signIn, {})

  return (
    <div className="space-y-5">
      {banner && (
        <p role="alert" className="rounded-2xl bg-honey-soft px-4 py-3 text-sm font-semibold text-honey">
          {banner}
        </p>
      )}
      {tap.length > 0 && (
        <div className="space-y-3">
          {tap.map((account) => (
            <form key={account.email} action={signInDemo}>
              <input type="hidden" name="email" value={account.email} />
              <SubmitButton
                pendingLabel="Signing in…"
                className="flex min-h-16 w-full items-center justify-between rounded-2xl border border-line bg-card px-4 text-left shadow-card disabled:opacity-50"
              >
                <span>
                  <span className="block font-semibold">{account.name}</span>
                  <span className="block text-sm font-normal text-muted">
                    {account.role === 'manager' ? 'Manager' : 'Staff'}
                  </span>
                </span>
                <span className="text-sm font-semibold text-caramel">Continue</span>
              </SubmitButton>
            </form>
          ))}
        </div>
      )}
      <form action={action} className="space-y-4 rounded-3xl border border-line bg-card p-4 shadow-card">
        <h2 className="font-display text-2xl">Sign in</h2>
        {state.error && (
          <p role="alert" className="rounded-2xl bg-clay-soft px-4 py-3 text-sm font-semibold text-clay">
            {state.error}
          </p>
        )}
        <label className="block">
          <span className={labelClass}>Email</span>
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
            className={textInputClass}
            placeholder="maya@brooklynjoes.demo"
          />
        </label>
        <label className="block">
          <span className={labelClass}>Password</span>
          <input name="password" type="password" autoComplete="current-password" required className={textInputClass} />
        </label>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      {hints.length > 0 && (
        <div className="rounded-3xl bg-white/70 p-4">
          <h2 className="text-sm font-semibold">Demo passwords</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {hints.map((account) => (
              <li key={account.email}>
                <span className="font-semibold">{account.role === 'manager' ? 'Manager' : 'Staff'}</span>
                {' · '}
                {account.name}
                <span className="mt-0.5 block text-muted">
                  {account.email} · {account.password}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
