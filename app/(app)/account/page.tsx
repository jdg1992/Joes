import { PasswordForm } from '@/components/PasswordForm'
import { requireUser } from '@/lib/auth'
import { usesDemoPassword } from '@/lib/demo-status'

export const metadata = { title: 'Account' }

export default async function AccountPage() {
  const user = await requireUser()
  const demo = await usesDemoPassword(user.email, user.passwordHash)
  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-4xl tracking-tight">Account</h1>
        <p className="mt-2 text-lg font-semibold">{user.name}</p>
        <p className="text-muted">{user.email}</p>
        <p className="text-sm text-muted">{user.role === 'manager' ? 'Manager' : 'Staff'}</p>
      </header>
      {demo && (
        <p className="rounded-3xl bg-honey-soft px-4 py-3 text-sm text-honey">
          This sign-in still uses the public demo password. Change it before the shop relies on this app.
        </p>
      )}
      <PasswordForm />
    </div>
  )
}
