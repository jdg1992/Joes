import 'server-only'

import { eq } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { appliesOn } from '@/lib/schedule'
import { checklistItems, taskTemplates } from '@/lib/schema'

type Database = ReturnType<typeof getDb>

function isUniqueError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  return /UNIQUE|constraint/i.test(message)
}

export async function materializeChecklist(iso: string, database?: Database) {
  const db = database ?? getDb()
  const templates = await db.select().from(taskTemplates)
  const existing = await db.select().from(checklistItems).where(eq(checklistItems.serviceDate, iso))
  const byTemplate = new Map(existing.map((item) => [item.templateId, item]))
  const now = Date.now()

  for (const template of templates) {
    const applies = template.active === 1 && appliesOn(template, iso)
    const row = byTemplate.get(template.id)
    if (!applies) {
      if (row && (row.status === 'pending' || row.status === 'rejected')) {
        await db.delete(checklistItems).where(eq(checklistItems.id, row.id))
      }
      continue
    }
    if (!row) {
      try {
        await db.insert(checklistItems).values({
          id: crypto.randomUUID(),
          templateId: template.id,
          serviceDate: iso,
          name: template.name,
          area: template.area,
          instructions: template.instructions,
          frequency: template.frequency,
          assigneeId: template.assigneeId,
          status: 'pending',
          createdAt: now,
          updatedAt: now,
        })
      } catch (error) {
        if (!isUniqueError(error)) throw error
      }
      continue
    }
    const open = row.status === 'pending' || row.status === 'rejected'
    const changed =
      row.name !== template.name ||
      row.area !== template.area ||
      row.instructions !== template.instructions ||
      row.frequency !== template.frequency ||
      row.assigneeId !== template.assigneeId
    if (open && changed) {
      await db
        .update(checklistItems)
        .set({
          name: template.name,
          area: template.area,
          instructions: template.instructions,
          frequency: template.frequency,
          assigneeId: template.assigneeId,
          updatedAt: now,
        })
        .where(eq(checklistItems.id, row.id))
    }
  }
}
