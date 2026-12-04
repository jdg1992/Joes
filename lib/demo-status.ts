import 'server-only'

import { compare } from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { getDb, ready } from '@/lib/db'
import { DEMO_ACCOUNTS } from '@/lib/demo-accounts'
import { users } from '@/lib/schema'
import type { LoginHint, LoginTap } from '@/lib/types'

export async function getLoginOptions(): Promise<{ hints: LoginHint[]; tap: LoginTap[] }> {
  await ready()
  const showHints = process.env.SHOW_DEMO_HINTS !== 'false'
  const allowTap = process.env.ALLOW_DEMO_LOGIN !== 'false'
  const active: LoginHint[] = []
  for (const account of DEMO_ACCOUNTS) {
    const rows = await getDb().select().from(users).where(eq(users.email, account.email)).limit(1)
    const user = rows[0]
    if (!user) continue
    const matches = await compare(account.password, user.passwordHash)
    if (!matches) continue
    active.push({
      email: account.email,
      name: account.name,
      role: account.role,
      password: account.password,
    })
  }
  return {
    hints: showHints ? active : [],
    tap: allowTap
      ? active.map((account) => ({ email: account.email, name: account.name, role: account.role }))
      : [],
  }
}

export async function usesDemoPassword(email: string, passwordHash: string) {
  const account = DEMO_ACCOUNTS.find((item) => item.email === email)
  if (!account) return false
  return compare(account.password, passwordHash)
}
