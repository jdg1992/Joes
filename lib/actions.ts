'use server'

import { compare, hash } from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireManager, requireUser, setSession, clearSession } from '@/lib/auth'
import { materializeChecklist } from '@/lib/checklist'
import { getDb, ready } from '@/lib/db'
import { DEMO_ACCOUNTS } from '@/lib/demo-accounts'
import { todayISO } from '@/lib/schedule'
import { activity, checklistItems, taskTemplates, users } from '@/lib/schema'
import { pickUpload, savePhoto } from '@/lib/storage'
import { parseTemplateForm } from '@/lib/template-form'
import type { ActionState } from '@/lib/types'

function refresh() {
  revalidatePath('/', 'layout')
  revalidatePath('/today')
  revalidatePath('/dashboard')
  revalidatePath('/review')
  revalidatePath('/history')
  revalidatePath('/tasks')
}

async function userByEmail(email: string) {
  const rows = await getDb().select().from(users).where(eq(users.email, email)).limit(1)
  return rows[0] ?? null
}

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await ready()
  const email = String(formData.get('email') || '')
    .trim()
    .toLowerCase()
  const password = String(formData.get('password') || '')
  if (!email || !password) return { error: 'Enter your email and password.' }
  const user = await userByEmail(email)
  const matches = user ? await compare(password, user.passwordHash) : false
  if (!user || !matches) return { error: 'That email or password does not match.' }
  await setSession(user.id)
  redirect('/')
}

export async function signInDemo(formData: FormData) {
  await ready()
  if (process.env.ALLOW_DEMO_LOGIN === 'false') redirect('/login?error=demo-disabled')
  const email = String(formData.get('email') || '')
    .trim()
    .toLowerCase()
  const account = DEMO_ACCOUNTS.find((item) => item.email === email)
  if (!account) redirect('/login?error=demo-disabled')
  const user = await userByEmail(email)
  const matches = user ? await compare(account.password, user.passwordHash) : false
  if (!user || !matches) redirect('/login?error=demo-disabled')
  await setSession(user.id)
  redirect('/')
}

export async function signOut() {
  await clearSession()
  redirect('/login')
}

export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser()
  const current = String(formData.get('current') || '')
  const next = String(formData.get('next') || '')
  const confirm = String(formData.get('confirm') || '')
  const matches = await compare(current, user.passwordHash)
  if (!matches) return { error: 'Current password is wrong.' }
  if (next.length < 8) return { error: 'Use at least 8 characters.' }
  if (next.length > 72) return { error: 'That password is too long.' }
  if (next !== confirm) return { error: 'New passwords do not match.' }
  if (next === current) return { error: 'Choose a password that is different from the current one.' }
  await getDb()
    .update(users)
    .set({ passwordHash: await hash(next, 10) })
    .where(eq(users.id, user.id))
  return { message: 'Password updated.' }
}

async function assigneeError(assigneeId: string) {
  if (!assigneeId) return null
  const rows = await getDb().select().from(users).where(eq(users.id, assigneeId)).limit(1)
  if (!rows[0]) return 'That person is not on the team.'
  return null
}

export async function createTask(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireManager()
  const parsed = parseTemplateForm(formData)
  if (!parsed.ok) return { error: parsed.error }
  const assignee = await assigneeError(parsed.value.assigneeId)
  if (assignee) return { error: assignee }
  const now = Date.now()
  await getDb()
    .insert(taskTemplates)
    .values({
      id: crypto.randomUUID(),
      name: parsed.value.name,
      area: parsed.value.area,
      instructions: parsed.value.instructions,
      frequency: parsed.value.frequency,
      weekday: parsed.value.weekday,
      assigneeId: parsed.value.assigneeId || null,
      active: parsed.value.active ? 1 : 0,
      createdAt: now,
      updatedAt: now,
    })
  await materializeChecklist(todayISO())
  refresh()
  redirect('/tasks?saved=1')
}

