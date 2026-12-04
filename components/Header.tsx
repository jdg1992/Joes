import { signOut } from '@/lib/actions'
import type { Role } from '@/lib/types'
import Link from 'next/link'

export function Header({ user }: { user: { name: string; role: Role } }) {
  const first = user.name.split(' ')[0] || user.name
  return (
    <header className="sticky top-0 z-30 bg-espresso pt-[env(safe-area-inset-top)] text-paper">
      <div className="mx-auto flex w-full max-w-lg items-center gap-3 px-4 py-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-caramel font-display text-lg text-white">
          BJ
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-xl leading-none tracking-tight">Brooklyn Joes</p>
          <p className="mt-1 text-xs text-[#E7D7C7]">Cleaning checklist</p>
        </div>
        <Link href="/account" className="min-h-11 px-1 text-right leading-tight">
          <span className="block text-sm font-semibold">{first}</span>
          <span className="block text-[11px] uppercase tracking-wide text-[#D9C7B6]">
            {user.role === 'manager' ? 'Manager' : 'Staff'}
          </span>
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="min-h-11 rounded-full border border-[#5C463A] px-3 text-sm font-semibold text-[#F3EADF]"
          >
            Sign out
          </button>
        </form>
      </div>
    </header>
  )
}
