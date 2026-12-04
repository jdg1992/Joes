import 'server-only'

import { hash } from 'bcryptjs'
import { and, eq } from 'drizzle-orm'
import sharp from 'sharp'
import { materializeChecklist } from '@/lib/checklist'
import { getDb } from '@/lib/db'
import { DEMO_ACCOUNTS } from '@/lib/demo-accounts'
import { addDays, todayISO, zonedDateTime } from '@/lib/schedule'
import { SEED_AREAS, SEED_TASKS, type SeedAssignee } from '@/lib/seed-tasks'
import { activity, appMeta, checklistItems, taskTemplates, users } from '@/lib/schema'
import { clearLocalUploads, saveJpeg } from '@/lib/storage'

const CREW: Record<SeedAssignee, string> = {
  jordan: 'user_jordan',
  sam: 'user_sam',
}

const DONE_CLOCK: Record<string, { hour: number; minute: number }> = {
  opening: { hour: 8, minute: 5 },
  daily: { hour: 14, minute: 10 },
  closing: { hour: 20, minute: 15 },
  weekly: { hour: 15, minute: 0 },
}

function checkSeedList() {
  const areaIds = new Set<string>(SEED_AREAS.map((area) => area.id))
  const seen = new Set<string>()
  for (const task of SEED_TASKS) {
    if (!/^[a-z0-9_-]{3,40}$/.test(task.id)) {
      throw new Error(
        `Task id "${task.id}" should be 3–40 characters of lowercase letters, numbers, and underscores.`,
      )
    }
    if (seen.has(task.id)) throw new Error(`Task id "${task.id}" is listed twice in lib/seed-tasks.ts.`)
    seen.add(task.id)
    if (!areaIds.has(task.area)) {
      throw new Error(`"${task.name}" uses area "${task.area}". Add that id to SEED_AREAS in lib/seed-tasks.ts.`)
    }
    if (task.frequency === 'weekly' && (task.weekday == null || task.weekday < 0 || task.weekday > 6)) {
      throw new Error(`"${task.name}" is weekly and needs a weekday from 0 (Sunday) through 6 (Saturday).`)
    }
    if (task.assignee && !CREW[task.assignee]) {
      throw new Error(`"${task.name}" assignee must be "jordan", "sam", or left off.`)
    }
  }
}

function xmlEscape(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const escaped: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
    return escaped[char] ?? char
  })
}

