import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['manager', 'staff'] }).notNull(),
  createdAt: integer('created_at').notNull(),
})

export const taskTemplates = sqliteTable('task_templates', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  area: text('area', { enum: ['kitchen', 'front_of_house', 'restrooms', 'bar'] }).notNull(),
  instructions: text('instructions').notNull(),
  frequency: text('frequency', { enum: ['daily', 'opening', 'closing', 'weekly'] }).notNull(),
  weekday: integer('weekday'),
  assigneeId: text('assignee_id'),
  active: integer('active').notNull().default(1),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
})

export const checklistItems = sqliteTable('checklist_items', {
  id: text('id').primaryKey(),
  templateId: text('template_id').notNull(),
  serviceDate: text('service_date').notNull(),
  name: text('name').notNull(),
  area: text('area', { enum: ['kitchen', 'front_of_house', 'restrooms', 'bar'] }).notNull(),
  instructions: text('instructions').notNull(),
  frequency: text('frequency', { enum: ['daily', 'opening', 'closing', 'weekly'] }).notNull(),
  assigneeId: text('assignee_id'),
  status: text('status', { enum: ['pending', 'submitted', 'approved', 'rejected'] }).notNull(),
  note: text('note'),
  photoKey: text('photo_key'),
  photoUrl: text('photo_url'),
  completedAt: integer('completed_at'),
  completedById: text('completed_by_id'),
  reviewComment: text('review_comment'),
  reviewedAt: integer('reviewed_at'),
  reviewedById: text('reviewed_by_id'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
})

export const activity = sqliteTable('activity', {
  id: text('id').primaryKey(),
  checklistItemId: text('checklist_item_id').notNull(),
  actorId: text('actor_id').notNull(),
  action: text('action', { enum: ['submitted', 'approved', 'rejected'] }).notNull(),
  comment: text('comment'),
  photoKey: text('photo_key'),
  createdAt: integer('created_at').notNull(),
})

export const appMeta = sqliteTable('app_meta', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
})

export type User = typeof users.$inferSelect
export type TaskTemplate = typeof taskTemplates.$inferSelect
export type ChecklistItemRow = typeof checklistItems.$inferSelect

export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY NOT NULL,
    email text NOT NULL,
    name text NOT NULL,
    password_hash text NOT NULL,
    role text NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users(email)`,
  `CREATE TABLE IF NOT EXISTS task_templates (
    id text PRIMARY KEY NOT NULL,
    name text NOT NULL,
    area text NOT NULL,
    instructions text NOT NULL,
    frequency text NOT NULL,
    weekday integer,
    assignee_id text,
    active integer NOT NULL DEFAULT 1,
    created_at integer NOT NULL,
    updated_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS checklist_items (
    id text PRIMARY KEY NOT NULL,
    template_id text NOT NULL,
    service_date text NOT NULL,
    name text NOT NULL,
    area text NOT NULL,
    instructions text NOT NULL,
    frequency text NOT NULL,
    assignee_id text,
    status text NOT NULL,
    note text,
    photo_key text,
    photo_url text,
    completed_at integer,
    completed_by_id text,
    review_comment text,
    reviewed_at integer,
    reviewed_by_id text,
    created_at integer NOT NULL,
    updated_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS checklist_template_date_idx ON checklist_items(template_id, service_date)`,
  `CREATE INDEX IF NOT EXISTS checklist_date_idx ON checklist_items(service_date)`,
  `CREATE INDEX IF NOT EXISTS checklist_status_idx ON checklist_items(status)`,
  `CREATE INDEX IF NOT EXISTS checklist_photo_idx ON checklist_items(photo_key)`,
  `CREATE TABLE IF NOT EXISTS activity (
    id text PRIMARY KEY NOT NULL,
    checklist_item_id text NOT NULL,
    actor_id text NOT NULL,
    action text NOT NULL,
    comment text,
    photo_key text,
    created_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS activity_item_idx ON activity(checklist_item_id)`,
  `CREATE TABLE IF NOT EXISTS app_meta (
    key text PRIMARY KEY NOT NULL,
    value text NOT NULL
  )`,
]
