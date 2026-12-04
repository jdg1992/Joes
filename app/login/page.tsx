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
        <div className="grid h-16 w-16 place-items-center rounded-full bg-espresso font-display text-2xl text-paper">
          BJ
        </div>
        <h1 className="mt-4 font-display text-5xl leading-none tracking-tight">Brooklyn Joes</h1>
        <p className="mt-3 max-w-sm text-lg text-muted">Photo proof for opening, the shift, and close.</p>
      </div>
      <LoginForm hints={options.hints} tap={options.tap} banner={banner} />
    </main>
  )
}