function proofSvg(label: string, dateLabel: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
    <rect width="1200" height="900" fill="#F6F1E8"/>
    <rect width="1200" height="210" fill="#1C1210"/>
    <text x="64" y="128" font-family="Georgia, serif" font-size="58" fill="#F6F1E8">Brooklyn Joes Pizza</text>
    <circle cx="600" cy="470" r="168" fill="#E6C07B"/>
    <circle cx="600" cy="470" r="138" fill="#C4472A"/>
    <circle cx="600" cy="470" r="118" fill="#F3E2A8"/>
    <circle cx="548" cy="430" r="12" fill="#1F6B3A"/>
    <circle cx="662" cy="454" r="12" fill="#1F6B3A"/>
    <circle cx="586" cy="530" r="12" fill="#1F6B3A"/>
    <text x="64" y="760" font-family="Georgia, serif" font-size="48" fill="#1C1210">${xmlEscape(label)}</text>
    <text x="64" y="820" font-family="sans-serif" font-size="28" fill="#7A5E52">${xmlEscape(dateLabel)}</text>
  </svg>`
}

async function proofJpeg(label: string, dateLabel: string) {
  try {
    return await sharp(Buffer.from(proofSvg(label, dateLabel))).jpeg({ quality: 82 }).toBuffer()
  } catch {
    return sharp({
      create: { width: 1200, height: 900, channels: 3, background: '#9E2B1B' },
    })
      .jpeg({ quality: 82 })
      .toBuffer()
  }
}

async function approveYesterday(yesterday: string) {
  const db = getDb()
  const tasks = new Map(SEED_TASKS.map((task) => [task.id, task]))
  const rows = await db.select().from(checklistItems).where(eq(checklistItems.serviceDate, yesterday))
  let crew = 0
  for (const row of rows) {
    if (row.status !== 'pending') continue
    const task = tasks.get(row.templateId)
    const jpeg = await proofJpeg(task?.proofLabel ?? row.name, `Sample proof · ${row.serviceDate}`)
    const photo = await saveJpeg(`seed-${row.templateId}`, jpeg)
    const clock = DONE_CLOCK[row.frequency] ?? { hour: 12, minute: 0 }
    const completedAt = zonedDateTime(yesterday, clock.hour, clock.minute).getTime()
    const reviewedAt = completedAt + 25 * 60 * 1000
    const completedById = crew % 2 === 0 ? 'user_jordan' : 'user_sam'
    crew += 1
    const note = task?.sampleNote ?? 'Done on the shift.'
    const updated = await db
      .update(checklistItems)
      .set({
        status: 'approved',
        note,
        photoKey: photo.id,
        photoUrl: photo.url,
        completedAt,
        completedById,
        reviewComment: null,
        reviewedAt,
        reviewedById: 'user_maya',
        updatedAt: reviewedAt,
      })
      .where(and(eq(checklistItems.id, row.id), eq(checklistItems.status, 'pending')))
      .returning({ id: checklistItems.id })
    if (updated.length === 0) continue
    await db.insert(activity).values([
      {
        id: crypto.randomUUID(),
        checklistItemId: row.id,
        actorId: completedById,
        action: 'submitted',
        comment: note,
        photoKey: photo.id,
        createdAt: completedAt,
      },
      {
        id: crypto.randomUUID(),
        checklistItemId: row.id,
        actorId: 'user_maya',
        action: 'approved',
        comment: null,
        photoKey: photo.id,
        createdAt: reviewedAt,
      },
    ])
  }
}

export async function seedIfEmpty() {
  checkSeedList()
  const db = getDb()
  const marker = await db.select().from(appMeta).where(eq(appMeta.key, 'seeded')).limit(1)
  if (marker[0]?.value === 'done') return

  const now = Date.now()
  const passwordHashes = new Map<string, string>()
  for (const account of DEMO_ACCOUNTS) {
    passwordHashes.set(account.email, await hash(account.password, 10))
  }

  await db
    .insert(users)
    .values(
      DEMO_ACCOUNTS.map((account) => ({
        id: account.id,
        email: account.email,
        name: account.name,
        passwordHash: passwordHashes.get(account.email) ?? '',
        role: account.role,
        createdAt: now,
      })),
    )
    .onConflictDoNothing()

  await db
    .insert(taskTemplates)
    .values(
      SEED_TASKS.map((task) => ({
        id: task.id,
        name: task.name,
        area: task.area,
        instructions: task.instructions,
        frequency: task.frequency,
        weekday: task.frequency === 'weekly' ? (task.weekday ?? null) : null,
        assigneeId: task.assignee ? CREW[task.assignee] : null,
        active: 1,
        createdAt: now,
        updatedAt: now,
      })),
    )
    .onConflictDoNothing()

  const today = todayISO()
  const yesterday = addDays(today, -1)
  await materializeChecklist(yesterday)
  await materializeChecklist(today)
  await approveYesterday(yesterday)

  await db
    .insert(appMeta)
    .values({ key: 'seeded', value: 'done' })
    .onConflictDoUpdate({ target: appMeta.key, set: { value: 'done' } })
}

export async function resetDemoData() {
  const db = getDb()
  await db.delete(activity)
  await db.delete(checklistItems)
  await db.delete(taskTemplates)
  await db.delete(users)
  await db.delete(appMeta)
  await clearLocalUploads()
  await seedIfEmpty()
}
