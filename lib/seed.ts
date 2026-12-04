import 'server-only'

import { hash } from 'bcryptjs'
import { and, eq } from 'drizzle-orm'
import sharp from 'sharp'
import { materializeChecklist } from '@/lib/checklist'
import { getDb } from '@/lib/db'
import { DEMO_ACCOUNTS } from '@/lib/demo-accounts'
import { addDays, todayISO, zonedDateTime } from '@/lib/schedule'
import { activity, appMeta, checklistItems, taskTemplates, users } from '@/lib/schema'
import { clearLocalUploads, saveJpeg } from '@/lib/storage'

const TEMPLATES = [
  {
    id: 'task_espresso',
    name: 'Wipe espresso machine and steam wands',
    area: 'kitchen',
    frequency: 'opening',
    weekday: null,
    assigneeId: 'user_jordan',
    instructions:
      'Flush the group heads, purge and wipe both steam wands, empty the drip tray, and wipe the machine body dry.',
  },
  {
    id: 'task_counters',
    name: 'Sanitize prep counters and cutting boards',
    area: 'kitchen',
    frequency: 'opening',
    weekday: null,
    assigneeId: 'user_sam',
    instructions:
      'Spray food-safe sanitizer on counters and boards, wait one minute, then wipe dry. Set aside any board with deep cuts.',
  },
  {
    id: 'task_pastry',
    name: 'Clean the brew station and pastry case',
    area: 'front_of_house',
    frequency: 'opening',
    weekday: null,
    assigneeId: 'user_jordan',
    instructions:
      'Wipe the brew counter, clean the pastry-case glass inside and out, and clear the pickup shelf.',
  },
  {
    id: 'task_restrooms',
    name: 'Clean both restrooms',
    area: 'restrooms',
    frequency: 'daily',
    weekday: null,
    assigneeId: null,
    instructions:
      'Restock soap and paper, wipe sinks, mirrors, and seats, mop the floors, and empty the bins.',
  },
  {
    id: 'task_floors',
    name: 'Sweep and mop the cafe floor',
    area: 'front_of_house',
    frequency: 'closing',
    weekday: null,
    assigneeId: null,
    instructions: 'Move the chairs, sweep from the back toward the door, then mop with fresh solution.',
  },
  {
    id: 'task_trash',
    name: 'Empty trash and recycling',
    area: 'front_of_house',
    frequency: 'closing',
    weekday: null,
    assigneeId: 'user_sam',
    instructions: 'Tie the bags, wipe the bin lids, replace the liners, and take the bags to the alley bins.',
  },
  {
    id: 'task_coldcase',
    name: 'Close the cold case and label leftovers',
    area: 'kitchen',
    frequency: 'closing',
    weekday: null,
    assigneeId: null,
    instructions: 'Wrap, label, and date anything worth keeping. Wipe the shelves. Note waste in the log.',
  },
  {
    id: 'task_ice',
    name: 'Deep-clean the ice bin and scoops',
    area: 'bar',
    frequency: 'weekly',
    weekday: 5,
    assigneeId: 'user_jordan',
    instructions: 'Empty the ice, wash the bin and scoops with sanitizer, air dry, then refill. This is the Friday job.',
  },
] as const

const NOTES: Record<string, string> = {
  task_espresso: 'Steam wand was sticky. Wiped it twice and purged again.',
  task_counters: 'Boards look fine. Sanitizer sat for a full minute.',
  task_pastry: 'Fingerprints on the bottom of the case glass. Cleaned inside and out.',
  task_restrooms: 'Paper towels were low. Restocked both rooms and mopped.',
  task_floors: 'Crumbs under the window seats. Swept, then mopped.',
  task_trash: 'Alley bins were crowded. Bags are in and the gate is shut.',
  task_coldcase: 'Labeled the soup and tossed the open oat milk.',
}

const AREA_COLOR: Record<string, string> = {
  kitchen: '#6B3A2A',
  front_of_house: '#C4622D',
  restrooms: '#3E5C55',
  bar: '#2A3F66',
}

const DONE_CLOCK: Record<string, { hour: number; minute: number }> = {
  opening: { hour: 8, minute: 5 },
  daily: { hour: 14, minute: 10 },
  closing: { hour: 20, minute: 15 },
  weekly: { hour: 15, minute: 0 },
}

function proofSvg(color: string, variant: number) {
  const accent = '#F3EADF'
  const shapes = [
    `<circle cx="600" cy="430" r="170" fill="${accent}"/><rect x="530" y="250" width="140" height="36" rx="18" fill="${color}"/>`,
    `<rect x="200" y="300" width="800" height="70" rx="16" fill="${accent}"/><rect x="200" y="430" width="800" height="70" rx="16" fill="${accent}"/><rect x="200" y="560" width="460" height="70" rx="16" fill="${accent}"/>`,
    `<rect x="360" y="220" width="480" height="460" rx="36" fill="none" stroke="${accent}" stroke-width="28"/><rect x="470" y="360" width="260" height="180" rx="20" fill="${accent}"/>`,
    `<circle cx="420" cy="450" r="110" fill="${accent}"/><circle cx="780" cy="450" r="110" fill="${accent}"/>`,
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><rect width="1200" height="900" fill="${color}"/>${shapes[variant % shapes.length]}</svg>`
}

async function proofJpeg(color: string, variant: number) {
  const svg = Buffer.from(proofSvg(color, variant))
  try {
    return await sharp(svg).jpeg({ quality: 82 }).toBuffer()
  } catch {
    return sharp({
      create: { width: 1200, height: 900, channels: 3, background: color },
    })
      .jpeg({ quality: 82 })
      .toBuffer()
  }
}

async function approveYesterday(yesterday: string) {
  const db = getDb()
  const rows = await db.select().from(checklistItems).where(eq(checklistItems.serviceDate, yesterday))
  let crew = 0
  for (const [index, row] of rows.entries()) {
    if (row.status !== 'pending') continue
    const jpeg = await proofJpeg(AREA_COLOR[row.area] ?? '#6B3A2A', index)
    const photo = await saveJpeg(`seed-${row.templateId}`, jpeg)
    const clock = DONE_CLOCK[row.frequency] ?? { hour: 12, minute: 0 }
    const completedAt = zonedDateTime(yesterday, clock.hour, clock.minute).getTime()
    const reviewedAt = completedAt + 25 * 60 * 1000
    const completedById = crew % 2 === 0 ? 'user_jordan' : 'user_sam'
    crew += 1
    const note = NOTES[row.templateId] ?? 'Done on the shift.'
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
      TEMPLATES.map((template) => ({
        id: template.id,
        name: template.name,
        area: template.area,
        instructions: template.instructions,
        frequency: template.frequency,
        weekday: template.weekday,
        assigneeId: template.assigneeId,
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