export async function updateTask(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireManager()
  const id = String(formData.get('id') || '')
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return { error: 'That task could not be found.' }
  const parsed = parseTemplateForm(formData)
  if (!parsed.ok) return { error: parsed.error }
  const assignee = await assigneeError(parsed.value.assigneeId)
  if (assignee) return { error: assignee }
  const existing = await getDb().select().from(taskTemplates).where(eq(taskTemplates.id, id)).limit(1)
  if (!existing[0]) return { error: 'That task could not be found.' }
  await getDb()
    .update(taskTemplates)
    .set({
      name: parsed.value.name,
      area: parsed.value.area,
      instructions: parsed.value.instructions,
      frequency: parsed.value.frequency,
      weekday: parsed.value.weekday,
      assigneeId: parsed.value.assigneeId || null,
      active: parsed.value.active ? 1 : 0,
      updatedAt: Date.now(),
    })
    .where(eq(taskTemplates.id, id))
  await materializeChecklist(todayISO())
  refresh()
  redirect('/tasks?saved=1')
}

async function getItem(id: string) {
  const rows = await getDb().select().from(checklistItems).where(eq(checklistItems.id, id)).limit(1)
  return rows[0] ?? null
}

export async function completeTask(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser()
  const id = String(formData.get('id') || '')
  const note = String(formData.get('note') || '').trim()
  if (note.length > 500) return { error: 'Keep the note under 500 characters.' }
  const item = await getItem(id)
  if (!item) return { error: 'That task is no longer on the list.' }
  if (item.status !== 'pending' && item.status !== 'rejected') {
    return { error: 'This task was already turned in.' }
  }
  const file = pickUpload(formData)
  if (!file) return { error: 'Add a photo so a manager can check the work.' }
  let saved: { id: string; url: string | null }
  try {
    saved = await savePhoto(file)
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Could not save that photo.' }
  }
  const now = Date.now()
  await getDb()
    .update(checklistItems)
    .set({
      status: 'submitted',
      note: note || null,
      photoKey: saved.id,
      photoUrl: saved.url,
      completedAt: now,
      completedById: user.id,
      reviewComment: null,
      reviewedAt: null,
      reviewedById: null,
      updatedAt: now,
    })
    .where(eq(checklistItems.id, id))
  await getDb().insert(activity).values({
    id: crypto.randomUUID(),
    checklistItemId: id,
    actorId: user.id,
    action: 'submitted',
    comment: note || null,
    photoKey: saved.id,
    createdAt: now,
  })
  refresh()
  redirect('/today?done=1')
}

export async function approveItem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireManager()
  const id = String(formData.get('id') || '')
  const item = await getItem(id)
  if (!item || item.status !== 'submitted') return { error: 'This task is not waiting for review.' }
  if (!item.photoKey) return { error: 'There is no photo to approve.' }
  const now = Date.now()
  await getDb()
    .update(checklistItems)
    .set({
      status: 'approved',
      reviewedAt: now,
      reviewedById: user.id,
      reviewComment: null,
      updatedAt: now,
    })
    .where(eq(checklistItems.id, id))
  await getDb().insert(activity).values({
    id: crypto.randomUUID(),
    checklistItemId: id,
    actorId: user.id,
    action: 'approved',
    comment: null,
    photoKey: item.photoKey,
    createdAt: now,
  })
  refresh()
  redirect('/review?done=approved')
}

export async function rejectItem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireManager()
  const id = String(formData.get('id') || '')
  const comment = String(formData.get('comment') || '').trim()
  if (comment.length < 3) return { error: 'Add a comment so the crew knows what to fix.' }
  if (comment.length > 500) return { error: 'Keep the comment under 500 characters.' }
  const item = await getItem(id)
  if (!item || item.status !== 'submitted') return { error: 'This task is not waiting for review.' }
  const now = Date.now()
  await getDb()
    .update(checklistItems)
    .set({
      status: 'rejected',
      reviewComment: comment,
      reviewedAt: now,
      reviewedById: user.id,
      updatedAt: now,
    })
    .where(eq(checklistItems.id, id))
  await getDb().insert(activity).values({
    id: crypto.randomUUID(),
    checklistItemId: id,
    actorId: user.id,
    action: 'rejected',
    comment,
    photoKey: item.photoKey,
    createdAt: now,
  })
  refresh()
  redirect('/review?done=rejected')
}
