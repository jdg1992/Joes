import 'server-only'

import { eq } from 'drizzle-orm'
import { jwtVerify, SignJWT } from 'jose'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getDb, ready } from '@/lib/db'
import { COOKIE_NAME, getSecretKey } from '@/lib/secret'
import { users } from '@/lib/schema'

export async function setSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(getSecretKey())
  const jar = await cookies()
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })
}

export async function clearSession() {
  const jar = await cookies()
  jar.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
}

export async function getCurrentUser() {
  await ready()
  const jar = await cookies()
  const token = jar.get(COOKIE_NAME)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    const id = typeof payload.sub === 'string' ? payload.sub : ''
    if (!id) {
      await clearSession()
      return null
    }
    const rows = await getDb().select().from(users).where(eq(users.id, id)).limit(1)
    const user = rows[0]
    if (!user) {
      await clearSession()
      return null
    }
    return user
  } catch {
    await clearSession()
    return null
  }
}

export async function requireUser() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

export async function requireManager() {
  const user = await requireUser()
  if (user.role !== 'manager') redirect('/today')
  return user
}
