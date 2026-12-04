import { LoginForm } from '@/components/LoginForm'
import { getLoginOptions } from '@/lib/demo-status'

export const metadata = { title: 'Sign in' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const options = await getLoginOptions()
  const banner =
    error === 'demo-disabled'
      ? 'That demo sign-in is off, or the password was changed. Use the password form.'
      : undefined

  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 py-8">
      <div className="mb-8">
        <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#9E2B1B" />
          <circle cx="32" cy="32" r="20" fill="#E6C07B" />
          <circle cx="32" cy="32" r="16" fill="#F3E2A8" />
          <circle cx="25" cy="27" r="2.6" fill="#1F6B3A" />
          <circle cx="39" cy="33" r="2.6" fill="#1F6B3A" />
          <circle cx="30" cy="40" r="2.6" fill="#1F6B3A" />
        </svg>
        <h1 className="mt-4 font-display text-5xl leading-[0.95] tracking-tight">Brooklyn Joes Pizza</h1>
        <p className="mt-3 max-w-sm text-lg text-muted">Photo proof for the oven, the line, and close.</p>
      </div>
      <LoginForm hints={options.hints} tap={options.tap} banner={banner} />
    </main>
  )
}
