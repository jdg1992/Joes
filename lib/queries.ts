import 'server-only'

import { desc, eq } from 'drizzle-orm'
import { materializeChecklist } from '@/lib/checklist'
import { getDb, ready } from '@/lib/db'
import { sortChecklist, summarize } from '@/lib/present'
import { isOverdue, todayISO } from '@/lib/schedule'
import { activity, checklistItems, taskTemplates, users, type User } from '@/lib/schema'
import type { ActivityEvent, DecoratedItem, Status, TeamMember } from '@/lib/types'

function photoSrc(key: string | null) {
  return key ? `/api/photos/${key}` : null
}

function decorate(item: typeof checklistItems.$inferSelect, people: Map<string, User>): DecoratedItem {
  return {
    id: item.id,
    templateId: item.templateId,
    serviceDate: item.serviceDate,
    name: item.name,
    area: item.area,
    instructions: item.instructions,
    frequency: item.frequency,
    assigneeId: item.assigneeId,
    status: item.status as Status,
    note: item.note,
    photoKey: item.photoKey,
    photoUrl: item.photoUrl,
    completedAt: item.completedAt,
    completedById: item.completedById,
    reviewComment: item.reviewComment,
    reviewedAt: item.reviewedAt,
    reviewedById: item.reviewedById,
    overdue: isOverdue(item),
    assigneeName: item.assigneeId ? (people.get(item.assigneeId)?.name ?? null) : null,
    completedByName: item.completedById ? (people.get(item.completedById)?.name ?? null) : null,
    reviewedByName: item.reviewedById ? (people.get(item.reviewedById)?.name ?? null) : null,
    photoSrc: photoSrc(item.photoKey),
  }
}

async function peopleMap() {
  const rows = await getDb().select().from(users)
  return {
    rows,
    map: new Map(rows.map((person) => [person.id, person])),
  }
}

export async function loadDay(iso: string) {
  await ready()
  if (iso === todayISO()) await materializeChecklist(iso)
  const items = await getDb().select().from(checklistItems).where(eq(checklistItems.serviceDate, iso))
  const people = await peopleMap()
  const decorated = sortChecklist(items.map((item) => decorate(item, people.map)))
  return { items: decorated, stats: summarize(decorated) }
}

export async function loadItem(id: string) {
  await ready()
  const rows = await getDb().select().from(checklistItems).where(eq(checklistItems.id, id)).limit(1)
  const item = rows[0]
  if (!item) return null
  const people = await peopleMap()
  const events = await getDb()
    .select()
    .from(activity)
    .where(eq(activity.checklistItemId, id))
    .orderBy(desc(activity.createdAt))
  const decoratedEvents: ActivityEvent[] = events.map((event) => ({
    id: event.id,
    action: event.action,
    comment: event.comment,
    createdAt: event.createdAt,
    actorName: people.map.get(event.actorId)?.name ?? 'Someone',
    photoSrc: photoSrc(event.photoKey),
  }))
  return { item: decorate(item, people.map), events: decoratedEvents }
}

export async function loadSubmitted() {
  await ready()
  const items = await getDb().select().from(checklistItems).where(eq(checklistItems.status, 'submitted'))
  const people = await peopleMap()
  return items
    .map((item) => decorate(item, people.map))
    .sort((a, b) => b.serviceDate.localeCompare(a.serviceDate) || (b.completedAt ?? 0) - (a.completedAt ?? 0))
}

export async function countSubmitted() {
  await ready()
  const rows = await getDb()
    .select({ id: checklistItems.id })
    .from(checklistItems)
    .where(eq(checklistItems.status, 'submitted'))
  return rows.length
}

export async function loadTemplates() {
  await ready()
  const templates = await getDb().select().from(taskTemplates)
  const people = await peopleMap()
  const decorated = templates
    .map((template) => ({
      ...template,
      assigneeName: template.assigneeId ? (people.map.get(template.assigneeId)?.name ?? null) : null,
    }))
    .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name))
  const team: TeamMember[] = people.rows.map((person) => ({
    id: person.id,
    name: person.name,
    role: person.role,
  }))
  return { templates: decorated, people: team }
}

export async function getTemplate(id: string) {
  await ready()
  const rows = await getDb().select().from(taskTemplates).where(eq(taskTemplates.id, id)).limit(1)
  return rows[0] ?? null
}

export async function loadTeam(): Promise<TeamMember[]> {
  await ready()
  const rows = await getDb().select().from(users)
  return rows.map((person) => ({ id: person.id, name: person.name, role: person.role }))
}
