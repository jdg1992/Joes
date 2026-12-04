'use client'

import { cn } from '@/lib/cn'
import type { Role } from '@/lib/types'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const ICONS = {
  board: 'M4 5h7v6H4V5zm9 0h7v4h-7V5zM4 13h7v6H4v-6zm9-2h7v8h-7v-8z',
  today: 'M8 3v3M16 3v3M4 9h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
  review: 'M9 11l2 2 4-4M6 4h12a2 2 0 0 1 2 2v14l-4-2-4 2-4-2-4 2V6a2 2 0 0 1 2-2z',
  tasks: 'M8 7h11M8 12h11M8 17h11M4 7h.01M4 12h.01M4 17h.01',
  history: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v5h5',
}

export function BottomNav({ role, reviewCount }: { role: Role; reviewCount: number }) {
  const path = usePathname()
  const items =
    role === 'manager'
      ? [
          { href: '/dashboard', label: 'Board', icon: ICONS.board },
          { href: '/today', label: 'Today', icon: ICONS.today },
          { href: '/review', label: 'Review', icon: ICONS.review },
          { href: '/tasks', label: 'Tasks', icon: ICONS.tasks },
          { href: '/history', label: 'History', icon: ICONS.history },
        ]
      : [
          { href: '/today', label: 'Today', icon: ICONS.today },
          { href: '/history', label: 'History', icon: ICONS.history },
        ]

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[#FFFBF6]/95 backdrop-blur" aria-label="Sections">
      <div
        className="mx-auto grid w-full max-w-lg pb-[env(safe-area-inset-bottom)]"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const active = path === item.href || path.startsWith(`${item.href}/`)
          const waiting = item.href === '/review' && reviewCount > 0
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              aria-label={waiting ? `Review, ${reviewCount} waiting` : undefined}
              className={cn(
                'relative flex min-h-[4.25rem] flex-col items-center justify-center gap-1 text-[11px] font-semibold',
                active ? 'text-caramel' : 'text-muted',
              )}
            >
              <span className="relative">
                <Icon d={item.icon} />
                {waiting && (
                  <span className="absolute -right-2 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[10px] font-bold text-white">
                    {reviewCount > 9 ? '9+' : reviewCount}
                  </span>
                )}
              </span>
              {item.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
