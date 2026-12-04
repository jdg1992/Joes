import { BottomNav } from '@/components/BottomNav'
import { Header } from '@/components/Header'
import { requireUser } from '@/lib/auth'
import { materializeChecklist } from '@/lib/checklist'
import { countSubmitted } from '@/lib/queries'
import { todayISO } from '@/lib/schedule'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  await materializeChecklist(todayISO())
  const reviewCount = user.role === 'manager' ? await countSubmitted() : 0
  return (
    <div className="min-h-dvh">
      <Header user={{ name: user.name, role: user.role }} />
      <main id="main" className="mx-auto w-full max-w-lg px-4 pb-32 pt-5">
        {children}
      </main>
      <BottomNav role={user.role} reviewCount={reviewCount} />
    </div>
  )
}
