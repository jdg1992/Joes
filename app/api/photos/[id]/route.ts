import { getCurrentUser } from '@/lib/auth'
import { getDb, ready } from '@/lib/db'
import { checklistItems } from '@/lib/schema'
import { readPhoto } from '@/lib/storage'
import { eq } from 'drizzle-orm'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await ready()
  const user = await getCurrentUser()
  if (!user) return new Response('Sign in required.', { status: 401 })
  const rows = await getDb().select().from(checklistItems).where(eq(checklistItems.photoKey, id)).limit(1)
  const file = await readPhoto(id, rows[0]?.photoUrl ?? null)
  if (!file) return new Response('Photo not found.', { status: 404 })
  return new Response(file.bytes, {
    headers: {
      'Content-Type': file.contentType,
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
