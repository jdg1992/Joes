import 'server-only'

import fs from 'fs'
import path from 'path'
import { createClient, type Client } from '@libsql/client'
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql'
import * as schema from '@/lib/schema'
import { SCHEMA_STATEMENTS } from '@/lib/schema'

type Database = LibSQLDatabase<typeof schema>

const globalForDb = globalThis as unknown as {
  client?: Client
  db?: Database
  ready?: Promise<void>
  local?: boolean
}

function databaseTarget() {
  const configured = process.env.DATABASE_URL?.trim()
  if (configured) return { url: configured, local: false }
  const dir = path.join(process.cwd(), 'data')
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, 'brooklyn-joes.db').replace(/\\/g, '/')
  return { url: `file:${file}`, local: true }
}

export function getClient() {
  if (!globalForDb.client) {
    const target = databaseTarget()
    globalForDb.local = target.local
    const authToken = process.env.DATABASE_AUTH_TOKEN?.trim()
    globalForDb.client = createClient(
      !target.local && authToken ? { url: target.url, authToken } : { url: target.url },
    )
  }
  return globalForDb.client
}

export function getDb() {
  if (!globalForDb.db) globalForDb.db = drizzle(getClient(), { schema })
  return globalForDb.db
}

export function isLocalDatabase() {
  if (globalForDb.local === undefined) getClient()
  return globalForDb.local === true
}

export async function ensureSchema() {
  const client = getClient()
  if (isLocalDatabase()) {
    await client.execute('PRAGMA journal_mode = WAL')
    await client.execute('PRAGMA busy_timeout = 5000')
  }
  for (const statement of SCHEMA_STATEMENTS) {
    await client.execute(statement)
  }
}

export function ready() {
  if (!globalForDb.ready) {
    globalForDb.ready = (async () => {
      try {
        await ensureSchema()
        const { seedIfEmpty } = await import('@/lib/seed')
        await seedIfEmpty()
      } catch (error) {
        globalForDb.ready = undefined
        console.error(error)
        const detail = error instanceof Error ? error.message : ''
        const safe = /token|secret|auth/i.test(detail) ? '' : detail
        throw new Error(
          safe
            ? `Could not open the database. ${safe}`
            : 'Could not open the database. Check DATABASE_URL and DATABASE_AUTH_TOKEN.',
        )
      }
    })()
  }
  return globalForDb.ready
}
