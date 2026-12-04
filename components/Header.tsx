import { signOut } from '@/lib/actions'
import type { Role } from '@/lib/types'
import Link from 'next/link'

export function Header({ user }: { user: { name: string; role: Role } }) {
  const first = user.name.split(' ')[0] || user.name
  return (
    <header className="sticky top-0 z-30 bg-espresso pt-[env(safe-area-inset-top)] text-paper">
      <div className="mx-auto flex w-full max-w-lg items-center gap-3 px-4 py-3">
        <svg viewBox="0 0 64 64" className="h-11 w-11 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#9E2B1B" />
          <circle cx="32" cy="32" r="18" fill="#E6C07B" />
          <circle cx="32" cy="32" r="14" fill="#F3E2A8" />
          <circle cx="26" cy="28" r="2.4" fill="#1F6B3A" />
          <circle cx="38" cy="33" r="2.4" fill="#1F6B3A" />
          <circle cx="30" cy="39" r="2.4" fill="#1F6B3A" />
        </svg>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[17px] leading-tight tracking-tight">Brooklyn Joes Pizza</p>
          <p className="mt-0.5 text-xs text-[#F0D2C6]">Shop cleaning</p>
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
            className="min-h-11 rounded-full border border-[#5A3330] px-3 text-sm font-semibold text-[#F6F1E8]"
          >
            Sign out
          </button>
        </form>
      </div>
    </header>
  )
}
